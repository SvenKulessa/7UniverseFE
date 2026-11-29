import React, { useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, List, Compass, ArrowRight, Users, Shield, Activity } from 'lucide-react';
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
  pippiFound?: boolean;
  onDiscoverPippi?: () => void;
  onOpenStarshipQuest?: () => void;
  onToggleListView?: (isListView: boolean) => void;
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
  pippiFound = false,
  onDiscoverPippi,
  onOpenStarshipQuest,
  onToggleListView,
  onOpenMission,
  onOpenGenesis,
}) => {
  const [zoom, setZoom] = useState<number>(1);
  const [localListMode, setLocalListMode] = useState<boolean>(a11y.textOnlyMap);
  const [nebulaFailed, setNebulaFailed] = useState(false);
  const [stationImgErrors, setStationImgErrors] = useState<Record<string, boolean>>({});
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');

  const effectiveListMode = onToggleListView ? a11y.textOnlyMap : localListMode;
  const activeSectorDef =
    CANONICAL_SECTORS.find((s) => s.id === selectedSector) ?? CANONICAL_SECTORS[0];

  const handleToggleViewMode = () => {
    const next = !effectiveListMode;
    if (onToggleListView) {
      onToggleListView(next);
    } else {
      setLocalListMode(next);
    }
    setLiveAnnouncement(
      next
        ? `Screenreader-Listenansicht aktiviert: ${CANONICAL_SECTORS.length} Sektoren und ${missions.length} Missionen.`
        : 'Grafische Universe-Kartenansicht aktiviert.'
    );
  };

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
      (m) =>
        m.state === 'ACCEPTED' ||
        m.state === 'IN_PROGRESS' ||
        m.state === 'SUBMITTED' ||
        m.state === 'UNDER_REVIEW'
    ).length;
    const sectorEvidence = evidence.filter((e) =>
      sectorMissions.some((m) => m.id === e.missionId)
    );
    const stationUnlocked = completed >= sector.unlockThreshold || active > 0;
    const progressPct =
      sectorMissions.length > 0
        ? Math.round((completed / sectorMissions.length) * 100)
        : 0;
    const loadPct =
      sectorMissions.length > 0
        ? Math.round((active / sectorMissions.length) * 100)
        : 0;
    const loadLevel: 'IDLE' | 'MODERATE' | 'HIGH' =
      active === 0 ? 'IDLE' : loadPct >= 50 || active >= 2 ? 'HIGH' : 'MODERATE';
    const loadLabel =
      loadLevel === 'HIGH'
        ? 'Hohe Auslastung'
        : loadLevel === 'MODERATE'
          ? 'Aktive Auslastung'
          : 'Bereitschaft';
    const activeBars = loadLevel === 'HIGH' ? 3 : loadLevel === 'MODERATE' ? 2 : 0;

    return {
      sectorMissions,
      completed,
      active,
      sectorEvidence,
      stationUnlocked,
      progressPct,
      loadPct,
      loadLevel,
      loadLabel,
      activeBars,
    };
  };

  const activeMetrics = getSectorMetrics(activeSectorDef);

  return (
    <section
      aria-label="Universe 7 Interaktives Spielfeld"
      className="u7-panel u7-glass relative overflow-hidden rounded-2xl border border-slate-400/25"
    >
      {/* Multi-Layered Original CAPITAL-AI Nebula Backdrop */}
      {!nebulaFailed && !a11y.highContrast && (
        <img
          src="/assets/aistudio/file_00000000f39c81f4887c499d2b487dc0_e426dc1d.png"
          alt=""
          aria-hidden="true"
          onError={() => setNebulaFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-65"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(103,232,249,0.06)_0%,rgba(8,18,41,0.52)_62%,rgba(8,18,41,0.92)_100%)]"
      />

      {/* ARIA-Live Announcement for Sector Transitions */}
      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>

      {/* Canonical 7-Color Universe Branding Signature */}
      <div className="relative z-10 h-1.5 w-full u7-spectrum-bar" aria-hidden="true" />

      {/* Top Brand & Control Ribbon */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/20 bg-[#081229]/75 px-4 py-3.5 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <img
            src="/assets/aistudio/capital-ai-avatar-1024x1024_ca86d9dd.png"
            alt="CAPITAL-AI Logo"
            className="h-10 w-10 shrink-0 rounded-lg border border-[#F9BF21]/50 object-cover"
          />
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
            role="switch"
            aria-checked={effectiveListMode}
            aria-label="Zwischen grafischer Universe-Kartenansicht und screenreader-optimierter Listenansicht wechseln"
            onClick={handleToggleViewMode}
            className={`flex min-h-[48px] items-center gap-2.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              effectiveListMode
                ? 'border-[#67E8F9] bg-[#67E8F9]/15 text-[#67E8F9]'
                : 'border-slate-400/35 bg-[#081229]/90 text-slate-200 hover:border-[#67E8F9]/60'
            }`}
          >
            <span className="flex items-center gap-1" aria-hidden="true">
              <Compass className={`h-3.5 w-3.5 ${!effectiveListMode ? 'text-[#F9BF21]' : 'text-slate-400'}`} />
              <span className={!effectiveListMode ? 'text-[#F8FAFC]' : 'text-slate-400'}>Karte</span>
            </span>
            <span
              aria-hidden="true"
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                effectiveListMode
                  ? 'border-[#67E8F9] bg-[#67E8F9]/30'
                  : 'border-slate-400/40 bg-slate-800'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 rounded-full transition-transform ${
                  effectiveListMode
                    ? 'translate-x-4 bg-[#67E8F9]'
                    : 'translate-x-0.5 bg-[#F9BF21]'
                }`}
              />
            </span>
            <span className="flex items-center gap-1" aria-hidden="true">
              <List className={`h-3.5 w-3.5 ${effectiveListMode ? 'text-[#67E8F9]' : 'text-slate-400'}`} />
              <span className={effectiveListMode ? 'text-[#67E8F9]' : 'text-slate-400'}>Listenansicht</span>
            </span>
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="relative z-10 p-4 sm:p-6">
        {effectiveListMode ? (
          <div
            role="region"
            aria-label="Screenreader-optimierte Listenansicht der Sektoren und Missionen"
            className="space-y-4"
          >
            <div className="rounded-xl border border-[#F9BF21]/35 bg-[#081229]/90 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[#F9BF21]">
                  Hero Globe Zero / GENESIS · Aktuelle Stufe: {currentStage}
                </h2>
                <p className="text-xs text-slate-300">
                  Strukturierte Übersicht aller {CANONICAL_SECTORS.length} Universe-7-Sektoren und {missions.length} Missionen für Screenreader und Tastaturnavigation.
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

            <ol className="space-y-3" aria-label="Alle 7 Sektoren mit zugehörigen Missionen">
              {CANONICAL_SECTORS.map((sector, index) => {
                const metrics = getSectorMetrics(sector);
                const isSelected = sector.id === selectedSector;
                return (
                  <li
                    key={sector.id}
                    className={`rounded-xl border p-4 transition-colors ${
                      isSelected
                        ? 'border-[#67E8F9] bg-[#0d1b3a]/95'
                        : 'border-slate-400/25 bg-[#081229]/90'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1">
                        <h3 className="text-sm font-bold text-[#F8FAFC]">
                          <span className="sr-only">Sektor {index + 1} von {CANONICAL_SECTORS.length}: </span>
                          <span className="font-mono" style={{ color: sector.color }}>
                            {sector.name}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span>{sector.stationName}</span>
                        </h3>
                        <p className="text-xs font-medium text-slate-200">{sector.domain}</p>
                        <p className="text-xs text-slate-300">{sector.description}</p>
                        <dl className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[11px] text-slate-300">
                          <div>
                            <dt className="inline text-slate-400">Fortschritt: </dt>
                            <dd className="inline font-mono tabular-nums text-[#F8FAFC]">
                              {metrics.completed} von {metrics.sectorMissions.length} abgeschlossen ({metrics.progressPct}%)
                            </dd>
                          </div>
                          <div>
                            <dt className="inline text-slate-400">Status: </dt>
                            <dd className="inline text-[#F8FAFC]">
                              {metrics.stationUnlocked
                                ? 'Station aktiv'
                                : `Freischaltbar ab ${sector.unlockThreshold} Mission`}
                            </dd>
                          </div>
                          <div>
                            <dt className="inline text-slate-400">Auslastung: </dt>
                            <dd className="inline font-mono tabular-nums text-[#F8FAFC]">
                              {metrics.loadLabel} ({metrics.active} aktiv · {metrics.loadPct}%)
                            </dd>
                          </div>
                          <div>
                            <dt className="inline text-slate-400">Skills: </dt>
                            <dd className="inline text-slate-200">{sector.requiredSkills.join(', ')}</dd>
                          </div>
                        </dl>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSectorPick(sector)}
                        aria-pressed={isSelected}
                        aria-label={`Sektor ${sector.name} (${sector.stationName}) ${isSelected ? 'ausgewählt' : 'auswählen'}`}
                        className={`min-h-[48px] shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                          isSelected
                            ? 'border-[#67E8F9] bg-[#67E8F9]/15 text-[#67E8F9]'
                            : 'border-slate-400/30 bg-[#081229] text-slate-200 hover:border-[#67E8F9]/60'
                        }`}
                      >
                        {isSelected ? 'Sektor aktiv' : 'Sektor wählen'}
                      </button>
                    </div>

                    {/* Semantic nested Mission List for this Sector */}
                    <div className="mt-3 border-t border-slate-400/15 pt-3">
                      <h4 className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                        Missionen in {sector.name} ({metrics.sectorMissions.length})
                      </h4>
                      {metrics.sectorMissions.length === 0 ? (
                        <p className="text-xs text-slate-400">
                          Keine Missionen in diesem Sektor vorhanden.
                        </p>
                      ) : (
                        <ul className="space-y-2" aria-label={`Missionen im Sektor ${sector.name}`}>
                          {metrics.sectorMissions.map((m) => (
                            <li
                              key={m.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-400/15 bg-[#081229]/80 px-3 py-2.5"
                            >
                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                  <span className="font-semibold text-[#F8FAFC]">{m.title}</span>
                                  <span className="font-mono text-[11px] text-[#67E8F9]">
                                    [{m.state}]
                                  </span>
                                  <span className="font-mono text-[11px] text-[#F9BF21] tabular-nums">
                                    {m.awardsRealPoints
                                      ? `${m.rewardType} (${m.rewardPreviewPoints} Demo-Pkt)`
                                      : 'Übung (0 reale Pkt)'}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-300">{m.summary}</p>
                                {m.notice && (
                                  <p className="text-[11px] font-medium text-[#F9BF21]">
                                    Hinweis: {m.notice}
                                  </p>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectSector(sector.id);
                                  onOpenMission(m.id);
                                }}
                                aria-label={`Mission ${m.title} in Sektor ${sector.name} öffnen, aktueller Status ${m.state}`}
                                className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-[#67E8F9]/45 bg-[#0d1b3a] px-3 py-1.5 text-xs font-semibold text-[#67E8F9] hover:bg-[#67E8F9]/15"
                              >
                                <span>Mission öffnen</span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            {/* Screenreader & Keyboard reachable camouflaged Pippi signal in List Mode */}
            {onDiscoverPippi && (
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onDiscoverPippi();
                    setLiveAnnouncement('Getarntes Deep-Space-Signal (Pippi-Avatar) entdeckt! Hinweise und Live Maps freigeschaltet.');
                  }}
                  aria-label="Getarntes Deep-Space-Signal untersuchen (Pippi-Avatar entdecken)"
                  className={
                    pippiFound
                      ? 'flex items-center gap-2 rounded-xl border border-[#4ADE80]/50 bg-[#081229] px-3 py-2 text-xs font-semibold text-[#4ADE80]'
                      : 'u7-pippi-cloaked rounded-full p-1'
                  }
                >
                  <img
                    src="/assets/aistudio/file_00000000c41881f4b5445ff71d6e3781_c5441b43.png"
                    alt="Getarntes Pippi-Avatar-Bild"
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  {pippiFound && <span>Pippi-Signal entdeckt · Aufgaben öffnen</span>}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center relative">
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

                  {/* Animated Energy & Data Signal Paths + AgentRunner Workload Pulse Rings */}
                  {CANONICAL_SECTORS.map((sector) => {
                    const rad = (sector.angleDeg * Math.PI) / 180;
                    const x = 260 + Math.cos(rad) * 192;
                    const y = 260 + Math.sin(rad) * 192;
                    const isSelected = sector.id === selectedSector;
                    const metrics = getSectorMetrics(sector);
                    const pulseClass =
                      !a11y.reducedMotion && metrics.loadLevel === 'HIGH'
                        ? 'u7-sector-pulse-high'
                        : !a11y.reducedMotion && metrics.loadLevel === 'MODERATE'
                          ? 'u7-sector-pulse-moderate'
                          : '';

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
                        {metrics.active > 0 && (
                          <circle
                            cx={x}
                            cy={y}
                            r={metrics.loadLevel === 'HIGH' ? 42 : 35}
                            fill="none"
                            stroke={sector.color}
                            strokeWidth={metrics.loadLevel === 'HIGH' ? 2 : 1.4}
                            strokeOpacity={0.5}
                            style={{ transformOrigin: `${x}px ${y}px` }}
                            className={pulseClass}
                          />
                        )}
                        <circle
                          cx={x}
                          cy={y}
                          r={isSelected ? 36 : 26}
                          fill={sector.color}
                          fillOpacity={
                            metrics.loadLevel === 'HIGH'
                              ? 0.26
                              : isSelected
                                ? 0.22
                                : 0.08
                          }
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

                  const pulseDotClass =
                    !a11y.reducedMotion && metrics.loadLevel === 'HIGH'
                      ? 'u7-sector-pulse-high'
                      : !a11y.reducedMotion && metrics.loadLevel === 'MODERATE'
                        ? 'u7-sector-pulse-moderate'
                        : '';

                  return (
                    <button
                      key={sector.id}
                      type="button"
                      onClick={() => handleSectorPick(sector)}
                      aria-pressed={isSelected}
                      aria-label={`Sektor ${sector.name} – ${sector.stationName}: ${sector.domain}. ${metrics.completed} von ${metrics.sectorMissions.length} Missionen abgeschlossen. ${metrics.active} aktive Missionen (${metrics.loadLabel}, ${metrics.loadPct}% Auslastung).`}
                      style={{
                        left: `${pctX}%`,
                        top: `${pctY}%`,
                        borderColor: isSelected ? sector.color : 'rgba(148,163,184,0.35)',
                        boxShadow: isSelected ? `0 0 22px ${sector.color}33` : undefined,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 flex min-h-[52px] min-w-[112px] sm:min-w-[132px] items-center gap-2 rounded-xl border px-2 py-1.5 backdrop-blur-md transition-transform duration-150 ${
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
                      <div className="text-left min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className="font-mono text-[10px] font-bold tracking-wide whitespace-nowrap"
                            style={{ color: sector.color }}
                          >
                            {sector.name}
                          </span>
                          {/* Subtle Workload Pulse + 3-Bar Utilization Indicator */}
                          <span
                            className="flex items-center gap-0.5 shrink-0"
                            aria-hidden="true"
                            title={`${metrics.loadLabel}: ${metrics.active} aktiv (${metrics.loadPct}%)`}
                          >
                            {metrics.active > 0 && (
                              <span
                                className={`mr-0.5 inline-block h-2 w-2 rounded-full ${pulseDotClass}`}
                                style={{ backgroundColor: sector.color }}
                              />
                            )}
                            {[1, 2, 3].map((bar) => (
                              <span
                                key={bar}
                                className="inline-block w-0.5 rounded-full"
                                style={{
                                  height: `${4 + bar * 2}px`,
                                  backgroundColor:
                                    bar <= metrics.activeBars
                                      ? sector.color
                                      : 'rgba(148,163,184,0.28)',
                                }}
                              />
                            ))}
                          </span>
                        </div>
                        <div className="font-mono text-[10px] text-slate-300 tabular-nums whitespace-nowrap">
                          {metrics.completed}/{metrics.sectorMissions.length} · {metrics.active} akt.
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Invisible / Camouflaged Pippi Avatar inside Deep Space Nebula */}
              {onDiscoverPippi && (
                <button
                  type="button"
                  onClick={() => {
                    onDiscoverPippi();
                    setLiveAnnouncement(
                      'Getarntes Pippi-Signal entdeckt! Hinweise zur nächsten Aufgabe, Live Maps & Schlawiner-Promo freigeschaltet.'
                    );
                  }}
                  aria-label="Getarntes Deep-Space-Signal untersuchen (verstecktes Pippi-Avatar-Bild)"
                  title={
                    pippiFound
                      ? 'Pippi-Signal entdeckt — Sternenpost & Live Maps öffnen'
                      : 'Deep-Space-Anomalie untersuchen'
                  }
                  className={`absolute bottom-2 right-2 z-20 rounded-full focus:outline-none ${
                    pippiFound
                      ? 'flex items-center gap-2 border border-[#4ADE80]/60 bg-[#081229]/95 px-2.5 py-1.5 shadow-xl'
                      : 'u7-pippi-cloaked cursor-pointer p-0.5'
                  }`}
                >
                  <img
                    src="/assets/aistudio/file_00000000c41881f4b5445ff71d6e3781_c5441b43.png"
                    alt="Versteckter Universe 7 Pippi Avatar"
                    className="h-11 w-11 rounded-full object-cover"
                  />
                  {pippiFound && (
                    <span className="font-mono text-[10px] font-bold text-[#4ADE80] pr-1">
                      PIPPI ENTDECKT
                    </span>
                  )}
                </button>
              )}
            </div>

            {/* Post-Discovery Action Ribbon inside Universe Stage */}
            {pippiFound && onOpenStarshipQuest && (
              <div className="mt-2 flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F9A8D4]/45 bg-[#081229]/95 px-4 py-2.5 text-xs">
                <div className="text-slate-200">
                  <span className="font-mono font-bold text-[#F9A8D4]">SIGNAL ENTDECKT:</span>{' '}
                  Hinweise, Live Maps Raumschiff-Versand (1 Lj), Physik-Aufgabe & Promo-Code{' '}
                  <span className="font-mono font-bold text-[#F9BF21]">Schlawiner</span> bereit!
                </div>
                <button
                  type="button"
                  onClick={onOpenStarshipQuest}
                  className="min-h-[40px] rounded-lg bg-[#F9BF21] px-3.5 py-1.5 font-bold text-[#081229] hover:bg-[#F9BF21]/90 whitespace-nowrap"
                >
                  Sternenpost & Live Maps öffnen
                </button>
              </div>
            )}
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

          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <div>
              <span className="flex items-center gap-1.5 font-medium text-slate-400">
                <Activity
                  className={`h-3.5 w-3.5 ${
                    !a11y.reducedMotion && activeMetrics.active > 0
                      ? activeMetrics.loadLevel === 'HIGH'
                        ? 'u7-sector-pulse-high'
                        : 'u7-sector-pulse-moderate'
                      : ''
                  }`}
                  style={{ color: activeMetrics.active > 0 ? activeSectorDef.color : undefined }}
                  aria-hidden="true"
                />
                AgentRunner-Auslastung
              </span>
              <div className="mt-1.5 flex items-center gap-2">
                <div
                  role="meter"
                  aria-label={`AgentRunner-Auslastung im Sektor ${activeSectorDef.name}`}
                  aria-valuenow={activeMetrics.loadPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800"
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(activeMetrics.loadPct, activeMetrics.active > 0 ? 18 : 0)}%`,
                      backgroundColor: activeSectorDef.color,
                    }}
                  />
                </div>
                <span className="font-mono text-[11px] font-semibold text-[#F8FAFC] tabular-nums whitespace-nowrap">
                  {activeMetrics.active} akt. ({activeMetrics.loadPct}%)
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-400">{activeMetrics.loadLabel}</p>
            </div>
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
