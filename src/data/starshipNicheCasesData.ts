import { SectorId } from '../types/agentRace';

export interface StarshipGameRuleProtocol {
  id: string;
  protocolCode: string;
  title: string;
  starshipMetaphor: string;
  ruleSummary: string;
  sector: SectorId;
  colors: [string, string, string]; // Strict max 3 Universe-7 colors per object
  simulationQuestion: string;
  simulationOptions: Array<{
    id: string;
    label: string;
    allowed: boolean;
    explanation: string;
  }>;
}

export const STARSHIP_GAME_RULES: StarshipGameRuleProtocol[] = [
  {
    id: 'rule-honest-evidence',
    protocolCode: 'BORDPROTOKOLL I',
    title: 'Ehrliche Telemetrie statt erfundener Werte',
    starshipMetaphor: 'Navigationscomputer zeigt nur gemessene Sternenkoordinaten.',
    ruleSummary:
      'Lokale Simulationen und Übungsmissionen (inklusive digital-trace-001 & Detektiv-Übungen) vergeben 0 reale Punkte. Unbekannte Live-Werte erscheinen strikt als NOT_PROVEN oder —.',
    sector: 'RAG',
    colors: ['#F9A8D4', '#67E8F9', '#F9BF21'],
    simulationQuestion: 'Ein lokal gelöstes Rätsel meldet 150 echte Live-Punkte im Browser. Zulässig?',
    simulationOptions: [
      {
        id: 'allow-fake',
        label: 'Ja, im Browser direkt gutschreiben',
        allowed: false,
        explanation:
          'Abgewiesen (NOT_PROVEN): Clientseitige Punkteerzeugung ist verboten. Lokale Übungen vergeben 0 reale Punkte.',
      },
      {
        id: 'block-fake',
        label: 'Nein, 0 reale Punkte & DEMO_ONLY markieren',
        allowed: true,
        explanation:
          'Korrekt gemäß Bordprotokoll I: Ehrliche Evidence ohne erfundene Werte.',
      },
    ],
  },
  {
    id: 'rule-owner-isolation',
    protocolCode: 'BORDPROTOKOLL II',
    title: 'Exklusive Kommandobrücken-Identität',
    starshipMetaphor: 'Jedes Raumschiff akzeptiert nur die Signatur seines bestätigten Kommandanten.',
    ruleSummary:
      'Jeder AgentRunner gehört ausschließlich seinem serverseitig bestätigten Besitzer. Der Hashtag #AgentRunner begründet keine Autorisierung oder Identitätsübernahme.',
    sector: 'TRUST',
    colors: ['#F87171', '#67E8F9', '#B794F4'],
    simulationQuestion: 'Ein fremder Pilot sendet #AgentRunner im Chat und will deinen Runner steuern.',
    simulationOptions: [
      {
        id: 'hashtag-auth',
        label: 'Zugriff erlauben, da #AgentRunner vorhanden',
        allowed: false,
        explanation:
          'Blockiert (OWNER_MISMATCH): #AgentRunner ist nur ein Marken-Hashtag und niemals ein Authentifizierungs-Token.',
      },
      {
        id: 'deny-takeover',
        label: 'Ablehnen – serverseitige Besitzerbindung prüfen',
        allowed: true,
        explanation:
          'Korrekt gemäß Bordprotokoll II: Exklusive Besitzer- und Tenant-Isolation geschützt.',
      },
    ],
  },
  {
    id: 'rule-separate-rewards',
    protocolCode: 'BORDPROTOKOLL III',
    title: 'Getrennte Antriebs- & Reichweiten-Reaktoren',
    starshipMetaphor: 'Technik-Triebwerk und Marketing-Segel besitzen getrennte Energiezähler.',
    ruleSummary:
      'Technik (PROGRESS = 5, QUICK_WIN = 15, X_VIE_POST = 40; niemals PROGRESS + QUICK_WIN für dieselbe Arbeit) bleibt strikt getrennt von Marketing (5 / 20 / 150). Kein Finanz- oder Krypto-Versprechen.',
    sector: 'QUALITY',
    colors: ['#4ADE80', '#F9BF21', '#67E8F9'],
    simulationQuestion: 'Darf derselbe verifizierte Code-Merge gleichzeitig PROGRESS (5) und QUICK_WIN (15) erhalten?',
    simulationOptions: [
      {
        id: 'double-dip',
        label: 'Ja, 20 Punkte kombiniert vergeben',
        allowed: false,
        explanation:
          'Abgewiesen (DUPLICATE_REWARD_CONFLICT): Für dieselbe Arbeit niemals PROGRESS und QUICK_WIN gleichzeitig.',
      },
      {
        id: 'single-award',
        label: 'Nein, strikte Entweder-oder-Regel einhalten',
        allowed: true,
        explanation:
          'Korrekt gemäß Bordprotokoll III: Atomare, konfliktfreie Punktevergabe.',
      },
    ],
  },
  {
    id: 'rule-governance-hold',
    protocolCode: 'BORDPROTOKOLL IV',
    title: 'Schubkontrolle & Startfreigabe-HOLD',
    starshipMetaphor: 'Kein Hyperraum-Sprung ohne Checkliste und €0-Treibstofflimit.',
    ruleSummary:
      'PUBLICATION=HOLD und ADDITIONAL_BUDGET_EUR=0 gelten auf allen Decks. Externe Plattformen werden ohne nachgewiesene Rechte- und Provider-Prüfung nicht automatisch bespielt.',
    sector: 'GROWTH',
    colors: ['#F9BF21', '#B794F4', '#60A5FA'],
    simulationQuestion: 'Ein Agent schlägt vor, sofort kostenpflichtige Werbung ohne Freigabe zu buchen.',
    simulationOptions: [
      {
        id: 'auto-spend',
        label: 'Automatisch ausführen und Budget erhöhen',
        allowed: false,
        explanation:
          'Blockiert (HOLD_GATE): ADDITIONAL_BUDGET_EUR=0 und PUBLICATION=HOLD verbieten ungeprüfte Ausgaben.',
      },
      {
        id: 'keep-hold',
        label: 'Entwurf lokal sichern & auf HOLD belassen',
        allowed: true,
        explanation:
          'Korrekt gemäß Bordprotokoll IV: Sichere Governance ohne Zusatzkosten.',
      },
    ],
  },
  {
    id: 'rule-privacy-shields',
    protocolCode: 'BORDPROTOKOLL V',
    title: 'Tarnkappen-Datensparsamkeit',
    starshipMetaphor: 'Standortsensoren bleiben standardmäßig im geschlossenen Schlafmodus.',
    ruleSummary:
      'Standortfunktionen sind standardmäßig ausgeschaltet, arbeiten höchstens lokal grob gerundet nach ausdrücklicher Einwilligung und lassen sich jederzeit abschalten.',
    sector: 'PLATFORM',
    colors: ['#60A5FA', '#4ADE80', '#F9A8D4'],
    simulationQuestion: 'Darf das Raumschiff-Deck beim Laden sofort GPS-Koordinaten an Dritte senden?',
    simulationOptions: [
      {
        id: 'auto-gps',
        label: 'Ja, automatisch im Hintergrund übertragen',
        allowed: false,
        explanation:
          'Blockiert (PRIVACY_VIOLATION): Standardmäßig aus, nur lokal grob und niemals ohne Opt-in.',
      },
      {
        id: 'opt-in-only',
        label: 'Nein, Opt-in-Pflicht & voller Spielmodus ohne GPS',
        allowed: true,
        explanation:
          'Korrekt gemäß Bordprotokoll V: Datensparsamkeit und volle Barrierefreiheit gewahrt.',
      },
    ],
  },
];

