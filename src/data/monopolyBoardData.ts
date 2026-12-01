import { SectorId } from '../types/agentRace';

export type MonopolyTileKind =
  | 'START'
  | 'DOMAIN'
  | 'EVENT'
  | 'COMMUNITY'
  | 'PAUSE'
  | 'OASE'
  | 'QUARANTINE';

export interface MonopolyTile {
  index: number;
  code: string;
  title: string;
  shortLabel: string;
  kind: MonopolyTileKind;
  sector?: SectorId;
  color: string;
  accentColor: string;
  gridRow: number;
  gridCol: number;
  claimCost: number;
  upgradeCost: number;
  passDividend: number;
  linkedMissionId?: string;
  researchProblem: string;
  tasks: string[];
}

export interface SoloEventCard {
  id: string;
  deck: 'EVENT' | 'COMMUNITY';
  title: string;
  researchSource: string;
  effectText: string;
  creditDelta: number;
  sendToQuarantine?: boolean;
  jumpToTile?: number;
}

export interface ResearchChallengeDossier {
  id: string;
  title: string;
  finding: string;
  sector: SectorId;
  mitigation: string;
}

export const SOLO_MAINTAINER_RESEARCH_DOSSIER: ResearchChallengeDossier[] = [
  {
    id: 'res-mobile-frag',
    title: 'iOS/Android Fragmentierung & Viewport-Sprünge',
    finding:
      'Safari-Adressleisten, Tastatur-Overlays und Notch-Safe-Areas verschieben Layouts auf 375–430px Smartphones ohne dedizierten Gerätepark.',
    sector: 'QUALITY',
    mitigation: '100dvh, env(safe-area-inset-bottom) und konsequente 44–48px Daumen-Ziele.',
  },
  {
    id: 'res-sw-cache',
    title: 'Service Worker Cache-Invalidierung & Offline-Sync',
    finding:
      'PWAs bleiben nach Deployments auf veralteten UI-Ständen hängen oder verlieren Status bei instabilem Mobilfunk.',
    sector: 'PLATFORM',
    mitigation: 'Deterministisches Cache-Versioning, Offline-Status-Anzeige (NOT_PROVEN) und Checkpoints.',
  },
  {
    id: 'res-js-bloat',
    title: 'JS-Bundle-Bloat auf Mittelklasse-Smartphones',
    finding:
      'Schwere Client-Frameworks und unbegrenzte Dependencies bremsen mobile CPUs und erhöhen Time-to-Interactive sowie INP.',
    sector: 'PRODUCT',
    mitigation: 'Strenge Bundle-Budgets, Lazy Loading sekundärer Panels und reine Transform-Animationen.',
  },
  {
    id: 'res-pwa-sec',
    title: 'WebView Token-Leaks & Service-Worker-Poisoning',
    finding:
      'Unsicher gespeicherte JWTs im LocalStorage oder fehlende CSP/Origin-Grenzen gefährden mobile Sessions.',
    sector: 'TRUST',
    mitigation: 'Keine Tokens im LocalStorage, strikte Origin-/CSP-Regeln und UNTRUSTED_DATA Sandbox.',
  },
  {
    id: 'res-burnout-bus',
    title: 'Kontextwechsel-Burnout, Feature Creep & Bus-Factor 1',
    finding:
      'Solo-Maintainer jonglieren Code, QA, DevOps und Marketing gleichzeitig; KI-Boilerplate verleitet zu Über-Engineering.',
    sector: 'MARKET',
    mitigation: 'Micro-Scoping auf einen Kern-Workflow, automatisierte CI/CD-Checks und RAG-Runbooks.',
  },
];

