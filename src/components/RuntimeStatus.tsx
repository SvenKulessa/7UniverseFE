import React, { useState } from 'react';
import { Server, Eye, ShieldAlert, Accessibility, X } from 'lucide-react';
import {
  AccessibilityPreferences,
  AgentRunnerProfile,
  RuntimeMode,
  RuntimeStatusState,
} from '../types/agentRace';
import { RunnerAvatarSvg } from './RunnerAvatarSvg';

interface RuntimeStatusProps {
  runtime: RuntimeStatusState;
  profile: AgentRunnerProfile;
  a11y: AccessibilityPreferences;
  onSwitchMode: (mode: RuntimeMode) => void;
  onProbeBackend: () => Promise<void>;
  onUpdateA11y: (next: AccessibilityPreferences) => void;
  onClose?: () => void;
}

export const RuntimeStatus: React.FC<RuntimeStatusProps> = ({
  runtime,
  profile,
  a11y,
  onSwitchMode,
  onProbeBackend,
  onUpdateA11y,
  onClose,
}) => {
  const [probing, setProbing] = useState(false);

  const handleProbe = async () => {
    setProbing(true);
    try {
      await onProbeBackend();
    } finally {
      setProbing(false);
    }
  };

  return (
    <section
      aria-label="Laufzeitmodus, Barrierefreiheit und MCP HUD Vorschau"
      className="u7-panel rounded-2xl border border-slate-400/25 bg-[#0a1633] p-4 sm:p-5 space-y-5 text-xs"
    >
      <div className="flex items-start justify-between gap-2 border-b border-slate-400/15 pb-3">
        <div>
          <h2 className="font-display text-base font-bold text-[#F8FAFC]">
            Laufzeitmodus & Barrierefreiheit
          </h2>
          <p className="text-slate-300">
            Umschaltung zwischen DEMO, PREVIEW und VERIFIED_LIVE. VERIFIED_LIVE bleibt Fail-Closed bis ein Backend-Readback vorliegt.
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Panel schließen"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-400/25 text-slate-200 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Mode Selector */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-3 gap-2">
          {(['DEMO', 'PREVIEW', 'VERIFIED_LIVE'] as RuntimeMode[]).map((m) => {
            const active = runtime.mode === m;
            const locked = m === 'VERIFIED_LIVE' && !runtime.backendReadbackVerified;
            return (
              <button
                key={m}
                type="button"
                onClick={() => onSwitchMode(m)}
                aria-pressed={active}
                className={`min-h-[44px] rounded-xl border px-3 py-2 font-mono text-xs font-bold transition-colors ${
                  active
                    ? 'border-[#67E8F9] bg-[#67E8F9]/15 text-[#67E8F9]'
                    : locked
                      ? 'border-[#F87171]/30 bg-[#081229] text-slate-400'
                      : 'border-slate-400/20 bg-[#081229] text-slate-200'
                }`}
              >
                {m}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-400/15 bg-[#081229] p-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 font-semibold text-[#F8FAFC]">
              <Server className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
              <span>Adapter: {runtime.backendReadbackVerified ? 'GameApiAdapter' : 'MockGameAdapter (Fail-Closed)'}</span>
            </div>
            <div className="text-[11px] text-slate-400">
              Endpunkte: /api/agent-race/mission, /tasks, /status, /dashboard · Cap-Referenz: {runtime.guestCapacityCap}
            </div>
          </div>
          <button
            type="button"
            disabled={probing}
            onClick={handleProbe}
            className="min-h-[44px] rounded-lg border border-[#F9BF21]/50 px-3.5 py-2 font-semibold text-[#F9BF21] hover:bg-[#F9BF21]/10"
          >
            {probing ? 'Prüfe…' : 'Backend-Readback prüfen'}
          </button>
        </div>

        {!runtime.backendReadbackVerified && (
          <div className="flex items-start gap-2 text-[11px] text-[#F9BF21]">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              VERIFIED_LIVE gesperrt (NOT_PROVEN). CORS und SameSite/HttpOnly-Schutz bleiben unverändert aktiv.
            </span>
          </div>
        )}
      </div>

      {/* Accessibility Preferences */}
      <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3.5 space-y-2.5">
        <div className="flex items-center gap-2 font-semibold text-[#67E8F9]">
          <Accessibility className="h-4 w-4" aria-hidden="true" />
          <span>Barrierefreiheit (WCAG 2.2 AA · Zoom · Reduced Motion)</span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            { key: 'largeText', label: 'Große Schrift (112,5 %)' },
            { key: 'reducedMotion', label: 'Bewegung reduzieren (Reduced Motion)' },
            { key: 'highContrast', label: 'Hoher Kontrast (Forced Colors Hilfe)' },
            { key: 'textOnlyMap', label: 'Text-Listenansicht statt Galaxie-SVG' },
          ].map((opt) => (
            <label
              key={opt.key}
              className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-lg border border-slate-400/20 bg-[#0d1b3a] px-3 py-2"
            >
              <input
                type="checkbox"
                checked={a11y[opt.key as keyof AccessibilityPreferences]}
                onChange={(e) =>
                  onUpdateA11y({ ...a11y, [opt.key]: e.target.checked })
                }
                className="h-5 w-5 accent-[#67E8F9]"
              />
              <span className="text-slate-100">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Reusable MCP App HUD Preview Card (Section 17) */}
      <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3.5 space-y-2">
        <div className="flex items-center gap-2 font-semibold text-[#F8FAFC]">
          <Eye className="h-4 w-4 text-[#B794F4]" aria-hidden="true" />
          <span>Wiederverwendbare MCP Apps HUD-Vorschau (Offizielle ChatGPT-Oberflächen)</span>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-400/20 bg-[#0d1b3a] p-3">
          <div className="flex items-center gap-3 min-w-0">
            <RunnerAvatarSvg
              animalClass={profile.animalClass}
              avatar={profile.avatar}
              size={40}
            />
            <div className="min-w-0">
              <div className="truncate font-semibold text-[#F8FAFC]">
                {profile.pseudonym} · #Agentrunner
              </div>
              <div className="font-mono text-[11px] text-slate-400">
                Mission: digital-trace-001 · Punkte: {profile.verifiedTechPoints ?? 'NOT_PROVEN'}
              </div>
            </div>
          </div>
          <div className="text-right font-mono text-[10px] text-slate-400 shrink-0">
            <div>Aktiv: —</div>
            <div>Readback: {runtime.lastReadbackAt ? 'OK' : 'NOT_PROVEN'}</div>
          </div>
        </div>
      </div>
    </section>
  );
};
