import React, { useMemo, useState } from 'react';
import {
  Dices,
  RotateCcw,
  ShieldCheck,
  ArrowUpCircle,
  ExternalLink,
  List,
  LayoutGrid,
  CheckSquare,
  Square,
  AlertTriangle,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { AgentRunnerProfile, SectorId } from '../types/agentRace';
import {
  MONOPOLY_BOARD_TILES,
  MonopolyBoardState,
  MonopolyTile,
  SOLO_MAINTAINER_RESEARCH_DOSSIER,
  claimAndHardenTile,
  createInitialMonopolyState,
  payHotfixRelease,
  rollMonopolyTurn,
  toggleBoardTileTask,
  upgradeTileAutomation,
} from '../data/monopolyBoardData';
import { DomainPlanetLogo } from './DomainPlanetLogo';

interface SoloMaintainerMonopolyBoardProps {
  profile: AgentRunnerProfile;
  reducedMotion?: boolean;
  onSelectSector: (sector: SectorId) => void;
  onOpenLinkedMission: (missionId: string) => void;
  onRecordBoardEvidence: (title: string, notes: string) => void;
}

function rollSecureD6(): number {
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    const arr = new Uint32Array(1);
    globalThis.crypto.getRandomValues(arr);
    return (arr[0] % 6) + 1;
  }
  return Math.floor(Math.random() * 6) + 1;
}