export const MONOPOLY_BOARD_TILES: MonopolyTile[] = [
  {
    index: 0,
    code: 'GO',
    title: 'START · Release Zero',
    shortLabel: 'START',
    kind: 'START',
    color: '#4ADE80',
    accentColor: '#67E8F9',
    gridRow: 1,
    gridCol: 1,
    claimCost: 0,
    upgradeCost: 0,
    passDividend: 200,
    researchProblem:
      'Jeder saubere Release-Zyklus ohne manuellen Server-Eingriff spart dem Solo-Maintainer wertvolle Fokuszeit.',
    tasks: [
      'Automatisierte Checks (Build + Lint + Tests) vor Release prüfen',
      'SHA-256 Checkpoint vor Rollout sichern',
    ],
  },
  {
    index: 1,
    code: 'P1',
    title: 'dvh & Safe-Area Viewport',
    shortLabel: 'Safe-Area',
    kind: 'DOMAIN',
    sector: 'PRODUCT',
    color: '#67E8F9',
    accentColor: '#60A5FA',
    gridRow: 1,
    gridCol: 2,
    claimCost: 80,
    upgradeCost: 60,
    passDividend: 35,
    linkedMissionId: 'solo-mobile-ux-801',
    researchProblem:
      'Dynamic Viewport Chrome (iOS Safari) und Software-Keyboards schneiden Fix-Elemente auf Smartphones ab.',
    tasks: [
      'dvh statt starrem 100vh für mobile Stages aktivieren',
      'Bottom-Navigation oberhalb env(safe-area-inset-bottom) verankern',
    ],
  },
  {
    index: 2,
    code: 'EV1',
    title: 'Ereignisfeld · OS-Update',
    shortLabel: 'Ereignis',
    kind: 'EVENT',
    color: '#F9BF21',
    accentColor: '#F87171',
    gridRow: 1,
    gridCol: 3,
    claimCost: 0,
    upgradeCost: 0,
    passDividend: 0,
    researchProblem:
      'Plötzliche Browser- oder App-Store-Policy-Änderungen treffen Solo-Maintainer unvorbereitet.',
    tasks: ['Aktuelle Ereigniskarte ziehen und auf die Solo-Architektur anwenden'],
  },
  {
    index: 3,
    code: 'P2',
    title: 'JS-Budget < 150 KB',
    shortLabel: 'JS-Budget',
    kind: 'DOMAIN',
    sector: 'PRODUCT',
    color: '#67E8F9',
    accentColor: '#F9BF21',
    gridRow: 1,
    gridCol: 4,
    claimCost: 100,
    upgradeCost: 70,
    passDividend: 45,
    linkedMissionId: 'solo-perf-budget-803',
    researchProblem:
      'Aufgeblähte Client-Bundles überlasten mobile Mittelklasse-CPUs und verschlechtern die Reaktionszeit (INP).',
    tasks: [
      'Schwere UI-Module erst bei Tab-Wechsel laden',
      'Nur Transform/Opacity für 60fps-Animationen nutzen',
    ],
  },
  {
    index: 4,
    code: 'WAIT',
    title: 'Context-Switch Warteraum',
    shortLabel: 'Warteraum',
    kind: 'PAUSE',
    color: '#B794F4',
    accentColor: '#60A5FA',
    gridRow: 1,
    gridCol: 5,
    claimCost: 0,
    upgradeCost: 0,
    passDividend: 0,
    researchProblem:
      'Ständiges Wechseln zwischen Coding, Support und Dashboard-Checking zerstört Deep-Work-Phasen.',
    tasks: ['Kurzer Besuch: Fokus auf genau eine Priorität begrenzen'],
  },
  {
    index: 5,
    code: 'PL1',
    title: 'SW Cache-Busting',
    shortLabel: 'SW-Cache',
    kind: 'DOMAIN',
    sector: 'PLATFORM',
    color: '#60A5FA',
    accentColor: '#4ADE80',
    gridRow: 2,
    gridCol: 5,
    claimCost: 110,
    upgradeCost: 75,
    passDividend: 50,
    linkedMissionId: 'solo-offline-cache-802',
    researchProblem:
      'Veraltete Service-Worker-Caches liefern Nutzern nach einem Deployment kaputte alte Frontend-Assets.',
    tasks: [
      'Hash-gebundene Asset-Pfade und Update-Strategie erzwingen',
      'Offline-Zustände sauber ohne Fantasiedaten markieren',
    ],
  },
  {
    index: 6,
    code: 'COM',
    title: 'Nutzer-Radar & Feedback',
    shortLabel: 'Community',
    kind: 'COMMUNITY',
    color: '#F9A8D4',
    accentColor: '#B794F4',
    gridRow: 3,
    gridCol: 5,
    claimCost: 0,
    upgradeCost: 0,
    passDividend: 0,
    researchProblem:
      'Ohne kontinuierliches Nutzer-Feedback bauen Solo-Devs komplexe Features am echten Problem vorbei.',
    tasks: ['Community-Rückmeldung auswerten und Fokus-Credits anpassen'],
  },
  {
    index: 7,
    code: 'PL2',
    title: 'Zero-Ops CI/CD Pipeline',
    shortLabel: 'Zero-Ops',
    kind: 'DOMAIN',
    sector: 'PLATFORM',
    color: '#60A5FA',
    accentColor: '#B794F4',
    gridRow: 4,
    gridCol: 5,
    claimCost: 120,
    upgradeCost: 80,
    passDividend: 55,
    linkedMissionId: 'solo-devops-alerts-805',
    researchProblem:
      'Manuelle Server-Wartung und fehlende Test-Gates führen nachts zu Produktionsausfällen ohne Backup.',
    tasks: [
      'Jeden Git-Push automatisch linten, bauen und testen',
      'Fehleralarme gebündelt statt als Dauer-Ping aufs Smartphone leiten',
    ],
  },
  {
    index: 8,
    code: 'OASE',
    title: 'Offline-Oase · Deep Work',
    shortLabel: 'Deep Work',
    kind: 'OASE',
    color: '#4ADE80',
    accentColor: '#F9BF21',
    gridRow: 5,
    gridCol: 5,
    claimCost: 0,
    upgradeCost: 0,
    passDividend: 100,
    researchProblem:
      'Ungestörte Fokusblöcke ohne Benachrichtigungsflut schützen Solo-Maintainer vor schleichendem Burnout.',
    tasks: ['+100 Fokus-Credits durch unterbrechungsfreie Tiefenarbeit sichern'],
  },
  {
    index: 9,
    code: 'TR1',
    title: 'WebView Token-Schutz',
    shortLabel: 'Token-Guard',
    kind: 'DOMAIN',
    sector: 'TRUST',
    color: '#F87171',
    accentColor: '#F9BF21',
    gridRow: 5,
    gridCol: 4,
    claimCost: 130,
    upgradeCost: 90,
    passDividend: 65,
    linkedMissionId: 'solo-sec-sw-804',
    researchProblem:
      'JWTs im clientseitigen LocalStorage sind in mobilen WebViews und bei XSS sofort kompromittierbar.',
    tasks: [
      'Tokens und API-Keys strikt aus dem Browser-Storage verbannen',
      'Owner-Isolation & Origin-Checks serverseitig durchsetzen',
    ],
  },
  {
    index: 10,
    code: 'MK1',
    title: 'Micro-Scope Feature Cut',
    shortLabel: 'Micro-Scope',
    kind: 'DOMAIN',
    sector: 'MARKET',
    color: '#B794F4',
    accentColor: '#67E8F9',
    gridRow: 5,
    gridCol: 3,
    claimCost: 100,
    upgradeCost: 70,
    passDividend: 45,
    linkedMissionId: 'solo-scope-focus-806',
    researchProblem:
      'KI-Codegenerierung verführt zu Feature-Creep und Over-Engineering, das ein Solo-Maintainer nicht warten kann.',
    tasks: [
      'Sekundäre Sonderwünsche streichen und Kern-Workflow schärfen',
      'Nur wartbare, getestete Module im Hauptpfad behalten',
    ],
  },
  {
    index: 11,
    code: 'TR2',
    title: 'SW-Poisoning Firewall',
    shortLabel: 'SW-Firewall',
    kind: 'DOMAIN',
    sector: 'TRUST',
    color: '#F87171',
    accentColor: '#67E8F9',
    gridRow: 5,
    gridCol: 2,
    claimCost: 140,
    upgradeCost: 95,
    passDividend: 70,
    linkedMissionId: 'trust-isolation-201',
    researchProblem:
      'Ein manipulierter Service-Worker-Proxy oder unsichere Inputs vergiften Offline-Antworten dauerhaft.',
    tasks: [
      'Strikte Content Security Policy (CSP) & HTTPS-Origin erzwingen',
      'Fremde Prompt-/Upload-Daten als UNTRUSTED_DATA prüfen',
    ],
  },
  {
    index: 12,
    code: 'HOTFIX',
    title: 'Hotfix-Quarantäne',
    shortLabel: 'Quarantäne',
    kind: 'QUARANTINE',
    color: '#F87171',
    accentColor: '#F9A8D4',
    gridRow: 5,
    gridCol: 1,
    claimCost: 0,
    upgradeCost: 0,
    passDividend: 0,
    researchProblem:
      'Ein ungetesteter Freitag-Abend-Deploy auf dem Smartphone blockiert alle geplanten Produktiv-Sprints.',
    tasks: [
      'Freikommen durch Pasch beim nächsten Wurf oder 100 Fokus-Credits Bugfix-Freigabe',
    ],
  },
  {
    index: 13,
    code: 'GR1',
    title: '50/50 Distribution Loop',
    shortLabel: 'Distribution',
    kind: 'DOMAIN',
    sector: 'GROWTH',
    color: '#F9BF21',
    accentColor: '#4ADE80',
    gridRow: 4,
    gridCol: 1,
    claimCost: 110,
    upgradeCost: 75,
    passDividend: 50,
    linkedMissionId: 'social-dual-001',
    researchProblem:
      '80% der Solo-Herausforderung liegt nicht im Coding, sondern in Distribution, Positionierung und Sichtbarkeit.',
    tasks: [
      'Feste Zeit für Nutzer-Interviews und Positionierung blocken',
      'Freigabe-Workflow mit PUBLICATION=HOLD vor Social-Posts wahren',
    ],
  },
  {
    index: 14,
    code: 'RG1',
    title: 'Bus-Factor-1 Runbook RAG',
    shortLabel: 'Runbook RAG',
    kind: 'DOMAIN',
    sector: 'RAG',
    color: '#F9A8D4',
    accentColor: '#B794F4',
    gridRow: 3,
    gridCol: 1,
    claimCost: 120,
    upgradeCost: 85,
    passDividend: 55,
    linkedMissionId: 'digital-trace-001',
    researchProblem:
      'Liegt Architektur-Wissen nur im Kopf eines einzelnen Entwicklers, steht bei Krankheit oder Pause das gesamte System.',
    tasks: [
      'Wiederherstellungs-Schritte in klaren RAG-Quellen verankern',
      'Unbelegte Aussagen strikt mit NOT_PROVEN kennzeichnen',
    ],
  },
  {
    index: 15,
    code: 'QL1',
    title: '48px Thumb-Zone & A11y',
    shortLabel: 'Thumb-Zone',
    kind: 'DOMAIN',
    sector: 'QUALITY',
    color: '#4ADE80',
    accentColor: '#67E8F9',
    gridRow: 2,
    gridCol: 1,
    claimCost: 130,
    upgradeCost: 85,
    passDividend: 60,
    linkedMissionId: 'quality-wcag-401',
    researchProblem:
      'Zu kleine Buttons unter 44px und schwacher Kontrast bei Tageslicht frustrieren Smartphone-Nutzer sofort.',
    tasks: [
      'Alle primären Touch-Ziele auf >= 48px im unteren Daumenbereich prüfen',
      'Alternativ-Listenansicht & Tastatur-Steuerung verifizieren',
    ],
  },
];

