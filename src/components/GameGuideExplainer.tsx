import React, { useState } from 'react';
import {
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Accessibility,
  ShieldCheck,
  Compass,
  LayoutGrid,
  Target,
  CheckCircle2,
} from 'lucide-react';
import { AccessibilityPreferences, SectorId } from '../types/agentRace';
import { CANONICAL_SECTORS } from '../data/universeData';
import { DOMAIN_PLANET_CATALOG, DomainPlanetLogo } from './DomainPlanetLogo';

interface GameGuideExplainerProps {
  selectedSector: SectorId;
  a11y: AccessibilityPreferences;
  onSelectSector: (sector: SectorId) => void;
  onOpenStartMission: () => void;
  onOpenMonopoly: () => void;
  onOpenA11ySettings: () => void;
  onUpdateA11y: (next: AccessibilityPreferences) => void;
}

export const FRONTEND_ACCESSIBILITY_AUDIT_CHECKS = [
  {
    id: 'a11y-touch-44',
    title: 'Touch-Flächen >= 44×44 px',
    detail: 'Navigation, Logbuch-Steuerung, Monopoly-Felder und Missionsbuttons erreichen mindestens 44px Höhe.',
  },
  {
    id: 'a11y-contrast-glass',
    title: 'Kontrast & Hochkontrast-Modus',
    detail: 'Abgedunkelte Glasflächen (>= 4,5:1) plus aktiver Hochkontrast-Modus ohne Hintergrund-Rauschen.',
  },
  {
    id: 'a11y-keyboard-sr',
    title: 'Tastatur, Skip-Link & Listenansicht',
    detail: 'Vollständige Tab-Fokusringe, ARIA-Live-Ansagen und Screenreader-Listenansicht für Karte & Monopoly.',
  },
  {
    id: 'a11y-motion-dvh',
    title: 'Reduced Motion & Mobile dvh',
    detail: 'Respektiert prefers-reduced-motion, 100dvh-Layout und Safe-Area-Abstände für Einhand-Bedienung.',
  },
];

