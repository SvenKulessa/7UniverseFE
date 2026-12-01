export type BlueprintPreviewType = 'BLUEPRINT' | 'MEDIEN_KIT';

export type BlueprintScenarioId =
  | 'KI_AGENT_SKILL'
  | 'AGENT_AVATAR_SKIN'
  | 'WORKFLOW_TEMPLATE'
  | 'FINTECH_RAG'
  | 'CREATOR_SOCIAL'
  | 'SECURITY_AUDIT'
  | 'OFFLINE_EDGE'
  | 'ACCESSIBLE_GAME_UI';

export interface BlueprintPreviewItem {
  id: string;
  title: string;
  type: BlueprintPreviewType;
  applicationScenario: BlueprintScenarioId;
  scenarioLabel: string;
  scenarioHighlight: string;
  version: string;
  sector: 'PRODUCT' | 'MARKET' | 'GROWTH' | 'RAG' | 'TRUST' | 'PLATFORM' | 'QUALITY';
  colors: [string, string, string]; // Strictly max 3 Universe-7 colors per object
  deliverables: string[];
  summary: string;
  pricePol: number;
  priceEurPreview: number;
  sha256: string;
  governanceStatus: 'PREVIEW_ONLY_HOLD';
}

/**
 * Kanonisches `blueprints`-Datenarray in `src/data/blueprints.ts` mit Platzhalter-Objekten
 * für verschiedene Anwendungsszenarien (u. a. 'KI-Agent-Skill', 'Agent-Avatar-Skin',
 * 'Workflow-Template' sowie Universe-7 Spezial-Szenarien).
 */