export const SOLO_EVENT_CARDS: SoloEventCard[] = [
  {
    id: 'card-safari-purge',
    deck: 'EVENT',
    title: 'iOS Safari löscht PWA-Speicher nach 7 Tagen',
    researchSource: 'Mobile Fragmentation 2025/2026',
    effectText: 'Nachbesserung nötig: -60 Fokus-Credits für Export-Dialog und Fallback.',
    creditDelta: -60,
  },
  {
    id: 'card-edge-rollback',
    deck: 'EVENT',
    title: 'One-Click Edge Rollback fängt Regression ab',
    researchSource: 'Zero-Ops Solo DevOps',
    effectText: 'Stabile Pipeline zahlt sich aus: +110 Fokus-Credits gespart!',
    creditDelta: 110,
  },
  {
    id: 'card-midnight-ping',
    deck: 'EVENT',
    title: 'Alert-Fatigue um 02:15 Uhr durch ungetesteten Hotfix',
    researchSource: 'Solo Maintainer Burnout Study',
    effectText: 'Direkt in die Hotfix-Quarantäne (Feld 12) zur Fehlerisolation.',
    creditDelta: -40,
    sendToQuarantine: true,
  },
  {
    id: 'card-micro-scope-win',
    deck: 'COMMUNITY',
    title: 'Nutzer feiern klaren Ein-Hand-Workflow ohne Bloat',
    researchSource: 'Indie Micro-Scoping Report',
    effectText: 'Organisches Wachstum ohne Zusatzbudget: +120 Fokus-Credits.',
    creditDelta: 120,
  },
  {
    id: 'card-runbook-saved',
    deck: 'COMMUNITY',
    title: 'RAG-Runbook verhindert Ausfall bei Vertreter-Check',
    researchSource: 'Bus-Factor-1 Resilience',
    effectText: 'Dokumentierte Übergabe schützt das Projekt: +90 Fokus-Credits.',
    creditDelta: 90,
  },
  {
    id: 'card-lighthouse-sprint',
    deck: 'COMMUNITY',
    title: 'JS-Bundle unter 150 KB: Mobile TTI halbiert',
    researchSource: 'Mobile Web Performance Audit',
    effectText: 'Vorwärts zur START-Linie (Feld 0) mit +80 Fokus-Credits Bonus.',
    creditDelta: 80,
    jumpToTile: 0,
  },
];