export const GameGuideExplainer: React.FC<GameGuideExplainerProps> = ({
  selectedSector,
  a11y,
  onSelectSector,
  onOpenStartMission,
  onOpenMonopoly,
  onOpenA11ySettings,
  onUpdateA11y,
}) => {
  const [expanded, setExpanded] = useState<boolean>(false);

  return (
    <section
      aria-label="Spielerklärung, 7 Domain-Planeten und Barrierefreiheits-Schnellzugriff"
      className="u7-panel u7-glass rounded-2xl border border-[#67E8F9]/35 bg-[#081229]/85 p-3.5 sm:p-4 space-y-3"
    >
      {/* Always-visible Plain-Language Intro Strip + Quick Accessibility Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
          <DomainPlanetLogo sector={selectedSector} size={42} decorative={true} />
          <div className="min-w-0 space-y-0.5">
            <h2 className="font-display text-sm sm:text-base font-bold text-[#F8FAFC]">
              So funktioniert AgentRunner – Universe 7
            </h2>
            <p className="text-xs text-slate-200 leading-snug">
              Wähle einen der <strong>7 Planeten (Domains)</strong>, löse Missionen oder ziehe über das{' '}
              <strong>Solo-Monopoly-Spielfeld</strong>. Alle lokalen Testläufe nutzen{' '}
              <span className="font-mono text-[#4ADE80]">DEMO_ONLY</span> (0 reale Punkte, kein Echtgeld).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onUpdateA11y({ ...a11y, textOnlyMap: !a11y.textOnlyMap })}
            aria-pressed={a11y.textOnlyMap}
            className={`flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              a11y.textOnlyMap
                ? 'border-[#4ADE80] bg-[#4ADE80]/15 text-[#4ADE80]'
                : 'border-slate-400/30 bg-[#0d1b3a] text-slate-200 hover:border-[#67E8F9]'
            }`}
          >
            <Accessibility className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{a11y.textOnlyMap ? 'Listenmodus aktiv' : 'Listenmodus'}</span>
          </button>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#F9BF21]/60 bg-[#0d1b3a] px-3.5 py-2 text-xs font-bold text-[#F9BF21] hover:bg-[#F9BF21]/15 whitespace-nowrap"
          >
            <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{expanded ? 'Anleitung schließen' : 'Spielanleitung & 7 Planeten'}</span>
            {expanded ? (
              <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded Step-by-Step Game Guide + 7 Planet Logos + Audit Checklist */}
      {expanded && (
        <div className="border-t border-slate-400/20 pt-3.5 space-y-4">
          {/* 4 Clear Steps in Plain German */}
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <div className="rounded-xl border border-[#67E8F9]/30 bg-[#0d1b3a]/80 p-3 space-y-1">
              <div className="font-mono text-[11px] font-bold text-[#67E8F9]">
                01. Planeten-Domain wählen
              </div>
              <p className="text-slate-200 leading-relaxed">
                Jede Domain hat ein eigenes Planeten-Logo – von Produkt &amp; Code bis Sicherheit &amp; Qualität. Ein Klick färbt Karte und Sternen-Logbuch passend ein.
              </p>
            </div>

            <div className="rounded-xl border border-[#4ADE80]/30 bg-[#0d1b3a]/80 p-3 space-y-1">
              <div className="font-mono text-[11px] font-bold text-[#4ADE80]">
                02. Startmission spielen
              </div>
              <p className="text-slate-200 leading-relaxed">
                Beginne mit „Mission 001 – Digitale Spur“: Wähle Signal B, prüfe den Wert 7 und sammle deinen ersten lokalen SHA-256-Nachweis.
              </p>
            </div>

            <div className="rounded-xl border border-[#F9BF21]/30 bg-[#0d1b3a]/80 p-3 space-y-1">
              <div className="font-mono text-[11px] font-bold text-[#F9BF21]">
                03. Monopoly-Parcours ziehen
              </div>
              <p className="text-slate-200 leading-relaxed">
                Würfle 2W6 auf dem 16-Felder-Brett, sichere Smartphone-Wartungsfelder ab und baue automatisierte CI-Nodes aus (Stufe 1–3).
              </p>
            </div>

            <div className="rounded-xl border border-[#B794F4]/30 bg-[#0d1b3a]/80 p-3 space-y-1">
              <div className="font-mono text-[11px] font-bold text-[#B794F4]">
                04. Begriffe einfach erklärt
              </div>
              <p className="text-slate-200 leading-relaxed">
                <strong>NOT_PROVEN</strong> = noch nicht vom Server bestätigt · <strong>PUBLICATION=HOLD</strong> = nichts wird automatisch veröffentlicht.
              </p>
            </div>
          </div>

          {/* All 7 Product / Domain Planet Logos */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <h3 className="font-display font-bold text-[#F8FAFC]">
                Alle 7 Produkt- &amp; Domain-Planeten (klickbar)
              </h3>
              <span className="text-slate-300">
                Aktuell aktiv: <strong className="text-[#67E8F9]">{selectedSector}</strong>
              </span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
              {CANONICAL_SECTORS.map((sec) => {
                const planet = DOMAIN_PLANET_CATALOG[sec.id];
                const active = selectedSector === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => onSelectSector(sec.id)}
                    aria-pressed={active}
                    style={{
                      borderColor: active ? sec.color : 'rgba(148,163,184,0.25)',
                    }}
                    className={`flex min-h-[68px] flex-col items-start gap-2 rounded-xl border p-3 text-left transition-colors ${
                      active ? 'bg-[#0d1b3a]' : 'bg-[#081229]/90 hover:border-slate-300/50'
                    }`}
                  >
                    <div className="flex w-full items-center gap-2.5">
                      <DomainPlanetLogo sector={sec.id} size={40} decorative={true} />
                      <div className="min-w-0">
                        <div
                          className="font-mono text-xs font-bold truncate"
                          style={{ color: sec.color }}
                        >
                          {sec.id}
                        </div>
                        <div className="text-[11px] font-semibold text-[#F8FAFC] truncate">
                          {planet.productLabel}
                        </div>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      {planet.plainSummary}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accessibility & Frontend Audit Summary + Quick Actions */}
          <div className="grid gap-3 lg:grid-cols-12 items-start">
            <div className="lg:col-span-8 rounded-xl border border-[#4ADE80]/30 bg-[#081229]/90 p-3 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#4ADE80]">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Barrierefreiheit &amp; Frontend-Audit (WCAG 2.2 AA aktiv)</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 text-xs">
                {FRONTEND_ACCESSIBILITY_AUDIT_CHECKS.map((chk) => (
                  <div key={chk.id} className="flex items-start gap-2">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#4ADE80] mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="font-semibold text-[#F8FAFC]">{chk.title}</div>
                      <p className="text-[11px] text-slate-300 leading-snug">{chk.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-2 text-xs">
              <button
                type="button"
                onClick={onOpenStartMission}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#67E8F9] px-3 py-2 font-bold text-[#081229] hover:bg-[#67E8F9]/90 whitespace-nowrap"
              >
                <Target className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Startmission 001 öffnen</span>
              </button>
              <button
                type="button"
                onClick={onOpenMonopoly}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#F9BF21] px-3 py-2 font-bold text-[#081229] hover:bg-[#fbcc49] whitespace-nowrap"
              >
                <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Zum Monopoly-Spielfeld</span>
              </button>
              <button
                type="button"
                onClick={onOpenA11ySettings}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#4ADE80]/55 bg-[#0d1b3a] px-3 py-2 font-semibold text-[#4ADE80] hover:bg-[#4ADE80]/15 whitespace-nowrap"
              >
                <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Schrift, Kontrast &amp; Motion</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
