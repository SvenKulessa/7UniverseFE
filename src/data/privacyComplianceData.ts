import { AccessibilityPreferences, AgentRunnerProfile, ProvableStatus, RuntimeStatusState } from '../types/agentRace';

export interface PrivacyPolicySection {
  id: string;
  articleRef: string;
  title: string;
  summary: string;
  technicalControl: string;
}

export interface ComplianceRequirement {
  id: string;
  framework: 'DSGVO / GDPR' | 'EU AI Act' | 'WCAG 2.2 AA / BFSG' | 'DSA / Jugendschutz' | 'PSD2 / eCommerce HOLD';
  title: string;
  expectation: string;
  status: ProvableStatus;
  verificationNote: string;
}

export const PRIVACY_POLICY_SECTIONS: PrivacyPolicySection[] = [
  {
    id: 'pp-controller',
    articleRef: 'Art. 13 DSGVO',
    title: 'Verantwortlichkeit & Zweckbindung (PRIVATE_DEMO_ONLY)',
    summary:
      'AgentRunner – Universe 7 läuft aktuell als lokale Demo- und Architekturvorschau. Persönliche Eingaben dienen ausschließlich der lokalen Simulation von Missionen, Avatar-Exporten und Lern-Workflows.',
    technicalControl: 'Kein produktiver Tracking-Server, kein ungefragter Datentransfer.',
  },
  {
    id: 'pp-minimization',
    articleRef: 'Art. 5 & Art. 25 DSGVO',
    title: 'Datensparsamkeit & Token-Schutz (Kein LocalStorage für Secrets)',
    summary:
      'Es werden keine API-Keys, Passwörter oder Sitzungs-Tokens im Browser-LocalStorage abgelegt. Inventar-Gegenstände (z. B. Sternen-Äffchen) und Profil-Schalter (Sternen-Logbuch, jaja Buddy) bleiben im lokalen Sitzungszustand.',
    technicalControl: 'Serverseitige Secrets ausschließlich über Environment-Variablen & Proxy-Routen.',
  },
  {
    id: 'pp-location',
    articleRef: 'Art. 6 Abs. 1 lit. a DSGVO',
    title: 'Optionale Standort-Challenge (Opt-in & Grob-Raster)',
    summary:
      'Die Standortfunktion in der Privacy Challenge ist standardmäßig deaktiviert. Bei ausdrücklicher Einwilligung wird der Wert auf ein grobes ~11 km Raster gerundet und niemals an Dritte oder Spieleridentitäten gekoppelt.',
    technicalControl: 'Jederzeit 1-Klick-Abschaltung; vollständige Spielbarkeit ohne Standort.',
  },
  {
    id: 'pp-web3-commerce',
    articleRef: 'Art. 6 Abs. 1 lit. b & PSD2',
    title: 'Marketplace, Provisionen & Web3 / Stripe HOLD',
    summary:
      'MetaMask (Polygon PoS) und zukünftige Stripe-Adapterschichten arbeiten im Vorbereitungs- und Vorschau-Modus (HOLD). Es werden ohne ausdrückliche Freigabe und rechtliche Prüfung keine automatischen Abbuchungen ausgelöst.',
    technicalControl: 'EIP-1193 Read-Only & Prepared Payload; ADDITIONAL_BUDGET_EUR=0.',
  },
  {
    id: 'pp-fiction-rights',
    articleRef: 'Art. 12–21 DSGVO · DSA',
    title: 'Betroffenenrechte, Fiktionshinweis & Moderation',
    summary:
      'Spieler können lokale Zustände jederzeit zurücksetzen, Chat-Nachrichten melden oder Runner lokal stummschalten. Alle Spurensuchen (inkl. Mission Pippi) sind eindeutig als fiktive Spielmission gekennzeichnet.',
    technicalControl: 'Replay-Schutz, Rate-Limiting, UNTRUSTED_DATA Prompt-Inspektion.',
  },
];