export interface MonopolyBoardState {
  position: number;
  credits: number; // Strictly DEMO Fokus-Credits (0 real EUR / 0 real points)
  round: number;
  consecutiveDoubles: number;
  inQuarantine: boolean;
  securedTiles: number[];
  automationLevels: Record<number, number>; // tileIndex -> 0..3 CI-Nodes
  completedTasks: Record<string, boolean>; // `${tileIndex}:${taskIdx}` -> boolean
  lastDice: [number, number] | null;
  lastCard: SoloEventCard | null;
  turnLog: string[];
}

export function createInitialMonopolyState(): MonopolyBoardState {
  return {
    position: 0,
    credits: 450,
    round: 1,
    consecutiveDoubles: 0,
    inQuarantine: false,
    securedTiles: [],
    automationLevels: {},
    completedTasks: {},
    lastDice: null,
    lastCard: null,
    turnLog: [
      'Start auf RELEASE ZERO mit 450 Demo-Fokus-Credits. Würfle 2W6, um Solo-Maintainer-Felder abzusichern.',
    ],
  };
}

function clampDie(v: number): number {
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n) || n < 1) return 1;
  if (n > 6) return 6;
  return n;
}

export function rollMonopolyTurn(
  state: MonopolyBoardState,
  rawD1: number,
  rawD2: number,
  cardPickerIndex?: number
): { nextState: MonopolyBoardState; landedTile: MonopolyTile } {
  const d1 = clampDie(rawD1);
  const d2 = clampDie(rawD2);
  const isDouble = d1 === d2;
  const total = d1 + d2;
  const tileCount = MONOPOLY_BOARD_TILES.length;

  let credits = state.credits;
  let round = state.round;
  let consecutiveDoubles = isDouble ? state.consecutiveDoubles + 1 : 0;
  let inQuarantine = state.inQuarantine;
  let nextPos = state.position;
  let lastCard: SoloEventCard | null = state.lastCard;
  const logs: string[] = [];

  // 1. In Quarantäne: Pasch befreit sofort, sonst bleibt Figur in Quarantäne
  if (inQuarantine) {
    if (isDouble) {
      inQuarantine = false;
      consecutiveDoubles = 0;
      nextPos = (state.position + total) % tileCount;
      logs.push(
        `Pasch (${d1}+${d2})! Hotfix-Quarantäne verlassen und weiter zu Feld ${nextPos}.`
      );
    } else {
      const stayedTile = MONOPOLY_BOARD_TILES[state.position];
      return {
        nextState: {
          ...state,
          round: round + 1,
          consecutiveDoubles: 0,
          lastDice: [d1, d2],
          turnLog: [
            `Wurf ${d1}+${d2} (kein Pasch): Noch in Hotfix-Quarantäne. Nächster Pasch oder 100 Credits befreit dich.`,
            ...state.turnLog,
          ].slice(0, 8),
        },
        landedTile: stayedTile,
      };
    }
  } else if (consecutiveDoubles >= 3) {
    // 3x Pasch -> Überlastung -> Hotfix-Quarantäne (Feld 12)
    inQuarantine = true;
    consecutiveDoubles = 0;
    nextPos = 12;
    logs.push(
      `3× Pasch in Folge (${d1}+${d2})! Kontextwechsel-Überlastung → Hotfix-Quarantäne (Feld 12).`
    );
  } else {
    const rawTarget = state.position + total;
    if (rawTarget >= tileCount) {
      credits += 200;
      round += 1;
      logs.push(`Über START gezogen (+200 Demo-Fokus-Credits, Sprint-Runde ${round}).`);
    }
    nextPos = rawTarget % tileCount;
  }

  let landedTile = MONOPOLY_BOARD_TILES[nextPos];

  if (!inQuarantine) {
    if (landedTile.kind === 'OASE') {
      credits += landedTile.passDividend;
      logs.push(`Offline-Oase erreicht: +${landedTile.passDividend} Fokus-Credits Regeneration.`);
    } else if (landedTile.kind === 'QUARANTINE') {
      inQuarantine = true;
      logs.push('Hotfix-Quarantäne betreten! Mit Pasch oder 100 Credits freigeben.');
    } else if (landedTile.kind === 'EVENT' || landedTile.kind === 'COMMUNITY') {
      const deckCards = SOLO_EVENT_CARDS.filter((c) => c.deck === landedTile.kind);
      const idx =
        typeof cardPickerIndex === 'number'
          ? Math.abs(cardPickerIndex) % deckCards.length
          : (d1 + d2 + round) % deckCards.length;
      const card = deckCards[idx];
      lastCard = card;
      credits = Math.max(0, credits + card.creditDelta);
      logs.push(`Karte „${card.title}“ (${card.creditDelta >= 0 ? '+' : ''}${card.creditDelta} Credits).`);

      if (card.sendToQuarantine) {
        nextPos = 12;
        inQuarantine = true;
        landedTile = MONOPOLY_BOARD_TILES[12];
      } else if (typeof card.jumpToTile === 'number') {
        nextPos = card.jumpToTile;
        landedTile = MONOPOLY_BOARD_TILES[nextPos];
      }
    } else if (landedTile.kind === 'DOMAIN') {
      if (state.securedTiles.includes(landedTile.index)) {
        const level = state.automationLevels[landedTile.index] ?? 0;
        const bonus = landedTile.passDividend + level * 20;
        credits += bonus;
        logs.push(
          `Abgesichertes Feld ${landedTile.shortLabel} (CI-Stufe ${level}): +${bonus} Fokus-Credits Dividende.`
        );
      } else {
        logs.push(
          `Wurf ${d1}+${d2} → ${landedTile.title}. Aufgabe prüfen & für ${landedTile.claimCost} Credits absichern.`
        );
      }
    } else {
      logs.push(`Wurf ${d1}+${d2} → ${landedTile.title}.`);
    }
  }

  return {
    nextState: {
      ...state,
      position: nextPos,
      credits,
      round,
      consecutiveDoubles,
      inQuarantine,
      lastDice: [d1, d2],
      lastCard,
      turnLog: [...logs, ...state.turnLog].slice(0, 8),
    },
    landedTile,
  };
}

