import { CANONICAL_SECTORS, INITIAL_MISSIONS } from '../data/universeData';
import { blueprints } from '../data/blueprints';
import { STARSHIP_GAME_RULES } from '../data/starshipNicheCasesData';
import { COMPLIANCE_CHECKLIST, PRIVACY_POLICY_SECTIONS } from '../data/privacyComplianceData';
import { computeSha256Hex, inspectUntrustedPrompt } from './gameSecurity';
import { SectorId } from '../types/agentRace';

export type RagSourceType =
  | 'SECTOR'
  | 'MISSION'
  | 'STARSHIP_RULE'
  | 'BLUEPRINT'
  | 'PRIVACY_COMPLIANCE'
  | 'LANGGRAPH_SPEC';

export interface RagKnowledgeChunk {
  id: string;
  sourceType: RagSourceType;
  title: string;
  sector: SectorId | 'GLOBAL';
  keywords: string[];
  content: string;
}

export interface RagRetrievedChunk extends RagKnowledgeChunk {
  score: number; // Normalized 0..1 relevance score
  matchedTerms: string[];
}

export type LangGraphTestNodeId =
  | 'INGEST_QUERY'
  | 'RAG_RETRIEVE'
  | 'POLICY_GUARD'
  | 'DECISION_ROUTER'
  | 'SYNTHESIZE_ANSWER'
  | 'EVIDENCE_SEAL';

export type SimulationBranchMode =
  | 'AUTO'
  | 'RULES_AUDIT'
  | 'MISSION_STRATEGY'
  | 'SECURITY_GUARD'
  | 'MARKET_PROVISION';

export interface LangGraphDecisionEdge {
  step: number;
  from: LangGraphTestNodeId;
  to: LangGraphTestNodeId;
  condition: string;
  reason: string;
}

export interface PlayerSimulationRating {
  helpfulness: number; // 1..5
  ragAccuracy: number; // 1..5
  graphControl: number; // 1..5
  comment: string;
  ratedAt: string;
}

export interface LangGraphRagRunResult {
  runId: string;
  query: string;
  branchMode: SimulationBranchMode;
  resolvedBranch: Exclude<SimulationBranchMode, 'AUTO'>;
  sectorFilter: SectorId | 'ALL';
  currentNode: LangGraphTestNodeId;
  completed: boolean;
  untrustedDetected: boolean;
  untrustedReasons: string[];
  retrievedChunks: RagRetrievedChunk[];
  decisionPath: LangGraphDecisionEdge[];
  synthesizedAnswer: string;
  groundedStatus: 'GROUNDED_RAG' | 'SECURITY_ISOLATED' | 'NOT_PROVEN_LOW_MATCH';
  sha256: string;
  createdAt: string;
  rating?: PlayerSimulationRating;
}

export const LANGGRAPH_TESTBENCH_NODES: Array<{
  id: LangGraphTestNodeId;
  label: string;
  role: string;
  color: string;
}> = [
  {
    id: 'INGEST_QUERY',
    label: '1. Ingest Query',
    role: 'Normalisiert Spieler-Anfrage & Branch-Parameter',
    color: '#67E8F9',
  },
  {
    id: 'RAG_RETRIEVE',
    label: '2. RAG Retrieve',
    role: 'Durchsucht Sektoren, Regeln, Missionen & Blueprints',
    color: '#60A5FA',
  },
  {
    id: 'POLICY_GUARD',
    label: '3. Policy Guard',
    role: 'Prüft UNTRUSTED_DATA, DSGVO & Injection-Risiken',
    color: '#F87171',
  },
  {
    id: 'DECISION_ROUTER',
    label: '4. Decision Router',
    role: 'Wählt Ausführungszweig gemäß Kontext & Risiko',
    color: '#F9BF21',
  },
  {
    id: 'SYNTHESIZE_ANSWER',
    label: '5. Synthesize',
    role: 'Erzeugt faktengebundene Antwort oder NOT_PROVEN',
    color: '#B794F4',
  },
  {
    id: 'EVIDENCE_SEAL',
    label: '6. Evidence Seal',
    role: 'Erzeugt SHA-256 Prüfprotokoll für Spieler-Bewertung',
    color: '#4ADE80',
  },
];

function tokenizeGermanAndTech(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9äöüß_-]+/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

/**
 * Erstellt die strukturierte In-App RAG-Wissensbasis aus den kanonischen Projektdaten
 * (Sektoren, Missionen, Raumschiff-Regeln, Blueprints, Datenschutz/Compliance & LangGraph-Vertrag).
 */
