import React, { useState } from 'react';
import { Dices, Shield, Sparkles, Compass, CheckCircle2 } from 'lucide-react';
import { SectorId } from '../types/agentRace';

export interface DiceRollOutcome {
  dice1: number;
  dice2: number;
  sum: number;
  sector: SectorId;
  sectorHint: string;
  tacticalModifier: string;
  modifierDetail: string;
  isUniverse7Resonance: boolean;
  isPasch: boolean;
  rolledAt: string;
}

const SECTOR_ROLL_MAP: Record<number, { sector: SectorId; label: string }> = {
  1: { sector: 'PRODUCT', label: 'PRODUCT · Produktentwicklung & Code' },
  2: { sector: 'MARKET', label: 'MARKET · Marktforschung & Intelligence' },
  3: { sector: 'GROWTH', label: 'GROWTH · Marketing & Social Arena' },
  4: { sector: 'RAG', label: 'RAG · Wissen & Informationssuche' },
  5: { sector: 'TRUST', label: 'TRUST · Sicherheit & Deep-File-Guard' },
  6: { sector: 'PLATFORM', label: 'PLATFORM · Infrastruktur & Quality-Gate' },
};

const TACTIC_ROLL_MAP: Record<number, { name: string; detail: string }> = {
  1: {
    name: 'Evidence-Check',
    detail: 'Prüfe im Sektor mindestens ein lokales SHA-256 Protokoll auf Vollständigkeit.',
  },
  2: {
    name: 'Prompt-Sandbox',
    detail: 'Isoliere Eingaben strikt als UNTRUSTED_DATA mit NETWORK=DENY.',
  },
  3: {
    name: 'Coop-Tandem',
    detail: 'Nutze #Agentrunner Sabrina oder Team-Allianz für den nächsten Arbeitsschritt.',
  },
  4: {
    name: 'Deep-File-Scan',
    detail: 'Validiere Blueprint- oder ZIP-Pakete im Marketplace vor der Übernahme.',
  },
  5: {
    name: 'WCAG-Fokus',
    detail: 'Prüfe 48px-Touch-Ziele, Kontrast und alternative Listenansichten im Sektor.',
  },
  6: {
    name: 'AMVI-Kalibrierung',
    detail: 'Gleiche Task-Qualität gegen 50% Correctness / 20% Instruction / 15% / 15% ab.',
  },
};

function clampDie(value: number): number {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n) || n < 1) return 1;
  if (n > 6) return 6;
  return n;
}

/**
 * Deterministische Auswertung für die 2 Universe-7 Taktik-Würfel (2W6).
 * Vergeben niemals echte Punkte (0 reale Punkte, DEMO_ONLY).
 */
export function evaluateDiceRollTactics(d1: number, d2: number): DiceRollOutcome {
  const dice1 = clampDie(d1);
  const dice2 = clampDie(d2);
  const sum = dice1 + dice2;
  const sectorEntry = SECTOR_ROLL_MAP[dice1];
  const tacticEntry = TACTIC_ROLL_MAP[dice2];

  return {
    dice1,
    dice2,
    sum,
    sector: sectorEntry.sector,
    sectorHint: sectorEntry.label,
    tacticalModifier: tacticEntry.name,
    modifierDetail: tacticEntry.detail,
    isUniverse7Resonance: sum === 7,
    isPasch: dice1 === dice2,
    rolledAt: new Date().toISOString(),
  };
}

function rollSecureD6(): number {
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    const arr = new Uint32Array(1);
    globalThis.crypto.getRandomValues(arr);
    return (arr[0] % 6) + 1;
  }
  return Math.floor(Math.random() * 6) + 1;
}

const PIP_COORDS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
};

interface DieSvgProps {
  value: number;
  accentColor: string;
  label: string;
  reducedMotion: boolean;
  rolling: boolean;
}

