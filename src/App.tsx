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
  Wallet,
  GitBranch,
  LayoutGrid,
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
import { DeepFileSkillNotice } from './components/DeepFileSkillNotice';
import { MarketplaceWallet } from './components/MarketplaceWallet';
import { FloatingStarBook3D } from './components/FloatingStarBook3D';
import { PrivacyComplianceCenter } from './components/PrivacyComplianceCenter';
import { UniverseDiceTactics, DiceRollOutcome } from './components/UniverseDiceTactics';
import { LangGraphRagTestbench } from './components/LangGraphRagTestbench';
import { SoloMaintainerMonopolyBoard } from './components/SoloMaintainerMonopolyBoard';
import { GameGuideExplainer } from './components/GameGuideExplainer';
import { LangGraphRagRunResult, PlayerSimulationRating } from './engine/langGraphRagSandbox';
import { useLiveChatSocket } from './hooks/useLiveChatSocket';

type MobilePrimaryTab = 'UNIVERSE' | 'MISSIONEN' | 'CHAT' | 'RANKING' | 'MEIN_AGENT';
type WorkspacePanel =
  | MobilePrimaryTab
  | 'MONOPOLY_BOARD'
  | 'MARKETPLACE'
  | 'STARSHIP_MAPS'
  | 'RAG_TESTBENCH'
  | 'PROMPT_ARENA'
  | 'SOCIAL_PRIVACY'
  | 'TRUST_CHECKPOINTS'
  | 'BRAND_OS';

