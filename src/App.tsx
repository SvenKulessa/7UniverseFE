import React, { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Target,
  MessageSquare,
  Trophy,
  User,
  Sparkles,
  Share2,
  ShieldCheck,
  Sliders,
  Layers,
  Rocket,
  AlertTriangle,
} from 'lucide-react';
import {
  AccessibilityPreferences,
  AgentRunnerProfile,
  BenchmarkSnapshot,
  CheckpointSnapshot,
  EvidenceRecord,
  ImprovementCandidate,
  LangGraphStage,
  MissionItem,
  MissionState,
  PromptDraft,
  RuntimeMode,
  RuntimeStatusState,
  SectorId,
} from './types/agentRace';
import {
  DEFAULT_RUNNER_PROFILE,
  INITIAL_BENCHMARK_HISTORY,
  INITIAL_CHAT_MESSAGES,
  INITIAL_MISSIONS,
  INITIAL_PROMPT_DRAFTS,
} from './data/universeData';
import { GameApiAdapter, buildInitialRuntimeStatus } from './adapters/GameApiAdapter';
import { MockGameAdapter } from './adapters/MockGameAdapter';
import {
  canEnableRuntimeMode,
  canTransitionMissionState,
  computeSha256Hex,
} from './engine/gameSecurity';
import {
  computeExecutionBenchmark,
  computeWeightedBenchmark,
  evaluateThreeRunImprovementLoop,
  getNextLangGraphStage,
} from './engine/langGraphLoop';

import { AgentRunnerHUD } from './components/AgentRunnerHUD';
import { UniverseGameField } from './components/UniverseGameField';
import { MissionExplorer } from './components/MissionExplorer';
import { MissionDetail } from './components/MissionDetail';
import { SkillTree } from './components/SkillTree';
import { AgentAvatarEditor } from './components/AgentAvatarEditor';
import { PromptArena } from './components/PromptArena';
import { MultiplayerChat } from './components/MultiplayerChat';
import { AllianceCenter } from './components/AllianceCenter';
import { Leaderboard } from './components/Leaderboard';
import { EvidenceVault } from './components/EvidenceVault';
import { SocialChallengeArena } from './components/SocialChallengeArena';
import { PrivacyChallenge } from './components/PrivacyChallenge';
import { TrustQualityReview } from './components/TrustQualityReview';
import { CheckpointManager } from './components/CheckpointManager';
import { RuntimeStatus } from './components/RuntimeStatus';
import { RunnerAvatarSvg } from './components/RunnerAvatarSvg';
import { BrandOSCenter } from './components/BrandOSCenter';
import { PippiStarshipMapsQuest } from './components/PippiStarshipMapsQuest';
import { LicensedBadgesShowcase } from './components/LicensedBadgesShowcase';
import { useLiveChatSocket } from './hooks/useLiveChatSocket';

type MobilePrimaryTab = 'UNIVERSE' | 'MISSIONEN' | 'CHAT' | 'RANKING' | 'MEIN_AGENT';
type WorkspacePanel =
  | MobilePrimaryTab
  | 'STARSHIP_MAPS'
  | 'PROMPT_ARENA'
  | 'SOCIAL_PRIVACY'
  | 'TRUST_CHECKPOINTS'
  | 'BRAND_OS';