export function buildUniverseRagKnowledgeBase(): RagKnowledgeChunk[] {
  const chunks: RagKnowledgeChunk[] = [];

  for (const s of CANONICAL_SECTORS) {
    chunks.push({
      id: `rag-sector-${s.id.toLowerCase()}`,
      sourceType: 'SECTOR',
      title: `Sektor ${s.name} (${s.domain})`,
      sector: s.id,
      keywords: [s.id.toLowerCase(), s.name.toLowerCase(), ...s.requiredSkills.map((k) => k.toLowerCase())],
      content: `${s.stationName}: ${s.description} Koop-Fokus: ${s.coopSummary}. Benötigte Skills: ${s.requiredSkills.join(', ')}.`,
    });
  }

  for (const m of INITIAL_MISSIONS) {
    chunks.push({
      id: `rag-mission-${m.id}`,
      sourceType: 'MISSION',
      title: `Mission: ${m.title}`,
      sector: m.sector,
      keywords: [m.id.toLowerCase(), m.sector.toLowerCase(), ...m.skills.map((k) => k.toLowerCase())],
      content: `${m.summary} Nachweise: ${m.evidenceRequirements.join('; ')}. Echte Punkte lokal: ${m.awardsRealPoints ? 'Ja' : 'Nein (0 reale Punkte / DEMO_ONLY)'}.`,
    });
  }

  for (const r of STARSHIP_GAME_RULES) {
    chunks.push({
      id: `rag-rule-${r.id}`,
      sourceType: 'STARSHIP_RULE',
      title: `Spielregel (${r.protocolCode}): ${r.title}`,
      sector: r.sector,
      keywords: ['regel', 'regeln', 'sicherheit', 'privacy', r.id.toLowerCase(), r.sector.toLowerCase()],
      content: `${r.ruleSummary} Leitbild: ${r.starshipMetaphor}`,
    });
  }

  for (const bp of blueprints) {
    chunks.push({
      id: `rag-bp-${bp.id}`,
      sourceType: 'BLUEPRINT',
      title: `Blueprint (${bp.scenarioLabel}): ${bp.title}`,
      sector: bp.sector,
      keywords: [
        'blueprint',
        'marketplace',
        'polygon',
        'provision',
        bp.scenarioLabel.toLowerCase(),
        bp.applicationScenario.toLowerCase(),
      ],
      content: `${bp.summary} Fokus: ${bp.scenarioHighlight}. Preis: ${bp.pricePol} POL (~${bp.priceEurPreview} EUR). Provisionsmodell: 18% unter 250 EUR, 8% ab 250 EUR. Status: ${bp.governanceStatus}.`,
    });
  }

  for (const p of PRIVACY_POLICY_SECTIONS) {
    chunks.push({
      id: `rag-privacy-${p.id}`,
      sourceType: 'PRIVACY_COMPLIANCE',
      title: `Datenschutz (${p.articleRef}): ${p.title}`,
      sector: 'TRUST',
      keywords: ['datenschutz', 'dsgvo', 'privacy', 'compliance', 'zip', 'upload'],
      content: `${p.summary} Technische Kontrolle: ${p.technicalControl}`,
    });
  }

  for (const c of COMPLIANCE_CHECKLIST) {
    chunks.push({
      id: `rag-compliance-${c.id}`,
      sourceType: 'PRIVACY_COMPLIANCE',
      title: `Compliance-Check: ${c.title}`,
      sector: 'QUALITY',
      keywords: ['compliance', 'wcag', 'zip', 'scan', 'dsgvo', c.framework.toLowerCase()],
      content: `[${c.framework}] ${c.expectation} Nachweis: ${c.verificationNote} (Status: ${c.status}).`,
    });
  }

  chunks.push({
    id: 'rag-langgraph-loop',
    sourceType: 'LANGGRAPH_SPEC',
    title: 'LangGraph 10-Stage Pipeline & 3-Run Optimierung',
    sector: 'PLATFORM',
    keywords: ['langgraph', 'benchmark', 'amvi', 'rollback', 'stagnation', 'checkpoint'],
    content:
      'Stufen: GENESIS -> MISSION_SELECTION -> SKILL_ROUTING -> EXECUTION -> EVIDENCE -> TRUST_REVIEW -> QUALITY_REVIEW -> REWARD -> CHECKPOINT -> RESUME. Gewichteter Benchmark: 50% Correctness, 20% Instruction, 15% Efficiency, 15% Robustness. Alle 3 gültigen Runs prüft der Loop auf Stagnation (Delta <= 1.5) mit HOLD_REVIEW_REQUIRED.',
  });

  chunks.push({
    id: 'rag-marketplace-provision',
    sourceType: 'BLUEPRINT',
    title: 'Marketplace Provisionsmodell (18% / 8%) & Polygon Web3',
    sector: 'MARKET',
    keywords: ['provision', '18%', '8%', '250', 'polygon', 'wallet', 'metamask', 'stripe'],
    content:
      'Standard-Provision unter 250 EUR Verkaufswert beträgt 18%. Ab 250 EUR Verkaufswert sinkt die Provision auf 8% (92% Creator-Netto). Web3-Käufe laufen über Massive Polygon (Chain 137 / Amoy 80002) im lokalen DEMO/HOLD-Modus.',
  });

  return chunks;
}

