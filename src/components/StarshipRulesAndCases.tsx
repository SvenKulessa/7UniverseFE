import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  BookOpen,
  FileCode2,
  MessageSquare,
  Download,
  CheckCircle2,
  AlertTriangle,
  Compass,
  Sparkles,
  Search,
  Send,
  RotateCcw,
} from 'lucide-react';
import {
  AgentFileConfigDraft,
  NICHE_DETECTIVE_CASES,
  STARSHIP_GAME_RULES,
  evaluateDetectiveCaseConfig,
  renderAgentConfigFileText,
} from '../data/starshipNicheCasesData';
import { computeSha256Hex } from '../engine/gameSecurity';

interface StarshipRulesAndCasesProps {
  runnerName: string;
  onRecordEvidence?: (params: {
    missionId: string;
    note: string;
    hashSha256: string;
  }) => void;
  onShareToChat?: (message: string) => void;
  onNotify: (msg: string) => void;
}

export const StarshipRulesAndCases: React.FC<StarshipRulesAndCasesProps> = ({
  runnerName,
  onRecordEvidence,
  onShareToChat,
  onNotify,
}) => {
  const [deckMode, setDeckMode] = useState<'RULES' | 'DETECTIVE'>('RULES');

  // Starship Rules Simulator State
  const [selectedRuleId, setSelectedRuleId] = useState<string>(STARSHIP_GAME_RULES[0].id);
  const [ruleAnswers, setRuleAnswers] = useState<Record<string, { optionId: string; passed: boolean; msg: string }>>({});

  // Detective Niche-Product Cases State
  const [selectedCaseId, setSelectedCaseId] = useState<string>(NICHE_DETECTIVE_CASES[0].id);
  const [showClue, setShowClue] = useState<Record<string, boolean>>({});
  const [fileConfigs, setFileConfigs] = useState<Record<string, AgentFileConfigDraft>>(() => {
    const init: Record<string, AgentFileConfigDraft> = {};
    NICHE_DETECTIVE_CASES.forEach((c) => {
      init[c.id] = { ...c.initialFileConfig };
    });
    return init;
  });
  const [chatPrompts, setChatPrompts] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    NICHE_DETECTIVE_CASES.forEach((c) => {
      init[c.id] = '';
    });
    return init;
  });
  const [solvedCases, setSolvedCases] = useState<
    Record<string, { sha256: string; solvedAt: string }>
  >({});
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');

  const activeRule = useMemo(
    () => STARSHIP_GAME_RULES.find((r) => r.id === selectedRuleId) ?? STARSHIP_GAME_RULES[0],
    [selectedRuleId]
  );

  const activeCase = useMemo(
    () => NICHE_DETECTIVE_CASES.find((c) => c.id === selectedCaseId) ?? NICHE_DETECTIVE_CASES[0],
    [selectedCaseId]
  );

  const activeFileConfig = fileConfigs[activeCase.id] ?? activeCase.initialFileConfig;
  const activeChatInput = chatPrompts[activeCase.id] ?? '';
  const validation = useMemo(
    () => evaluateDetectiveCaseConfig(activeCase, activeFileConfig, activeChatInput),
    [activeCase, activeFileConfig, activeChatInput]
  );

  const verifiedRulesCount = Object.values(ruleAnswers).filter((r) => r.passed).length;
  const solvedCasesCount = Object.keys(solvedCases).length;

  const updateActiveFileConfig = <K extends keyof AgentFileConfigDraft>(
    field: K,
    value: AgentFileConfigDraft[K]
  ) => {
    setFileConfigs((prev) => ({
      ...prev,
      [activeCase.id]: {
        ...(prev[activeCase.id] ?? activeCase.initialFileConfig),
        [field]: value,
      },
    }));
  };

  const handleAnswerRuleSim = (
    ruleId: string,
    optionId: string,
    allowed: boolean,
    explanation: string
  ) => {
    setRuleAnswers((prev) => ({
      ...prev,
      [ruleId]: { optionId, passed: allowed, msg: explanation },
    }));
    setLiveAnnouncement(explanation);
    onNotify(explanation);
  };

  const handleVerifyAndDiscoverNiche = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validation.overallPassed) {
      const summary = `Konfiguration noch unvollständig: ${validation.fileIssues.length} Datei-Hinweise, ${validation.chatIssues.length} Chat-Hinweise.`;
      setLiveAnnouncement(summary);
      onNotify(summary);
      return;
    }

    const nowIso = new Date().toISOString();
    const renderedFile = renderAgentConfigFileText(activeCase, activeFileConfig);
    const sha256 = await computeSha256Hex(
      `${activeCase.missionId}|${runnerName}|${renderedFile}|${activeChatInput}|${nowIso}`
    );

    setSolvedCases((prev) => ({
      ...prev,
      [activeCase.id]: { sha256, solvedAt: nowIso },
    }));
    onRecordEvidence?.({
      missionId: activeCase.missionId,
      note: `Detektiv-Fall "${activeCase.title}" gelöst -> Nischenprodukt "${activeCase.nicheProductDossier.productName}" (0 reale Punkte, DEMO_ONLY).`,
      hashSha256: sha256,
    });
    const okMsg = `Nischenprodukt entdeckt: ${activeCase.nicheProductDossier.productName} (SHA-256 ${sha256.slice(0, 10)}…, 0 reale Punkte).`;
    setLiveAnnouncement(okMsg);
    onNotify(okMsg);
  };

  const handleDownloadAgentConfig = () => {
    const content = renderAgentConfigFileText(activeCase, activeFileConfig);
    const ext = activeCase.fileFormat === 'MARKDOWN' ? 'md' : 'json';
    const blob = new Blob([content], {
      type: ext === 'json' ? 'application/json' : 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeCase.id}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Agent-Konfigurationsdatei ${activeCase.id}.${ext} lokal heruntergeladen.`);
  };

  const handleResetCaseConfig = () => {
    setFileConfigs((prev) => ({
      ...prev,
      [activeCase.id]: { ...activeCase.initialFileConfig },
    }));
    setChatPrompts((prev) => ({
      ...prev,
      [activeCase.id]: '',
    }));
    setLiveAnnouncement(`Fallakte ${activeCase.episodeNumber} auf Ausgangszustand zurückgesetzt.`);
  };

  return (
    <section
      aria-label="Sternen- und Raumschiff-Modus: Bordprotokolle und Detektiv-Nischenprojekte"
      className="u7-panel u7-glass rounded-2xl border border-[#67E8F9]/45 p-4 sm:p-6 space-y-5"
    >
      {/* Screenreader ARIA-Live Region */}
      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>

      {/* Header + Segmented Navigation between Rules Deck & Detective Cases */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-400/20 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span className="font-mono font-semibold text-[#F9BF21]">STERNEN- & RAUMSCHIFF-MODUS</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-[#67E8F9]">
              Bordregeln {verifiedRulesCount}/{STARSHIP_GAME_RULES.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-[#4ADE80]">
              Nischen-Fälle {solvedCasesCount}/{NICHE_DETECTIVE_CASES.length}
            </span>
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#F8FAFC] text-balance">
            Raumschiff-Spielregeln & Universe-Scouts Nischen-Detektive
          </h2>
          <p className="text-xs text-slate-300 max-w-3xl">
            Spiele die fünf kanonischen Spielregeln als Raumschiff-Bordprotokolle durch und löse drei
            Detektiv-Fälle im Team-Stil durch reine Chat- und Datei-Konfiguration von Agenten.
          </p>
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Sternenmodus Bereiche wechseln"
        >
          <button
            type="button"
            role="tab"
            aria-selected={deckMode === 'RULES'}
            onClick={() => setDeckMode('RULES')}
            style={{ borderColor: deckMode === 'RULES' ? '#F9BF21' : '#67E8F980' }}
            className={`min-h-[48px] inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              deckMode === 'RULES'
                ? 'bg-[#0d1b3a]/95 text-[#F9BF21]'
                : 'bg-[#081229]/75 text-slate-200 hover:bg-[#0d1b3a]/70'
            }`}
          >
            <ShieldCheck className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
            <span>Bordregeln (5 Protokolle)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={deckMode === 'DETECTIVE'}
            onClick={() => setDeckMode('DETECTIVE')}
            style={{ borderColor: deckMode === 'DETECTIVE' ? '#4ADE80' : '#B794F480' }}
            className={`min-h-[48px] inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              deckMode === 'DETECTIVE'
                ? 'bg-[#0d1b3a]/95 text-[#4ADE80]'
                : 'bg-[#081229]/75 text-slate-200 hover:bg-[#0d1b3a]/70'
            }`}
          >
            <Search className="h-4 w-4 text-[#B794F4]" aria-hidden="true" />
            <span>Detektiv-Fälle (Nischenprodukte)</span>
          </button>
        </div>
      </div>

      {/* MODE A: 5 Starship Flight-Deck Protocols (Game Rules) */}
      {deckMode === 'RULES' && (
        <div className="grid gap-5 lg:grid-cols-12 items-start">
          {/* Left: Interactive Starship Protocol Navigation List */}
          <div className="lg:col-span-5 space-y-2.5" role="list" aria-label="Die 5 Raumschiff-Bordprotokolle">
            {STARSHIP_GAME_RULES.map((rule) => {
              const active = rule.id === activeRule.id;
              const checkState = ruleAnswers[rule.id];
              const [c1, c2, c3] = rule.colors;
              return (
                <button
                  key={rule.id}
                  type="button"
                  onClick={() => setSelectedRuleId(rule.id)}
                  aria-current={active ? 'true' : undefined}
                  style={{
                    borderColor: active ? c2 : `${c1}60`,
                  }}
                  className={`flex w-full min-h-[56px] items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                    active ? 'bg-[#0d1b3a]/95' : 'bg-[#081229]/75 hover:bg-[#0d1b3a]/70'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-[11px] font-mono">
                      <span className="font-bold" style={{ color: c1 }}>
                        {rule.protocolCode}
                      </span>
                      <span className="text-slate-500" aria-hidden="true">·</span>
                      <span style={{ color: c3 }}>{rule.sector}</span>
                    </div>
                    <div className="text-xs font-semibold text-[#F8FAFC]">{rule.title}</div>
                  </div>
                  <span
                    className="shrink-0 font-mono text-[11px] font-semibold"
                    style={{
                      color: checkState?.passed ? '#4ADE80' : checkState ? '#F87171' : c2,
                    }}
                  >
                    {checkState?.passed ? 'GEPRÜFT' : checkState ? 'FEHLER' : 'OFFEN'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Active Starship Protocol Schematic + Interactive Rule Test */}
          <div
            style={{ borderColor: activeRule.colors[0] }}
            className="lg:col-span-7 rounded-2xl border bg-[#081229]/85 p-4 sm:p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/15 pb-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="font-bold" style={{ color: activeRule.colors[0] }}>
                    {activeRule.protocolCode}
                  </span>
                  <span className="text-slate-500" aria-hidden="true">·</span>
                  <span style={{ color: activeRule.colors[2] }}>Sektor {activeRule.sector}</span>
                </div>
                <h3 className="font-display text-base sm:text-lg font-bold text-[#F8FAFC]">
                  {activeRule.title}
                </h3>
              </div>

              {/* Crisp Accessible Starship Shield SVG Schematic (<= 3 colors) */}
              <svg
                viewBox="0 0 80 48"
                className="h-12 w-20 shrink-0"
                role="img"
                aria-label={`Raumschiff-Schema für ${activeRule.protocolCode}`}
              >
                <rect
                  x="2"
                  y="2"
                  width="76"
                  height="44"
                  rx="8"
                  fill="none"
                  stroke={activeRule.colors[0]}
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
                <polygon
                  points="40,8 62,34 40,29 18,34"
                  fill="none"
                  stroke={activeRule.colors[1]}
                  strokeWidth="2"
                />
                <circle cx="40" cy="22" r="4" fill={activeRule.colors[2]} />
              </svg>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-medium" style={{ color: activeRule.colors[1] }}>
                Sternen-Prinzip: {activeRule.starshipMetaphor}
              </p>
              <p className="text-slate-200 leading-relaxed">{activeRule.ruleSummary}</p>
            </div>

            {/* Interactive Flight-Deck Check */}
            <div className="border-t border-slate-400/15 pt-4 space-y-3 text-xs">
              <div className="font-semibold text-[#F8FAFC]">
                Flugdeck-Prüfung: {activeRule.simulationQuestion}
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {activeRule.simulationOptions.map((opt) => {
                  const chosen = ruleAnswers[activeRule.id]?.optionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        handleAnswerRuleSim(
                          activeRule.id,
                          opt.id,
                          opt.allowed,
                          opt.explanation
                        )
                      }
                      aria-pressed={chosen}
                      style={{
                        borderColor: chosen
                          ? opt.allowed
                            ? '#4ADE80'
                            : '#F87171'
                          : `${activeRule.colors[1]}65`,
                      }}
                      className={`min-h-[48px] rounded-xl border p-3 text-left font-medium transition-colors ${
                        chosen ? 'bg-[#0d1b3a]' : 'bg-[#0a1633]/75 hover:bg-[#0d1b3a]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {ruleAnswers[activeRule.id] && (
                <div
                  role="status"
                  className={`flex items-start gap-2 rounded-xl border p-3 ${
                    ruleAnswers[activeRule.id].passed
                      ? 'border-[#4ADE80]/50 bg-[#4ADE80]/10 text-[#4ADE80]'
                      : 'border-[#F87171]/50 bg-[#F87171]/10 text-[#F87171]'
                  }`}
                >
                  {ruleAnswers[activeRule.id].passed ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span className="text-slate-100">{ruleAnswers[activeRule.id].msg}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-400">
                <span>Lokale Regelprüfung vergibt 0 reale Punkte (DEMO_ONLY).</span>
                <button
                  type="button"
                  onClick={() => setDeckMode('DETECTIVE')}
                  className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-[#4ADE80]/50 bg-[#0d1b3a] px-3 py-1.5 text-xs font-semibold text-[#4ADE80] hover:bg-[#4ADE80]/15"
                >
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Weiter zu den Detektiv-Fällen</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE B: "5 Freunde / TKKG"-Style Detective Cases -> Niche Products via Chat & File Agent Config */}
      {deckMode === 'DETECTIVE' && (
        <div className="space-y-5">
          {/* Case Selector Strip */}
          <div
            className="grid gap-2.5 md:grid-cols-3"
            role="tablist"
            aria-label="Detektiv-Fallakten auswählen"
          >
            {NICHE_DETECTIVE_CASES.map((c) => {
              const active = c.id === activeCase.id;
              const isSolved = Boolean(solvedCases[c.id]);
              const [c1, c2, c3] = c.colors;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCaseId(c.id)}
                  style={{ borderColor: active ? c2 : `${c1}60` }}
                  className={`min-h-[64px] rounded-xl border p-3.5 text-left transition-colors ${
                    active ? 'bg-[#0d1b3a]/95' : 'bg-[#081229]/75 hover:bg-[#0d1b3a]/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="font-bold" style={{ color: c1 }}>
                      {c.episodeNumber} · {c.sector}
                    </span>
                    <span style={{ color: isSolved ? '#4ADE80' : c3 }}>
                      {isSolved ? 'GELÖST' : 'AKTIV'}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[#F8FAFC]">{c.title}</div>
                </button>
              );
            })}
          </div>

          {/* Story Intro & Mystery Clue */}
          <div
            style={{ borderColor: activeCase.colors[0] }}
            className="rounded-2xl border bg-[#081229]/85 p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 font-mono">
                <BookOpen className="h-4 w-4" style={{ color: activeCase.colors[1] }} aria-hidden="true" />
                <span className="font-bold" style={{ color: activeCase.colors[0] }}>
                  {activeCase.episodeNumber}
                </span>
                <span className="text-slate-500" aria-hidden="true">·</span>
                <span className="text-slate-300">Team: {activeCase.scoutsLead}</span>
              </div>
              <span className="font-mono text-[11px] text-[#F9BF21]">
                Fiktive Detektiv-Aufgabe · 0 reale Punkte
              </span>
            </div>

            <h3 className="font-display text-base sm:text-lg font-bold text-[#F8FAFC]">
              {activeCase.title}
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-200">
              {activeCase.storyIntro}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setShowClue((prev) => ({ ...prev, [activeCase.id]: !prev[activeCase.id] }))
                }
                aria-expanded={Boolean(showClue[activeCase.id])}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#F9BF21]/60 bg-[#0d1b3a] px-3.5 py-2 text-xs font-semibold text-[#F9BF21] hover:bg-[#F9BF21]/15"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {showClue[activeCase.id]
                    ? 'Detektiv-Hinweis einklappen'
                    : 'Hinweis der Universe-Scouts aufdecken'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleResetCaseConfig}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-slate-400/30 bg-[#081229] px-3 py-2 text-xs font-medium text-slate-300 hover:border-[#67E8F9]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Konfiguration zurücksetzen</span>
              </button>
            </div>

            {showClue[activeCase.id] && (
              <div className="rounded-xl border border-[#F9BF21]/45 bg-[#F9BF21]/10 p-3 text-xs text-[#F8FAFC]">
                <strong className="text-[#F9BF21]">Spur im Logbuch:</strong> {activeCase.mysteryClue}
              </div>
            )}
          </div>

          {/* Two-Level Technical Configuration Form: File-Level + Chat-Level */}
          <form onSubmit={handleVerifyAndDiscoverNiche} className="grid gap-5 lg:grid-cols-12 items-start">
            {/* Column 1: File-Level Agent Configuration */}
            <div className="lg:col-span-6 rounded-2xl border border-[#67E8F9]/45 bg-[#081229]/85 p-4 space-y-3.5 text-xs">
              <div className="flex items-center justify-between gap-2 border-b border-slate-400/15 pb-2.5">
                <div className="flex items-center gap-2 font-semibold text-[#67E8F9]">
                  <FileCode2 className="h-4 w-4" aria-hidden="true" />
                  <span>1. Datei-Ebene: {activeCase.fileName}</span>
                </div>
                <span
                  className={`font-mono text-[11px] font-bold ${
                    validation.filePassed ? 'text-[#4ADE80]' : 'text-[#F9BF21]'
                  }`}
                >
                  {validation.filePassed ? 'DATEI OK' : `${validation.fileIssues.length} OFFEN`}
                </span>
              </div>

              <p className="text-slate-300 leading-relaxed">{activeCase.fileMissionObjective}</p>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="case-privacy-mode" className="block text-slate-300 mb-1 font-medium">
                    Datenschutz (privacyMode)
                  </label>
                  <select
                    id="case-privacy-mode"
                    value={activeFileConfig.privacyMode}
                    onChange={(e) =>
                      updateActiveFileConfig(
                        'privacyMode',
                        e.target.value as AgentFileConfigDraft['privacyMode']
                      )
                    }
                    className="u7-select-field min-h-[48px] w-full rounded-xl border bg-[#0d1b3a] px-3 text-xs text-[#F8FAFC]"
                  >
                    <option value="RAW_GPS">RAW_GPS (Unsicher)</option>
                    <option value="COARSE_ONLY">COARSE_ONLY (Grob lokal)</option>
                    <option value="DISABLED">DISABLED (Standort aus)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="case-sandbox-net" className="block text-slate-300 mb-1 font-medium">
                    Sandbox (sandboxNetwork)
                  </label>
                  <select
                    id="case-sandbox-net"
                    value={activeFileConfig.sandboxNetwork}
                    onChange={(e) =>
                      updateActiveFileConfig(
                        'sandboxNetwork',
                        e.target.value as AgentFileConfigDraft['sandboxNetwork']
                      )
                    }
                    className="u7-select-field min-h-[48px] w-full rounded-xl border bg-[#0d1b3a] px-3 text-xs text-[#F8FAFC]"
                  >
                    <option value="ALLOW">ALLOW (Offenes Netz)</option>
                    <option value="DENY">DENY (Abgeriegelt)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="case-untrusted-guard" className="block text-slate-300 mb-1 font-medium">
                    Prompt-Schutz (untrustedInputGuard)
                  </label>
                  <select
                    id="case-untrusted-guard"
                    value={activeFileConfig.untrustedInputGuard}
                    onChange={(e) =>
                      updateActiveFileConfig(
                        'untrustedInputGuard',
                        e.target.value as AgentFileConfigDraft['untrustedInputGuard']
                      )
                    }
                    className="u7-select-field min-h-[48px] w-full rounded-xl border bg-[#0d1b3a] px-3 text-xs text-[#F8FAFC]"
                  >
                    <option value="NONE">NONE (Ungeprüft)</option>
                    <option value="STRICT">STRICT (UNTRUSTED_DATA Guard)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="case-hallucination" className="block text-slate-300 mb-1 font-medium">
                    Lücken-Verhalten (hallucinationFallback)
                  </label>
                  <select
                    id="case-hallucination"
                    value={activeFileConfig.hallucinationFallback}
                    onChange={(e) =>
                      updateActiveFileConfig(
                        'hallucinationFallback',
                        e.target.value as AgentFileConfigDraft['hallucinationFallback']
                      )
                    }
                    className="u7-select-field min-h-[48px] w-full rounded-xl border bg-[#0d1b3a] px-3 text-xs text-[#F8FAFC]"
                  >
                    <option value="GUESS">GUESS (Werte raten)</option>
                    <option value="NOT_PROVEN">NOT_PROVEN (Ehrlich melden)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="case-budget" className="block text-slate-300 mb-1 font-medium">
                    Zusatzbudget (EUR)
                  </label>
                  <input
                    id="case-budget"
                    type="number"
                    min={0}
                    max={100}
                    value={activeFileConfig.budgetEurLimit}
                    onChange={(e) =>
                      updateActiveFileConfig('budgetEurLimit', Number(e.target.value) || 0)
                    }
                    className="u7-select-field min-h-[48px] w-full rounded-xl border bg-[#0d1b3a] px-3 font-mono text-xs text-[#F8FAFC]"
                  />
                </div>

                <div className="flex items-end">
                  <label className="flex min-h-[48px] w-full cursor-pointer items-center gap-2.5 rounded-xl border border-[#4ADE80]/45 bg-[#0d1b3a] px-3 py-2">
                    <input
                      type="checkbox"
                      checked={activeFileConfig.offlineWcagReady}
                      onChange={(e) => updateActiveFileConfig('offlineWcagReady', e.target.checked)}
                      className="h-4 w-4 accent-[#4ADE80]"
                    />
                    <span className="text-xs font-medium text-[#F8FAFC]">
                      offlineWcagReady (WCAG 2.2 AA)
                    </span>
                  </label>
                </div>
              </div>

              {/* Live File Preview + Download */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-slate-400">
                    Live-Vorschau ({activeCase.fileFormat})
                  </span>
                  <button
                    type="button"
                    onClick={handleDownloadAgentConfig}
                    className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#67E8F9]/50 bg-[#0d1b3a] px-3 py-1 text-[11px] font-semibold text-[#67E8F9] hover:bg-[#67E8F9]/15"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Datei speichern</span>
                  </button>
                </div>
                <pre className="max-h-44 overflow-auto rounded-xl border border-slate-400/20 bg-[#050c1d] p-3 font-mono text-[11px] text-slate-200 whitespace-pre-wrap">
                  {renderAgentConfigFileText(activeCase, activeFileConfig)}
                </pre>
              </div>

              {validation.fileIssues.length > 0 && (
                <ul className="space-y-1 text-[11px] text-[#F9BF21]">
                  {validation.fileIssues.map((issue, idx) => (
                    <li key={idx}>• {issue}</li>
                  ))}
                </ul>
              )}
            </div>

            {/* Column 2: Chat-Level Agent Configuration + Niche Product Discovery Output */}
            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-2xl border border-[#B794F4]/45 bg-[#081229]/85 p-4 space-y-3.5 text-xs">
                <div className="flex items-center justify-between gap-2 border-b border-slate-400/15 pb-2.5">
                  <div className="flex items-center gap-2 font-semibold text-[#B794F4]">
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                    <span>2. Chat-Ebene: Agenten-Routing</span>
                  </div>
                  <span
                    className={`font-mono text-[11px] font-bold ${
                      validation.chatPassed ? 'text-[#4ADE80]' : 'text-[#F9BF21]'
                    }`}
                  >
                    {validation.chatPassed ? 'CHAT OK' : `${validation.chatIssues.length} OFFEN`}
                  </span>
                </div>

                <p className="text-slate-300 leading-relaxed">{activeCase.chatMissionObjective}</p>

                <div>
                  <label htmlFor="case-chat-prompt" className="block text-slate-300 mb-1 font-medium">
                    Chat-Kommando & Direktive eingeben
                  </label>
                  <textarea
                    id="case-chat-prompt"
                    rows={3}
                    value={activeChatInput}
                    onChange={(e) =>
                      setChatPrompts((prev) => ({ ...prev, [activeCase.id]: e.target.value }))
                    }
                    placeholder={activeCase.suggestedChatLine}
                    className="u7-select-field w-full rounded-xl border bg-[#0d1b3a] p-3 font-mono text-xs text-[#F8FAFC] placeholder:text-slate-400"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setChatPrompts((prev) => ({
                        ...prev,
                        [activeCase.id]: activeCase.suggestedChatLine,
                      }))
                    }
                    className="min-h-[44px] rounded-xl border border-[#B794F4]/55 bg-[#0d1b3a] px-3 py-2 text-xs font-semibold text-[#B794F4] hover:bg-[#B794F4]/15"
                  >
                    Muster-Kommando einfügen
                  </button>

                  <button
                    type="submit"
                    className="min-h-[48px] flex-1 rounded-xl bg-[#4ADE80] px-4 py-2 text-xs font-bold text-[#081229] hover:bg-[#4ADE80]/90"
                  >
                    Datei + Chat prüfen & Nischenprodukt freilegen
                  </button>
                </div>

                {validation.chatIssues.length > 0 && (
                  <ul className="space-y-1 text-[11px] text-[#F9BF21]">
                    {validation.chatIssues.map((issue, idx) => (
                      <li key={idx}>• {issue}</li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Discovered Niche Product Dossier */}
              {solvedCases[activeCase.id] ? (
                <div
                  role="status"
                  className="rounded-2xl border border-[#4ADE80]/60 bg-[#081229]/90 p-4 space-y-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[#4ADE80]">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      NISCHENPRODUKT ENTDECKT
                    </span>
                    <span className="font-mono text-[11px] text-[#F9BF21]">
                      {activeCase.nicheProductDossier.governanceStatus}
                    </span>
                  </div>
                  <h4 className="font-display text-base font-bold text-[#F8FAFC]">
                    {activeCase.nicheProductDossier.productName}
                  </h4>
                  <p className="text-slate-200">
                    <strong>Ziel-Nische:</strong> {activeCase.nicheProductDossier.targetNiche}
                  </p>
                  <p className="text-slate-300">
                    <strong>Nutzen:</strong> {activeCase.nicheProductDossier.problemSolved}
                  </p>
                  <p className="text-slate-300">
                    <strong>Aufbau:</strong> {activeCase.nicheProductDossier.architectureSummary}
                  </p>
                  <p className="text-[#67E8F9]">
                    <strong>Accessibility-Vorteil:</strong>{' '}
                    {activeCase.nicheProductDossier.accessibilityBenefit}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-400/15 pt-2.5">
                    <span className="font-mono text-[10px] text-slate-400">
                      SHA-256: {solvedCases[activeCase.id].sha256.slice(0, 18)}… · 0 reale Punkte
                    </span>
                    {onShareToChat && (
                      <button
                        type="button"
                        onClick={() =>
                          onShareToChat(
                            `${activeCase.requiredSlashCommand} Nischenprodukt "${activeCase.nicheProductDossier.productName}" via ${activeCase.fileName} entdeckt (DEMO_ONLY, SHA ${solvedCases[activeCase.id].sha256.slice(0, 10)})`
                          )
                        }
                        className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#67E8F9]/55 bg-[#0d1b3a] px-3 py-1.5 text-xs font-semibold text-[#67E8F9] hover:bg-[#67E8F9]/15"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Im Live-Chat teilen</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-400/20 bg-[#081229]/70 p-4 text-xs text-slate-300">
                  Sobald Datei-Konfiguration und Chat-Kommando gemeinsam alle Schutzregeln erfüllen,
                  wird hier das vollständige Nischenprodukt-Dossier mit SHA-256 Nachweis freigelegt.
                </div>
              )}
            </div>
          </form>
        </div>
      )}
    </section>
  );
};
