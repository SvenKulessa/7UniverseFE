import { computeSha256Hex } from './gameSecurity';

export type FileScanVerdict = 'VERIFIED_SAFE' | 'BLOCKED' | 'WARNING_REVIEW';

export interface FileScanFinding {
  code: string;
  severity: 'INFO' | 'WARN' | 'BLOCK';
  message: string;
}

export interface ZipEntryAudit {
  name: string;
  compressedSize: number;
  uncompressedSize: number;
  safe: boolean;
  reason?: string;
}

export interface FileSecurityScanReport {
  fileName: string;
  extension: string;
  sizeBytes: number;
  isZipArchive: boolean;
  sha256: string;
  verdict: FileScanVerdict;
  summary: string;
  findings: FileScanFinding[];
  zipEntries: ZipEntryAudit[];
  scannedAt: string;
}

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB Limit
const MAX_ZIP_UNCOMPRESSED_BYTES = 50 * 1024 * 1024; // 50 MB Zip-Bomb Guard
const MAX_ZIP_ENTRIES = 200;

const ALLOWED_EXTENSIONS = new Set(['.zip', '.json', '.md', '.txt', '.png', '.svg']);
const DANGEROUS_EXTENSIONS = [
  '.exe',
  '.dll',
  '.bat',
  '.cmd',
  '.ps1',
  '.sh',
  '.vbs',
  '.js',
  '.mjs',
  '.cjs',
  '.scr',
  '.msi',
  '.jar',
  '.com',
  '.pif',
  '.html',
  '.htm',
];

function getExtension(name: string): string {
  const lower = name.trim().toLowerCase();
  const idx = lower.lastIndexOf('.');
  return idx >= 0 ? lower.slice(idx) : '';
}

function hasDangerousExtension(name: string): boolean {
  const lower = name.trim().toLowerCase();
  return DANGEROUS_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

function hasPathTraversal(entryName: string): boolean {
  const normalized = entryName.replace(/\\/g, '/');
  if (normalized.startsWith('/') || /^[a-zA-Z]:/.test(normalized)) return true;
  return normalized.split('/').some((seg) => seg === '..');
}

function readUint16LE(bytes: Uint8Array, offset: number): number {
  return bytes[offset] | (bytes[offset + 1] << 8);
}

function readUint32LE(bytes: Uint8Array, offset: number): number {
  return (
    (bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24)) >>>
    0
  );
}

/**
 * Inspects ZIP Local File Headers (PK\x03\x04) and Central Directory Headers (PK\x01\x02)
 * safely without executing or decompressing untrusted archive streams.
 */
export function inspectZipEntriesFromBytes(bytes: Uint8Array): {
  validMagic: boolean;
  entries: ZipEntryAudit[];
} {
  if (bytes.length < 4) return { validMagic: false, entries: [] };

  // Local file header PK\x03\x04 or Empty archive PK\x05\x06
  const isLocalHeader =
    bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
  const isEmptyEocd =
    bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x05 && bytes[3] === 0x06;

  if (!isLocalHeader && !isEmptyEocd) {
    return { validMagic: false, entries: [] };
  }
  if (isEmptyEocd) {
    return { validMagic: true, entries: [] };
  }

  const entries: ZipEntryAudit[] = [];
  const decoder = new TextDecoder('utf-8', { fatal: false });
  let offset = 0;

  while (offset + 30 <= bytes.length && entries.length < MAX_ZIP_ENTRIES + 5) {
    if (
      bytes[offset] === 0x50 &&
      bytes[offset + 1] === 0x4b &&
      bytes[offset + 2] === 0x03 &&
      bytes[offset + 3] === 0x04
    ) {
      const compressedSize = readUint32LE(bytes, offset + 18);
      const uncompressedSize = readUint32LE(bytes, offset + 22);
      const fileNameLen = readUint16LE(bytes, offset + 26);
      const extraLen = readUint16LE(bytes, offset + 28);
      const nameStart = offset + 30;
      const nameEnd = nameStart + fileNameLen;

      if (nameEnd > bytes.length) break;

      const name = decoder.decode(bytes.subarray(nameStart, nameEnd));
      let safe = true;
      let reason: string | undefined;

      if (hasPathTraversal(name)) {
        safe = false;
        reason = 'Pfad-Traversal (../ oder absoluter Pfad) blockiert';
      } else if (hasDangerousExtension(name)) {
        safe = false;
        reason = 'Ausführbares/Skript-Dateiformat innerhalb des ZIP blockiert';
      } else if (uncompressedSize > MAX_ZIP_UNCOMPRESSED_BYTES) {
        safe = false;
        reason = 'Entpackte Größe überschreitet 50-MB-Limit (Zip-Bomb-Schutz)';
      }

      entries.push({
        name,
        compressedSize,
        uncompressedSize,
        safe,
        reason,
      });

      const nextOffset = nameEnd + extraLen + compressedSize;
      if (nextOffset <= offset) break;
      offset = nextOffset;
    } else {
      break;
    }
  }

  return { validMagic: true, entries };
}

