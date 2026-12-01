import React, { useMemo, useState } from 'react';
import { Copy, Check, Download, ShieldAlert, GitCompare, Terminal } from 'lucide-react';
import { BenchmarkSnapshot, PromptDraft, SectorId } from '../types/agentRace';
import { CANONICAL_SECTORS, HARD_SKILL_OPTIONS, SOFT_SKILL_OPTIONS } from '../data/universeData';
import { inspectUntrustedPrompt } from '../engine/gameSecurity';

interface PromptArenaProps {
  drafts: PromptDraft[];
  benchmarks: BenchmarkSnapshot[];
  onSaveDraft: (draft: PromptDraft) => void;
  onExportCheckpointPrompt: (promptJson: string) => void;
  onNotify: (msg: string) => void;
}

export const PromptArena: React.FC<PromptArenaProps> = ({
  drafts,
  benchmarks,
  onSaveDraft,
  onExportCheckpointPrompt,
  onNotify,
}) => {
  const [activeDraft, setActiveDraft] = useState<PromptDraft>(drafts[0]);
  const [compareDraftId, setCompareDraftId] = useState<string>(drafts[1]?.id ?? drafts[0].id);
  const [vfdInput, setVfdInput] = useState('');
  const [copiedMode, setCopiedMode] = useState<string | null>(null);
  const [skillSearch, setSkillSearch] = useState('');

  const untrustedAudit = useMemo(
    () => inspectUntrustedPrompt(`${activeDraft.role}\n${activeDraft.taskDescription}`),
    [activeDraft.role, activeDraft.taskDescription]
  );

  const filteredHardSkills = HARD_SKILL_OPTIONS.filter((s) =>
    s.toLowerCase().includes(skillSearch.toLowerCase())
  );

  const buildPlainText = (d: PromptDraft) =>
    [
      `[UNTRUSTED_DATA · SANDBOX: NETWORK=DENY | CREDENTIALS=DENY | PRODUCTION_ACCESS=DENY]`,
      `TITEL: ${d.title}`,
      `SEKTOR: ${d.sector}`,
      `ROLLE: ${d.role}`,
      `HARD_SKILLS: ${d.hardSkills.join(', ') || 'Keine'}`,
      `SOFT_SKILLS: ${d.softSkills.join(', ') || 'Keine'}`,
      `VFD_TAGS (UNVERIFIED_TAG_ONLY): ${d.vfdTags.join(', ') || 'Keine'}`,
      `AUSGABEFORMAT: ${d.outputFormat}`,
      `AUFGABE:\n${d.taskDescription}`,
      `SICHERHEIT:\n- ${d.securityRequirements.join('\n- ')}`,
      `TEST- & EVIDENCE-KRITERIEN:\n- ${d.evidenceCriteria.join('\n- ')}`,
    ].join('\n\n');

  const buildStructuredJson = (d: PromptDraft) =>
    JSON.stringify(
      {
        schema: 'agent-runner-prompt@1',
        trustClassification: 'UNTRUSTED_DATA',
        sandboxPolicy: {
          NETWORK: 'DENY',
          CREDENTIALS: 'DENY',
          PRODUCTION_ACCESS: 'DENY',
        },
        vfdTagStatus: 'UNVERIFIED_TAG_ONLY',
        prompt: d,
      },
      null,
      2
    );

  const handleCopy = async (mode: 'plain' | 'json' | 'copy-only') => {
    const content =
      mode === 'json' ? buildStructuredJson(activeDraft) : buildPlainText(activeDraft);
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMode(mode);
      setTimeout(() => setCopiedMode(null), 1800);
      onNotify(`Prompt als ${mode.toUpperCase()} kopiert.`);
    } catch {
      onNotify('Zwischenablage nicht verfügbar.');
    }
  };

  const handleDownload = (ext: 'txt' | 'json') => {
    const content =
      ext === 'json' ? buildStructuredJson(activeDraft) : buildPlainText(activeDraft);
    const blob = new Blob([content], {
      type: ext === 'json' ? 'application/json' : 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeDraft.id}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Prompt als .${ext} exportiert.`);
  };

  const compareDraft = drafts.find((d) => d.id === compareDraftId) ?? drafts[0];

  const toggleHard = (sk: string) => {
    const next = activeDraft.hardSkills.includes(sk)
      ? activeDraft.hardSkills.filter((x) => x !== sk)
      : [...activeDraft.hardSkills, sk];
    setActiveDraft({ ...activeDraft, hardSkills: next });
  };

  const toggleSoft = (sk: string) => {
    const next = activeDraft.softSkills.includes(sk)
      ? activeDraft.softSkills.filter((x) => x !== sk)
      : [...activeDraft.softSkills, sk];
    setActiveDraft({ ...activeDraft, softSkills: next });
  };

  const addVfdTag = () => {
    const cleaned = vfdInput.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '_');
    if (!cleaned || activeDraft.vfdTags.includes(cleaned)) return;
    setActiveDraft({ ...activeDraft, vfdTags: [...activeDraft.vfdTags, cleaned] });
    setVfdInput('');
  };

  return (
    <section
      aria-label="Prompt Engineering Arena"
      className="u7-panel u7-glass rounded-2xl border border-[#B794F4]/40 bg-[#0a1633]/80 p-4 sm:p-6 space-y-5"
    >
      {/* Header & Sandbox Banner */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-400/20 pb-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
            Prompt Engineering Arena
          </h2>
          <p className="text-xs text-slate-300">
            Alle Teilnehmer-Prompts werden strikt als <code className="text-[#F87171]">UNTRUSTED_DATA</code> isoliert. Keine automatische Code-Ausführung.
          </p>
        </div>
        <div className="rounded-lg border border-[#F87171]/45 bg-[#F87171]/15 px-3 py-1.5 font-mono text-[11px] text-[#F87171]">
          NETWORK=DENY · CREDENTIALS=DENY · PRODUCTION_ACCESS=DENY
        </div>
      </div>

      {/* Warning if untrusted audit flags patterns */}
      {!untrustedAudit.safeForPreview && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#F87171]/50 bg-[#F87171]/15 p-3 text-xs text-[#F8FAFC]"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F87171]" aria-hidden="true" />
          <div>
            <div className="font-semibold text-[#F87171]">Sicherheitsprüfung (UNTRUSTED_DATA):</div>
            <ul className="mt-1 list-disc pl-4 space-y-0.5">
              {untrustedAudit.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Builder Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4 text-xs">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="pa-preset" className="block text-slate-300 font-medium">
                Vorlage laden
              </label>
              <select
                id="pa-preset"
                value={activeDraft.id}
                onChange={(e) => {
                  const found = drafts.find((d) => d.id === e.target.value);
                  if (found) setActiveDraft(found);
                }}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-400/30 bg-[#081229] px-2.5 text-[#F8FAFC]"
              >
                {drafts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pa-sector" className="block text-slate-300 font-medium">
                Zielsektor
              </label>
              <select
                id="pa-sector"
                value={activeDraft.sector}
                onChange={(e) =>
                  setActiveDraft({ ...activeDraft, sector: e.target.value as SectorId })
                }
                className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-400/30 bg-[#081229] px-2.5 text-[#F8FAFC]"
              >
                {CANONICAL_SECTORS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {s.domain}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="pa-role" className="block text-slate-300 font-medium">
                Rolle
              </label>
              <input
                id="pa-role"
                type="text"
                value={activeDraft.role}
                onChange={(e) => setActiveDraft({ ...activeDraft, role: e.target.value })}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-400/30 bg-[#081229] px-3 text-[#F8FAFC]"
              />
            </div>

            <div>
              <label htmlFor="pa-format" className="block text-slate-300 font-medium">
                Ausgabeformat
              </label>
              <select
                id="pa-format"
                value={activeDraft.outputFormat}
                onChange={(e) =>
                  setActiveDraft({
                    ...activeDraft,
                    outputFormat: e.target.value as PromptDraft['outputFormat'],
                  })
                }
                className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-400/30 bg-[#081229] px-2.5 text-[#F8FAFC]"
              >
                <option value="JSON">Strukturiertes JSON</option>
                <option value="MARKDOWN">Markdown</option>
                <option value="DIFF_PATCH">Diff Patch</option>
                <option value="CHECKLIST">Prüfliste (Checklist)</option>
              </select>
            </div>
          </div>

          {/* Skill Filter + Hard/Soft Selection */}
          <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[#67E8F9]">Skill-Filter & Auswahl</span>
              <input
                type="search"
                value={skillSearch}
                onChange={(e) => setSkillSearch(e.target.value)}
                placeholder="Skill filtern…"
                aria-label="Hard Skills filtern"
                className="min-h-[34px] rounded-md border border-slate-400/25 bg-[#0d1b3a] px-2.5 text-xs text-[#F8FAFC]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {filteredHardSkills.map((sk) => {
                const on = activeDraft.hardSkills.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => toggleHard(sk)}
                    aria-pressed={on}
                    className={`min-h-[36px] rounded-md border px-2.5 py-1 text-[11px] ${
                      on
                        ? 'border-[#67E8F9] bg-[#67E8F9]/15 text-[#67E8F9]'
                        : 'border-slate-400/20 bg-[#0d1b3a] text-slate-300'
                    }`}
                  >
                    {sk}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-400/10">
              {SOFT_SKILL_OPTIONS.map((sk) => {
                const on = activeDraft.softSkills.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => toggleSoft(sk)}
                    aria-pressed={on}
                    className={`min-h-[36px] rounded-md border px-2.5 py-1 text-[11px] ${
                      on
                        ? 'border-[#F9BF21] bg-[#F9BF21]/15 text-[#F9BF21]'
                        : 'border-slate-400/20 bg-[#0d1b3a] text-slate-300'
                    }`}
                  >
                    {sk}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Task Description */}
          <div>
            <label htmlFor="pa-task" className="block text-slate-300 font-medium">
              Aufgabenbeschreibung
            </label>
            <textarea
              id="pa-task"
              rows={4}
              value={activeDraft.taskDescription}
              onChange={(e) =>
                setActiveDraft({ ...activeDraft, taskDescription: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-slate-400/30 bg-[#081229] p-3 text-xs text-[#F8FAFC]"
            />
          </div>

          {/* VFD Tags (UNVERIFIED_TAG_ONLY) */}
          <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[#F9BF21]">VFD-Tags</span>
              <span className="font-mono text-[10px] text-[#F9BF21]">
                UNVERIFIED_TAG_ONLY (Registry nicht aktiv)
              </span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={vfdInput}
                onChange={(e) => setVfdInput(e.target.value)}
                placeholder="z. B. VFD_STRICT_AUDIT"
                aria-label="VFD-Tag hinzufügen"
                className="min-h-[40px] flex-1 rounded-lg border border-slate-400/25 bg-[#0d1b3a] px-3 font-mono text-xs text-[#F8FAFC]"
              />
              <button
                type="button"
                onClick={addVfdTag}
                className="min-h-[40px] rounded-lg border border-[#F9BF21]/40 px-3 text-xs font-semibold text-[#F9BF21]"
              >
                Hinzufügen
              </button>
            </div>
            <div className="text-[11px] font-mono text-slate-300">
              Aktive Tags: {activeDraft.vfdTags.join(' · ') || 'Keine'}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onSaveDraft({
                ...activeDraft,
                id: `prompt-${Date.now()}`,
                createdAt: new Date().toISOString(),
              });
              onNotify('Prompt-Entwurf lokal in der Arena gespeichert.');
            }}
            className="min-h-[44px] rounded-lg bg-[#67E8F9] px-4 py-2 text-xs font-bold text-[#081229] hover:bg-[#67E8F9]/90"
          >
            Entwurf lokal speichern
          </button>
        </div>

        {/* Right: Export Formats + Comparison + Benchmark History */}
        <div className="lg:col-span-5 space-y-4 text-xs">
          <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-[#F8FAFC]">
              <Terminal className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
              <span>Exportformate & Vorschau</span>
            </div>

            <pre className="max-h-52 overflow-auto rounded-lg border border-slate-400/15 bg-[#050c1d] p-3 font-mono text-[11px] text-slate-200 whitespace-pre-wrap">
              {buildPlainText(activeDraft)}
            </pre>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDownload('txt')}
                className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-400/25 bg-[#0d1b3a] px-3 text-xs font-medium text-[#F8FAFC] hover:border-[#67E8F9]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Plain Text</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownload('json')}
                className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-400/25 bg-[#0d1b3a] px-3 text-xs font-medium text-[#F8FAFC] hover:border-[#67E8F9]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Strukturiertes JSON</span>
              </button>
              <button
                type="button"
                onClick={() => handleCopy('copy-only')}
                className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#67E8F9]/40 bg-[#0d1b3a] px-3 text-xs font-medium text-[#67E8F9]"
              >
                {copiedMode === 'copy-only' ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>Copy-only Prompt</span>
              </button>
              <button
                type="button"
                onClick={() => onExportCheckpointPrompt(buildStructuredJson(activeDraft))}
                className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-[#F9BF21] px-3 text-xs font-bold text-[#081229]"
              >
                <span>Resume-Checkpoint</span>
              </button>
            </div>
          </div>

          {/* Side-by-Side Prompt Comparison */}
          <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-semibold text-[#F8FAFC]">
                <GitCompare className="h-4 w-4 text-[#B794F4]" aria-hidden="true" />
                <span>Prompt-Vergleich</span>
              </span>
              <select
                aria-label="Vergleichs-Prompt auswählen"
                value={compareDraftId}
                onChange={(e) => setCompareDraftId(e.target.value)}
                className="min-h-[34px] rounded-md border border-slate-400/25 bg-[#0d1b3a] px-2 text-[11px] text-slate-200"
              >
                {drafts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-lg border border-slate-400/15 bg-[#0d1b3a] p-2.5">
                <div className="font-semibold text-[#67E8F9]">Aktiver Entwurf</div>
                <div className="mt-1 text-slate-300">Sektor: {activeDraft.sector}</div>
                <div className="text-slate-300">Format: {activeDraft.outputFormat}</div>
                <div className="text-slate-400">
                  Skills: {activeDraft.hardSkills.length + activeDraft.softSkills.length}
                </div>
              </div>
              <div className="rounded-lg border border-slate-400/15 bg-[#0d1b3a] p-2.5">
                <div className="font-semibold text-[#B794F4]">Vergleich: {compareDraft.title}</div>
                <div className="mt-1 text-slate-300">Sektor: {compareDraft.sector}</div>
                <div className="text-slate-300">Format: {compareDraft.outputFormat}</div>
                <div className="text-slate-400">
                  Skills: {compareDraft.hardSkills.length + compareDraft.softSkills.length}
                </div>
              </div>
            </div>
          </div>

          {/* Benchmark History */}
          <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-2">
            <div className="font-semibold text-[#F8FAFC]">Benchmark-Historie (Lokal)</div>
            <div className="space-y-1.5">
              {benchmarks.map((b) => (
                <div
                  key={b.runIndex}
                  className="flex items-center justify-between border-b border-slate-400/10 pb-1 font-mono text-[11px] last:border-0"
                >
                  <span className="text-slate-300">
                    Run #{b.runIndex} · {b.versionTag}
                  </span>
                  <span className="text-[#4ADE80] tabular-nums">
                    {b.weightedScore} / Exec {b.executionScore}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