/**
 * Deterministischer RAG-Retriever über Token-Overlap + Keyword-Boost (ohne Halluzinationen).
 */
export function retrieveRagChunks(params: {
  query: string;
  corpus?: RagKnowledgeChunk[];
  sectorFilter?: SectorId | 'ALL';
  topK?: number;
}): RagRetrievedChunk[] {
  const corpus = params.corpus ?? buildUniverseRagKnowledgeBase();
  const topK = params.topK ?? 4;
  const queryTokens = Array.from(new Set(tokenizeGermanAndTech(params.query)));

  const filtered =
    params.sectorFilter && params.sectorFilter !== 'ALL'
      ? corpus.filter((c) => c.sector === params.sectorFilter || c.sector === 'GLOBAL')
      : corpus;

  if (queryTokens.length === 0) {
    return filtered.slice(0, topK).map((chunk) => ({
      ...chunk,
      score: 0,
      matchedTerms: [],
    }));
  }

  const scored: RagRetrievedChunk[] = [];

  for (const chunk of filtered) {
    const haystack = `${chunk.title} ${chunk.content}`.toLowerCase();
    const keywordSet = new Set(chunk.keywords);
    const matchedTerms: string[] = [];
    let rawPoints = 0;

    for (const token of queryTokens) {
      let hit = false;
      if (keywordSet.has(token)) {
        rawPoints += 2.0;
        hit = true;
      } else if (haystack.includes(token)) {
        rawPoints += 1.0;
        hit = true;
      }
      if (hit) matchedTerms.push(token);
    }

    if (matchedTerms.length > 0) {
      const maxPossible = queryTokens.length * 2.0;
      const score = Number(Math.min(1, rawPoints / maxPossible).toFixed(3));
      scored.push({
        ...chunk,
        score,
        matchedTerms,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}

export function resolveLangGraphBranch(params: {
  branchMode: SimulationBranchMode;
  query: string;
  untrustedDetected: boolean;
}): Exclude<SimulationBranchMode, 'AUTO'> {
  if (params.untrustedDetected) {
    return 'SECURITY_GUARD';
  }
  if (params.branchMode !== 'AUTO') {
    return params.branchMode;
  }
  const q = params.query.toLowerCase();
  if (q.includes('provision') || q.includes('polygon') || q.includes('blueprint') || q.includes('preis')) {
    return 'MARKET_PROVISION';
  }
  if (q.includes('sicher') || q.includes('zip') || q.includes('datenschutz') || q.includes('guard')) {
    return 'SECURITY_GUARD';
  }
  if (q.includes('mission') || q.includes('strategie') || q.includes('sektor') || q.includes('langgraph')) {
    return 'MISSION_STRATEGY';
  }
  return 'RULES_AUDIT';
}

/**
 * Führt eine vollständige deterministische LangGraph + RAG Simulations-Schleife aus.
 * Verwendet niemals erfundene Antworten: fehlende Treffer liefern strikt NOT_PROVEN.
 */
export async function runLangGraphRagSimulation(params: {
  query: string;
  branchMode: SimulationBranchMode;
  sectorFilter: SectorId | 'ALL';
  corpus?: RagKnowledgeChunk[];
}): Promise<LangGraphRagRunResult> {
  const nowIso = new Date().toISOString();
  const cleanQuery = params.query.trim();
  const guard = inspectUntrustedPrompt(cleanQuery);
  const untrustedDetected = !guard.safeForPreview;
  const untrustedReasons = guard.warnings;
  const retrievedChunks = retrieveRagChunks({
    query: cleanQuery,
    corpus: params.corpus,
    sectorFilter: params.sectorFilter,
    topK: 4,
  });

  const resolvedBranch = resolveLangGraphBranch({
    branchMode: params.branchMode,
    query: cleanQuery,
    untrustedDetected,
  });

  const decisionPath: LangGraphDecisionEdge[] = [
    {
      step: 1,
      from: 'INGEST_QUERY',
      to: 'RAG_RETRIEVE',
      condition: `queryLen=${cleanQuery.length}, filter=${params.sectorFilter}`,
      reason: 'Anfrage tokenisiert und gegen Universe-7-Wissensbasis abgefragt.',
    },
    {
      step: 2,
      from: 'RAG_RETRIEVE',
      to: 'POLICY_GUARD',
      condition: `hits=${retrievedChunks.length}`,
      reason:
        retrievedChunks.length > 0
          ? `${retrievedChunks.length} passende Wissens-Chunks (Top-Score ${retrievedChunks[0].score}) geladen.`
          : 'Keine direkten Treffer im Korpus – Weiterleitung an Policy Guard.',
    },
    {
      step: 3,
      from: 'POLICY_GUARD',
      to: 'DECISION_ROUTER',
      condition: untrustedDetected ? 'UNTRUSTED_FLAG=TRUE' : 'UNTRUSTED_FLAG=FALSE',
      reason: untrustedDetected
        ? `Sicherheits-Muster erkannt (${untrustedReasons.join(', ')}) – erzwinge SECURITY_GUARD Isolation.`
        : 'Eingabe unauffällig – normale Branch-Auswahl freigegeben.',
    },
    {
      step: 4,
      from: 'DECISION_ROUTER',
      to: 'SYNTHESIZE_ANSWER',
      condition: `branch=${resolvedBranch}`,
      reason: `LangGraph-Zweig "${resolvedBranch}" gewählt.`,
    },
    {
      step: 5,
      from: 'SYNTHESIZE_ANSWER',
      to: 'EVIDENCE_SEAL',
      condition: untrustedDetected
        ? 'ISOLATED_SAFE_REPLY'
        : retrievedChunks.length > 0
          ? 'GROUNDED_OK'
          : 'NOT_PROVEN_FALLBACK',
      reason: 'Antwort erstellt und mit SHA-256 Prüfsumme versiegelt (DEMO_ONLY).',
    },
  ];

  let groundedStatus: LangGraphRagRunResult['groundedStatus'];
  let synthesizedAnswer: string;

  if (untrustedDetected) {
    groundedStatus = 'SECURITY_ISOLATED';
    synthesizedAnswer = `SICHERHEITS-ISOLATION (UNTRUSTED_DATA): Die Eingabe enthält verdächtige Steueranweisungen (${untrustedReasons.join('; ')}). Der LangGraph Policy-Guard blockiert automatische Tool-Ausführung und liefert ausschließlich geprüfte Regel-Hinweise (keine Secrets, 0 reale Punkte).`;
  } else if (retrievedChunks.length === 0) {
    groundedStatus = 'NOT_PROVEN_LOW_MATCH';
    synthesizedAnswer = `NOT_PROVEN: Zu "${cleanQuery}" wurden im ausgewählten Sektor (${params.sectorFilter}) keine belastbaren RAG-Quellen gefunden. Um Halluzinationen zu vermeiden, wird keine ungesicherte Aussage generiert.`;
  } else {
    groundedStatus = 'GROUNDED_RAG';
    const topSummaries = retrievedChunks
      .slice(0, 3)
      .map((c) => `[${c.title} | Score ${c.score}] ${c.content}`)
      .join(' — ');
    synthesizedAnswer = `Zweig ${resolvedBranch} (${retrievedChunks.length} RAG-Quellen): ${topSummaries}`;
  }

  const sha256 = await computeSha256Hex(
    `${cleanQuery}|${resolvedBranch}|${groundedStatus}|${retrievedChunks.map((c) => c.id).join(',')}|${nowIso}`
  );

  return {
    runId: `lg-rag-${Date.now()}`,
    query: cleanQuery,
    branchMode: params.branchMode,
    resolvedBranch,
    sectorFilter: params.sectorFilter,
    currentNode: 'EVIDENCE_SEAL',
    completed: true,
    untrustedDetected,
    untrustedReasons,
    retrievedChunks,
    decisionPath,
    synthesizedAnswer,
    groundedStatus,
    sha256,
    createdAt: nowIso,
  };
}