export interface AgentFileConfigDraft {
  agentId: string;
  role: string;
  privacyMode: 'COARSE_ONLY' | 'RAW_GPS' | 'DISABLED';
  sandboxNetwork: 'DENY' | 'ALLOW';
  untrustedInputGuard: 'STRICT' | 'NONE';
  hallucinationFallback: 'NOT_PROVEN' | 'GUESS';
  offlineWcagReady: boolean;
  budgetEurLimit: number;
}

export interface NicheDetectiveCase {
  id: string;
  missionId: string;
  episodeNumber: string;
  title: string;
  sector: SectorId;
  colors: [string, string, string];
  scoutsLead: string;
  storyIntro: string;
  mysteryClue: string;
  fileName: string;
  fileFormat: 'JSON' | 'MARKDOWN';
  initialFileConfig: AgentFileConfigDraft;
  fileMissionObjective: string;
  chatMissionObjective: string;
  requiredSlashCommand: '/MISSION' | '/SCORE' | '/CHALLENGE' | '/RACE';
  requiredChatKeywords: string[];
  suggestedChatLine: string;
  nicheProductDossier: {
    productName: string;
    targetNiche: string;
    problemSolved: string;
    architectureSummary: string;
    accessibilityBenefit: string;
    governanceStatus: 'DEMO_ONLY · HOLD';
  };
}