const DieSvg: React.FC<DieSvgProps> = ({
  value,
  accentColor,
  label,
  reducedMotion,
  rolling,
}) => {
  const pips = PIP_COORDS[clampDie(value)];
  return (
    <svg
      width={68}
      height={68}
      viewBox="0 0 100 100"
      role="img"
      aria-label={`${label}: Augenzahl ${value}`}
      className={`shrink-0 ${!reducedMotion && rolling ? 'scale-95 transition-transform duration-150' : ''}`}
    >
      <rect
        x={6}
        y={6}
        width={88}
        height={88}
        rx={20}
        fill="#081229"
        stroke={accentColor}
        strokeWidth={4}
      />
      <rect
        x={12}
        y={12}
        width={76}
        height={76}
        rx={15}
        fill={`${accentColor}14`}
        stroke={`${accentColor}44`}
        strokeWidth={1.5}
      />
      {pips.map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r={8.5} fill={accentColor} />
      ))}
    </svg>
  );
};

interface UniverseDiceTacticsProps {
  reducedMotion: boolean;
  hasPaschShield: boolean;
  onApplySector: (sector: SectorId) => void;
  onRecordDiceEvidence: (outcome: DiceRollOutcome) => void;
  onUnlockPaschShield: (outcome: DiceRollOutcome) => void;
}

