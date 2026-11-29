import React from 'react';
import { Shield, CheckCircle2, RotateCcw, Play, GitBranch } from 'lucide-react';
import {
  BenchmarkSnapshot,
  ImprovementCandidate,
  LangGraphStage,
} from '../types/agentRace';
import { LANGGRAPH_STAGE_ORDER } from '../engine/langGraphLoop';
import { INITIAL_AUDIT_SCORES } from '../data/universeData';

interface TrustQualityReviewProps {
  currentStage: LangGraphStage;
  benchmarks: BenchmarkSnapshot[];
  improvementCandidates: ImprovementCandidate[];
  onAdvanceStage: () => void;
  onExecuteSimulatedRun: () => void;
  onRollbackCandidate: (candidateId: string, sha256: string) => void;
}

export const TrustQualityReview: React.FC<TrustQualityReviewProps> = ({
  currentStage,
  benchmarks,
  improvementCandidates,
  onAdvanceStage,
  onExecuteSimulatedRun,
  onRollbackCandidate,
}) => {
  const latest = benchmarks[benchmarks.length - 1];
  const trustItems = INITIAL_AUDIT_SCORES.filter((i) => i.track === 'TRUST');
  const qualityItems = INITIAL_AUDIT_SCORES.filter((i) => i.track === 'QUALITY');

  return (
    <section
      aria-label="TRUST und QUALITY Review sowie LangGraph Improvement Loop"
      className="u7-panel u7-glass rounded-2xl border border-slate-400/20 p-4 sm:p-5 space-y-5 text-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-400/15 pb-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
            LangGraph Workflow · Unabhängiges TRUST & QUALITY Audit (0–100)
          </h2>
          <p className="text-slate-300">
            Kritische Sicherheits-, Lizenz- oder Governance-Verstöße werden nicht durch Designbewertungen ausgeglichen. Unbelegte Kriterien bleiben NOT_PROVEN.
          </p>
        </div>
        <span className="font-mono text-[#67E8F9] tabular-nums">
          Läufe: {benchmarks.length}
        </span>
      </div>

      {/* 10-Stage LangGraph Pipeline */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-slate-200">Workflow-Zustand</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onAdvanceStage}
              className="min-h-[44px] rounded-lg border border-[#67E8F9]/40 bg-[#081229] px-3 font-medium text-[#67E8F9]"
            >
              Nächste Stufe
            </button>
            <button
              type="button"
              onClick={onExecuteSimulatedRun}
              className="flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#F9BF21] px-3 font-bold text-[#081229]"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Run abschließen (Simulation)</span>
            </button>
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {LANGGRAPH_STAGE_ORDER.map((st) => {
            const active = st === currentStage;
            return (
              <div
                key={st}
                className={`shrink-0 rounded-lg border px-2.5 py-1.5 font-mono text-[10px] whitespace-nowrap ${
                  active
                    ? 'border-[#F9BF21] bg-[#F9BF21]/15 font-bold text-[#F9BF21]'
                    : 'border-slate-400/15 bg-[#081229] text-slate-400'
                }`}
              >
                {st}
              </div>
            );
          })}
        </div>
      </div>

      {/* EIF Visual Anchor + Independent TRUST (0-100) and QUALITY (0-100) Evaluation Cards */}
      <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3 flex flex-col sm:flex-row items-center gap-4">
        <img
          src="/assets/aistudio/file_00000000112881f4b691c42b6bb05669_1f6aebd1.png"
          alt="CAPITAL-AI EIF Enterprise Intelligence Framework — Govern, Build, Grow, Verify"
          className="h-28 w-44 shrink-0 rounded-lg border border-slate-400/20 object-cover"
        />
        <div className="space-y-1">
          <div className="font-display text-sm font-bold text-[#F9BF21]">
            CAPITAL-AI EIF · Enterprise Intelligence Framework
          </div>
          <p className="text-slate-300 leading-relaxed">
            Verbindendes Steuerungsmodell für <span className="text-[#67E8F9] font-medium">GOVERN · BUILD · GROW · VERIFY</span> über alle 7 Universe-Spektralbahnen hinweg.
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[#F87171]/35 bg-[#081229] p-4 space-y-2.5">
          <div className="flex items-center justify-between border-b border-slate-400/15 pb-2">
            <span className="flex items-center gap-1.5 font-display text-sm font-bold text-[#F87171]">
              <Shield className="h-4 w-4" aria-hidden="true" />
              <span>TRUST Review (Security & Governance)</span>
            </span>
            <span className="font-mono text-[11px] text-[#F9BF21]">HOLD / LOCAL_VERIFIED</span>
          </div>
          <ul className="space-y-2">
            {trustItems.map((item) => (
              <li key={item.criterion} className="border-b border-slate-400/10 pb-1.5 last:border-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-100">{item.criterion}</span>
                  <span className="font-mono font-bold text-[#67E8F9] tabular-nums shrink-0">
                    {item.score !== null ? `${item.score}/100` : item.status}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">{item.note}</div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-[#4ADE80]/35 bg-[#081229] p-4 space-y-2.5">
          <div className="flex items-center justify-between border-b border-slate-400/15 pb-2">
            <span className="flex items-center gap-1.5 font-display text-sm font-bold text-[#4ADE80]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>QUALITY Review (Unabhängiges Audit)</span>
            </span>
            <span className="font-mono text-[11px] text-[#4ADE80]">
              Exec: {latest?.executionScore ?? '—'}
            </span>
          </div>
          <ul className="space-y-2">
            {qualityItems.map((item) => (
              <li key={item.criterion} className="border-b border-slate-400/10 pb-1.5 last:border-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-100">{item.criterion}</span>
                  <span className="font-mono font-bold text-[#4ADE80] tabular-nums shrink-0">
                    {item.score !== null ? `${item.score}/100` : item.status}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">{item.note}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 3-Run VFD Improvement Candidates & SHA Rollback */}
      <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3.5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-400/15 pb-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-semibold text-[#F8FAFC]">
              <GitBranch className="h-4 w-4 text-[#B794F4]" aria-hidden="true" />
              <span>VFD Improvement Loop Kandidaten (RACE3 · Auslösung alle 3 gültigen Läufe)</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Stagnationserkennung + Benchmark-GAP mit SHA-256 Rollback-Schutz unter <code className="text-[#67E8F9]">HOLD_REVIEW_REQUIRED</code>.
            </p>
          </div>
          <img
            src="/assets/aistudio/file_000000002a6082439e9b9100ba616d28_eb2b9d33.png"
            alt="CAPITAL-AI RACE3 #Agentrunner Emblem"
            className="h-14 w-14 shrink-0 rounded-lg border border-[#F9BF21]/40 object-cover"
          />
        </div>
        {improvementCandidates.length === 0 ? (
          <p className="text-slate-400">
            Aktuell {benchmarks.length} Läufe dokumentiert. Schließe noch {3 - (benchmarks.length % 3)} Lauf/Läufe ab, um den nächsten 3-Run-Vergleich mit Benchmark-GAP auszulösen.
          </p>
        ) : (
          <ul className="space-y-2">
            {improvementCandidates.map((cand) => (
              <li
                key={cand.id}
                className="rounded-lg border border-slate-400/15 bg-[#0d1b3a] p-3 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#F9BF21]">
                    Nach Lauf #{cand.triggeredAfterRun} · Benchmark-GAP: {cand.benchmarkGap} Pkt ·{' '}
                    {cand.stagnationDetected ? 'Stagnation erkannt' : 'Fortschritt'}
                  </span>
                  <span className="font-mono text-[10px] text-slate-300">
                    {cand.governanceStatus}
                  </span>
                </div>
                <p className="text-slate-200">{cand.proposedChange}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="font-mono text-[10px] text-slate-400">
                    Vorherige Version: {cand.previousVersionTag} · SHA {cand.previousSha256.slice(0, 14)}…
                  </span>
                  <button
                    type="button"
                    disabled={cand.governanceStatus === 'ROLLED_BACK'}
                    onClick={() => onRollbackCandidate(cand.id, cand.previousSha256)}
                    className="flex min-h-[38px] items-center gap-1 rounded-md border border-[#F87171]/40 px-2.5 text-[11px] font-medium text-[#F87171] disabled:opacity-40"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>SHA-Rollback ausführen</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};