export const blueprints: BlueprintPreviewItem[] = [
  {
    id: 'bp-u7-ki-agent-skill',
    title: 'KI-Agent-Skill: Deterministischer Evidence-Router',
    type: 'BLUEPRINT',
    applicationScenario: 'KI_AGENT_SKILL',
    scenarioLabel: 'KI-Agent-Skill',
    scenarioHighlight:
      'Kapselt Skill-Routing, UNTRUSTED_DATA-Filter und prüfbare Evidence-Abgaben als modulares Paket',
    version: 'v1.4.0',
    sector: 'RAG',
    colors: ['#67E8F9', '#F9A8D4', '#4ADE80'],
    deliverables: [
      'Skill-Manifest (.skill.md Vorlage)',
      'Prompt-Sandbox-Guard (NETWORK=DENY)',
      'Automatisiertes SHA-256 Nachweis-Schema',
    ],
    summary:
      'Platzhalter-Blueprint für spezialisierte KI-Agent-Skills inklusive Input-Validierung und deterministischer Skill-Kapselung.',
    pricePol: 29,
    priceEurPreview: 24,
    sha256: 'f6c9d0e1a2b34567890123456789abcdef0123456789abcdef01234567890001',
    governanceStatus: 'PREVIEW_ONLY_HOLD',
  },
  {
    id: 'mk-u7-agent-avatar-skin',
    title: 'Agent-Avatar-Skin: Universe-7 Spektral-Panzerung',
    type: 'MEDIEN_KIT',
    applicationScenario: 'AGENT_AVATAR_SKIN',
    scenarioLabel: 'Agent-Avatar-Skin',
    scenarioHighlight:
      'Modulare SVG-Rahmen, Spektral-Embleme und 1080×1080 Export-Layer für alle 7 Tierklassen',
    version: 'v1.2.0',
    sector: 'GROWTH',
    colors: ['#F9BF21', '#B794F4', '#67E8F9'],
    deliverables: [
      '7 Tierklassen-Overlay-Vektoren (SVG)',
      '1080×1080 Social-Badge Export-Layer',
      'Barrierefreie Kontrast-Palette (WCAG AA)',
    ],
    summary:
      'Platzhalter-Medien-Kit für individuelle Agent-Avatar-Skins im originalen CAPITAL-AI Universe-7-Erscheinungsbild.',
    pricePol: 19,
    priceEurPreview: 15,
    sha256: '07d1e2f3a4b5c67890123456789abcdef0123456789abcdef012345678900002',
    governanceStatus: 'PREVIEW_ONLY_HOLD',
  },
  {
    id: 'bp-u7-workflow-template',
    title: 'Workflow-Template: 3-Run Benchmark & Rollback Loop',
    type: 'BLUEPRINT',
    applicationScenario: 'WORKFLOW_TEMPLATE',
    scenarioLabel: 'Workflow-Template',
    scenarioHighlight:
      'Standardisierte Pipeline von Genesis über TRUST & QUALITY bis zum SHA-gebundenen Rollback',
    version: 'v2.1.0',
    sector: 'QUALITY',
    colors: ['#4ADE80', '#60A5FA', '#F9BF21'],
    deliverables: [
      'LangGraph 10-Stage Zustandsdiagramm',
      'Stagnations-Erkennung nach 3 Durchläufen',
      '8 % / 18 % Marketplace-Checkout-Vorlage (HOLD)',
    ],
    summary:
      'Platzhalter-Workflow-Template für wiederholbare AgentRunner-Prozesse, getrennte TRUST/QUALITY-Reviews und Großaufträge ab 250 EUR.',
    pricePol: 220,
    priceEurPreview: 260,
    sha256: '18e2f3a4b5c6d7890123456789abcdef0123456789abcdef0123456789000003',
    governanceStatus: 'PREVIEW_ONLY_HOLD',
  },
  {
    id: 'bp-u7-langgraph-orchestrator',
    title: 'Universe-7 LangGraph & Valkey State Blueprint',
    type: 'BLUEPRINT',
    applicationScenario: 'FINTECH_RAG',
    scenarioLabel: 'FinTech & LangGraph RAG',
    scenarioHighlight:
      'Latenzfreie Multi-Step-Agenten mit Valkey-8 State-Cache & deterministischem Rollback',
    version: 'v2.4.0',
    sector: 'PLATFORM',
    colors: ['#67E8F9', '#60A5FA', '#B794F4'],
    deliverables: [
      'Rust-Bridge + Tokio spawn_limit 64 Config',
      'Valkey-8 State-Cache TTL-Schema (5 Min / 60s)',
      'Deterministischer Checkpoint- & Rollback-Vertrag',
    ],
    summary:
      'Vollständiger Architektur-Bauplan für Edge-Worker ohne Frame-Hänger inkl. deterministischer Evidence-Pipeline.',
    pricePol: 38,
    priceEurPreview: 29,
    sha256: 'a1d4f8c2b9e03175468290abcdef1234567890abcdef1234567890abcdef1101',
    governanceStatus: 'PREVIEW_ONLY_HOLD',
  },
  {
    id: 'mk-u7-spectral-pack',
    title: 'CAPITAL-AI Universe-7 Medien-Kit (1080×1080)',
    type: 'MEDIEN_KIT',
    applicationScenario: 'CREATOR_SOCIAL',
    scenarioLabel: 'Creator & Social-Media-Kampagnen',
    scenarioHighlight:
      'Rechtegeprüfte 1080×1080 Grafiken, Hashtag-Templates & Dual-Platform HOLD-Checkliste',
    version: 'v1.9.0',
    sector: 'GROWTH',
    colors: ['#F9BF21', '#F9A8D4', '#67E8F9'],
    deliverables: [
      '1080×1080 PNG-Export-Vorlage (#Agentrunner)',
      '7-Sektor SVG-Orbital-Rahmen & Lizenz-Badges',
      'VIE Asset-Manifest & Social-Hold-Checkliste',
    ],
    summary:
      'Freigegebene Grafik- und Social-Media-Templates im originalen CAPITAL-AI Universe-7-Branding mit Provenienz-Hash.',
    pricePol: 24,
    priceEurPreview: 19,
    sha256: 'b2e5a9d3c0f14286579301bcdefa2345678901bcdefa2345678901bcdefa2202',
    governanceStatus: 'PREVIEW_ONLY_HOLD',
  },
  {
    id: 'bp-u7-trust-sandbox',
    title: 'TRUST Deep File Protection & Prompt-Sandbox Blueprint',
    type: 'BLUEPRINT',
    applicationScenario: 'SECURITY_AUDIT',
    scenarioLabel: 'Security Audit & Zero-Trust Sandbox',
    scenarioHighlight:
      'Schützt KI-Workflows vor Prompt-Injection, Cross-Tenant-Leakage und unsicheren Uploads',
    version: 'v3.1.0',
    sector: 'TRUST',
    colors: ['#F87171', '#B794F4', '#4ADE80'],
    deliverables: [
      'UNTRUSTED_DATA Prompt-Inspektor-Regelwerk',
      'Owner- & Tenant-Isolation-Guard (Fail-Closed)',
      'Replay- & Rate-Limit-Adapter für Live-Chat',
    ],
    summary:
      'Härtungs-Blueprint gegen Cross-Tenant-Übernahmen, manipulierte Runner-IDs und unautorisierte Punktevergabe.',
    pricePol: 44,
    priceEurPreview: 34,
    sha256: 'c3f6b0e4d1a25397680412cdefab3456789012cdefab3456789012cdefab3303',
    governanceStatus: 'PREVIEW_ONLY_HOLD',
  },
  {
    id: 'mk-u7-starship-story-kit',
    title: 'Sternenpost & Edge-Worker Offline Medien-Kit',
    type: 'MEDIEN_KIT',
    applicationScenario: 'OFFLINE_EDGE',
    scenarioLabel: 'ZTE-Blade / Alpine Edge-Deployment',
    scenarioHighlight:
      'Kompakte SVG-Telemetrie & offline-fähige Wissenspakete ohne Cloud-Zwang',
    version: 'v1.3.0',
    sector: 'RAG',
    colors: ['#F9A8D4', '#4ADE80', '#F9BF21'],
    deliverables: [
      'SVG-Raumschiff-Embleme & Telemetrie-Karten',
      'Barrierefreie Alt-Text- & TalkBack-Presets',
      'Caption-Vorlagen (HOLD bis Rechteprüfung)',
    ],
    summary:
      'Kreativ-Paket für Story-Missionen, Detektiv-Dossiers und lizenzierte Badge-Präsentationen auf Mobilgeräten.',
    pricePol: 18,
    priceEurPreview: 14,
    sha256: 'd4a7c1f5e2b36408791523defabc4567890123defabc4567890123defabc4404',
    governanceStatus: 'PREVIEW_ONLY_HOLD',
  },
  {
    id: 'bp-u7-wcag-mobile-arena',
    title: 'WCAG 2.2 AA Mobile Spielfeld & HUD Blueprint',
    type: 'BLUEPRINT',
    applicationScenario: 'ACCESSIBLE_GAME_UI',
    scenarioLabel: 'Barrierefreies Mobile- & MCP-Cockpit',
    scenarioHighlight:
      '48px Touch-Ziele, TalkBack-Listenansicht & 400%-Zoom für Smartphone-Hochformat',
    version: 'v2.0.2',
    sector: 'PRODUCT',
    colors: ['#67E8F9', '#4ADE80', '#60A5FA'],
    deliverables: [
      '48px-Touch-Grid & Keyboard-Navigations-Schema',
      'Live-HUD-Adapter für offizielle MCP-Ansichten',
      'Reduced-Motion & Forced-Colors Token-Profil',
    ],
    summary:
      'Responsiver UI-Bauplan für barrierefreie Hochformat-Spielfelder inklusive alternativer textbasierter Listenansicht.',
    pricePol: 32,
    priceEurPreview: 25,
    sha256: 'e5b8d2a6f3c47519802634efabcd5678901234efabcd5678901234efabcd5505',
    governanceStatus: 'PREVIEW_ONLY_HOLD',
  },
];