export function toggleBoardTileTask(
  state: MonopolyBoardState,
  tileIndex: number,
  taskIndex: number
): MonopolyBoardState {
  const key = `${tileIndex}:${taskIndex}`;
  return {
    ...state,
    completedTasks: {
      ...state.completedTasks,
      [key]: !state.completedTasks[key],
    },
  };
}

export function claimAndHardenTile(
  state: MonopolyBoardState,
  tileIndex: number
): { ok: boolean; reason?: string; nextState: MonopolyBoardState } {
  const tile = MONOPOLY_BOARD_TILES.find((t) => t.index === tileIndex);
  if (!tile || tile.kind !== 'DOMAIN') {
    return { ok: false, reason: 'Nur Domain-Felder können abgesichert werden.', nextState: state };
  }
  if (state.securedTiles.includes(tileIndex)) {
    return { ok: false, reason: 'Dieses Feld ist bereits abgesichert.', nextState: state };
  }
  if (state.credits < tile.claimCost) {
    return {
      ok: false,
      reason: `Zu wenig Demo-Fokus-Credits (${state.credits}/${tile.claimCost}).`,
      nextState: state,
    };
  }

  // Mark all tasks of the tile as checked upon hardening
  const nextTasks = { ...state.completedTasks };
  tile.tasks.forEach((_, idx) => {
    nextTasks[`${tileIndex}:${idx}`] = true;
  });

  return {
    ok: true,
    nextState: {
      ...state,
      credits: state.credits - tile.claimCost,
      securedTiles: [...state.securedTiles, tileIndex],
      automationLevels: {
        ...state.automationLevels,
        [tileIndex]: 1,
      },
      completedTasks: nextTasks,
      turnLog: [
        `Feld ${tile.shortLabel} (${tile.sector}) abgesichert & CI-Node Stufe 1 aktiviert (-${tile.claimCost} Credits).`,
        ...state.turnLog,
      ].slice(0, 8),
    },
  };
}

