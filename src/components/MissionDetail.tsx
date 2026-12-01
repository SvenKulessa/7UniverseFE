import React, { useState } from 'react';
import { CheckCircle2, Lock, AlertTriangle, Play, Send, ShieldCheck, Compass } from 'lucide-react';
import { MissionItem, MissionState, RuntimeMode } from '../types/agentRace';
import { canTransitionMissionState } from '../engine/gameSecurity';
import { CANONICAL_SECTORS } from '../data/universeData';

interface MissionDetailProps {
  mission: MissionItem;
  runtimeMode: RuntimeMode;
  onTransitionState: (missionId: string, nextState: MissionState, note: string) => void;
  onSolveDigitalTrace: (missionId: string, selectedSignal: string, checkValue: string) => void;
  onOpenStarshipMode?: () => void;
}

export const MissionDetail: React.FC<MissionDetailProps> = ({
  mission,
  runtimeMode,
  onTransitionState,
  onSolveDigitalTrace,
  onOpenStarshipMode,
}) => {
  const [selectedSignal, setSelectedSignal] = useState<'A' | 'B' | 'C'>('B');
  const [checkValueInput, setCheckValueInput] = useState('');
  const [puzzleFeedback, setPuzzleFeedback] = useState<string | null>(null);
  const [submissionNote, setSubmissionNote] = useState('');

  const sector = CANONICAL_SECTORS.find((s) => s.id === mission.sector);

  const nextActionMap: Array<{
    target: MissionState;
    label: string;
    requiresBackendForReal: boolean;
  }> = [
    { target: 'ACCEPTED', label: 'Mission annehmen (Lokal)', requiresBackendForReal: false },
    { target: 'IN_PROGRESS', label: 'Bearbeitung starten', requiresBackendForReal: false },
    { target: 'SUBMITTED', label: 'Evidence einreichen (Vorschau)', requiresBackendForReal: true },
    { target: 'UNDER_REVIEW', label: 'TRUST/QUALITY Review starten', requiresBackendForReal: true },
    { target: 'VERIFIED', label: 'Verifizieren (Simulation)', requiresBackendForReal: true },
    { target: 'COMPLETED', label: 'Abschließen (Lokal)', requiresBackendForReal: true },
  ];

  const availableActions = nextActionMap.filter((a) =>
    canTransitionMissionState(mission.state, a.target)
  );

  const handlePuzzleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = checkValueInput.trim();
    if (selectedSignal === 'B' && trimmed === '7') {
      setPuzzleFeedback(
        'Bestätigt: Signal B trägt den eindeutigen Prüfwert 7. Lokale Übungsmission gelöst (0 reale Punkte).'
      );
      onSolveDigitalTrace(mission.id, 'Signal B', trimmed);
    } else {
      setPuzzleFeedback(
        'Prüfwert nicht bestätigt. Untersuche Signal A, B und C erneut auf den bestätigten Prüfwert.'
      );
    }
  };

  return (
    <section
      aria-label={`Missionsdetails: ${mission.title}`}
      className="u7-panel rounded-2xl border border-slate-400/20 bg-[#0a1633]/90 p-4 sm:p-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-400/15 pb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-mono font-bold" style={{ color: sector?.color ?? '#67E8F9' }}>
              {mission.sector}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{mission.id}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[#F9BF21]">{mission.state}</span>
          </div>
          <h2 className="mt-1 font-display text-lg font-bold text-[#F8FAFC] text-balance">
            {mission.title}
          </h2>
        </div>

        <div className="text-right text-xs">
          <div className="font-mono text-slate-300 tabular-nums">
            {mission.rewardType
              ? `${mission.rewardType} (${mission.rewardPreviewPoints} Pkt Vertragswert)`
              : 'Übungsmission · 0 reale Punkte'}
          </div>
          <div className="text-[11px] text-slate-400">
            {runtimeMode === 'VERIFIED_LIVE'
              ? 'Backend-Verifikation aktiv'
              : 'Lokal: Keine Vergabe echter Punkte'}
          </div>
        </div>
      </div>

      {/* Mandatory Fiction / Governance Notice */}
      {mission.notice && (
        <div
          role="note"
          className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#F9BF21]/35 bg-[#F9BF21]/10 p-3 text-xs text-[#F8FAFC]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F9BF21]" aria-hidden="true" />
          <span>{mission.notice}</span>
        </div>
      )}

      <p className="mt-3 text-sm leading-relaxed text-slate-200">{mission.summary}</p>

      {/* Canonical Startmission digital-trace-001 Interactive Puzzle */}
      {mission.id === 'digital-trace-001' && (
        <div className="mt-4 rounded-xl border border-[#67E8F9]/35 bg-[#081229] p-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <img
              src="/assets/aistudio/file_00000000c41881f4b5445ff71d6e3781_c5441b43.png"
              alt="Universe 7 Fiktive Spielmission Emblem"
              className="h-24 w-24 shrink-0 rounded-full border border-[#67E8F9]/40 object-cover"
            />
            <div>
              <h3 className="font-display text-sm font-bold text-[#67E8F9]">
                Interaktive Rätselansicht – Signal-Triangulation
              </h3>
              <p className="mt-1 text-xs text-slate-300">
                Hinweis: Fiktive Spielmission – keine reale Vermisstenmeldung. Vergibt lokal keine realen Punkte.
              </p>
              <p className="mt-1 text-[11px] text-[#F9A8D4]">
                Bonus-Spur: Ein weiteres getarntes Pippi-Signal ist im äußeren Deep-Space-Quadranten unten rechts auf der Universe-7-Karte verborgen.
              </p>
            </div>
          </div>

          <div className="mt-3 space-y-2">
            {mission.hints?.map((hint, idx) => {
              const code = idx === 0 ? 'A' : idx === 1 ? 'B' : 'C';
              const isPicked = selectedSignal === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setSelectedSignal(code as 'A' | 'B' | 'C')}
                  aria-pressed={isPicked}
                  className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left text-xs transition-colors min-h-[44px] ${
                    isPicked
                      ? 'border-[#67E8F9] bg-[#0d1b3a] text-[#F8FAFC]'
                      : 'border-slate-400/20 bg-[#0a1633] text-slate-300 hover:border-slate-300/40'
                  }`}
                >
                  <span className="font-mono font-bold text-[#67E8F9]">[{code}]</span>
                  <span>{hint}</span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handlePuzzleSubmit} className="mt-3 flex flex-wrap items-end gap-2">
            <div className="flex-1 min-w-[160px]">
              <label
                htmlFor="trace-check-input"
                className="block text-xs font-medium text-slate-300"
              >
                Bestätigten Prüfwert eingeben (Signal {selectedSignal} gewählt)
              </label>
              <input
                id="trace-check-input"
                type="text"
                value={checkValueInput}
                onChange={(e) => setCheckValueInput(e.target.value)}
                placeholder="z. B. 7"
                className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-400/30 bg-[#0d1b3a] px-3 font-mono text-sm text-[#F8FAFC]"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] rounded-lg bg-[#67E8F9] px-4 py-2 text-xs font-bold text-[#081229] hover:bg-[#67E8F9]/90 whitespace-nowrap"
            >
              Prüfwert testen
            </button>
          </form>

          {puzzleFeedback && (
            <p className="mt-2.5 text-xs font-medium text-[#4ADE80]" role="status">
              {puzzleFeedback}
            </p>
          )}
        </div>
      )}

      {/* Niche Detective Quests Quick Launch to Sternen- & Raumschiff-Modus */}
      {mission.id.startsWith('niche-scout-') && onOpenStarshipMode && (
        <div className="mt-4 rounded-xl border border-[#F9BF21]/40 bg-[#081229] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="font-display text-sm font-bold text-[#F9BF21]">
              Detektiv-Fall im Sternen- &amp; Raumschiff-Modus lösen
            </h3>
            <p className="mt-1 text-xs text-slate-300">
              Entdecke und härte dieses Nischenprodukt per File-Config und Chat-Befehl im 5-Scouts-Werkbank-Deck (0 reale Punkte · DEMO_ONLY).
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenStarshipMode}
            className="min-h-[48px] shrink-0 inline-flex items-center justify-center gap-2 rounded-xl border border-[#67E8F9]/60 bg-[#0d1b3a] px-4 py-2 text-xs font-bold text-[#67E8F9] hover:bg-[#67E8F9]/15 whitespace-nowrap"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Im Sternen- &amp; Detektiv-Modus konfigurieren</span>
          </button>
        </div>
      )}

      {/* Skills & Evidence Checklist */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 text-xs">
        <div className="rounded-xl border border-slate-400/15 bg-[#081229]/75 p-3">
          <span className="font-semibold text-slate-300">Geforderte Skills</span>
          <p className="mt-1.5 text-slate-200">{mission.skills.join(' · ')}</p>
          <p className="mt-2 text-slate-400">
            Kooperation: {mission.coopAllowed ? 'Freiwillige Team-Kooperation erlaubt' : 'Einzel-Runner'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-400/15 bg-[#081229]/75 p-3">
          <span className="font-semibold text-slate-300">Evidence-Anforderungen</span>
          <ul className="mt-1.5 space-y-1 text-slate-200">
            {mission.evidenceRequirements.map((req, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4ADE80]" aria-hidden="true" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Interactive Local State Machine Controls */}
      <div className="mt-4 border-t border-slate-400/15 pt-4">
        <label htmlFor="mission-evidence-note" className="block text-xs font-medium text-slate-300">
          Lokale Arbeitsnotiz / Evidence-Referenz
        </label>
        <input
          id="mission-evidence-note"
          type="text"
          value={submissionNote}
          onChange={(e) => setSubmissionNote(e.target.value)}
          placeholder="Optionaler Vermerk zum lokalen Durchlauf…"
          className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-400/25 bg-[#081229] px-3 text-xs text-[#F8FAFC] placeholder:text-slate-400"
        />

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {availableActions.length === 0 ? (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>
                Status {mission.state}: Für produktive Übergänge ist ein autorisiertes Backend-Readback erforderlich.
              </span>
            </div>
          ) : (
            availableActions.map((act) => (
              <button
                key={act.target}
                type="button"
                onClick={() =>
                  onTransitionState(
                    mission.id,
                    act.target,
                    submissionNote.trim() || `Statuswechsel → ${act.target}`
                  )
                }
                className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#67E8F9]/40 bg-[#0d1b3a] px-3.5 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#67E8F9] hover:bg-[#67E8F9]/15 whitespace-nowrap"
              >
                {act.target === 'IN_PROGRESS' ? (
                  <Play className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
                ) : act.target === 'SUBMITTED' ? (
                  <Send className="h-3.5 w-3.5 text-[#F9BF21]" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                )}
                <span>{act.label}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </section>
  );
};