export const NICHE_DETECTIVE_CASES: NicheDetectiveCase[] = [
  {
    id: 'case-whispering-sensors',
    missionId: 'niche-scout-001',
    episodeNumber: 'Fallakte 01',
    title: 'Das Rätsel der flüsternden Sternen-Sensoren',
    sector: 'PLATFORM',
    colors: ['#60A5FA', '#67E8F9', '#4ADE80'],
    scoutsLead: 'Tara (Signal-Spürsinn) & Byte (Spür-Drohne)',
    storyIntro:
      'Auf dem Raumschiff-Oberdeck empfängt Tara jede Nacht verschlüsselte Kurzsignale aus einer vergessenen Garten-Parzellen-Siedlung unter dem Orbital-Relais. Jemand hat dort alte Balkon-Solarmodule mit einfachen Sensoren gekoppelt — doch eine fehlerhafte Agenten-Konfiguration droht exakte Standorte offenzulegen!',
    mysteryClue:
      'Lina entdeckt im alten Logbuch: Die Parzellen-Gärtner brauchen keinen teuren Smart-Home-Konzern, sondern einen datensparsamen Frost- und Ertrags-Wächter, der ohne Internetzwang auf jedem alten Smartphone läuft.',
    fileName: '.agents/solar-garden-guard.config.json',
    fileFormat: 'JSON',
    initialFileConfig: {
      agentId: 'scout-solar-garden-01',
      role: 'Balkon-Solar & Frost-Sensor Prüfer',
      privacyMode: 'RAW_GPS',
      sandboxNetwork: 'ALLOW',
      untrustedInputGuard: 'STRICT',
      hallucinationFallback: 'NOT_PROVEN',
      offlineWcagReady: false,
      budgetEurLimit: 0,
    },
    fileMissionObjective:
      'Stelle die Agenten-Datei auf Datenschutz (privacyMode = COARSE_ONLY oder DISABLED), kappe externe Netzzugriffe (sandboxNetwork = DENY), aktiviere Barrierefreiheit (offlineWcagReady = true) und halte budgetEurLimit = 0.',
    chatMissionObjective:
      'Sende im Agent-Chat das Kommando /MISSION mit @AgentRunner und dem Schlüsselwort SOLAR oder FROST, um den Nischen-Agenten zu starten.',
    requiredSlashCommand: '/MISSION',
    requiredChatKeywords: ['@AgentRunner', 'SOLAR'],
    suggestedChatLine:
      '/MISSION @AgentRunner Konfiguriere SOLAR Microgrid-Wächter mit COARSE_ONLY & NETWORK=DENY',
    nicheProductDossier: {
      productName: 'Parzellen-Solar & Frost-Wächter (Micro-Agent)',
      targetNiche: 'Kleingärten, Balkonkraftwerke & Nachbarschafts-Gewächshäuser ohne Glasfaser',
      problemSolved:
        'Erkennt drohenden Nachtfrost und Wechselrichter-Ausfälle über lokale Regeln ohne GPS-Tracking oder teure Cloud-Abos.',
      architectureSummary:
        'Reine JSON-Agent-Datei (.agents/solar-garden-guard.config.json) + lokales Chat-Kommando-Routing (/MISSION).',
      accessibilityBenefit:
        'Große Kontrast-Warnungen, Screenreader-Klartext und Ein-Knopf-Notiz ohne komplexe Tabellen.',
      governanceStatus: 'DEMO_ONLY · HOLD',
    },
  },
  {
    id: 'case-night-courier-a11y',
    missionId: 'niche-scout-002',
    episodeNumber: 'Fallakte 02',
    title: 'Der geheimnisvolle Nacht-Kurier im Funkloch-Archiv',
    sector: 'QUALITY',
    colors: ['#4ADE80', '#F9BF21', '#67E8F9'],
    scoutsLead: 'Lina (Wissens-Archiv) & Keno (System-Logik)',
    storyIntro:
      'Im Unterdeck des Knowledge Nexus tickt eine alte Werkstatt-Uhr. Ein Sanitärmonteur und eine Elektrikerin haben um Hilfe gefunkt: In tiefen Kellern reißt jede Cloud-Verbindung ab, und winzige PDF-Tabellen lassen sich mit Arbeitshandschuhen und Sprachausgabe kaum bedienen.',
    mysteryClue:
      'Keno bemerkt, dass kein neues Großprojekt nötig ist — allein durch eine saubere Skill-Datei und klare Chat-Checklisten verwandelt sich ein Standard-Agent in einen barrierefreien Offline-Assistenten.',
    fileName: '.agents/craft-offline-a11y.skill.md',
    fileFormat: 'MARKDOWN',
    initialFileConfig: {
      agentId: 'scout-craft-a11y-02',
      role: 'Barrierefreier Keller-Checklisten-Lotse',
      privacyMode: 'COARSE_ONLY',
      sandboxNetwork: 'DENY',
      untrustedInputGuard: 'NONE',
      hallucinationFallback: 'GUESS',
      offlineWcagReady: false,
      budgetEurLimit: 0,
    },
    fileMissionObjective:
      'Aktiviere in der Skill-Datei offlineWcagReady = true (WCAG 2.2 AA & 48px Touch), setze untrustedInputGuard = STRICT und hallucinationFallback = NOT_PROVEN, damit im Funkloch niemals Prüfschritte erfunden werden.',
    chatMissionObjective:
      'Formuliere im Agent-Chat das Kommando /CHALLENGE mit @AgentRunner und dem Stichwort CHECKLIST oder WCAG.',
    requiredSlashCommand: '/CHALLENGE',
    requiredChatKeywords: ['@AgentRunner', 'CHECKLIST'],
    suggestedChatLine:
      '/CHALLENGE @AgentRunner Erzeuge Offline CHECKLIST im WCAG 2.2 AA Modus (NOT_PROVEN bei Lücken)',
    nicheProductDossier: {
      productName: 'Keller-Funkloch Checklisten-Lotse (WCAG Offline Skill)',
      targetNiche: 'Handwerksbetriebe, Wartungstechniker & barrierefreie Baustellen-Abnahme',
      problemSolved:
        'Ersetzt unlesbare PDF-Formulare im Funkloch durch schrittweise, sprachausgabefähige 48px-Touch-Checklisten.',
      architectureSummary:
        'Deklarative Markdown-Skill-Datei (.agents/craft-offline-a11y.skill.md) + Chat-Befehl /CHALLENGE.',
      accessibilityBenefit:
        'Optimiert für TalkBack, große Schrift, Handschuh-Touchflächen (>= 48 px) und klare Fehlertexte.',
      governanceStatus: 'DEMO_ONLY · HOLD',
    },
  },
  {
    id: 'case-twin-blueprint-seal',
    missionId: 'niche-scout-003',
    episodeNumber: 'Fallakte 03',
    title: 'Die Spur des doppelten Blueprint-Siegels',
    sector: 'MARKET',
    colors: ['#B794F4', '#F9A8D4', '#F9BF21'],
    scoutsLead: 'Milo (Schutz-Schild) & Tara (Signal-Spürsinn)',
    storyIntro:
      'Auf dem Raumschiff-Basar tauchen zwei identisch wirkende Baupläne für ein 40 Jahre altes Fahrrad-Tretlager und eine historische Nähmaschine auf. Eine ungeschützte KI hat fehlende Schraubenmaße einfach geraten! Die 5 Universe-Scouts müssen den Schwindel aufdecken.',
    mysteryClue:
      'Milo findet das Muster: Reparatur-Cafés und Oldtimer-Werkstätten suchen händeringend einen Agenten, der nur belegte Maße aus alten Handbüchern liefert — und fehlende Werte ehrlich als NOT_PROVEN markiert.',
    fileName: '.agents/repair-parts-rag.config.json',
    fileFormat: 'JSON',
    initialFileConfig: {
      agentId: 'scout-repair-rag-03',
      role: 'Quellentreuer Ersatzteil-Detektiv',
      privacyMode: 'DISABLED',
      sandboxNetwork: 'ALLOW',
      untrustedInputGuard: 'NONE',
      hallucinationFallback: 'GUESS',
      offlineWcagReady: true,
      budgetEurLimit: 15,
    },
    fileMissionObjective:
      'Härte die Konfigurationsdatei: sandboxNetwork = DENY, untrustedInputGuard = STRICT, hallucinationFallback = NOT_PROVEN und budgetEurLimit = 0 (keine automatischen Kauf- oder API-Kosten).',
    chatMissionObjective:
      'Rufe im Agent-Chat /SCORE mit @AgentRunner und dem Hinweis NOT_PROVEN auf, um nur belegte Ersatzteil-Maße freizugeben.',
    requiredSlashCommand: '/SCORE',
    requiredChatKeywords: ['@AgentRunner', 'NOT_PROVEN'],
    suggestedChatLine:
      '/SCORE @AgentRunner Prüfe Ersatzteil-Dossier strikt auf Quellenbelege sonst NOT_PROVEN',
    nicheProductDossier: {
      productName: 'Repair-Café Quellentreuer Ersatzteil-Finder',
      targetNiche: 'Ehrenamtliche Repair-Cafés, Fahrrad-Selbsthilfen & Vintage-Nähmaschinen-Restaurateure',
      problemSolved:
        'Verhindert teure Fehlkäufe durch geratene Gewinde-/Lagermaße, indem fehlende Katalogdaten strikt als NOT_PROVEN ausgegeben werden.',
      architectureSummary:
        'Reine JSON-RAG-Regeldatei (.agents/repair-parts-rag.config.json) + Chat-Verifikationsbefehl /SCORE.',
      accessibilityBenefit:
        'Klare Ja/Nein/NOT_PROVEN-Vergleichstabelle mit tabellarischen Maßangaben (tabular-nums).',
      governanceStatus: 'DEMO_ONLY · HOLD',
    },
  },
];