export function App() {
  const [activeTab, setActiveTab] = useState<WorkspacePanel>('UNIVERSE');
  const [desktopChatOpen, setDesktopChatOpen] = useState<boolean>(false);
  const [runtimeModalOpen, setRuntimeModalOpen] = useState<boolean>(false);

  const [profile, setProfile] = useState<AgentRunnerProfile>(DEFAULT_RUNNER_PROFILE);
  const [selectedSector, setSelectedSector] = useState<SectorId>('RAG');
  const [sectorFilter, setSectorFilter] = useState<SectorId | 'ALL'>('ALL');
  const [missions, setMissions] = useState<MissionItem[]>(INITIAL_MISSIONS);
  const [selectedMissionId, setSelectedMissionId] = useState<string>('digital-trace-001');

  const [evidence, setEvidence] = useState<EvidenceRecord[]>([]);
  const [promptDrafts, setPromptDrafts] = useState<PromptDraft[]>(INITIAL_PROMPT_DRAFTS);

  const [currentStage, setCurrentStage] = useState<LangGraphStage>('MISSION_SELECTION');
  const [benchmarks, setBenchmarks] = useState<BenchmarkSnapshot[]>(INITIAL_BENCHMARK_HISTORY);
  const [improvementCandidates, setImprovementCandidates] = useState<ImprovementCandidate[]>([]);
  const [checkpoints, setCheckpoints] = useState<CheckpointSnapshot[]>([]);

  const [runtime, setRuntime] = useState<RuntimeStatusState>(buildInitialRuntimeStatus);
  const [a11y, setA11y] = useState<AccessibilityPreferences>({
    largeText: false,
    reducedMotion: false,
    highContrast: false,
    textOnlyMap: false,
  });

  const [pippiFound, setPippiFound] = useState<boolean>(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState<boolean>(false);
  const [mapsApiKey, setMapsApiKey] = useState<string>(
    () => (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || ''
  );

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/maps/config')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { apiKey?: string } | null) => {
        if (!cancelled && data?.apiKey) {
          setMapsApiKey(data.apiKey);
        }
      })
      .catch(() => {
        // Fallback relies on Vite env if present
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const [notifications, setNotifications] = useState<
    Array<{ id: string; text: string; timestamp: string; read: boolean }>
  >([
    {
      id: 'init-n1',
      text: 'Universe 7 lokal im DEMO-Modus gestartet. Keine simulierten Live-Spieler aktiv.',
      timestamp: new Date().toISOString(),
      read: false,
    },
  ]);

  const mockAdapter = useMemo(() => new MockGameAdapter(), []);
  const liveAdapter = useMemo(() => new GameApiAdapter(''), []);
  const activeAdapter = runtime.backendReadbackVerified ? liveAdapter : mockAdapter;

  const activeMission = useMemo(
    () => missions.find((m) => m.id === selectedMissionId) ?? missions[0] ?? null,
    [missions, selectedMissionId]
  );

  const pushNotification = (text: string) => {
    setNotifications((prev) => [
      { id: `n-${Date.now()}-${Math.random()}`, text, timestamp: new Date().toISOString(), read: false },
      ...prev.slice(0, 24),
    ]);
  };

  const {
    connectionState: liveChatState,
    messages: chatMessages,
    participants: liveChatParticipants,
    sendLiveMessage,
    reportLiveMessage,
    changeLiveChannel,
  } = useLiveChatSocket({
    runnerId: profile.runnerId,
    pseudonym: profile.pseudonym,
    sector: profile.currentSector,
    fallbackMessages: INITIAL_CHAT_MESSAGES,
    onServerError: (reason) => pushNotification(`Live-Chat: ${reason}`),
  });

  const handleSelectSector = (sector: SectorId) => {
    setSelectedSector(sector);
    setSectorFilter(sector);
    setProfile((p) => ({ ...p, currentSector: sector }));
    const firstInSector = missions.find((m) => m.sector === sector);
    if (firstInSector) {
      setSelectedMissionId(firstInSector.id);
    }
  };

  const handleTransitionMissionState = async (
    missionId: string,
    nextState: MissionState,
    note: string
  ) => {
    const target = missions.find((m) => m.id === missionId);
    if (!target || !canTransitionMissionState(target.state, nextState)) {
      pushNotification(`Zustandswechsel für ${missionId} nicht zulässig.`);
      return;
    }

    const nowIso = new Date().toISOString();
    setMissions((prev) =>
      prev.map((m) =>
        m.id === missionId ? { ...m, state: nextState, updatedAt: nowIso } : m
      )
    );

    if (nextState === 'COMPLETED' || nextState === 'VERIFIED') {
      const hash = await computeSha256Hex(`${missionId}|${profile.runnerId}|${nowIso}|${note}`);
      const newEv: EvidenceRecord = {
        id: `ev-${Date.now()}`,
        missionId,
        runnerId: profile.runnerId,
        ownerId: profile.ownerId,
        kind: 'LOCAL_SIMULATION',
        rewardType: target.rewardType,
        pointsAwarded: 0, // Strictly 0 real points in local mode
        verified: false,
        status: 'DEMO_ONLY',
        hashSha256: hash,
        createdAt: nowIso,
        notes: note,
      };
      setEvidence((prev) => [newEv, ...prev]);
      setProfile((p) => ({
        ...p,
        demoPracticePoints: p.demoPracticePoints + (target.rewardPreviewPoints || 0),
      }));
    }

    pushNotification(`Mission ${missionId}: ${target.state} → ${nextState} (Lokal)`);
  };

  const handleSolveDigitalTrace = async (
    missionId: string,
    selectedSignal: string,
    checkValue: string
  ) => {
    const nowIso = new Date().toISOString();
    const hash = await computeSha256Hex(`${missionId}|${selectedSignal}|${checkValue}|${nowIso}`);
    setMissions((prev) =>
      prev.map((m) =>
        m.id === missionId ? { ...m, state: 'COMPLETED', updatedAt: nowIso } : m
      )
    );
    setEvidence((prev) => [
      {
        id: `ev-trace-${Date.now()}`,
        missionId,
        runnerId: profile.runnerId,
        ownerId: profile.ownerId,
        kind: 'LOCAL_SIMULATION',
        pointsAwarded: 0,
        verified: false,
        status: 'DEMO_ONLY',
        hashSha256: hash,
        createdAt: nowIso,
        notes: `${selectedSignal} Prüfwert ${checkValue} (Übungsmission, 0 reale Punkte)`,
      },
      ...prev,
    ]);
    pushNotification('Mission 001 – Digitale Spur lokal abgeschlossen (0 reale Punkte).');
  };

  const handleDiscoverPippi = async () => {
    if (!pippiFound) {
      setPippiFound(true);
      const nowIso = new Date().toISOString();
      const hash = await computeSha256Hex(`pippi-cloaked-discovery|${profile.runnerId}|${nowIso}`);
      setEvidence((prev) => [
        {
          id: `ev-pippi-found-${Date.now()}`,
          missionId: 'digital-trace-001',
          runnerId: profile.runnerId,
          ownerId: profile.ownerId,
          kind: 'LOCAL_SIMULATION',
          pointsAwarded: 0,
          verified: false,
          status: 'DEMO_ONLY',
          hashSha256: hash,
          createdAt: nowIso,
          notes:
            'Getarntes Pippi-Avatar-Bild im Universe-Spielfeld entdeckt (Fiktive Spielmission) -> Live Maps & SHW7NR-Promo freigeschaltet.',
        },
        ...prev,
      ]);
      pushNotification(
        'Verstecktes Pippi-Bild gefunden! Hinweise, Live Maps (1 Lj Raumschiff-Badge) & Code "SHW7NR" freigeschaltet.'
      );
    }
    setActiveTab('MEIN_AGENT');
  };

  const handleExecuteSimulatedRun = async () => {
    const nextRunIndex = benchmarks.length + 1;
    const prev = benchmarks[benchmarks.length - 1];
    // Deterministic slight progression to demonstrate both improvement and stagnation detection
    const delta = nextRunIndex % 3 === 0 ? 0.4 : 0.6;
    const correctness = Math.min(98, Number(((prev?.correctness ?? 84) + delta).toFixed(1)));
    const instruction = Math.min(98, Number(((prev?.instruction ?? 88) + 0.3).toFixed(1)));
    const efficiency = Math.min(96, Number(((prev?.efficiency ?? 80) + 0.4).toFixed(1)));
    const robustness = Math.min(96, Number(((prev?.robustness ?? 82) + 0.3).toFixed(1)));
    const weightedScore = computeWeightedBenchmark({
      correctness,
      instruction,
      efficiency,
      robustness,
    });
    const executionScore = computeExecutionBenchmark({
      completion: 89,
      security: 94,
      quality: 87,
      efficiency,
    });
    const nowIso = new Date().toISOString();
    const sha256 = await computeSha256Hex(
      `run-${nextRunIndex}|${weightedScore}|${executionScore}|${nowIso}`
    );

    const newSnap: BenchmarkSnapshot = {
      runIndex: nextRunIndex,
      versionTag: `v1.${nextRunIndex}-demo`,
      sha256,
      correctness,
      instruction,
      efficiency,
      robustness,
      weightedScore,
      executionCompletion: 89,
      executionSecurity: 94,
      executionQuality: 87,
      executionEfficiency: efficiency,
      executionScore,
      trustPassed: true,
      qualityPassed: true,
      timestamp: nowIso,
    };

    const nextHistory = [...benchmarks, newSnap];
    setBenchmarks(nextHistory);
    setCurrentStage('CHECKPOINT');

    const candidate = evaluateThreeRunImprovementLoop(nextHistory);
    if (candidate) {
      setImprovementCandidates((c) => [candidate, ...c]);
      pushNotification(
        `3-Run Improvement Loop ausgelöst (Lauf #${nextRunIndex}): GAP ${candidate.benchmarkGap} Pkt (HOLD_REVIEW_REQUIRED).`
      );
    } else {
      pushNotification(`Simulierter LangGraph-Lauf #${nextRunIndex} protokolliert.`);
    }
  };

  const handleRollbackCandidate = (candidateId: string, sha256: string) => {
    setImprovementCandidates((prev) =>
      prev.map((c) =>
        c.id === candidateId ? { ...c, governanceStatus: 'ROLLED_BACK' } : c
      )
    );
    setCurrentStage('RESUME');
    pushNotification(`SHA-gebundener Rollback auf ${sha256.slice(0, 12)}… ausgeführt.`);
  };

  const handleCreateCheckpoint = async (label: string) => {
    const nowIso = new Date().toISOString();
    const missionStates: Record<string, MissionState> = {};
    missions.forEach((m) => {
      missionStates[m.id] = m.state;
    });
    const payload = JSON.stringify({
      label,
      stage: currentStage,
      runnerId: profile.runnerId,
      ownerId: profile.ownerId,
      activeMissionId: selectedMissionId,
      missionStates,
      runCount: benchmarks.length,
    });
    const sha256 = await computeSha256Hex(payload);

    const snap: CheckpointSnapshot = {
      id: `cp-${Date.now()}`,
      label: label.trim() || 'Checkpoint',
      createdAt: nowIso,
      sha256,
      stage: currentStage,
      runnerId: profile.runnerId,
      ownerId: profile.ownerId,
      activeMissionId: selectedMissionId,
      missionStates,
      runCount: benchmarks.length,
      benchmarkHistory: benchmarks,
    };
    setCheckpoints((prev) => [snap, ...prev]);
    pushNotification(`Checkpoint "${snap.label}" erstellt (SHA ${sha256.slice(0, 10)}…).`);
  };

  const handleRestoreCheckpoint = (cp: CheckpointSnapshot) => {
    if (cp.ownerId !== profile.ownerId || cp.runnerId !== profile.runnerId) {
      pushNotification('Abgelehnt: Fremder Checkpoint verletzt Owner-Isolation.');
      return;
    }
    setCurrentStage(cp.stage);
    setSelectedMissionId(cp.activeMissionId);
    setMissions((prev) =>
      prev.map((m) =>
        cp.missionStates[m.id] ? { ...m, state: cp.missionStates[m.id] } : m
      )
    );
    if (cp.benchmarkHistory.length > 0) {
      setBenchmarks(cp.benchmarkHistory);
    }
    pushNotification(`Checkpoint "${cp.label}" wiederhergestellt.`);
  };

  const handleImportCheckpointJson = async (rawJson: string): Promise<boolean> => {
    try {
      const parsed = JSON.parse(rawJson) as CheckpointSnapshot;
      if (!parsed.id || !parsed.sha256 || !parsed.missionStates) {
        pushNotification('Ungültiges Checkpoint-JSON.');
        return false;
      }
      if (parsed.ownerId !== profile.ownerId || parsed.runnerId !== profile.runnerId) {
        pushNotification('Abgelehnt: Checkpoint gehört anderem Besitzer/Runner.');
        return false;
      }
      setCheckpoints((prev) => [parsed, ...prev]);
      handleRestoreCheckpoint(parsed);
      return true;
    } catch {
      pushNotification('Checkpoint-JSON konnte nicht geparst werden.');
      return false;
    }
  };

  const handleSwitchMode = (targetMode: RuntimeMode) => {
    const check = canEnableRuntimeMode(targetMode, runtime.backendReadbackVerified);
    if (!check.allowed) {
      pushNotification(check.reason);
      return;
    }
    setRuntime((r) => ({
      ...r,
      mode: targetMode,
      connectionLabel:
        targetMode === 'VERIFIED_LIVE'
          ? 'VERIFIED_LIVE'
          : targetMode === 'PREVIEW'
            ? 'VORSCHAU (NICHT VERIFIZIERT)'
            : 'LOKALE SIMULATION (DEMO)',
    }));
    pushNotification(`Laufzeitmodus gewechselt auf ${targetMode}.`);
  };

  const handleProbeBackend = async () => {
    const probe = await liveAdapter.probeBackendReadback();
    setRuntime((r) => ({
      ...r,
      backendReachable: probe.reachable,
      backendReadbackVerified: probe.verified,
      lastReadbackAt: probe.verified ? new Date().toISOString() : null,
      mode: probe.verified ? 'VERIFIED_LIVE' : r.mode === 'VERIFIED_LIVE' ? 'DEMO' : r.mode,
    }));
    pushNotification(probe.reason);
  };

  const rootClasses = [
    'min-h-screen bg-[#081229] text-[#F8FAFC] pb-20 lg:pb-10',
    a11y.largeText ? 'u7-large-text' : '',
    a11y.reducedMotion ? 'u7-reduced-motion' : '',
    a11y.highContrast ? 'u7-high-contrast' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`${rootClasses} relative overflow-x-hidden`}>
      {/* Subtle Authentic CAPITAL-AI Nebula Atmospheric Backdrop */}
      {!a11y.highContrast && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 opacity-15"
        >
          <img
            src="/assets/aistudio/file_00000000f39c81f4887c499d2b487dc0_e426dc1d.png"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
      )}

      {/* Skip to content link for keyboard/screenreader */}
      <a
        href="#main-game-stage"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-[#67E8F9] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[#081229]"
      >
        Zum Spielfeld springen
      </a>

      {/* Mandatory Google Maps Demo-Key Quota Exceeded Banner */}
      {mapsQuotaExceeded && (
        <div
          role="alert"
          className="sticky top-0 z-50 border-b border-amber-400/50 bg-amber-950/95 px-4 py-2.5 text-xs text-amber-100 backdrop-blur-md"
        >
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              <span>
                <strong>Google Maps Demo-Schlüssel Kontingent erschöpft:</strong> Das tägliche Demo-Kontingent wurde erreicht.
              </span>
            </div>
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-300 underline hover:text-amber-200"
            >
              Details & eigene API-Schlüssel einrichten
            </a>
          </div>
        </div>
      )}

      {/* Permanent Compact Live HUD */}
      <AgentRunnerHUD
        profile={profile}
        activeMission={activeMission}
        runtime={runtime}
        notifications={notifications}
        onMarkNotificationsRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onOpenRuntimeModal={() => setRuntimeModalOpen((o) => !o)}
        onNavigateProfile={() => setActiveTab('MEIN_AGENT')}
        onNavigateMissions={() => setActiveTab('MISSIONEN')}
        onNavigateChat={() => setActiveTab('CHAT')}
      />

      {/* Desktop Sub-Navigation Bar */}
      <nav
        aria-label="Universe 7 Bereiche"
        className="hidden lg:block border-b border-slate-400/15 bg-[#081229]/90"
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-6 py-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {[
              { id: 'UNIVERSE', label: 'Universe', icon: Compass },
              { id: 'MISSIONEN', label: 'Missionen', icon: Target },
              {
                id: 'STARSHIP_MAPS',
                label: pippiFound ? 'Sternenpost & Maps ★' : 'Sternenpost & Maps',
                icon: Rocket,
              },
              { id: 'PROMPT_ARENA', label: 'Prompt Arena', icon: Sparkles },
              { id: 'SOCIAL_PRIVACY', label: 'Social & Privacy', icon: Share2 },
              { id: 'RANKING', label: 'Ranking & Evidence', icon: Trophy },
              { id: 'TRUST_CHECKPOINTS', label: 'Trust · Quality · Tests', icon: ShieldCheck },
              { id: 'BRAND_OS', label: 'Brand OS', icon: Layers },
              { id: 'MEIN_AGENT', label: 'Mein Agent (Genesis)', icon: User },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id as WorkspacePanel)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#67E8F9]/15 text-[#67E8F9]'
                      : 'text-slate-300 hover:bg-slate-800/60 hover:text-[#F8FAFC]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDesktopChatOpen((o) => !o)}
              aria-pressed={desktopChatOpen}
              className={`flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                desktopChatOpen
                  ? 'border-[#F9BF21] bg-[#F9BF21]/15 text-[#F9BF21]'
                  : 'border-slate-400/25 text-slate-200 hover:border-[#67E8F9]'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{desktopChatOpen ? 'Chat ausblenden' : 'Chat einblenden'}</span>
            </button>

            <button
              type="button"
              onClick={() => setRuntimeModalOpen((o) => !o)}
              aria-pressed={runtimeModalOpen}
              className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-400/25 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-[#67E8F9] whitespace-nowrap"
            >
              <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Modus & A11y</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Container */}
      <main id="main-game-stage" className="relative z-10 mx-auto max-w-[1440px] px-3 py-4 sm:px-6 sm:py-6 space-y-6">
        {/* Runtime / Accessibility Drawer */}
        {runtimeModalOpen && (
          <RuntimeStatus
            runtime={runtime}
            profile={profile}
            a11y={a11y}
            onSwitchMode={handleSwitchMode}
            onProbeBackend={handleProbeBackend}
            onUpdateA11y={setA11y}
            onClose={() => setRuntimeModalOpen(false)}
          />
        )}

        {/* Mobile Quick Utility Strip (Starship Maps / Prompt Arena / Social / Trust / Brand OS) */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
          {[
            {
              id: 'STARSHIP_MAPS',
              label: pippiFound ? 'Sternenpost & Maps ★' : 'Sternenpost & Maps',
            },
            { id: 'PROMPT_ARENA', label: 'Prompt Arena' },
            { id: 'SOCIAL_PRIVACY', label: 'Social & Privacy' },
            { id: 'TRUST_CHECKPOINTS', label: 'Trust · Checkpoints · Tests' },
            { id: 'BRAND_OS', label: 'Brand OS' },
          ].map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveTab(sec.id as WorkspacePanel)}
              className={`min-h-[38px] shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                activeTab === sec.id
                  ? 'border-[#F9BF21] bg-[#F9BF21]/15 text-[#F9BF21]'
                  : 'border-slate-400/20 bg-[#0a1633] text-slate-300'
              }`}
            >
              {sec.label}
            </button>
          ))}
        </div>

        {/* View: UNIVERSE (Desktop 3-Column: Left Missions, Center Galaxy Map, Right AgentRunner & Evidence) */}
        {activeTab === 'UNIVERSE' && (
          <div className="space-y-5">
            <div className="grid gap-5 lg:grid-cols-12 items-start">
              {/* Left Column: Mission Navigation */}
              <div className="lg:col-span-3 order-2 lg:order-1">
                <MissionExplorer
                  missions={missions}
                  selectedMissionId={selectedMissionId}
                  selectedSectorFilter={sectorFilter}
                  onSectorFilterChange={setSectorFilter}
                  onSelectMission={(id) => setSelectedMissionId(id)}
                />
              </div>

              {/* Center Column: Galaxy Map + Selected Mission Detail */}
              <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
                <UniverseGameField
                  selectedSector={selectedSector}
                  onSelectSector={handleSelectSector}
                  missions={missions}
                  evidence={evidence}
                  currentStage={currentStage}
                  a11y={a11y}
                  pippiFound={pippiFound}
                  onDiscoverPippi={handleDiscoverPippi}
                  onOpenStarshipQuest={() => setActiveTab('STARSHIP_MAPS')}
                  onToggleListView={(isListView) =>
                    setA11y((prev) => ({ ...prev, textOnlyMap: isListView }))
                  }
                  onOpenMission={(id) => {
                    setSelectedMissionId(id);
                  }}
                  onOpenGenesis={() => setActiveTab('MEIN_AGENT')}
                />

                {activeMission && (
                  <MissionDetail
                    mission={activeMission}
                    runtimeMode={runtime.mode}
                    onTransitionState={handleTransitionMissionState}
                    onSolveDigitalTrace={handleSolveDigitalTrace}
                  />
                )}
              </div>

            {/* Right Column: AgentRunner & Evidence Panel + Optional Chat */}
            <div className="lg:col-span-3 order-3 space-y-5">
              <section
                aria-label="AgentRunner Kompaktpanel"
                className="u7-panel rounded-2xl border border-slate-400/20 bg-[#0a1633]/90 p-4 space-y-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <RunnerAvatarSvg
                    animalClass={profile.animalClass}
                    avatar={profile.avatar}
                    size={52}
                  />
                  <div className="min-w-0">
                    <div className="truncate font-display text-sm font-bold text-[#F8FAFC]">
                      {profile.pseudonym}
                    </div>
                    <div className="font-mono text-[11px] text-[#67E8F9] capitalize">
                      {profile.animalClass} · {profile.currentSector}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Demo-Übung: {profile.demoPracticePoints} Pkt (0 real)
                    </div>
                  </div>
                </div>
                <div className="border-t border-slate-400/15 pt-2.5 space-y-1">
                  <div className="text-slate-400">Hauptfähigkeit</div>
                  <div className="font-medium text-[#F9BF21]">{profile.primaryAbility}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('MEIN_AGENT')}
                  className="min-h-[42px] w-full rounded-lg border border-[#67E8F9]/40 bg-[#081229] font-semibold text-[#67E8F9] hover:bg-[#67E8F9]/15"
                >
                  Genesis & 1080×1080 PNG öffnen
                </button>
              </section>

              <EvidenceVault evidence={evidence} onNotify={pushNotification} />

              {desktopChatOpen && (
                <MultiplayerChat
                  profile={profile}
                  messages={chatMessages}
                  activeMission={activeMission}
                  runtimeMode={runtime.mode}
                  connectionState={liveChatState}
                  liveParticipants={liveChatParticipants}
                  onSendMessage={sendLiveMessage}
                  onChangeChannel={changeLiveChannel}
                  onReportMessage={reportLiveMessage}
                  onMuteRunner={(rid) =>
                    pushNotification(`Runner ${rid} lokal stummgeschaltet.`)
                  }
                  onNotify={pushNotification}
                />
              )}
            </div>
          </div>

          <LicensedBadgesShowcase
            activeSector={selectedSector}
            onSelectSector={(sector) => handleSelectSector(sector)}
          />
        </div>
        )}

        {/* View: STARSHIP_MAPS (Hidden Pippi Quest + Live Google Maps + 1 Light-Year Physics + SHW7NR Promo) */}
        {activeTab === 'STARSHIP_MAPS' && (
          <PippiStarshipMapsQuest
            pippiFound={pippiFound}
            mapsApiKey={mapsApiKey}
            mapsQuotaExceeded={mapsQuotaExceeded}
            runnerName={profile.pseudonym}
            onFocusUniverseSearch={() => setActiveTab('UNIVERSE')}
            onNotify={pushNotification}
          />
        )}

        {/* View: MISSIONEN */}
        {activeTab === 'MISSIONEN' && (
          <div className="space-y-5">
            <div className="grid gap-5 lg:grid-cols-12 items-start">
              <div className="lg:col-span-5">
                <MissionExplorer
                  missions={missions}
                  selectedMissionId={selectedMissionId}
                  selectedSectorFilter={sectorFilter}
                  onSectorFilterChange={setSectorFilter}
                  onSelectMission={(id) => setSelectedMissionId(id)}
                />
              </div>
              <div className="lg:col-span-7 space-y-5">
                {activeMission && (
                  <MissionDetail
                    mission={activeMission}
                    runtimeMode={runtime.mode}
                    onTransitionState={handleTransitionMissionState}
                    onSolveDigitalTrace={handleSolveDigitalTrace}
                  />
                )}
                <SkillTree
                  profile={profile}
                  completedMissionCount={
                    missions.filter((m) => m.state === 'COMPLETED' || m.state === 'VERIFIED').length
                  }
                />
              </div>
            </div>
          </div>
        )}

        {/* View: CHAT */}
        {activeTab === 'CHAT' && (
          <div className="grid gap-5 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7">
              <MultiplayerChat
                profile={profile}
                messages={chatMessages}
                activeMission={activeMission}
                runtimeMode={runtime.mode}
                connectionState={liveChatState}
                liveParticipants={liveChatParticipants}
                onSendMessage={sendLiveMessage}
                onChangeChannel={changeLiveChannel}
                onReportMessage={reportLiveMessage}
                onMuteRunner={(rid) => pushNotification(`Runner ${rid} lokal stummgeschaltet.`)}
                onNotify={pushNotification}
              />
            </div>
            <div className="lg:col-span-5">
              <AllianceCenter profile={profile} onNotify={pushNotification} />
            </div>
          </div>
        )}

        {/* View: RANKING */}
        {activeTab === 'RANKING' && (
          <div className="space-y-5">
            <Leaderboard
              profile={profile}
              missions={missions}
              benchmarks={benchmarks}
              runtimeMode={runtime.mode}
            />
            <EvidenceVault evidence={evidence} onNotify={pushNotification} />
          </div>
        )}

        {/* View: MEIN AGENT (Genesis) */}
        {activeTab === 'MEIN_AGENT' && (
          <div className="space-y-5">
            {pippiFound && (
              <section aria-label="Digitale Spur – privater Profile Hub" className="rounded-xl border border-cyan-400/40 p-4">
                <h2 className="font-bold">Logo-Generator · SHW7NR</h2>
                <p>Fiktive Mission: lokale Vorschau. Produktive Freischaltung ausschließlich nach serverseitiger SSR-Besitzer- und Berechtigungsprüfung.</p>
                <p>Deep File Protection: Agent-Skill-Uploads benötigen serverseitige Quarantäne, Dateitypprüfung und Sicherheitsprüfung. Upload noch nicht produktiv freigeschaltet.</p>
              </section>
            )}
            <AgentAvatarEditor
              profile={profile}
              runtime={runtime}
              adapter={activeAdapter}
              onUpdateProfile={setProfile}
              onNotify={pushNotification}
            />
            <SkillTree
              profile={profile}
              completedMissionCount={
                missions.filter((m) => m.state === 'COMPLETED' || m.state === 'VERIFIED').length
              }
            />
          </div>
        )}

        {/* View: PROMPT ARENA */}
        {activeTab === 'PROMPT_ARENA' && (
          <PromptArena
            drafts={promptDrafts}
            benchmarks={benchmarks}
            onSaveDraft={(d) => setPromptDrafts((prev) => [d, ...prev])}
            onExportCheckpointPrompt={async () => {
              await handleCreateCheckpoint('Prompt Arena Checkpoint');
              setActiveTab('TRUST_CHECKPOINTS');
            }}
            onNotify={pushNotification}
          />
        )}

        {/* View: SOCIAL & PRIVACY */}
        {activeTab === 'SOCIAL_PRIVACY' && (
          <div className="grid gap-5 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7">
              <SocialChallengeArena
                runnerName={profile.pseudonym}
                onNotify={pushNotification}
              />
            </div>
            <div className="lg:col-span-5">
              <PrivacyChallenge onNotify={pushNotification} />
            </div>
          </div>
        )}

        {/* View: TRUST, QUALITY, CHECKPOINTS & TESTS */}
        {activeTab === 'TRUST_CHECKPOINTS' && (
          <div className="space-y-5">
            <TrustQualityReview
              currentStage={currentStage}
              benchmarks={benchmarks}
              improvementCandidates={improvementCandidates}
              onAdvanceStage={() => setCurrentStage((s) => getNextLangGraphStage(s))}
              onExecuteSimulatedRun={handleExecuteSimulatedRun}
              onRollbackCandidate={handleRollbackCandidate}
            />
            <CheckpointManager
              profile={profile}
              missions={missions}
              checkpoints={checkpoints}
              runtimeMode={runtime.mode}
              currentStage={currentStage}
              onCreateCheckpoint={handleCreateCheckpoint}
              onRestoreCheckpoint={handleRestoreCheckpoint}
              onImportCheckpointJson={handleImportCheckpointJson}
              onNotify={pushNotification}
            />
          </div>
        )}

        {/* View: BRAND OS */}
        {activeTab === 'BRAND_OS' && (
          <BrandOSCenter profile={profile} onNotify={pushNotification} />
        )}

        {/* Optional Desktop Side/Drawer Chat when toggled from non-Universe tabs */}
        {desktopChatOpen && activeTab !== 'UNIVERSE' && activeTab !== 'CHAT' && (
          <div className="hidden lg:block">
            <MultiplayerChat
              profile={profile}
              messages={chatMessages}
              activeMission={activeMission}
              runtimeMode={runtime.mode}
              connectionState={liveChatState}
              liveParticipants={liveChatParticipants}
              onSendMessage={sendLiveMessage}
              onChangeChannel={changeLiveChannel}
              onReportMessage={reportLiveMessage}
              onMuteRunner={(rid) => pushNotification(`Runner ${rid} lokal stummgeschaltet.`)}
              onNotify={pushNotification}
            />
          </div>
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation (5 Canonical Tabs, <= 56px height) */}
      <nav
        aria-label="Mobile Hauptnavigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-400/20 bg-[#081229]/95 backdrop-blur-md lg:hidden pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-14">
          {[
            { id: 'UNIVERSE', label: 'Universe', icon: Compass },
            { id: 'MISSIONEN', label: 'Missionen', icon: Target },
            { id: 'CHAT', label: 'Chat', icon: MessageSquare },
            { id: 'RANKING', label: 'Ranking', icon: Trophy },
            { id: 'MEIN_AGENT', label: 'Mein Agent', icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as MobilePrimaryTab)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[48px] min-w-[48px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                  active ? 'text-[#67E8F9]' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="truncate max-w-full px-1">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