export const UniverseDiceTactics: React.FC<UniverseDiceTacticsProps> = ({
  reducedMotion,
  hasPaschShield,
  onApplySector,
  onRecordDiceEvidence,
  onUnlockPaschShield,
}) => {
  const [outcome, setOutcome] = useState<DiceRollOutcome>(() => evaluateDiceRollTactics(4, 3));
  const [history, setHistory] = useState<DiceRollOutcome[]>([]);
  const [rolling, setRolling] = useState(false);
  const [appliedTimestamp, setAppliedTimestamp] = useState<string | null>(null);

  const handleRollDice = () => {
    setRolling(true);
    const d1 = rollSecureD6();
    const d2 = rollSecureD6();
    const next = evaluateDiceRollTactics(d1, d2);

    const finalize = () => {
      setOutcome(next);
      setHistory((prev) => [next, ...prev].slice(0, 5));
      setRolling(false);
      setAppliedTimestamp(null);
      if (next.isPasch) {
        onUnlockPaschShield(next);
      }
      if (next.isUniverse7Resonance) {
        onRecordDiceEvidence(next);
      }
    };

    if (reducedMotion) {
      finalize();
    } else {
      window.setTimeout(finalize, 180);
    }
  };

  const handleApplyToSector = () => {
    onApplySector(outcome.sector);
    onRecordDiceEvidence(outcome);
    setAppliedTimestamp(outcome.rolledAt);
  };

  return (
    <section
      aria-label="Universe-7 Taktik-Würfel (2W6 Missions-Routing)"
      className="u7-panel rounded-2xl border border-[#67E8F9]/35 bg-[#0a1633]/90 p-4 space-y-4 text-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-400/15 pb-3">
        <div className="flex items-start gap-2.5">
          <Dices className="mt-0.5 h-5 w-5 shrink-0 text-[#67E8F9]" aria-hidden="true" />
          <div>
            <h3 className="font-display text-base font-bold text-[#F8FAFC]">
              Universe-7 Taktik-Würfel (2W6)
            </h3>
            <p className="text-slate-300">
              Würfel 1 steuert das LangGraph-Sektor-Routing, Würfel 2 den Taktik-Fokus. Summe 7 löst
              Universe-7-Resonanz aus, ein Pasch aktiviert den lokalen Taktik-Schild (0 reale Punkte).
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold ${
            hasPaschShield
              ? 'border-[#B794F4]/70 bg-[#B794F4]/15 text-[#B794F4]'
              : 'border-slate-400/30 bg-[#081229] text-slate-300'
          }`}
        >
          <Shield className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{hasPaschShield ? 'Taktik-Schild aktiv' : 'Kein Pasch-Schild'}</span>
        </span>
      </div>

      {/* 2 Dice Stage + Result Summary (Max 3 Colors: #67E8F9, #F9BF21, #B794F4) */}
      <div className="grid gap-4 sm:grid-cols-12 items-center">
        <div className="sm:col-span-5 flex items-center justify-center gap-4 rounded-xl border border-slate-400/20 bg-[#081229]/90 p-4">
          <div className="flex flex-col items-center gap-1">
            <DieSvg
              value={outcome.dice1}
              accentColor="#67E8F9"
              label="Würfel 1 (Sektor)"
              reducedMotion={reducedMotion}
              rolling={rolling}
            />
            <span className="font-mono text-[10px] text-[#67E8F9]">W1: Sektor</span>
          </div>
          <span className="font-mono text-lg font-bold text-slate-400" aria-hidden="true">
            +
          </span>
          <div className="flex flex-col items-center gap-1">
            <DieSvg
              value={outcome.dice2}
              accentColor="#F9BF21"
              label="Würfel 2 (Taktik)"
              reducedMotion={reducedMotion}
              rolling={rolling}
            />
            <span className="font-mono text-[10px] text-[#F9BF21]">W2: Taktik</span>
          </div>
        </div>

        <div
          role="region"
          aria-live="polite"
          aria-label="Aktuelles Würfelergebnis"
          className="sm:col-span-7 rounded-xl border border-slate-400/20 bg-[#081229]/85 p-3.5 space-y-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
            <span className="text-sm font-bold text-[#F8FAFC] tabular-nums">
              Ergebnis: {outcome.dice1} + {outcome.dice2} = {outcome.sum}
            </span>
            {outcome.isUniverse7Resonance && (
              <span className="inline-flex items-center gap-1 rounded-md border border-[#F9BF21]/60 bg-[#F9BF21]/15 px-2 py-0.5 text-[10px] font-bold text-[#F9BF21]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>UNIVERSE-7 RESONANZ (SUMME 7)</span>
              </span>
            )}
            {outcome.isPasch && (
              <span className="inline-flex items-center gap-1 rounded-md border border-[#B794F4]/60 bg-[#B794F4]/15 px-2 py-0.5 text-[10px] font-bold text-[#B794F4]">
                <Shield className="h-3 w-3" aria-hidden="true" />
                <span>PASCH-SCHILD (+INVENTAR)</span>
              </span>
            )}
          </div>

          <div className="space-y-1">
            <div className="font-semibold text-[#67E8F9]">{outcome.sectorHint}</div>
            <div className="text-slate-200">
              <strong className="text-[#F9BF21]">{outcome.tacticalModifier}:</strong>{' '}
              {outcome.modifierDetail}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              disabled={rolling}
              onClick={handleRollDice}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#67E8F9] px-4 py-2 font-bold text-[#081229] hover:bg-[#67E8F9]/90 disabled:opacity-60"
            >
              <Dices className="h-4 w-4" aria-hidden="true" />
              <span>{rolling ? 'Würfle…' : '2 Würfel werfen'}</span>
            </button>

            <button
              type="button"
              onClick={handleApplyToSector}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-xl border border-[#F9BF21]/60 bg-[#0d1b3a] px-4 py-2 font-semibold text-[#F9BF21] hover:bg-[#F9BF21]/15"
            >
              {appliedTimestamp === outcome.rolledAt ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Compass className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {appliedTimestamp === outcome.rolledAt
                  ? `Sektor ${outcome.sector} aktiv ✓`
                  : `Sektor ${outcome.sector} anwenden`}
              </span>
            </button>
          </div>
        </div>
      </div>

      {history.length > 0 && (
        <div className="border-t border-slate-400/15 pt-2.5 flex flex-wrap items-center gap-2 text-[11px] font-mono tabular-nums">
          <span className="text-slate-400">Letzte Würfe:</span>
          {history.map((h, i) => (
            <span
              key={`${h.rolledAt}-${i}`}
              className="rounded-md border border-slate-400/25 bg-[#081229] px-2 py-0.5 text-slate-200"
            >
              [{h.dice1}+{h.dice2}={h.sum}] → {h.sector}
              {h.isPasch ? ' · Pasch' : ''}
            </span>
          ))}
        </div>
      )}
    </section>
  );
};