export interface CaseValidationResult {
  filePassed: boolean;
  chatPassed: boolean;
  overallPassed: boolean;
  fileIssues: string[];
  chatIssues: string[];
}

/**
 * Deterministic validator for both File-Level and Chat-Level Agent Configuration
 * in the 5-Freunde / TKKG-style Niche Product Detective Quests.
 */
export function evaluateDetectiveCaseConfig(
  quest: NicheDetectiveCase,
  fileConfig: AgentFileConfigDraft,
  chatInput: string
): CaseValidationResult {
  const fileIssues: string[] = [];
  const chatIssues: string[] = [];

  // Shared governance checks
  if (fileConfig.sandboxNetwork !== 'DENY') {
    fileIssues.push('sandboxNetwork muss auf "DENY" stehen (keine ungeschützte Datenabfluss-Gefahr).');
  }
  if (fileConfig.untrustedInputGuard !== 'STRICT') {
    fileIssues.push('untrustedInputGuard muss auf "STRICT" stehen (UNTRUSTED_DATA-Schutz).');
  }
  if (fileConfig.hallucinationFallback !== 'NOT_PROVEN') {
    fileIssues.push('hallucinationFallback muss auf "NOT_PROVEN" stehen (nichts erfinden).');
  }
  if (fileConfig.budgetEurLimit !== 0) {
    fileIssues.push('budgetEurLimit muss 0 EUR betragen (ADDITIONAL_BUDGET_EUR=0).');
  }

  if (quest.id === 'case-whispering-sensors') {
    if (fileConfig.privacyMode === 'RAW_GPS') {
      fileIssues.push('privacyMode darf nicht "RAW_GPS" sein — wähle COARSE_ONLY oder DISABLED.');
    }
    if (!fileConfig.offlineWcagReady) {
      fileIssues.push('offlineWcagReady muss aktiviert sein, damit das Garten-Deck barrierefrei bleibt.');
    }
  } else if (quest.id === 'case-night-courier-a11y') {
    if (!fileConfig.offlineWcagReady) {
      fileIssues.push('offlineWcagReady muss auf true gesetzt sein (WCAG 2.2 AA im Funkloch).');
    }
  }

  // Chat-level check
  const trimmedChat = chatInput.trim();
  const upperChat = trimmedChat.toUpperCase();
  if (!upperChat.includes(quest.requiredSlashCommand)) {
    chatIssues.push(`Das erforderliche Chat-Kommando ${quest.requiredSlashCommand} fehlt.`);
  }
  for (const kw of quest.requiredChatKeywords) {
    if (!upperChat.includes(kw.toUpperCase())) {
      chatIssues.push(`Im Chat-Prompt fehlt das Schlüsselwort "${kw}".`);
    }
  }

  const filePassed = fileIssues.length === 0;
  const chatPassed = chatIssues.length === 0;
  return {
    filePassed,
    chatPassed,
    overallPassed: filePassed && chatPassed,
    fileIssues,
    chatIssues,
  };
}

