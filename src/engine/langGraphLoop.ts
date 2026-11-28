import {
  BenchmarkSnapshot,
  ImprovementCandidate,
  LangGraphStage,
} from '../types/agentRace';

export const LANGGRAPH_STAGE_ORDER: LangGraphStage[] = [
  'GENESIS',
  'MISSION_SELECTION',
  'SKILL_ROUTING',
  'EXECUTION',
  'EVIDENCE',
  'TRUST_REVIEW',
  'QUALITY_REVIEW',
  'REWARD',
  'CHECKPOINT',
  'RESUME',
];

/**
 * Canonical Benchmark Weights:
 * Correctness: 50%, Instruction: 20%, Efficiency: 15%, Robustness: 15%
 */
export function computeWeightedBenchmark(params: {
  correctness: number;
  instruction: number;
  efficiency: number;
  robustness: number;
}): number {
  return Number(
    (
      params.correctness * 0.5 +
      params.instruction * 0.2 +
      params.efficiency * 0.15 +
      params.robustness * 0.15
    ).toFixed(2)
  );
}

/**
 * Canonical Execution Benchmark:
 * Completion: 35%, Security: 30%, Quality: 20%, Efficiency: 15%
 */
export function computeExecutionBenchmark(params: {
  completion: number;
  security: number;
  quality: number;
  efficiency: number;
}): number {
  return Number(
    (
      params.completion * 0.35 +
      params.security * 0.3 +
      params.quality * 0.2 +
      params.efficiency * 0.15
    ).toFixed(2)
  );
}

/**
 * AMVI Projection (Non-Monetary Index):
 * Technische Leistung: 40%, Marketing: 25%, Verbesserung: 20%, Nachfrage: 15%
 */
export function computeAmviProjection(params: {
  techPerformance: number;
  marketing: number;
  improvement: number;
  demand: number;
}): number {
  return Number(
    (
      params.techPerformance * 0.4 +
      params.marketing * 0.25 +
      params.improvement * 0.2 +
      params.demand * 0.15
    ).toFixed(2)
  );
}

export function getNextLangGraphStage(current: LangGraphStage): LangGraphStage {
  const idx = LANGGRAPH_STAGE_ORDER.indexOf(current);
  if (idx === -1 || idx === LANGGRAPH_STAGE_ORDER.length - 1) {
    return 'MISSION_SELECTION';
  }
  return LANGGRAPH_STAGE_ORDER[idx + 1];
}

/**
 * Evaluates every 3rd unique completed run:
 * - Compares benchmark scores
 * - Detects stagnation (delta <= 1.5 across 3 runs)
 * - Documents benchmark GAP against target 95.0
 * - Emits an ImprovementCandidate with HOLD_REVIEW_REQUIRED (no auto-production release)
 */
export function evaluateThreeRunImprovementLoop(
  history: BenchmarkSnapshot[]
): ImprovementCandidate | null {
  const validRuns = history.filter((r) => r.trustPassed && r.qualityPassed);
  if (validRuns.length === 0 || validRuns.length % 3 !== 0) {
    return null;
  }

  const recentThree = validRuns.slice(-3);
  const first = recentThree[0];
  const latest = recentThree[recentThree.length - 1];
  const delta = latest.weightedScore - first.weightedScore;
  const stagnationDetected = delta <= 1.5;
  const targetBaseline = 95.0;
  const benchmarkGap = Number(Math.max(0, targetBaseline - latest.weightedScore).toFixed(2));

  return {
    id: `imp-${latest.runIndex}-${latest.sha256.slice(0, 8)}`,
    triggeredAfterRun: latest.runIndex,
    stagnationDetected,
    benchmarkGap,
    targetPromptOrTask: stagnationDetected
      ? 'Prompt-Spezifikation & Skill-Routing verschärfen (Stagnation erkannt)'
      : 'Effizienz- & Robustheits-Testkriterien schärfen',
    proposedChange: stagnationDetected
      ? `Benchmark-GAP von ${benchmarkGap} Punkten durch striktere VFD-Prüfkriterien und dedizierte Security-Checkliste reduzieren.`
      : `Positive Entwicklung (+${delta.toFixed(1)}). Nächste Optimierung auf Execution Security & Robustness fokussieren.`,
    previousVersionTag: latest.versionTag,
    previousSha256: latest.sha256,
    governanceStatus: 'HOLD_REVIEW_REQUIRED',
  };
}