const ACTIVE_TAB_LABELS: Record<WorkspacePanel, string> = {
  UNIVERSE: 'Universe',
  MONOPOLY_BOARD: 'Monopoly-Spielfeld',
  MISSIONEN: 'Missionen',
  MARKETPLACE: 'Marketplace & Wallet',
  RAG_TESTBENCH: 'LangGraph & RAG Test',
  CHAT: 'Live Chat',
  RANKING: 'Ranking & Evidence',
  MEIN_AGENT: 'Mein Agent',
  STARSHIP_MAPS: 'Sternenpost & Maps',
  PROMPT_ARENA: 'Prompt Arena',
  SOCIAL_PRIVACY: 'Social & Privacy',
  TRUST_CHECKPOINTS: 'Trust · Quality',
  BRAND_OS: 'Brand OS',
};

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

  const mockAdapter = useMemo(() => new MockGameAdapter(), []);
  const liveAdapter = useMemo(() => new GameApiAdapter(''), []);
  const activeAdapter = runtime.backendReadbackVerified ? liveAdapter : mockAdapter;

  const activeMission = useMemo(
    () => missions.find((m) => m.id === selectedMissionId) ?? missions[0] ?? null,
    [missions, selectedMissionId]
  );

  const pushNotification = (_text: string) => {
    // Top-right notification bell intentionally removed per user direction;
    // inline feedback is shown locally inside each active view.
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
            'Getarntes Pippi-Avatar-Bild im Universe-Spielfeld entdeckt (Fiktive Spielmission) -> Live Maps & Schlawiner-Promo freigeschaltet.',
        },
        ...prev,
      ]);
      pushNotification(
        'Verstecktes Pippi-Bild gefunden! Hinweise, Live Maps (1 Lj Raumschiff-Badge) & Code "Schlawiner" freigeschaltet.'
      );
    }
    setActiveTab('STARSHIP_MAPS');
  };

  const handleRecordStarshipEvidence = ({
    missionId,
    note,
    hashSha256,
  }: {
    missionId: string;
    note: string;
    hashSha256: string;
  }) => {
    const nowIso = new Date().toISOString();
    setMissions((prev) =>
      prev.map((m) =>
        m.id === missionId ? { ...m, state: 'COMPLETED', updatedAt: nowIso } : m
      )
    );
    setEvidence((prev) => [
      {
        id: `ev-starship-${Date.now()}`,
        missionId,
        runnerId: profile.runnerId,
        ownerId: profile.ownerId,
        kind: 'LOCAL_SIMULATION',
        pointsAwarded: 0,
        verified: false,
        status: 'DEMO_ONLY',
        hashSha256,
        createdAt: nowIso,
        notes: note,
      },
      ...prev,
    ]);
    pushNotification(`Sternen-Detektiv-Dossier für ${missionId} lokal protokolliert (0 reale Punkte).`);
  };

  const handleShareStarshipToChat = (message: string) => {
    const nonce = `starship-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    sendLiveMessage({
      channel: 'MISSION_CHAT',
      content: message,
      nonce,
      missionId: activeMission?.id,
      missionTitle: activeMission?.title,
      missionState: activeMission?.state,
    });
    pushNotification('Nischenprodukt-Impuls in den Missions-Chat gesendet.');
  };

  const handleClaimMonkeyFromBook = () => {
    const nowIso = new Date().toISOString();
    setProfile((prev) => {
      const existing = prev.inventory ?? [];
      if (existing.some((item) => item.id === 'inv-pippi-monkey')) {
        return prev;
      }
      return {
        ...prev,
        inventory: [
          ...existing,
          {
            id: 'inv-pippi-monkey',
            name: 'Sternen-Äffchen',
            description:
              'Trägt ein T-Shirt mit Pferde-Aufdruck und hat hinter dem Ohr noch einen Taler von Pippis Papa.',
            hasHorseShirt: true,
            hasTalerBehindEar: true,
            talerUsed: false,
            acquiredAt: nowIso,
          },
        ],
      };
    });
    pushNotification(
      'Sternen-Äffchen (mit Pferde-T-Shirt & Taler hinter dem Ohr) ins Inventar aufgenommen!'
    );
  };

  const handleRecruitSabrinaFromTaler = () => {
    const nowIso = new Date().toISOString();
    setProfile((prev) => {
      const updatedInventory = (prev.inventory ?? []).map((item) =>
        item.id === 'inv-pippi-monkey' ? { ...item, talerUsed: true } : item
      );
      const allies = prev.teamAllies ?? [];
      const alreadyInTeam = allies.some((a) => a.id === 'ally-sabrina');
      return {
        ...prev,
        inventory: updatedInventory,
        teamAllies: alreadyInTeam
          ? allies
          : [
              ...allies,
              {
                id: 'ally-sabrina',
                handle: '#Agentrunner Sabrina',
                role: 'Team-Gefährtin · Spur- & Strategie-Spezialistin',
                recruitedVia: 'Taler von Pippis Papa (Sternen-Äffchen)',
                joinedAt: nowIso,
              },
            ],
      };
    });
    sendLiveMessage({
      channel: 'TEAM_ALLIANCE',
      content: `${profile.pseudonym} hat den Taler hinter dem Ohr eingelöst und #Agentrunner Sabrina ins Team gerufen!`,
      nonce: `sabrina-${Date.now()}`,
    });
    pushNotification('#Agentrunner Sabrina wurde in dein Team gerufen!');
  };

  const handleRecordDiceEvidence = async (outcome: DiceRollOutcome) => {
    const nowIso = new Date().toISOString();
    const note = `2W6 Taktik-Würfel [${outcome.dice1}+${outcome.dice2}=${outcome.sum}] → Sektor ${outcome.sector} (${outcome.tacticalModifier}${
      outcome.isUniverse7Resonance ? ' · Universe-7 Resonanz' : ''
    }, 0 reale Punkte)`;
    const hashSha256 = await computeSha256Hex(
      `dice-2w6|${profile.runnerId}|${outcome.dice1}|${outcome.dice2}|${outcome.sector}|${nowIso}`
    );
    setEvidence((prev) => [
      {
        id: `ev-dice-${Date.now()}`,
        missionId: activeMission?.id ?? 'digital-trace-001',
        runnerId: profile.runnerId,
        ownerId: profile.ownerId,
        kind: 'LOCAL_SIMULATION',
        pointsAwarded: 0, // Strictly 0 real points
        verified: false,
        status: 'DEMO_ONLY',
        hashSha256,
        createdAt: nowIso,
        notes: note,
      },
      ...prev,
    ]);
    pushNotification(note);
  };

  const handleUnlockPaschShield = (outcome: DiceRollOutcome) => {
    const nowIso = new Date().toISOString();
    setProfile((prev) => {
      const existing = prev.inventory ?? [];
      const shieldIdx = existing.findIndex((i) => i.id === 'inv-dice-pasch-shield');
      const nextItem = {
        id: 'inv-dice-pasch-shield',
        name: 'Taktik-Schild (Pasch-Schutz)',
        description: `Aktiviert durch 2W6 Pasch (${outcome.dice1}+${outcome.dice2}). Markiert lokale Sandbox-Härte im Inventar (0 reale Punkte).`,
        acquiredAt: nowIso,
      };
      const nextInventory =
        shieldIdx >= 0
          ? existing.map((item, idx) => (idx === shieldIdx ? nextItem : item))
          : [...existing, nextItem];
      return {
        ...prev,
        inventory: nextInventory,
      };
    });
    pushNotification(
      `Pasch (${outcome.dice1}+${outcome.dice2})! Taktik-Schild (Pasch-Schutz) im Inventar aktualisiert.`
    );
  };

  const handleRecordRagTestEvidence = (
    run: LangGraphRagRunResult,
    rating?: PlayerSimulationRating
  ) => {
    const nowIso = new Date().toISOString();
    const avg = rating
      ? ((rating.helpfulness + rating.ragAccuracy + rating.graphControl) / 3).toFixed(1)
      : '—';
    const note = `LangGraph+RAG Test (${run.resolvedBranch} · ${run.retrievedChunks.length} Chunks · Status ${run.groundedStatus} · Bewertung ${avg}/5 · 0 reale Punkte)`;
    setEvidence((prev) => [
      {
        id: `ev-rag-${Date.now()}`,
        missionId: activeMission?.id ?? 'digital-trace-001',
        runnerId: profile.runnerId,
        ownerId: profile.ownerId,
        kind: 'LOCAL_SIMULATION',
        pointsAwarded: 0,
        verified: false,
        status: 'DEMO_ONLY',
        hashSha256: run.sha256,
        createdAt: nowIso,
        notes: note,
      },
      ...prev,
    ]);
  };

  const handleRecordMonopolyEvidence = async (title: string, notes: string) => {
    const nowIso = new Date().toISOString();
    const sha256 = await computeSha256Hex(`${profile.runnerId}|${title}|${nowIso}`);
    setEvidence((prev) => [
      {
        id: `ev-monopoly-${Date.now()}`,
        missionId: activeMission?.id ?? 'solo-mobile-ux-801',
        runnerId: profile.runnerId,
        ownerId: profile.ownerId,
        kind: 'LOCAL_SIMULATION',
        pointsAwarded: 0,
        verified: false,
        status: 'DEMO_ONLY',
        hashSha256: sha256,
        createdAt: nowIso,
        notes: `${title} — ${notes}`,
      },
      ...prev,
    ]);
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
    'min-h-[100dvh] bg-[#081229] text-[#F8FAFC] pb-20 lg:pb-10',
    a11y.largeText ? 'u7-large-text' : '',
    a11y.reducedMotion ? 'u7-reduced-motion' : '',
    a11y.highContrast ? 'u7-high-contrast' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`${rootClasses} relative overflow-x-hidden`}>
      {/* Fixed Uploaded Cosmic Nebula Website Background (Glassmorphism Panels Shine Through) */}
      {!a11y.highContrast && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
        >
          <img
            src="/assets/aistudio/file_00000000f39c81f4887c499d2b487dc0_e426dc1d.png"
            alt=""
            className="h-full w-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#081229]/30 via-[#081229]/20 to-[#081229]/60" />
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

      {/* Permanent Compact Live HUD (Top-Right Notification Bell Removed) */}
      <AgentRunnerHUD
        profile={profile}
        activeMission={activeMission}
        runtime={runtime}
        onOpenRuntimeModal={() => setRuntimeModalOpen((o) => !o)}
        onNavigateProfile={() => setActiveTab('MEIN_AGENT')}
        onNavigateMissions={() => setActiveTab('MISSIONEN')}
        onNavigateChat={() => setActiveTab('CHAT')}
      />

      {/* Desktop Sub-Navigation Bar (3 Universe-7 colors per menu item alongside cyan/gray) */}
      <nav
        aria-label="Universe 7 Bereiche"
        className="relative z-30 hidden lg:block border-b border-[#67E8F9]/25 bg-[#081229]/75 backdrop-blur-xl"
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-6 py-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {[
              { id: 'UNIVERSE', label: 'Universe', icon: Compass, colors: ['#67E8F9', '#B794F4', '#F9BF21'] },
              { id: 'MONOPOLY_BOARD', label: 'Monopoly-Spielfeld', icon: LayoutGrid, colors: ['#F9BF21', '#4ADE80', '#67E8F9'] },
              { id: 'MISSIONEN', label: 'Missionen', icon: Target, colors: ['#4ADE80', '#60A5FA', '#F9BF21'] },
              { id: 'RAG_TESTBENCH', label: 'LangGraph & RAG', icon: GitBranch, colors: ['#67E8F9', '#4ADE80', '#B794F4'] },
              { id: 'MARKETPLACE', label: 'Marketplace & Wallet', icon: Wallet, colors: ['#B794F4', '#F9BF21', '#4ADE80'] },
              {
                id: 'STARSHIP_MAPS',
                label: pippiFound ? 'Sternenpost & Maps ★' : 'Sternenpost & Maps',
                icon: Rocket,
                colors: ['#F9A8D4', '#67E8F9', '#F9BF21'],
              },
              { id: 'PROMPT_ARENA', label: 'Prompt Arena', icon: Sparkles, colors: ['#F9BF21', '#F87171', '#B794F4'] },
              { id: 'SOCIAL_PRIVACY', label: 'Social & Privacy', icon: Share2, colors: ['#F87171', '#F9A8D4', '#60A5FA'] },
              { id: 'RANKING', label: 'Ranking & Evidence', icon: Trophy, colors: ['#F9BF21', '#4ADE80', '#67E8F9'] },
              { id: 'TRUST_CHECKPOINTS', label: 'Trust · Quality · Tests', icon: ShieldCheck, colors: ['#F87171', '#4ADE80', '#60A5FA'] },
              { id: 'BRAND_OS', label: 'Brand OS', icon: Layers, colors: ['#60A5FA', '#B794F4', '#F9A8D4'] },
              { id: 'MEIN_AGENT', label: 'Mein Agent (Genesis)', icon: User, colors: ['#4ADE80', '#F9A8D4', '#67E8F9'] },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const [cBorder, cIcon, cDot] = item.colors;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id as WorkspacePanel)}
                  aria-current={active ? 'page' : undefined}
                  style={{
                    borderColor: active ? cIcon : `${cBorder}70`,
                    boxShadow: active ? `0 0 14px ${cBorder}35` : undefined,
                  }}
                  className={`flex min-h-[44px] items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 backdrop-blur-md ${
                    active
                      ? 'bg-[#0d1b3a]/95 text-[#F8FAFC]'
                      : 'bg-[#081229]/75 text-slate-200 hover:bg-[#0d1b3a]/90'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: cDot }}
                    aria-hidden="true"
                  />
                  <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: cIcon }} aria-hidden="true" />
                  <span style={{ color: active ? cBorder : undefined }}>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDesktopChatOpen((o) => !o)}
              aria-pressed={desktopChatOpen}
              style={{
                borderColor: desktopChatOpen ? '#F9BF21' : '#F9A8D490',
              }}
              className={`flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap backdrop-blur-md ${
                desktopChatOpen
                  ? 'bg-[#F9BF21]/15 text-[#F9BF21]'
                  : 'bg-[#081229]/75 text-slate-200 hover:bg-[#0d1b3a]/90'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-[#4ADE80]" aria-hidden="true" />
              <MessageSquare className="h-3.5 w-3.5 text-[#F9A8D4]" aria-hidden="true" />
              <span>{desktopChatOpen ? 'Chat ausblenden' : 'Chat einblenden'}</span>
            </button>

            <button
              type="button"
              onClick={() => setRuntimeModalOpen((o) => !o)}
              aria-pressed={runtimeModalOpen}
              style={{
                borderColor: runtimeModalOpen ? '#67E8F9' : '#B794F490',
              }}
              className="flex min-h-[44px] items-center gap-1.5 rounded-lg border bg-[#081229]/75 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-[#0d1b3a]/90 whitespace-nowrap backdrop-blur-md"
            >
              <span className="h-2 w-2 rounded-full bg-[#60A5FA]" aria-hidden="true" />
              <Sliders className="h-3.5 w-3.5 text-[#B794F4]" aria-hidden="true" />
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

        {/* Mobile Quick Utility Strip (3 Universe-7 colors per item) */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
          {[
            { id: 'MONOPOLY_BOARD', label: 'Monopoly-Spielfeld', colors: ['#F9BF21', '#4ADE80', '#67E8F9'] },
            { id: 'RAG_TESTBENCH', label: 'LangGraph & RAG', colors: ['#67E8F9', '#4ADE80', '#B794F4'] },
            { id: 'MARKETPLACE', label: 'Marketplace & Wallet', colors: ['#B794F4', '#F9BF21', '#4ADE80'] },
            {
              id: 'STARSHIP_MAPS',
              label: pippiFound ? 'Sternenpost & Maps ★' : 'Sternenpost & Maps',
              colors: ['#F9A8D4', '#67E8F9', '#F9BF21'],
            },
            { id: 'PROMPT_ARENA', label: 'Prompt Arena', colors: ['#F9BF21', '#F87171', '#B794F4'] },
            { id: 'SOCIAL_PRIVACY', label: 'Social & Privacy', colors: ['#F87171', '#F9A8D4', '#60A5FA'] },
            { id: 'TRUST_CHECKPOINTS', label: 'Trust · Checkpoints · Tests', colors: ['#4ADE80', '#60A5FA', '#F87171'] },
            { id: 'BRAND_OS', label: 'Brand OS', colors: ['#60A5FA', '#B794F4', '#67E8F9'] },
          ].map((sec) => {
            const active = activeTab === sec.id;
            const [c1, c2, c3] = sec.colors;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveTab(sec.id as WorkspacePanel)}
                style={{
                  borderColor: active ? c2 : `${c1}80`,
                  color: active ? c2 : '#F8FAFC',
                }}
                className={`min-h-[44px] shrink-0 inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap backdrop-blur-md ${
                  active ? 'bg-[#0d1b3a]/95' : 'bg-[#081229]/80'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c3 }} aria-hidden="true" />
                <span>{sec.label}</span>
              </button>
            );
          })}
        </div>

        {/* View: UNIVERSE (Desktop 3-Column: Left Missions, Center Galaxy Map, Right AgentRunner & Evidence) */}
        {activeTab === 'UNIVERSE' && (
          <div className="space-y-5">
            <GameGuideExplainer
              selectedSector={selectedSector}
              a11y={a11y}
              onSelectSector={handleSelectSector}
              onOpenStartMission={() => {
                setSelectedMissionId('digital-trace-001');
                setActiveTab('MISSIONEN');
              }}
              onOpenMonopoly={() => setActiveTab('MONOPOLY_BOARD')}
              onOpenA11ySettings={() => setRuntimeModalOpen(true)}
              onUpdateA11y={setA11y}
            />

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

                <UniverseDiceTactics
                  reducedMotion={a11y.reducedMotion}
                  hasPaschShield={Boolean(
                    (profile.inventory ?? []).some((i) => i.id === 'inv-dice-pasch-shield')
                  )}
                  onApplySector={(sector) => handleSelectSector(sector)}
                  onRecordDiceEvidence={handleRecordDiceEvidence}
                  onUnlockPaschShield={handleUnlockPaschShield}
                />

                {activeMission && (
                  <MissionDetail
                    mission={activeMission}
                    runtimeMode={runtime.mode}
                    onTransitionState={handleTransitionMissionState}
                    onSolveDigitalTrace={handleSolveDigitalTrace}
                    onOpenStarshipMode={() => setActiveTab('STARSHIP_MAPS')}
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

          <SoloMaintainerMonopolyBoard
            profile={profile}
            reducedMotion={a11y.reducedMotion}
            onSelectSector={(sector) => handleSelectSector(sector)}
            onOpenLinkedMission={(missionId) => {
              setSelectedMissionId(missionId);
              setActiveTab('MISSIONEN');
            }}
            onRecordBoardEvidence={handleRecordMonopolyEvidence}
          />

          <LicensedBadgesShowcase
            activeSector={selectedSector}
            onSelectSector={(sector) => handleSelectSector(sector)}
          />
          <DeepFileSkillNotice onNotify={pushNotification} />
        </div>
        )}

        {/* View: MONOPOLY_BOARD (Dedicated Solo-Maintainer Monopoly Arena) */}
        {activeTab === 'MONOPOLY_BOARD' && (
          <SoloMaintainerMonopolyBoard
            profile={profile}
            reducedMotion={a11y.reducedMotion}
            onSelectSector={(sector) => handleSelectSector(sector)}
            onOpenLinkedMission={(missionId) => {
              setSelectedMissionId(missionId);
              setActiveTab('MISSIONEN');
            }}
            onRecordBoardEvidence={handleRecordMonopolyEvidence}
          />
        )}

        {/* View: RAG_TESTBENCH (Interactive LangGraph + RAG Player Simulation Testbench) */}
        {activeTab === 'RAG_TESTBENCH' && (
          <LangGraphRagTestbench
            runnerName={profile.pseudonym}
            onRecordTestEvidence={handleRecordRagTestEvidence}
            onNotify={pushNotification}
          />
        )}

        {/* View: MARKETPLACE (MetaMask + Massive Polygon + Future Stripe + Registered Agent Prompts) */}
        {activeTab === 'MARKETPLACE' && (
          <MarketplaceWallet
            runnerName={profile.pseudonym}
            profile={profile}
            promptDrafts={promptDrafts}
            onOpenProfile={() => setActiveTab('MEIN_AGENT')}
            onNotify={pushNotification}
          />
        )}

        {/* View: STARSHIP_MAPS (Hidden Pippi Quest + Live Google Maps + 1 Light-Year Physics + Schlawiner Promo + Starship Rules & Niche Cases) */}
        {activeTab === 'STARSHIP_MAPS' && (
          <PippiStarshipMapsQuest
            pippiFound={pippiFound}
            mapsApiKey={mapsApiKey}
            mapsQuotaExceeded={mapsQuotaExceeded}
            runnerName={profile.pseudonym}
            onFocusUniverseSearch={() => setActiveTab('UNIVERSE')}
            onRecordEvidence={handleRecordStarshipEvidence}
            onShareToChat={handleShareStarshipToChat}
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
                    onOpenStarshipMode={() => setActiveTab('STARSHIP_MAPS')}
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
            <AgentAvatarEditor
              profile={profile}
              runtime={runtime}
              adapter={activeAdapter}
              onUpdateProfile={setProfile}
              onClickTalerRecruitSabrina={handleRecruitSabrinaFromTaler}
              onNotify={pushNotification}
            />
            <SkillTree
              profile={profile}
              completedMissionCount={
                missions.filter((m) => m.state === 'COMPLETED' || m.state === 'VERIFIED').length
              }
            />
            <DeepFileSkillNotice onNotify={pushNotification} />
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
          <div className="space-y-5">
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
            <PrivacyComplianceCenter
              profile={profile}
              runtime={runtime}
              a11y={a11y}
              onNotify={pushNotification}
            />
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
            <PrivacyComplianceCenter
              profile={profile}
              runtime={runtime}
              a11y={a11y}
              onNotify={pushNotification}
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

      {/* Interactive Floating 3D Star Book (Halb aufgeklappt, gewölbte Blätter, Swipe, im Profil steuerbar) */}
      <FloatingStarBook3D
        visible={profile.starbookVisible !== false}
        selectedSector={selectedSector}
        activeTabLabel={ACTIVE_TAB_LABELS[activeTab]}
        currentStage={currentStage}
        missions={missions}
        profile={profile}
        pippiFound={pippiFound}
        reducedMotion={a11y.reducedMotion}
        onSelectSector={handleSelectSector}
        onHideBook={() =>
          setProfile((prev) => ({
            ...prev,
            starbookVisible: false,
          }))
        }
        onClaimMonkey={handleClaimMonkeyFromBook}
        onClickTalerRecruitSabrina={handleRecruitSabrinaFromTaler}
        onOpenCompliance={() => setActiveTab('SOCIAL_PRIVACY')}
        onOpenPippiMission={() => {
          setSelectedMissionId('digital-trace-001');
          setActiveTab('MISSIONEN');
        }}
      />

      {/* Mobile Fixed Bottom Navigation (5 Canonical Tabs with 3 Universe-7 colors each) */}
      <nav
        aria-label="Mobile Hauptnavigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#67E8F9]/30 bg-[#081229]/85 backdrop-blur-xl lg:hidden pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-14 gap-1 px-1">
          {[
            { id: 'UNIVERSE', label: 'Universe', icon: Compass, colors: ['#67E8F9', '#B794F4', '#F9BF21'] },
            { id: 'MISSIONEN', label: 'Missionen', icon: Target, colors: ['#4ADE80', '#60A5FA', '#F9BF21'] },
            { id: 'CHAT', label: 'Chat', icon: MessageSquare, colors: ['#F9A8D4', '#B794F4', '#67E8F9'] },
            { id: 'RANKING', label: 'Ranking', icon: Trophy, colors: ['#F9BF21', '#4ADE80', '#F87171'] },
            { id: 'MEIN_AGENT', label: 'Mein Agent', icon: User, colors: ['#60A5FA', '#F9A8D4', '#4ADE80'] },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const [cBorder, cIcon, cLabel] = tab.colors;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as MobilePrimaryTab)}
                aria-current={active ? 'page' : undefined}
                style={{
                  borderColor: active ? cBorder : `${cBorder}45`,
                }}
                className={`flex min-h-[46px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-lg border text-[10px] font-semibold transition-colors ${
                  active ? 'bg-[#0d1b3a]/90' : 'bg-[#081229]/45'
                }`}
              >
                <Icon className="h-4 w-4" style={{ color: cIcon }} aria-hidden="true" />
                <span className="truncate max-w-full px-1" style={{ color: active ? cLabel : '#E2E8F0' }}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
