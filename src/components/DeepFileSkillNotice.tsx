import React, { useState } from 'react';
import {
  ShieldAlert,
  Upload,
  FileCode2,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { computeSha256Hex, inspectUntrustedPrompt } from '../engine/gameSecurity';

interface UploadedSkillPreview {
  fileName: string;
  sizeBytes: number;
  sha256: string;
  safeForPreview: boolean;
  warnings: string[];
  snippet: string;
  uploadedAt: string;
}

interface DeepFileSkillNoticeProps {
  onNotify?: (text: string) => void;
}

export const DeepFileSkillNotice: React.FC<DeepFileSkillNoticeProps> = ({
  onNotify,
}) => {
  const [uploadedSkills, setUploadedSkills] = useState<UploadedSkillPreview[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleSkillFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.md') && !lower.endsWith('.json') && !lower.endsWith('.txt')) {
      setUploadError('Nur .md (SKILL.md), .json oder .txt Skill-Manifeste werden in der lokalen Sandbox akzeptiert.');
      return;
    }

    if (file.size > 256 * 1024) {
      setUploadError('Maximale Skill-Manifest-Größe beträgt 256 KB.');
      return;
    }

    try {
      const content = await file.text();
      const sha256 = await computeSha256Hex(content);
      const inspection = inspectUntrustedPrompt(content);

      const entry: UploadedSkillPreview = {
        fileName: file.name,
        sizeBytes: file.size,
        sha256,
        safeForPreview: inspection.safeForPreview,
        warnings: inspection.warnings,
        snippet: content.slice(0, 220),
        uploadedAt: new Date().toISOString(),
      };

      setUploadedSkills((prev) => [entry, ...prev.slice(0, 4)]);
      onNotify?.(
        `Agent-Skill "${file.name}" lokal geprüft (SHA-256 ${sha256.slice(0, 10)}…, Sandbox: ${
          inspection.safeForPreview ? 'UNVERIFIED_TAG_ONLY' : 'WARNUNG'
        }).`
      );
    } catch {
      setUploadError('Datei konnte lokal nicht gelesen werden.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <section
      aria-label="Deep File Protection und Agent Skill Upload Möglichkeit"
      className="u7-panel overflow-hidden rounded-2xl border border-[#F87171]/35 bg-[#0a1633]/90"
    >
      <div className="h-1.5 w-full u7-spectrum-bar" aria-hidden="true" />
      <div className="p-4 sm:p-5 grid gap-5 lg:grid-cols-12 items-start text-xs">
        {/* Left: Deep File Protection Hinweis */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-[#F87171]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-sm sm:text-base font-bold text-[#F8FAFC]">
                Hinweis: Deep File Protection aktiv
              </h2>
              <p className="font-mono text-[11px] text-[#F87171]">
                FAIL-CLOSED · NETWORK=DENY · CREDENTIALS=DENY · PRODUCTION_ACCESS=DENY
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3.5 space-y-2 text-slate-300 leading-relaxed">
            <p>
              Sämtliche Projektdateien, Markenassets, Pippi-Agent-Metadaten (Promo-Code{' '}
              <span className="font-mono font-bold text-[#F9BF21]">Schlawiner</span>) und
              hochgeladene Skill-Manifeste unterliegen der{' '}
              <strong className="text-[#F8FAFC]">Deep File Protection</strong>:
            </p>
            <ul className="space-y-1.5 text-[11px]">
              <li className="flex items-start gap-1.5">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4ADE80]" aria-hidden="true" />
                <span>
                  Laufzeit-Integrität via SHA-256-Prüfsumme, Owner-/Tenant-Isolation und unveränderlichen Original-Asset-Bytes.
                </span>
              </li>
              <li className="flex items-start gap-1.5">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#67E8F9]" aria-hidden="true" />
                <span>
                  Keine automatische Code-Ausführung von Teilnehmer-Uploads (`UNTRUSTED_DATA`); keine Secrets im Browser/LocalStorage.
                </span>
              </li>
              <li className="flex items-start gap-1.5">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F9BF21]" aria-hidden="true" />
                <span>
                  Veröffentlichungen & Produktiv-Schreibzugriffe bleiben auf `PUBLICATION=HOLD` bis zu expliziter Governance-Freigabe.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right: Agent Skill Upload Möglichkeit */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileCode2 className="h-5 w-5 text-[#67E8F9]" aria-hidden="true" />
              <div>
                <h2 className="font-display text-sm sm:text-base font-bold text-[#F8FAFC]">
                  Agent Skill Upload Möglichkeit (Sandbox)
                </h2>
                <p className="font-mono text-[11px] text-[#67E8F9]">
                  SKILL.md / .json · Lokale Prüfung (DEMO_ONLY)
                </p>
              </div>
            </div>
            <span className="font-mono text-[10px] text-slate-400">Max. 256 KB</span>
          </div>

          <div className="rounded-xl border border-dashed border-[#67E8F9]/45 bg-[#081229] p-3.5 space-y-3">
            <p className="text-slate-300">
              Hier kannst du eigene Agent-Skill-Manifeste (<code className="text-[#67E8F9]">SKILL.md</code> oder{' '}
              <code className="text-[#67E8F9]">skill.json</code>) lokal hochladen und sofort auf
              Prompt-Injection, Sandbox-Regeln und SHA-256-Hash prüfen lassen (kein Upload an
              Produktiv-Server ohne autorisiertes Backend).
            </p>

            <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#67E8F9]/50 bg-[#0d1b3a] px-4 py-2 font-semibold text-[#67E8F9] hover:bg-[#67E8F9]/15">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Agent-Skill-Datei (.md / .json) lokal prüfen & laden</span>
              <input
                type="file"
                accept=".md,.json,.txt"
                onChange={handleSkillFileChange}
                className="sr-only"
              />
            </label>

            {uploadError && (
              <p role="alert" className="text-[#F87171] font-medium">
                {uploadError}
              </p>
            )}

            {uploadedSkills.length > 0 && (
              <ul className="space-y-2 pt-1" aria-label="Lokal geprüfte Agent-Skills">
                {uploadedSkills.map((sk) => (
                  <li
                    key={`${sk.fileName}-${sk.sha256.slice(0, 8)}`}
                    className="rounded-lg border border-slate-400/20 bg-[#0a1633] p-2.5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#F8FAFC] truncate">
                        {sk.fileName} ({sk.sizeBytes} B)
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-[10px] font-bold ${
                          sk.safeForPreview ? 'text-[#4ADE80]' : 'text-[#F9BF21]'
                        }`}
                      >
                        {sk.safeForPreview ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            <span>SANDBOX OK</span>
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            <span>WARNUNG ({sk.warnings.length})</span>
                          </>
                        )}
                      </span>
                    </div>
                    <div className="font-mono text-[10px] text-slate-400 truncate">
                      SHA-256: {sk.sha256}
                    </div>
                    {!sk.safeForPreview && (
                      <div className="text-[10px] text-[#F9BF21]">
                        {sk.warnings.join(' · ')}
                      </div>
                    )}
                    <div className="flex items-center gap-1 text-[10px] text-[#B794F4]">
                      <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>Vorschau: UNVERIFIED_TAG_ONLY (Deep File Protection aktiv)</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
