import React, { useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, List, Compass, ArrowRight, Users, Shield } from 'lucide-react';
import {
  AccessibilityPreferences,
  EvidenceRecord,
  LangGraphStage,
  MissionItem,
  SectorDefinition,
  SectorId,
} from '../types/agentRace';
import { CANONICAL_SECTORS } from '../data/universeData';
import { GenesisStation } from './GenesisStation';

interface UniverseGameFieldProps {
  selectedSector: SectorId;
  onSelectSector: (sector: SectorId) => void;
  missions: MissionItem[];
  evidence: EvidenceRecord[];
  currentStage: LangGraphStage;
  a11y: AccessibilityPreferences;
  onOpenMission: (missionId: string) => void;
  onOpenGenesis: () => void;
}

export const UniverseGameField: React.FC<UniverseGameFieldProps> = ({
  selectedSector,
  onSelectSector,
  missions,
  evidence,
  currentStage,
  a11y,
  onOpenMission,
  onOpenGenesis,
}) => {
  const [zoom, setZoom] = useState<number>(1);
  const [listMode, setListMode] = useState<boolean>(a11y.textOnlyMap);
  const [nebulaFailed, setNebulaFailed] = useState(false);
  const [stationImgErrors, setStationImgErrors] = useState<Record<string, boolean>>({});
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');

  const effectiveListMode = listMode || a11y.textOnlyMap;
  const activeSectorDef =
    CANONICAL_SECTORS.find((s) => s.id === selectedSector) ?? CANONICAL_SECTORS[0];

  const handleSectorPick = (sector: SectorDefinition) => {
    onSelectSector(sector.id);
    setLiveAnnouncement(
      `Sektor ${sector.name}, Station ${sector.stationName} ausgewählt.`
    );
  };

  const getSectorMetrics = (sector: SectorDefinition) => {
    const sectorMissions = missions.filter((m) => m.sector === sector.id);
    const completed = sectorMissions.filter(
      (m) => m.state === 'COMPLETED' || m.state === 'VERIFIED'
    ).length;
    const active = sectorMissions.filter(
      (m) => m.state === 'ACCEPTED' || m.state === 'IN_PROGRESS' || m.state === 'SUBMITTED'
    ).length;
    const sectorEvidence = evidence.filter((e) =>
      sectorMissions.some((m) => m.id === e.missionId)
    );
    const stationUnlocked = completed >= sector.unlockThreshold || active > 0;
    const progressPct =
      sectorMissions.length > 0
        ? Math.round((completed / sectorMissions.length) * 100)
        : 0;

    return {
      sectorMissions,
      completed,
      active,
      sectorEvidence,
      stationUnlocked,
      progressPct,
    };
  };

  const activeMetrics = getSectorMetrics(activeSectorDef);

  return (
    <section
      aria-label="Universe 7 Interaktives Spielfeld"
      className="u7-panel u7-glass relative overflow-hidden rounded-2xl border border-slate-400/25"
    >
      {/* Multi-Layered Deep-Space Nebula Backdrop */}
      {!nebulaFailed && !a11y.highContrast && (
        <img
          src="/src/assets/images/u7_galactic_nebula_deep_1795893699734.jpg"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setNebulaFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(103,232,249,0.08)_0%,rgba(8,18,41,0.58)_65%,rgba(8,18,41,0.92)_100%)]"
      />

      {/* ARIA-Live Announcement for Sector Transitions */}
      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>

      {/* Top Brand & Control Ribbon */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/20 bg-[#081229]/75 px-4 py-3.5 backdrop-blur-md">
        <div>
          <div className="font-mono text-[11px] font-semibold tracking-wider text-[#F9BF21]">
            CAPITAL-AI · GAME COCKPIT
          </div>
          <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#F8FAFC] text-balance">
            AGENTRUNNER – UNIVERSE 7
          </h1>
          <p className="text-xs text-slate-300">
            CREATE. CONNECT. COMPETE. EVOLVE. · Sieben Farben. Unzählige Agenten. Eine gemeinsame Mission.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!effectiveListMode && (
            <div className="flex items-center rounded-xl border border-slate-400/25 bg-[#081229]/90 p-0.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
                aria-label="Spielfeld verkleinern"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-200 hover:bg-slate-700/50"
              >
                <ZoomOut className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="px-2 font-mono text-xs text-slate-300 tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
                aria-label="Spielfeld vergrößern"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-200 hover:bg-slate-700/50"
              >
                <ZoomIn className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                aria-label="Zoom zurücksetzen"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-200 hover:bg-slate-700/50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setListMode((prev) => !prev)}
            aria-pressed={effectiveListMode}
            className="flex min-h-[48px] items-center gap-1.5 rounded-xl border border-[#67E8F9]/45 bg-[#081229]/90 px-3.5 py-2 text-xs font-semibold text-[#67E8F9] transition-colors hover:bg-[#67E8F9]/15 whitespace-nowrap shrink-0"
          >
            {effectiveListMode ? (
              <>
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Galaxie-Ansicht</span>
              </>
            ) : (
              <>
                <List className="h-4 w-4" aria-hidden="true" />
                <span>Listenansicht</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="relative z-10 p-4 sm:p-6">
        {effectiveListMode ? (
          <div className="space-y-3" role="list" aria-label="Barrierefreie Sektor-Listenansicht">
            <div className="rounded-xl border border-[#F9BF21]/35 bg-[#081229]/85 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#F9BF21]">
                  Hero Globe Zero / GENESIS · Stufe: {currentStage}
                </p>
                <p className="text-xs text-slate-300">
                  Zentrale Navigations- und Missionszentrale für alle 7 Universe-7-Sektoren.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenGenesis}
                className="min-h-[48px] rounded-xl bg-[#F9BF21] px-4 py-2 text-xs font-bold text-[#081229] hover:bg-[#F9BF21]/90 whitespace-nowrap"
              >
                Genesis öffnen
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {CANONICAL_SECTORS.map((sector) => {
                const metrics = getSectorMetrics(sector);
                const isSelected = sector.id === selectedSector;
                return (
                  <button
                    key={sector.id}
                    type="button"
                    onClick={() => handleSectorPick(sector)}
                    aria-pressed={isSelected}
                    className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors min-h-[96px] ${
                      isSelected
                        ? 'border-[#67E8F9] bg-[#0d1b3a]/95'
                        : 'border-slate-400/20 bg-[#081229]/85 hover:border-slate-300/45'
                    }`}
                  >
                    {!stationImgErrors[sector.id] && (
                      <img
                        src={sector.stationImageUrl}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setStationImgErrors((prev) => ({ ...prev, [sector.id]: true }))
                        }
                        className="h-14 w-14 shrink-0 rounded-lg border border-slate-400/25 object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="font-mono text-xs font-bold"
                          style={{ color: sector.color }}
                        >
                          {sector.name}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                          {metrics.completed}/{metrics.sectorMissions.length}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs font-semibold text-[#F8FAFC]">
                        {sector.stationName}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-400">
                        {sector.domain}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            {/* Multi-layer Orbital Holographic Map */}
            <div className="relative flex w-full max-w-[720px] items-center justify-center overflow-hidden py-3">
              <div
                className="relative aspect-square w-full max-w-[560px] transition-transform duration-200"
                style={{ transform: `scale(${zoom})` }}
              >
                <svg
                  viewBox="0 0 520 520"
                  className="h-full w-full"
                  role="img"
                  aria-label="Holografisches Universe-7-Netzwerk mit Hero Globe Zero im Zentrum und sieben Raumstationen"
                >
                  <defs>
                    <radialGradient id="u7-core-halo" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#67E8F9" stopOpacity="0.24" />
                      <stop offset="45%" stopColor="#F9BF21" stopOpacity="0.08" />
                      <stop offset="75%" stopColor="#60A5FA" stopOpacity="0.04" />
                      <stop offset="100%" stopColor="#081229" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  <circle cx="260" cy="260" r="240" fill="url(#u7-core-halo)" />

                  {/* Outer Sector Orbit Ring & Inner Telemetry Ring */}
                  <circle
                    cx="260"
                    cy="260"
                    r="192"
                    fill="none"
                    stroke="#67E8F9"
                    strokeOpacity="0.28"
                    strokeWidth="1.2"
                    strokeDasharray="6 6"
                  />
                  <circle
                    cx="260"
                    cy="260"
                    r="128"
                    fill="none"
                    stroke="#F9BF21"
                    strokeOpacity="0.24"
                    strokeWidth="1"
                  />

                  {/* Animated Energy & Data Signal Paths from Center to 7 Stations */}
                  {CANONICAL_SECTORS.map((sector) => {
                    const rad = (sector.angleDeg * Math.PI) / 180;
                    const x = 260 + Math.cos(rad) * 192;
                    const y = 260 + Math.sin(rad) * 192;
                    const isSelected = sector.id === selectedSector;

                    return (
                      <g key={sector.id}>
                        <line
                          x1="260"
                          y1="260"
                          x2={x}
                          y2={y}
                          stroke={sector.color}
                          strokeOpacity={isSelected ? 0.35 : 0.16}
                          strokeWidth={isSelected ? 3 : 1.5}
                        />
                        <line
                          x1="260"
                          y1="260"
                          x2={x}
                          y2={y}
                          stroke={sector.color}
                          strokeOpacity={isSelected ? 0.95 : 0.48}
                          strokeWidth={isSelected ? 2 : 1.1}
                          className={a11y.reducedMotion ? '' : 'u7-signal-flow'}
                        />
                        <circle
                          cx={x}
                          cy={y}
                          r={isSelected ? 36 : 26}
                          fill={sector.color}
                          fillOpacity={isSelected ? 0.22 : 0.08}
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Central Hero Globe Zero / GENESIS */}
                <div className="pointer-events-auto absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                  <GenesisStation
                    currentStage={currentStage}
                    completedCount={
                      missions.filter((m) => m.state === 'COMPLETED' || m.state === 'VERIFIED')
                        .length
                    }
                    reducedMotion={a11y.reducedMotion}
                    onSelectGenesis={onOpenGenesis}
                  />
                </div>

                {/* 7 Realistic Orbital Sector Stations (>= 48x48px interactive targets) */}
                {CANONICAL_SECTORS.map((sector) => {
                  const rad = (sector.angleDeg * Math.PI) / 180;
                  const pctX = 50 + Math.cos(rad) * 36.9;
                  const pctY = 50 + Math.sin(rad) * 36.9;
                  const isSelected = sector.id === selectedSector;
                  const metrics = getSectorMetrics(sector);

                  return (
                    <button
                      key={sector.id}
                      type="button"
                      onClick={() => handleSectorPick(sector)}
                      aria-pressed={isSelected}
                      aria-label={`Sektor ${sector.name} – ${sector.stationName}: ${sector.domain}. ${metrics.completed} von ${metrics.sectorMissions.length} Missionen abgeschlossen.`}
                      style={{
                        left: `${pctX}%`,
                        top: `${pctY}%`,
                        borderColor: isSelected ? sector.color : 'rgba(148,163,184,0.35)',
                        boxShadow: isSelected ? `0 0 22px ${sector.color}33` : undefined,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 flex min-h-[52px] min-w-[104px] sm:min-w-[122px] items-center gap-2 rounded-xl border px-2 py-1.5 backdrop-blur-md transition-transform duration-150 ${
                        isSelected
                          ? 'scale-105 bg-[#081229]/95'
                          : 'bg-[#081229]/85 hover:scale-105'
                      }`}
                    >
                      {!stationImgErrors[sector.id] ? (
                        <img
                          src={sector.stationImageUrl}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setStationImgErrors((prev) => ({ ...prev, [sector.id]: true }))
                          }
                          className="h-8 w-8 shrink-0 rounded-full border object-cover"
                          style={{ borderColor: sector.color }}
                        />
                      ) : (
                        <span
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: sector.color }}
                          aria-hidden="true"
                        />
                      )}
                      <div className="text-left min-w-0">
                        <div
                          className="font-mono text-[10px] font-bold tracking-wide whitespace-nowrap"
                          style={{ color: sector.color }}
                        >
                          {sector.name}
                        </div>
                        <div className="font-mono text-[10px] text-slate-300 tabular-nums whitespace-nowrap">
                          {metrics.completed}/{metrics.sectorMissions.length} · {metrics.progressPct}%
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Active Sector Visual Station Dossier */}
        <div className="mt-4 rounded-2xl border border-slate-400/25 bg-[#081229]/85 p-4 backdrop-blur-md">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-b border-slate-400/15 pb-4">
            {!stationImgErrors[activeSectorDef.id] && (
              <img
                src={activeSectorDef.stationImageUrl}
                alt={`3D-Ansicht der Raumstation ${activeSectorDef.stationName}`}
                referrerPolicy="no-referrer"
                onError={() =>
                  setStationImgErrors((prev) => ({ ...prev, [activeSectorDef.id]: true }))
                }
                className="h-24 w-24 shrink-0 rounded-xl border object-cover"
                style={{ borderColor: activeSectorDef.color }}
              />
            )}

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="font-mono text-xs font-bold"
                  style={{ color: activeSectorDef.color }}
                >
                  {activeSectorDef.name}
                </span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span className="font-mono text-xs text-[#F9BF21]">
                  {activeSectorDef.stationName}
                </span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span className="text-[11px] text-slate-400">
                  {activeMetrics.stationUnlocked
                    ? 'Station aktiv'
                    : `Freischaltbar ab ${activeSectorDef.unlockThreshold} Mission`}
                </span>
              </div>
              <h2 className="mt-1 font-display text-base font-bold text-[#F8FAFC]">
                {activeSectorDef.domain}
              </h2>
              <p className="mt-1 text-xs text-slate-300 max-w-2xl">
                {activeSectorDef.description}
              </p>
            </div>
          </div>

          <div className="mt-3 grid gap-4 sm:grid-cols-3 text-xs">
            <div>
              <span className="block font-medium text-slate-400">Skill-Anforderungen</span>
              <p className="mt-1 text-slate-200">
                {activeSectorDef.requiredSkills.join(' · ')}
              </p>
            </div>
            <div>
              <span className="flex items-center gap-1 font-medium text-slate-400">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                Kooperation
              </span>
              <p className="mt-1 text-slate-200">{activeSectorDef.coopSummary}</p>
            </div>
            <div>
              <span className="flex items-center gap-1 font-medium text-slate-400">
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                Evidence & Aktivität
              </span>
              <p className="mt-1 font-mono text-slate-200 tabular-nums">
                {activeMetrics.sectorEvidence.length} Nachweise · {activeMetrics.completed} abgeschlossen
              </p>
            </div>
          </div>

          {/* Sector Missions Quick Jump */}
          <div className="mt-4 flex flex-wrap gap-2">
            {activeMetrics.sectorMissions.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onOpenMission(m.id)}
                className="flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-400/25 bg-[#0d1b3a]/90 px-3.5 py-2 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#67E8F9]/70"
              >
                <span className="truncate max-w-[220px]">{m.title}</span>
                <span className="font-mono text-[11px] text-[#67E8F9]">{m.state}</span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