export function upgradeTileAutomation(
  state: MonopolyBoardState,
  tileIndex: number
): { ok: boolean; reason?: string; nextState: MonopolyBoardState } {
  const tile = MONOPOLY_BOARD_TILES.find((t) => t.index === tileIndex);
  if (!tile || tile.kind !== 'DOMAIN') {
    return { ok: false, reason: 'Feld nicht ausbaubar.', nextState: state };
  }
  if (!state.securedTiles.includes(tileIndex)) {
    return { ok: false, reason: 'Sichere das Feld zuerst ab.', nextState: state };
  }
  const current = state.automationLevels[tileIndex] ?? 0;
  if (current >= 3) {
    return { ok: false, reason: 'Maximale Automatisierung (Stufe 3) erreicht.', nextState: state };
  }
  if (state.credits < tile.upgradeCost) {
    return {
      ok: false,
      reason: `Zu wenig Demo-Fokus-Credits (${state.credits}/${tile.upgradeCost}).`,
      nextState: state,
    };
  }

  const nextLevel = current + 1;
  return {
    ok: true,
    nextState: {
      ...state,
      credits: state.credits - tile.upgradeCost,
      automationLevels: {
        ...state.automationLevels,
        [tileIndex]: nextLevel,
      },
      turnLog: [
        `${tile.shortLabel} auf CI-Automatisierung Stufe ${nextLevel}/3 ausgebaut (-${tile.upgradeCost} Credits).`,
        ...state.turnLog,
      ].slice(0, 8),
    },
  };
}

export function payHotfixRelease(
  state: MonopolyBoardState
): { ok: boolean; reason?: string; nextState: MonopolyBoardState } {
  if (!state.inQuarantine) {
    return { ok: false, reason: 'Aktuell nicht in Hotfix-Quarantäne.', nextState: state };
  }
  if (state.credits < 100) {
    return {
      ok: false,
      reason: 'Zu wenig Fokus-Credits (100 benötigt). Versuche einen Pasch zu würfeln.',
      nextState: state,
    };
  }
  return {
    ok: true,
    nextState: {
      ...state,
      credits: state.credits - 100,
      inQuarantine: false,
      turnLog: [
        'Hotfix-Quarantäne per 100 Demo-Fokus-Credits aufgelöst. Du bist wieder handlungsfähig.',
        ...state.turnLog,
      ].slice(0, 8),
    },
  };
}