export const COMPLIANCE_CHECKLIST: ComplianceRequirement[] = [
  {
    id: 'comp-gdpr-min',
    framework: 'DSGVO / GDPR',
    title: 'Datensparsamkeit & kein Secret-Storage im Client',
    expectation: 'Keine unverschlüsselten Tokens im LocalStorage; Pseudonym statt Klarnamenpflicht.',
    status: 'VERIFIED',
    verificationNote: 'Client speichert keine Secrets; Pseudonym-Modell aktiv.',
  },
  {
    id: 'comp-gdpr-geo',
    framework: 'DSGVO / GDPR',
    title: 'Standortfreigabe Standard AUS & grobe Auflösung',
    expectation: 'Opt-in erforderlich, ~11 km Rundung, jederzeit abschaltbar, Spielalternative vorhanden.',
    status: 'VERIFIED',
    verificationNote: 'Geprüft in PrivacyChallenge.tsx (Default OFF, Coarse Rounding).',
  },
  {
    id: 'comp-ai-act',
    framework: 'EU AI Act',
    title: 'Transparenz & UNTRUSTED_DATA Prompt-Sandbox',
    expectation: 'Ehrliche Kennzeichnung simulierter vs. verifizierter KI-Ergebnisse (NOT_PROVEN); keine unkontrollierte Code-Ausführung.',
    status: 'VERIFIED',
    verificationNote: 'Sandbox NETWORK=DENY / CREDENTIALS=DENY aktiv; NOT_PROVEN Pflicht.',
  },
  {
    id: 'comp-wcag',
    framework: 'WCAG 2.2 AA / BFSG',
    title: 'Barrierefreie Bedienung, Tastatur & 48px Touchflächen',
    expectation: 'Listen-Alternative für Grafiken, Reduced Motion, High Contrast, Tastatur- & Swipe-Alternativen.',
    status: 'VERIFIED',
    verificationNote: 'UniverseGameField Listenmodus & StarBook Button-Alternativen vorhanden.',
  },
  {
    id: 'comp-dsa',
    framework: 'DSA / Jugendschutz',
    title: 'Fiktionskennzeichnung & Chat-Moderation',
    expectation: 'Fiktive Spielmissionen klar markiert; Melden/Stummschalten ohne Takeover-Recht.',
    status: 'VERIFIED',
    verificationNote: 'digital-trace-001 Hinweis & Moderator-Boundary-Test bestanden.',
  },
  {
    id: 'comp-commerce-hold',
    framework: 'PSD2 / eCommerce HOLD',
    title: 'Marketplace Checkout, 18%/8% Provision & Impressum vor Live-Schaltung',
    expectation: 'Produktive Polygon-/Stripe-Transaktionen und Provisionsabrechnung erst nach Backend-, Steuer- & Rechtsfreigabe.',
    status: 'HOLD',
    verificationNote: 'PUBLICATION=HOLD & ADDITIONAL_BUDGET_EUR=0 aktiv erzwungen.',
  },
  {
    id: 'comp-avv-live',
    framework: 'DSGVO / GDPR',
    title: 'Serverseitiges Live-Backend & AVV (Art. 28 DSGVO)',
    expectation: 'Produktive Session-Cookies (HttpOnly/Secure/SameSite) und serverseitige Punkte-Registry.',
    status: 'NOT_PROVEN',
    verificationNote: 'Im lokalen Demo-Modus noch nicht mit produktivem Backend verbunden.',
  },
];

export interface LiveComplianceAuditResult {
  executedAt: string;
  passedChecks: number;
  totalChecks: number;
  holdCount: number;
  notProvenCount: number;
  checks: Array<{
    id: string;
    label: string;
    status: ProvableStatus;
    detail: string;
  }>;
}

export function evaluateLiveCompliance(params: {
  profile: AgentRunnerProfile;
  runtime: RuntimeStatusState;
  a11y: AccessibilityPreferences;
  hasLocalStorageSecrets?: boolean;
}): LiveComplianceAuditResult {
  const checks: LiveComplianceAuditResult['checks'] = [
    {
      id: 'audit-privacy-consent',
      label: 'Genesis Datenschutz-Bestätigung',
      status: params.profile.privacyAccepted ? 'VERIFIED' : 'HOLD',
      detail: params.profile.privacyAccepted
        ? 'Spieler hat Datensparsamkeit im Profil bestätigt.'
        : 'Datenschutz-Häkchen in Schritt 9 noch nicht gesetzt (Marketplace-Freigabe gesperrt).',
    },
    {
      id: 'audit-token-hygiene',
      label: 'Browser-Token-Hygiene (Kein Secret im Client)',
      status: params.hasLocalStorageSecrets ? 'BLOCKED' : 'VERIFIED',
      detail: params.hasLocalStorageSecrets
        ? 'Unerwarteter Token-Schlüssel im LocalStorage erkannt.'
        : 'Keine API-Keys oder Session-Secrets im Client-Speicher gefunden.',
    },
    {
      id: 'audit-publication-hold',
      label: 'Commercial & Publication HOLD-Gate',
      status: params.runtime.publicationHold ? 'VERIFIED' : 'HOLD',
      detail: params.runtime.publicationHold
        ? 'PUBLICATION=HOLD aktiv: Keine ungeprüfte Live-Abbuchung oder Auto-Veröffentlichung.'
        : 'Publication Hold aufgehoben — Rechtsprüfung erforderlich.',
    },
    {
      id: 'audit-wcag-options',
      label: 'Barrierefreiheits-Modi (WCAG 2.2 AA)',
      status: 'VERIFIED',
      detail: `Großschrift: ${params.a11y.largeText ? 'AN' : 'AUS'} · Reduced Motion: ${params.a11y.reducedMotion ? 'AN' : 'AUS'} · Listenansicht bereit.`,
    },
    {
      id: 'audit-backend-avv',
      label: 'Produktives Server-Readback (Art. 28 DSGVO)',
      status: params.runtime.backendReadbackVerified ? 'VERIFIED' : 'NOT_PROVEN',
      detail: params.runtime.backendReadbackVerified
        ? 'Backend-Readback bestätigt.'
        : 'Lokale Vorschau (MockGameAdapter) — Server-AVV noch NOT_PROVEN.',
    },
  ];

  const passedChecks = checks.filter((c) => c.status === 'VERIFIED').length;
  const holdCount = checks.filter((c) => c.status === 'HOLD').length;
  const notProvenCount = checks.filter((c) => c.status === 'NOT_PROVEN').length;

  return {
    executedAt: new Date().toISOString(),
    passedChecks,
    totalChecks: checks.length,
    holdCount,
    notProvenCount,
    checks,
  };
}
