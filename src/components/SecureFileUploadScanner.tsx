import React, { useRef, useState } from 'react';
import {
  FileArchive,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Upload,
  CheckCircle2,
  XCircle,
  Lock,
} from 'lucide-react';
import {
  FileSecurityScanReport,
  MAX_UPLOAD_BYTES,
  scanUploadedFileBeforeAccept,
} from '../engine/fileSecurityScanner';

interface SecureFileUploadScannerProps {
  onAcceptedFile: (report: FileSecurityScanReport) => void;
  onNotify?: (text: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const SecureFileUploadScanner: React.FC<SecureFileUploadScannerProps> = ({
  onAcceptedFile,
  onNotify,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [scanning, setScanning] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [report, setReport] = useState<FileSecurityScanReport | null>(null);
  const [acceptedDigest, setAcceptedDigest] = useState<string | null>(null);

  const runScanOnFile = async (file: File) => {
    setScanning(true);
    setAcceptedDigest(null);
    try {
      const sliceSize = Math.min(file.size, MAX_UPLOAD_BYTES + 1024);
      const buffer = await file.slice(0, sliceSize).arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const result = await scanUploadedFileBeforeAccept({
        fileName: file.name,
        sizeBytes: file.size,
        bytes,
      });
      setReport(result);
      if (result.verdict === 'BLOCKED') {
        onNotify?.(`Upload "${file.name}" vom Sicherheits-Scan blockiert.`);
      } else {
        onNotify?.(`Datei "${file.name}" vorab geprüft (${result.verdict}).`);
      }
    } catch {
      onNotify?.('Datei konnte lokal nicht gelesen werden.');
    } finally {
      setScanning(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void runScanOnFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void runScanOnFile(file);
    }
  };

  const handleAdoptScannedFile = () => {
    if (!report || report.verdict === 'BLOCKED') return;
    setAcceptedDigest(report.sha256);
    onAcceptedFile(report);
  };

  const verdictStyle =
    report?.verdict === 'VERIFIED_SAFE'
      ? { color: '#4ADE80', label: 'SICHER GEPRÜFT', Icon: ShieldCheck }
      : report?.verdict === 'WARNING_REVIEW'
        ? { color: '#F9BF21', label: 'PRÜFUNG ERFORDERLICH', Icon: AlertTriangle }
        : { color: '#F87171', label: 'BLOCKIERT', Icon: ShieldAlert };

  return (
    <div
      className="rounded-xl border border-[#67E8F9]/45 bg-[#050d22]/85 p-3.5 space-y-3 text-xs"
      aria-label="Pre-Upload Sicherheits-Scanner für ZIP und Blueprint-Dateien"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold text-[#67E8F9]">
          <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Pre-Upload Sicherheits-Scan (inkl. .ZIP-Prüfung)</span>
        </div>
        <span className="font-mono text-[10px] text-slate-300">
          Max 10 MB · .zip .json .md .txt .png .svg
        </span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed p-3 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          dragActive
            ? 'border-[#67E8F9] bg-[#67E8F9]/15'
            : 'border-slate-400/35 bg-[#0a1633]/80'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <FileArchive className="mt-0.5 h-5 w-5 shrink-0 text-[#F9BF21]" aria-hidden="true" />
          <div>
            <div className="font-semibold text-[#F8FAFC]">
              Datei oder ZIP-Archiv vorab scannen
            </div>
            <p className="text-[11px] text-slate-300">
              Prüft Signatur (Magic Bytes), ZIP-Einträge auf Pfad-Traversal &amp; ausführbare Skripte, berechnet SHA-256 — ohne automatisches Entpacken.
            </p>
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".zip,.json,.md,.txt,.png,.svg"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="Blueprint-Datei oder ZIP-Archiv für den Sicherheits-Scan auswählen"
        />

        <button
          type="button"
          disabled={scanning}
          onClick={() => inputRef.current?.click()}
          className="min-h-[48px] shrink-0 inline-flex items-center justify-center gap-2 rounded-xl border border-[#67E8F9]/60 bg-[#0d1b3a] px-4 py-2 font-bold text-[#67E8F9] hover:bg-[#67E8F9]/15 disabled:opacity-60"
        >
          <Upload className="h-4 w-4" aria-hidden="true" />
          <span>{scanning ? 'Prüfe Datei…' : 'Datei / ZIP prüfen'}</span>
        </button>
      </div>

      {report && (
        <div
          role="region"
          aria-live="polite"
          aria-label="Ergebnis des Sicherheits-Scans"
          style={{ borderColor: `${verdictStyle.color}80` }}
          className="rounded-xl border bg-[#081229]/95 p-3 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-400/15 pb-2">
            <div className="flex items-center gap-2 min-w-0">
              <verdictStyle.Icon
                className="h-4 w-4 shrink-0"
                style={{ color: verdictStyle.color }}
                aria-hidden="true"
              />
              <span className="truncate font-semibold text-[#F8FAFC]">{report.fileName}</span>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                ({formatBytes(report.sizeBytes)})
              </span>
            </div>
            <span
              style={{
                borderColor: `${verdictStyle.color}80`,
                color: verdictStyle.color,
              }}
              className="font-mono text-[10px] font-bold rounded-md border px-2 py-0.5"
            >
              {verdictStyle.label}
            </span>
          </div>

          <p className="text-[11px] text-slate-200">{report.summary}</p>

          <div className="font-mono text-[11px] text-[#67E8F9] break-all tabular-nums">
            SHA-256: {report.sha256}
          </div>

          <ul className="space-y-1 text-[11px]">
            {report.findings.map((f, idx) => (
              <li key={`${f.code}-${idx}`} className="flex items-start gap-1.5 text-slate-200">
                {f.severity === 'BLOCK' ? (
                  <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F87171]" aria-hidden="true" />
                ) : f.severity === 'WARN' ? (
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F9BF21]" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4ADE80]" aria-hidden="true" />
                )}
                <span>{f.message}</span>
              </li>
            ))}
          </ul>

          {report.isZipArchive && report.zipEntries.length > 0 && (
            <div className="rounded-lg border border-slate-400/20 bg-[#050b1a] p-2.5 space-y-1.5">
              <div className="font-mono text-[10px] font-bold text-[#F9BF21]">
                ZIP-Inhaltsprüfung ({report.zipEntries.length} Einträge)
              </div>
              <ul className="max-h-32 overflow-y-auto space-y-1 font-mono text-[10px] tabular-nums">
                {report.zipEntries.map((entry, idx) => (
                  <li
                    key={`${entry.name}-${idx}`}
                    className={`flex flex-wrap items-center justify-between gap-2 ${
                      entry.safe ? 'text-slate-200' : 'text-[#F87171]'
                    }`}
                  >
                    <span className="truncate">{entry.name}</span>
                    <span>
                      {entry.safe
                        ? `OK · ${formatBytes(entry.uncompressedSize)}`
                        : `BLOCKIERT (${entry.reason})`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              disabled={report.verdict === 'BLOCKED'}
              onClick={handleAdoptScannedFile}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#4ADE80] px-4 py-2 text-xs font-bold text-[#081229] hover:bg-[#4ADE80]/90 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {report.verdict === 'BLOCKED'
                  ? 'Übernahme blockiert (Sicherheitsrisiko)'
                  : acceptedDigest === report.sha256
                    ? 'In Entwurf übernommen ✓'
                    : 'Geprüfte Datei in Entwurf übernehmen'}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
