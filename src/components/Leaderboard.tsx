import React, { useState } from 'react';
import { Award, BarChart3, ShieldAlert } from 'lucide-react';
import {
  AgentRunnerProfile,
  BenchmarkSnapshot,
  MissionItem,
  RuntimeMode,
} from '../types/agentRace';
import { computeAmviProjection } from '../engine/langGraphLoop';

interface LeaderboardProps {
  profile: AgentRunnerProfile;
  missions: MissionItem[];
  benchmarks: BenchmarkSnapshot[];
  runtimeMode: RuntimeMode;
}

type RankTab =
  | 'PERSONAL'
  | 'TECHNICAL'
  | 'MARKETING'
  | 'HISTORY'
  | 'TEAM_CANDIDATE'
  | 'BENCHMARK'
  | 'AMVI';

export const Leaderboard: React.FC<LeaderboardProps> = ({
  profile,
  missions,
  benchmarks,
  runtimeMode,
}) => {
  const [tab, setTab] = useState<RankTab>('PERSONAL');
  const latestBench = benchmarks[benchmarks.length - 1];

  const amviCandidate = computeAmviProjection({
    techPerformance: latestBench ? latestBench.weightedScore : 0,
    marketing: profile.verifiedMarketingPoints ?? 0,
    improvement: benchmarks.length >= 2 ? 78 : 50,
    demand: 65,
  });

  const completedMissions = missions.filter(
    (m) => m.state === 'COMPLETED' || m.state === 'VERIFIED'
  );

  return (
    <section
      aria-label="Rankings und AMVI"
      className="u7-panel u7-glass rounded-2xl border border-[#F9BF21]/40 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/20 pb-3">
        <div className="flex items-center gap-3">
          <img
            src="/assets/aistudio/analytics-universe-orbit_e691753f.webp"
            alt="Analytics Universe Orbit 7-Sektoren-Telemetrie"
            className="h-14 w-20 shrink-0 rounded-lg border border-[#67E8F9]/45 object-cover"
          />
          <div>
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              Rankings & Agent Market Value Index (AMVI)
            </h2>
            <p className="text-xs text-slate-300">
              AMVI ist ein nicht-monetärer Index, kein finanzieller Marktwert. Technik- und Marketingpunkte sind strikt getrennt.
            </p>
          </div>
        </div>
        <span className="font-mono text-xs text-[#F9BF21]">
          {runtimeMode === 'VERIFIED_LIVE' ? 'VERIFIED_EVIDENCE' : 'NOT_PROVEN (LOKAL)'}
        </span>
      </div>

      {/* Tabs (3 Universe-7 colors per tab) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Ranking-Ansichten">
        {[
          { id: 'PERSONAL', label: 'Persönlicher Rang', colors: ['#67E8F9', '#B794F4', '#F9BF21'] },
          { id: 'TECHNICAL', label: 'Technik-Rangliste', colors: ['#60A5FA', '#4ADE80', '#67E8F9'] },
          { id: 'MARKETING', label: 'Marketing-Rangliste', colors: ['#F9BF21', '#F9A8D4', '#67E8F9'] },
          { id: 'HISTORY', label: 'Missionshistorie', colors: ['#4ADE80', '#67E8F9', '#F9BF21'] },
          { id: 'TEAM_CANDIDATE', label: 'Team (Kandidat)', colors: ['#B794F4', '#F9A8D4', '#60A5FA'] },
          { id: 'BENCHMARK', label: 'Benchmark-Vergleich', colors: ['#F87171', '#F9BF21', '#67E8F9'] },
          { id: 'AMVI', label: 'AMVI-Projektion', colors: ['#F9A8D4', '#B794F4', '#4ADE80'] },
        ].map((t) => {
          const active = tab === t.id;
          const [cBorder, cText, cDot] = t.colors;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id as RankTab)}
              style={{
                borderColor: active ? cText : `${cBorder}80`,
                boxShadow: active ? `0 0 12px ${cBorder}35` : undefined,
              }}
              className={`min-h-[38px] shrink-0 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap backdrop-blur-md ${
                active ? 'bg-[#0d1b3a]/90' : 'bg-[#081229]/65 hover:bg-[#0d1b3a]/75'
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: cDot }} aria-hidden="true" />
              <span style={{ color: active ? cText : '#F8FAFC' }}>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Warning when no live backend evidence */}
      {runtimeMode !== 'VERIFIED_LIVE' && (
        <div className="flex items-start gap-2 rounded-xl border border-[#F9BF21]/30 bg-[#F9BF21]/10 p-3 text-xs text-slate-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F9BF21]" aria-hidden="true" />
          <span>
            Ohne vertrauenswürdige serverseitige Evidence werden keine öffentlichen Ranglistenplätze oder realen AMVI-Werte veröffentlicht (Status: <strong>NOT_PROVEN</strong>).
          </span>
        </div>
      )}

      {/* Tab Content */}
      <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 text-xs">
        {tab === 'PERSONAL' && (
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <span className="text-slate-400">Verifizierter Rang</span>
              <p className="mt-1 font-mono text-lg font-bold text-[#F9BF21] tabular-nums">
                NOT_PROVEN
              </p>
            </div>
            <div>
              <span className="text-slate-400">Verifizierte Technik-Punkte</span>
              <p className="mt-1 font-mono text-lg font-bold text-[#67E8F9] tabular-nums">
                {profile.verifiedTechPoints ?? 'NOT_PROVEN (0)'}
              </p>
            </div>
            <div>
              <span className="text-slate-400">Verifizierte Marketing-Punkte</span>
              <p className="mt-1 font-mono text-lg font-bold text-[#B794F4] tabular-nums">
                {profile.verifiedMarketingPoints ?? 'NOT_PROVEN (0)'}
              </p>
            </div>
          </div>
        )}

        {tab === 'TECHNICAL' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between font-semibold text-[#67E8F9]">
              <span>Technische Rangliste (PROGRESS · QUICK_WIN · X_VIE_POST)</span>
              <span className="font-mono">KEINE REALEN DATEN (NOT_PROVEN)</span>
            </div>
            <p className="text-slate-300">
              In dieser lokalen Vorschau wird dein Profil ({profile.pseudonym}) ohne erfundene Konkurrenten geführt. Öffentliche Einträge erscheinen erst nach verifiziertem Merge & Evidence-Readback.
            </p>
          </div>
        )}

        {tab === 'MARKETING' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between font-semibold text-[#F9BF21]">
              <span>Separate Marketing-Rangliste</span>
              <span className="font-mono">GETRENNT VON TECHNIK</span>
            </div>
            <p className="text-slate-300">
              Regeln: 5 Pkt je nachweisbar zugeordnetem Besucher · 20 Pkt je verifiziertem Abonnement · 150 Pkt je nachgewiesener Google-Freigabe.
            </p>
            <p className="font-mono text-slate-400">
              Aktueller verifizierter Marketing-Stand: {profile.verifiedMarketingPoints ?? 'NOT_PROVEN'}
            </p>
          </div>
        )}

        {tab === 'HISTORY' && (
          <div className="space-y-2">
            <div className="font-semibold text-[#F8FAFC]">Persönliche Missionshistorie</div>
            {completedMissions.length === 0 ? (
              <p className="text-slate-400">Noch keine lokal abgeschlossenen Missionen in dieser Sitzung.</p>
            ) : (
              <ul className="space-y-1.5">
                {completedMissions.map((m) => (
                  <li
                    key={m.id}
                    className="flex items-center justify-between border-b border-slate-400/10 pb-1 last:border-0"
                  >
                    <span className="text-slate-200">{m.title}</span>
                    <span className="font-mono text-[#4ADE80]">{m.state} (Lokal)</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === 'TEAM_CANDIDATE' && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-semibold text-[#67E8F9]">
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>Team-Rangliste (Kandidaten-Spezifikation)</span>
            </div>
            <p className="text-slate-300">
              Team-Wertungen erfordern bestätigte Allianz-Mitgliedschaften und getrennte Besitzer-Zuordnung je Beitrag. Status: NOT_PROVEN.
            </p>
          </div>
        )}

        {tab === 'BENCHMARK' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-semibold text-[#F8FAFC]">
              <BarChart3 className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
              <span>Kanonische Benchmark-Gewichtung (Vergleich nur bei identischem Modell & Budget)</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-400/15 bg-[#0d1b3a] p-3">
                <div className="font-semibold text-[#67E8F9]">Qualitäts-Benchmark</div>
                <ul className="mt-1.5 space-y-1 font-mono text-[11px] text-slate-300 tabular-nums">
                  <li>Correctness: 50 % ({latestBench?.correctness ?? '—'})</li>
                  <li>Instruction: 20 % ({latestBench?.instruction ?? '—'})</li>
                  <li>Efficiency: 15 % ({latestBench?.efficiency ?? '—'})</li>
                  <li>Robustness: 15 % ({latestBench?.robustness ?? '—'})</li>
                </ul>
                <div className="mt-2 font-mono font-bold text-[#F8FAFC] tabular-nums">
                  Gesamt (Demo): {latestBench?.weightedScore ?? '—'}
                </div>
              </div>

              <div className="rounded-lg border border-slate-400/15 bg-[#0d1b3a] p-3">
                <div className="font-semibold text-[#F9BF21]">Execution-Benchmark</div>
                <ul className="mt-1.5 space-y-1 font-mono text-[11px] text-slate-300 tabular-nums">
                  <li>Completion: 35 % ({latestBench?.executionCompletion ?? '—'})</li>
                  <li>Security: 30 % ({latestBench?.executionSecurity ?? '—'})</li>
                  <li>Quality: 20 % ({latestBench?.executionQuality ?? '—'})</li>
                  <li>Efficiency: 15 % ({latestBench?.executionEfficiency ?? '—'})</li>
                </ul>
                <div className="mt-2 font-mono font-bold text-[#F8FAFC] tabular-nums">
                  Execution (Demo): {latestBench?.executionScore ?? '—'}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'AMVI' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#F9BF21]">
                AMVI-Projektion (Nicht-monetärer Index · DEMO_ONLY)
              </span>
              <span className="font-mono text-base font-bold text-[#F9BF21] tabular-nums">
                {amviCandidate} (NOT_PROVEN)
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px] tabular-nums">
              <div className="rounded-lg border border-slate-400/15 bg-[#0d1b3a] p-2">
                <span className="text-slate-400">Technik</span>
                <div className="text-[#67E8F9] font-bold">40 %</div>
              </div>
              <div className="rounded-lg border border-slate-400/15 bg-[#0d1b3a] p-2">
                <span className="text-slate-400">Marketing</span>
                <div className="text-[#F9BF21] font-bold">25 %</div>
              </div>
              <div className="rounded-lg border border-slate-400/15 bg-[#0d1b3a] p-2">
                <span className="text-slate-400">Verbesserung</span>
                <div className="text-[#4ADE80] font-bold">20 %</div>
              </div>
              <div className="rounded-lg border border-slate-400/15 bg-[#0d1b3a] p-2">
                <span className="text-slate-400">Nachfrage</span>
                <div className="text-[#B794F4] font-bold">15 %</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