const MiniDie: React.FC<{ value: number; color: string; label: string }> = ({
  value,
  color,
  label,
}) => (
  <div
    role="img"
    aria-label={`${label}: ${value}`}
    style={{ borderColor: color, color }}
    className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl border-2 bg-[#081229] font-mono text-base sm:text-lg font-extrabold tabular-nums"
  >
    {value}
  </div>
);

export const SoloMaintainerMonopolyBoard: React.FC<SoloMaintainerMonopolyBoardProps> = ({
  profile,
  reducedMotion = false,
  onSelectSector,
  onOpenLinkedMission,
  onRecordBoardEvidence,
}) => {
  const [boardState, setBoardState] = useState<MonopolyBoardState>(() =>
    createInitialMonopolyState()
  );
  const [inspectedIndex, setInspectedIndex] = useState<number>(0);
  const [listMode, setListMode] = useState<boolean>(false);
  const [rolling, setRolling] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showDossier, setShowDossier] = useState<boolean>(false);

  const currentTile = MONOPOLY_BOARD_TILES[boardState.position] ?? MONOPOLY_BOARD_TILES[0];
  const inspectedTile: MonopolyTile =
    MONOPOLY_BOARD_TILES[inspectedIndex] ?? currentTile;

  const domainTileTotal = useMemo(
    () => MONOPOLY_BOARD_TILES.filter((t) => t.kind === 'DOMAIN').length,
    []
  );

  const totalAutomationNodes = useMemo(
    () =>
      Object.values(boardState.automationLevels).reduce((sum, lvl) => sum + lvl, 0),
    [boardState.automationLevels]
  );

  const handleRollTurn = () => {
    const d1 = rollSecureD6();
    const d2 = rollSecureD6();

    if (!reducedMotion) {
      setRolling(true);
      setTimeout(() => setRolling(false), 180);
    }

    const { nextState, landedTile } = rollMonopolyTurn(boardState, d1, d2);
    setBoardState(nextState);
    setInspectedIndex(landedTile.index);
    setFeedback(nextState.turnLog[0] ?? null);

    if (landedTile.sector) {
      onSelectSector(landedTile.sector);
    }
  };

  const handleClaimCurrentTile = () => {
    if (boardState.position !== inspectedTile.index) {
      setFeedback('Du kannst nur das Feld absichern, auf dem deine Spielfigur gerade steht.');
      return;
    }
    const res = claimAndHardenTile(boardState, inspectedTile.index);
    setFeedback(res.reason ?? res.nextState.turnLog[0] ?? null);
    if (res.ok) {
      setBoardState(res.nextState);
      onRecordBoardEvidence(
        `Monopoly-Feld abgesichert: ${inspectedTile.title}`,
        `Solo-Maintainer Challenge (${inspectedTile.sector ?? 'UNIVERSE'}) lokal verifiziert · 0 reale Punkte.`
      );
    }
  };

  const handleUpgradeTile = () => {
    const res = upgradeTileAutomation(boardState, inspectedTile.index);
    setFeedback(res.reason ?? res.nextState.turnLog[0] ?? null);
    if (res.ok) {
      setBoardState(res.nextState);
      onRecordBoardEvidence(
        `CI-Node Stufe ${res.nextState.automationLevels[inspectedTile.index]}/3: ${inspectedTile.shortLabel}`,
        `Automatisierungs-Ausbau im Solo-Maintainer Monopoly-Spielfeld · 0 reale Punkte.`
      );
    }
  };

  const handlePayQuarantine = () => {
    const res = payHotfixRelease(boardState);
    setFeedback(res.reason ?? res.nextState.turnLog[0] ?? null);
    if (res.ok) {
      setBoardState(res.nextState);
    }
  };

  const handleResetGame = () => {
    setBoardState(createInitialMonopolyState());
    setInspectedIndex(0);
    setFeedback('Spielfeld zurückgesetzt. Neustart auf START · Release Zero.');
  };

  const isOwnedInspected = boardState.securedTiles.includes(inspectedTile.index);
  const inspectedLevel = boardState.automationLevels[inspectedTile.index] ?? 0;
  const standingOnInspected = boardState.position === inspectedTile.index;

  return (
    <section
      aria-label="Solo-Maintainer Monopoly-Spielfeld"
      className="u7-panel u7-glass rounded-2xl border border-[#67E8F9]/35 bg-[#0a1633]/85 p-4 sm:p-5 space-y-4"
    >
      {/* Clean Header without pill clutter */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-400/20 pb-3.5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span className="font-semibold text-[#F9BF21]">Monopoly-Modus</span>
            <span aria-hidden="true">·</span>
            <span>Smartphone Solo-Maintainer</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[#4ADE80]">DEMO_ONLY (0 reale Punkte)</span>
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#F8FAFC] text-balance">
            Solo-Maintainer Universe Monopoly
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl">
            Meistere reale Smartphone-Web-App-Hürden (Viewport, Service-Worker, Bundle-Budgets, Security &amp; Bus-Factor-1) Runde um Runde auf dem 16-Felder-Parcours.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowDossier((d) => !d)}
            aria-expanded={showDossier}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#B794F4]/50 bg-[#081229] px-3 py-2 text-xs font-semibold text-[#B794F4] hover:bg-[#B794F4]/15 whitespace-nowrap"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>{showDossier ? 'Recherche ausblenden' : 'Web-Recherche (5 Befunde)'}</span>
          </button>

          <button
            type="button"
            onClick={() => setListMode((v) => !v)}
            aria-pressed={listMode}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#67E8F9]/45 bg-[#081229] px-3 py-2 text-xs font-semibold text-[#67E8F9] hover:bg-[#67E8F9]/15 whitespace-nowrap"
          >
            {listMode ? (
              <>
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                <span>Brett-Ansicht</span>
              </>
            ) : (
              <>
                <List className="h-4 w-4" aria-hidden="true" />
                <span>Daumen-Liste</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleResetGame}
            aria-label="Monopoly-Spielfeld neu starten"
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-400/30 bg-[#081229] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-[#F87171] hover:text-[#F87171] whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Neu starten</span>
          </button>
        </div>
      </div>

      {/* Collapsible Web-Research Findings Summary */}
      {showDossier && (
        <div
          aria-label="Recherchierte Solo-Maintainer Smartphone Herausforderungen"
          className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5 rounded-xl border border-[#B794F4]/35 bg-[#081229]/90 p-3.5"
        >
          {SOLO_MAINTAINER_RESEARCH_DOSSIER.map((item, idx) => (
            <div key={item.id} className="space-y-1 text-xs border-b sm:border-b-0 sm:border-r last:border-0 border-slate-400/15 pb-2 sm:pb-0 sm:pr-2">
              <div className="font-mono text-[11px] font-bold text-[#67E8F9]">
                0{idx + 1}. {item.sector}
              </div>
              <div className="font-semibold text-[#F8FAFC]">{item.title}</div>
              <p className="text-[11px] text-slate-300 leading-snug">{item.finding}</p>
              <p className="text-[11px] text-[#4ADE80] leading-snug">Lösung: {item.mitigation}</p>
            </div>
          ))}
        </div>
      )}

      {/* Compact Top Game Meters (Tabular Numerals, Non-Hue-Only State) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs tabular-nums">
        <div className="rounded-xl border border-slate-400/20 bg-[#081229]/85 px-3 py-2.5">
          <div className="text-slate-400">Demo-Fokus-Credits</div>
          <div className="font-mono text-base font-bold text-[#F9BF21]">
            {boardState.credits} Cr
          </div>
        </div>
        <div className="rounded-xl border border-slate-400/20 bg-[#081229]/85 px-3 py-2.5">
          <div className="text-slate-400">Abgesicherte Felder</div>
          <div className="font-mono text-base font-bold text-[#4ADE80]">
            {boardState.securedTiles.length} / {domainTileTotal}
          </div>
        </div>
        <div className="rounded-xl border border-slate-400/20 bg-[#081229]/85 px-3 py-2.5">
          <div className="text-slate-400">CI-Nodes &amp; Sprint</div>
          <div className="font-mono text-base font-bold text-[#67E8F9]">
            {totalAutomationNodes} Nodes · R.{boardState.round}
          </div>
        </div>
        <div className="rounded-xl border border-slate-400/20 bg-[#081229]/85 px-3 py-2.5">
          <div className="text-slate-400">Betriebsstatus</div>
          <div
            className={`font-mono text-sm font-bold flex items-center gap-1.5 ${
              boardState.inQuarantine ? 'text-[#F87171]' : 'text-[#4ADE80]'
            }`}
          >
            {boardState.inQuarantine ? (
              <>
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>QUARANTÄNE</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>SPIELBEREIT</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Split: Left 5x5 Perimeter Monopoly Board (or Thumb List), Right Tile Inspector & Actions */}
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        {/* Board Area */}
        <div className="lg:col-span-7 space-y-3">
          {!listMode ? (
            <div
              role="region"
              aria-label="Quadratisches Monopoly-Spielfeld mit 16 Feldern"
              className="grid grid-cols-5 grid-rows-5 gap-1.5 sm:gap-2 rounded-2xl border border-slate-400/25 bg-[#060f23]/95 p-2 sm:p-3"
            >
              {/* 16 Perimeter Monopoly Tiles */}
              {MONOPOLY_BOARD_TILES.map((tile) => {
                const isPlayerHere = boardState.position === tile.index;
                const isInspected = inspectedIndex === tile.index;
                const isSecured = boardState.securedTiles.includes(tile.index);
                const level = boardState.automationLevels[tile.index] ?? 0;

                return (
                  <button
                    key={tile.index}
                    type="button"
                    onClick={() => {
                      setInspectedIndex(tile.index);
                      if (tile.sector) onSelectSector(tile.sector);
                    }}
                    style={{
                      gridRowStart: tile.gridRow,
                      gridColumnStart: tile.gridCol,
                      borderColor: isPlayerHere
                        ? '#F9BF21'
                        : isInspected
                          ? tile.color
                          : isSecured
                            ? `${tile.color}99`
                            : 'rgba(148,163,184,0.22)',
                      boxShadow: isPlayerHere
                        ? `0 0 14px ${tile.color}55`
                        : undefined,
                    }}
                    aria-label={`Feld ${tile.index}: ${tile.title}${isPlayerHere ? ' (Aktuelle Position)' : ''}${isSecured ? ` (Abgesichert, Stufe ${level})` : ''}`}
                    className={`relative flex min-h-[60px] sm:min-h-[84px] flex-col justify-between overflow-hidden rounded-xl border-2 bg-[#0b1838]/95 p-1.5 text-left transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#67E8F9] ${
                      isInspected ? 'scale-[1.02]' : 'hover:border-slate-300/60'
                    }`}
                  >
                    {/* Top Monopoly Color Header Bar */}
                    <div
                      className="h-1.5 w-full rounded-full"
                      style={{ backgroundColor: tile.color }}
                      aria-hidden="true"
                    />

                    {/* Middle Label with Domain Planet Logo */}
                    <div className="min-w-0 py-0.5 flex items-center gap-1">
                      {tile.sector && (
                        <DomainPlanetLogo sector={tile.sector} size={18} decorative={true} />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-display text-[10px] sm:text-[11px] font-bold text-[#F8FAFC] leading-tight">
                          {tile.shortLabel}
                        </div>
                        <div
                          className="truncate font-mono text-[9px] sm:text-[10px] tabular-nums"
                          style={{ color: tile.accentColor }}
                        >
                          {tile.kind === 'DOMAIN'
                            ? isSecured
                              ? `CI ${level}/3`
                              : `${tile.claimCost} Cr`
                            : tile.code}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Row: Automation Houses (Squares) + Player Token */}
                    <div className="flex items-center justify-between gap-1 min-h-[14px]">
                      <div className="flex items-center gap-0.5" aria-hidden="true">
                        {isSecured &&
                          [1, 2, 3].map((step) => (
                            <span
                              key={step}
                              className="h-2 w-2 rounded-[2px]"
                              style={{
                                backgroundColor:
                                  step <= level ? '#4ADE80' : 'rgba(148,163,184,0.25)',
                              }}
                            />
                          ))}
                      </div>

                      {isPlayerHere && (
                        <span
                          title={`Spielfigur ${profile.pseudonym}`}
                          className="inline-flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-full border border-white bg-[#F9BF21] font-mono text-[9px] font-black text-[#081229]"
                        >
                          {profile.animalClass.slice(0, 1).toUpperCase()}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}

              {/* Center 3x3 Monopoly Command Arena */}
              <div
                style={{
                  gridRow: '2 / span 3',
                  gridColumn: '2 / span 3',
                }}
                className="flex flex-col items-center justify-center gap-2 sm:gap-3 rounded-2xl border border-[#67E8F9]/30 bg-gradient-to-br from-[#0d1f47]/95 to-[#081229]/95 p-2 sm:p-4 text-center"
              >
                <div className="space-y-0.5">
                  <div className="font-mono text-[10px] sm:text-[11px] font-semibold text-[#67E8F9] truncate max-w-[180px] sm:max-w-none">
                    Feld {currentTile.index}: {currentTile.shortLabel}
                  </div>
                  <div className="hidden sm:block text-xs text-slate-300">
                    {currentTile.title}
                  </div>
                </div>

                {/* Live 2W6 Dice Readout */}
                <div
                  className={`flex items-center justify-center gap-2 ${
                    !reducedMotion && rolling ? 'scale-95 transition-transform' : ''
                  }`}
                >
                  <MiniDie
                    value={boardState.lastDice?.[0] ?? 3}
                    color="#67E8F9"
                    label="Würfel 1"
                  />
                  <MiniDie
                    value={boardState.lastDice?.[1] ?? 4}
                    color="#F9BF21"
                    label="Würfel 2"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-1.5 w-full max-w-[240px]">
                  <button
                    type="button"
                    onClick={handleRollTurn}
                    className="flex min-h-[44px] sm:min-h-[48px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#F9BF21] px-3 py-2 text-xs sm:text-sm font-bold text-[#081229] hover:bg-[#fbcc49] active:scale-[0.98] transition-transform whitespace-nowrap"
                  >
                    <Dices className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Würfeln (2W6)</span>
                  </button>

                  {boardState.inQuarantine && (
                    <button
                      type="button"
                      onClick={handlePayQuarantine}
                      className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-[#F87171] bg-[#081229] px-2.5 py-2 text-[11px] font-bold text-[#F87171] hover:bg-[#F87171]/15 whitespace-nowrap"
                    >
                      Freigeben (100)
                    </button>
                  )}
                </div>

                <p className="hidden sm:block text-[11px] text-slate-400">
                  {boardState.lastDice
                    ? `Letzter Wurf: ${boardState.lastDice[0]} + ${boardState.lastDice[1]} = ${
                        boardState.lastDice[0] + boardState.lastDice[1]
                      }${boardState.lastDice[0] === boardState.lastDice[1] ? ' (Pasch!)' : ''}`
                    : 'Tippe auf „Würfeln“, um zu ziehen.'}
                </p>
              </div>
            </div>
          ) : (
            /* Thumb-Friendly 1-Column List Fallback for Smartphone / Screenreaders */
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#F9BF21]/40 bg-[#081229] p-3">
                <div className="text-xs">
                  <div className="font-bold text-[#F8FAFC]">
                    Aktuell: Feld {currentTile.index} · {currentTile.title}
                  </div>
                  <div className="text-slate-300">
                    {boardState.lastDice
                      ? `Letzter Wurf: ${boardState.lastDice[0]}+${boardState.lastDice[1]}`
                      : 'Bereit für den nächsten Zug'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRollTurn}
                  className="flex min-h-[48px] items-center gap-1.5 rounded-xl bg-[#F9BF21] px-4 py-2 text-xs font-bold text-[#081229] whitespace-nowrap shrink-0"
                >
                  <Dices className="h-4 w-4" aria-hidden="true" />
                  <span>Würfeln</span>
                </button>
              </div>

              <ul className="max-h-[420px] space-y-1.5 overflow-y-auto pr-1" role="list">
                {MONOPOLY_BOARD_TILES.map((tile) => {
                  const isPlayerHere = boardState.position === tile.index;
                  const isSecured = boardState.securedTiles.includes(tile.index);
                  const level = boardState.automationLevels[tile.index] ?? 0;
                  return (
                    <li key={tile.index}>
                      <button
                        type="button"
                        onClick={() => {
                          setInspectedIndex(tile.index);
                          if (tile.sector) onSelectSector(tile.sector);
                        }}
                        style={{
                          borderColor: isPlayerHere ? '#F9BF21' : `${tile.color}55`,
                        }}
                        className="flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl border bg-[#081229]/90 px-3 py-2 text-left text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {tile.sector && (
                            <DomainPlanetLogo sector={tile.sector} size={28} decorative={true} />
                          )}
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-[#F8FAFC]">
                              {tile.index}. {tile.title}
                            </div>
                            <div className="text-[11px] text-slate-300">
                              {tile.sector ?? tile.kind} ·{' '}
                              {isSecured ? `Abgesichert (CI ${level}/3)` : tile.claimCost > 0 ? `${tile.claimCost} Cr` : 'Sonderfeld'}
                            </div>
                          </div>
                        </div>
                        {isPlayerHere && (
                          <span className="font-mono text-[11px] font-bold text-[#F9BF21] shrink-0">
                            HIER
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Immediate Feedback Banner */}
          {feedback && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-[#67E8F9]/40 bg-[#081229]/90 px-3.5 py-2.5 text-xs text-[#F8FAFC]"
            >
              {feedback}
            </div>
          )}
        </div>

        {/* Right Column: Active / Inspected Tile Tasks, Claim & Upgrade Actions, Event Card & Turn Log */}
        <div className="lg:col-span-5 space-y-4">
          <div
            style={{ borderColor: `${inspectedTile.color}88` }}
            className="rounded-2xl border bg-[#081229]/90 p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                {inspectedTile.sector && (
                  <DomainPlanetLogo sector={inspectedTile.sector} size={36} decorative={true} />
                )}
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-300">
                    <span className="font-mono font-bold" style={{ color: inspectedTile.color }}>
                      Feld {inspectedTile.index} · {inspectedTile.sector ?? inspectedTile.kind}
                    </span>
                    {standingOnInspected && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-bold text-[#F9BF21]">Aktuelle Position</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-base font-bold text-[#F8FAFC]">
                    {inspectedTile.title}
                  </h3>
                </div>
              </div>

              {inspectedTile.kind === 'DOMAIN' && (
                <div className="text-right font-mono text-xs tabular-nums shrink-0">
                  <div style={{ color: isOwnedInspected ? '#4ADE80' : '#F9BF21' }} className="font-bold">
                    {isOwnedInspected ? `CI-Stufe ${inspectedLevel}/3` : `${inspectedTile.claimCost} Cr`}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Dividende +{inspectedTile.passDividend + inspectedLevel * 20} Cr
                  </div>
                </div>
              )}
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {inspectedTile.researchProblem}
            </p>

            {/* Interactive Developer Task Checklist */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-200">
                Solo-Maintainer Aufgaben für dieses Feld:
              </div>
              {inspectedTile.tasks.map((taskText, idx) => {
                const checked = Boolean(
                  boardState.completedTasks[`${inspectedTile.index}:${idx}`]
                );
                return (
                  <button
                    key={taskText}
                    type="button"
                    onClick={() =>
                      setBoardState((prev) =>
                        toggleBoardTileTask(prev, inspectedTile.index, idx)
                      )
                    }
                    className="flex min-h-[44px] w-full items-start gap-2.5 rounded-xl border border-slate-400/20 bg-[#0d1b3a]/70 p-2.5 text-left text-xs hover:border-[#67E8F9]/50"
                  >
                    {checked ? (
                      <CheckSquare className="h-4 w-4 shrink-0 text-[#4ADE80] mt-0.5" aria-hidden="true" />
                    ) : (
                      <Square className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" aria-hidden="true" />
                    )}
                    <span className={checked ? 'text-[#4ADE80]' : 'text-slate-200'}>
                      {taskText}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Action Buttons (Claim / Upgrade / Linked Mission) */}
            <div className="flex flex-wrap gap-2 pt-1">
              {inspectedTile.kind === 'DOMAIN' && !isOwnedInspected && (
                <button
                  type="button"
                  onClick={handleClaimCurrentTile}
                  disabled={!standingOnInspected}
                  className={`flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold whitespace-nowrap ${
                    standingOnInspected
                      ? 'bg-[#4ADE80] text-[#081229] hover:bg-[#6ee79c]'
                      : 'border border-slate-500/30 bg-slate-900/60 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {standingOnInspected
                      ? `Feld absichern (${inspectedTile.claimCost} Cr)`
                      : 'Erst darauf landen'}
                  </span>
                </button>
              )}

              {inspectedTile.kind === 'DOMAIN' && isOwnedInspected && inspectedLevel < 3 && (
                <button
                  type="button"
                  onClick={handleUpgradeTile}
                  className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#4ADE80] bg-[#4ADE80]/15 px-3 py-2 text-xs font-bold text-[#4ADE80] hover:bg-[#4ADE80]/25 whitespace-nowrap"
                >
                  <ArrowUpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>CI-Node +1 ({inspectedTile.upgradeCost} Cr)</span>
                </button>
              )}

              {inspectedTile.linkedMissionId && (
                <button
                  type="button"
                  onClick={() => onOpenLinkedMission(inspectedTile.linkedMissionId!)}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#67E8F9]/55 bg-[#0d1b3a] px-3 py-2 text-xs font-semibold text-[#67E8F9] hover:bg-[#67E8F9]/15 whitespace-nowrap"
                >
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Mission öffnen</span>
                </button>
              )}
            </div>
          </div>

          {/* Latest Drawn Event / Community Card */}
          {boardState.lastCard && (
            <div className="rounded-2xl border border-[#F9BF21]/45 bg-[#081229]/90 p-3.5 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-bold text-[#F9BF21]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {boardState.lastCard.deck === 'EVENT'
                      ? 'Ereigniskarte'
                      : 'Community-Karte'}
                  </span>
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  {boardState.lastCard.researchSource}
                </span>
              </div>
              <div className="font-semibold text-[#F8FAFC]">{boardState.lastCard.title}</div>
              <p className="text-slate-300">{boardState.lastCard.effectText}</p>
            </div>
          )}

          {/* Compact Turn Log */}
          <div className="rounded-2xl border border-slate-400/20 bg-[#081229]/80 p-3.5 space-y-2 text-xs">
            <div className="font-semibold text-slate-200">Runden-Protokoll</div>
            <ul className="space-y-1 text-[11px] text-slate-300 max-h-36 overflow-y-auto" role="list">
              {boardState.turnLog.map((entry, idx) => (
                <li key={`${idx}-${entry.slice(0, 12)}`} className="border-b border-slate-400/10 pb-1 last:border-0">
                  {entry}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