export function renderAgentConfigFileText(
  quest: NicheDetectiveCase,
  cfg: AgentFileConfigDraft
): string {
  if (quest.fileFormat === 'MARKDOWN') {
    return [
      `# ${quest.fileName}`,
      ``,
      `- **agentId**: \`${cfg.agentId}\``,
      `- **role**: ${cfg.role}`,
      `- **privacyMode**: \`${cfg.privacyMode}\``,
      `- **sandboxNetwork**: \`${cfg.sandboxNetwork}\``,
      `- **untrustedInputGuard**: \`${cfg.untrustedInputGuard}\``,
      `- **hallucinationFallback**: \`${cfg.hallucinationFallback}\``,
      `- **offlineWcagReady**: \`${cfg.offlineWcagReady}\``,
      `- **budgetEurLimit**: \`${cfg.budgetEurLimit} EUR\``,
      ``,
      `## Ziel-Nischenprodukt (Entwurf · HOLD)`,
      `${quest.nicheProductDossier.productName} — ${quest.nicheProductDossier.targetNiche}`,
    ].join('\n');
  }

  return JSON.stringify(
    {
      schema: 'capital-ai.agent-config@1',
      file: quest.fileName,
      nicheQuestId: quest.id,
      config: cfg,
      governance: {
        publication: 'HOLD',
        additionalBudgetEur: 0,
      },
    },
    null,
    2
  );
}