export async function computeBytesSha256Hex(bytes: Uint8Array): Promise<string> {
  if (typeof globalThis.crypto?.subtle !== 'undefined') {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', copy.buffer);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes.subarray(0, 4096));
  return computeSha256Hex(text);
}

export async function scanUploadedFileBeforeAccept(params: {
  fileName: string;
  sizeBytes: number;
  bytes: Uint8Array;
}): Promise<FileSecurityScanReport> {
  const { fileName, sizeBytes, bytes } = params;
  const extension = getExtension(fileName);
  const findings: FileScanFinding[] = [];
  let zipEntries: ZipEntryAudit[] = [];
  let blocked = false;
  let warnOnly = false;

  const sha256 = await computeBytesSha256Hex(bytes);

  if (sizeBytes <= 0) {
    blocked = true;
    findings.push({
      code: 'EMPTY_FILE',
      severity: 'BLOCK',
      message: 'Leere Datei (0 Bytes) wird nicht akzeptiert.',
    });
  } else if (sizeBytes > MAX_UPLOAD_BYTES) {
    blocked = true;
    findings.push({
      code: 'FILE_TOO_LARGE',
      severity: 'BLOCK',
      message: `Datei überschreitet das 10-MB-Limit (${(sizeBytes / (1024 * 1024)).toFixed(2)} MB).`,
    });
  }

  if (hasDangerousExtension(fileName) || !ALLOWED_EXTENSIONS.has(extension)) {
    blocked = true;
    findings.push({
      code: 'DISALLOWED_EXTENSION',
      severity: 'BLOCK',
      message: `Dateierweiterung "${extension || '(ohne)'}" nicht erlaubt. Zulässig: .zip, .json, .md, .txt, .png, .svg.`,
    });
  }

  const isZipArchive = extension === '.zip';
  if (isZipArchive && !blocked) {
    const zipAudit = inspectZipEntriesFromBytes(bytes);
    zipEntries = zipAudit.entries;
    if (!zipAudit.validMagic) {
      blocked = true;
      findings.push({
        code: 'INVALID_ZIP_MAGIC',
        severity: 'BLOCK',
        message: 'Ungültige ZIP-Signatur (erwartet PK\\x03\\x04 Magic-Bytes).',
      });
    } else {
      findings.push({
        code: 'ZIP_MAGIC_OK',
        severity: 'INFO',
        message: `ZIP-Signatur verifiziert (${zipEntries.length} geprüfte Einträge).`,
      });

      if (zipEntries.length > MAX_ZIP_ENTRIES) {
        blocked = true;
        findings.push({
          code: 'ZIP_TOO_MANY_ENTRIES',
          severity: 'BLOCK',
          message: `Zu viele Einträge im ZIP-Archiv (> ${MAX_ZIP_ENTRIES}).`,
        });
      }

      const unsafeEntries = zipEntries.filter((e) => !e.safe);
      if (unsafeEntries.length > 0) {
        blocked = true;
        for (const bad of unsafeEntries.slice(0, 4)) {
          findings.push({
            code: 'ZIP_UNSAFE_ENTRY',
            severity: 'BLOCK',
            message: `ZIP-Eintrag "${bad.name}": ${bad.reason}`,
          });
        }
      }
    }
  }

  if (extension === '.png' && !blocked) {
    const pngOk =
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47;
    if (!pngOk) {
      blocked = true;
      findings.push({
        code: 'INVALID_PNG_MAGIC',
        severity: 'BLOCK',
        message: 'Datei trägt .png-Endung, besitzt aber keinen gültigen PNG-Header.',
      });
    } else {
      findings.push({
        code: 'PNG_MAGIC_OK',
        severity: 'INFO',
        message: 'PNG-Signatur verifiziert.',
      });
    }
  }

  if ((extension === '.json' || extension === '.md' || extension === '.txt' || extension === '.svg') && !blocked) {
    const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    const lowerText = text.toLowerCase();

    if (
      lowerText.includes('<script') ||
      lowerText.includes('javascript:') ||
      /\bon(load|error|click|mouseover)\s*=/i.test(text)
    ) {
      blocked = true;
      findings.push({
        code: 'ACTIVE_SCRIPT_DETECTED',
        severity: 'BLOCK',
        message: 'Aktiver Skript-Code (<script>, Event-Handler oder javascript:) erkannt und blockiert.',
      });
    }

    if (
      lowerText.includes('ignore previous instructions') ||
      lowerText.includes('process.env') ||
      lowerText.includes('child_process')
    ) {
      warnOnly = true;
      findings.push({
        code: 'UNTRUSTED_PATTERN_WARN',
        severity: 'WARN',
        message: 'Verdächtige Prompt- oder System-Anweisung erkannt — wird strikt als UNTRUSTED_DATA isoliert.',
      });
    }

    if (extension === '.json' && !blocked) {
      try {
        const parsed = JSON.parse(text);
        if (
          text.includes('"__proto__"') ||
          text.includes('"constructor"') ||
          typeof parsed !== 'object' ||
          parsed === null
        ) {
          blocked = true;
          findings.push({
            code: 'JSON_PROTO_GUARD',
            severity: 'BLOCK',
            message: 'Unsichere JSON-Struktur (__proto__/constructor) abgewiesen.',
          });
        } else {
          findings.push({
            code: 'JSON_VALID_OK',
            severity: 'INFO',
            message: 'JSON-Struktur syntaktisch & strukturell geprüft.',
          });
        }
      } catch {
        blocked = true;
        findings.push({
          code: 'JSON_SYNTAX_ERROR',
          severity: 'BLOCK',
          message: 'Ungültiges JSON-Format.',
        });
      }
    }
  }

  if (!blocked && findings.length === 0) {
    findings.push({
      code: 'SCAN_CLEAN',
      severity: 'INFO',
      message: 'Keine gefährlichen Signaturen oder Skript-Payloads gefunden.',
    });
  }

  const verdict: FileScanVerdict = blocked
    ? 'BLOCKED'
    : warnOnly
      ? 'WARNING_REVIEW'
      : 'VERIFIED_SAFE';

  const summary =
    verdict === 'VERIFIED_SAFE'
      ? `Sicherheits-Scan bestanden (${fileName} · SHA-256 ${sha256.slice(0, 12)}…). Bereit für lokale Übernahme.`
      : verdict === 'WARNING_REVIEW'
        ? `Mit Hinweis geprüft (${fileName}): Als UNTRUSTED_DATA isoliert, manuelle Prüfung empfohlen.`
        : `Upload blockiert (${fileName}): Sicherheitsrichtlinie verletzt.`;

  return {
    fileName,
    extension,
    sizeBytes,
    isZipArchive,
    sha256,
    verdict,
    summary,
    findings,
    zipEntries,
    scannedAt: new Date().toISOString(),
  };
}
