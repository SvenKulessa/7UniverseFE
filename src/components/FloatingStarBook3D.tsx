import React, { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  EyeOff,
  Maximize2,
  Minimize2,
  BarChart3,
  PieChart,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  AgentRunnerProfile,
  LangGraphStage,
  MissionItem,
  SectorId,
} from '../types/agentRace';
import { CANONICAL_SECTORS } from '../data/universeData';
import { LANGGRAPH_STAGE_ORDER } from '../engine/langGraphLoop';
import { MonkeyWithTalerSvg } from './MonkeyWithTalerSvg';
import { DomainPlanetLogo } from './DomainPlanetLogo';

interface FloatingStarBook3DProps {
  visible: boolean;
  selectedSector: SectorId;
  activeTabLabel: string;
  currentStage: LangGraphStage;
  missions: MissionItem[];
  profile: AgentRunnerProfile;
  pippiFound: boolean;
  reducedMotion?: boolean;
  onSelectSector: (sector: SectorId) => void;
  onHideBook: () => void;
  onClaimMonkey: () => void;
  onClickTalerRecruitSabrina: () => void;
  onOpenCompliance?: () => void;
  onOpenPippiMission?: () => void;
}

const DOMAIN_TRIAD_COLORS: Record<SectorId, [string, string, string]> = {
  PRODUCT: ['#67E8F9', '#60A5FA', '#F9BF21'],
  MARKET: ['#B794F4', '#67E8F9', '#F9A8D4'],
  GROWTH: ['#F9BF21', '#4ADE80', '#67E8F9'],
  RAG: ['#F9A8D4', '#B794F4', '#67E8F9'],
  TRUST: ['#F87171', '#F9BF21', '#67E8F9'],
  PLATFORM: ['#60A5FA', '#4ADE80', '#B794F4'],
  QUALITY: ['#4ADE80', '#67E8F9', '#F9BF21'],
};

const TOTAL_PAGES = 6;

export const FloatingStarBook3D: React.FC<FloatingStarBook3DProps> = ({
  visible,
  selectedSector,
  activeTabLabel,
  currentStage,
  missions,
  profile,
  pippiFound,
  reducedMotion = false,
  onSelectSector,
  onHideBook,
  onClaimMonkey,
  onClickTalerRecruitSabrina,
  onOpenCompliance,
  onOpenPippiMission,
}) => {
  // Default: kompakt in Icon-Größe unten rechts, per Klick aufklappbar
  const [openMode, setOpenMode] = useState<'ICON' | 'HALF' | 'FULL'>('ICON');
  const [pageIndex, setPageIndex] = useState<number>(0); // 0..5 (Seite 1..6)
  const [baModelTab, setBaModelTab] = useState<'BENCHMARK' | 'EXECUTION' | 'AMVI'>('AMVI');
  const [biFocusSector, setBiFocusSector] = useState<SectorId | 'ALL'>('ALL');
  const swipeStartX = useRef<number | null>(null);

  const [c1, c2, c3] = DOMAIN_TRIAD_COLORS[selectedSector];
  const activeSectorDef =
    CANONICAL_SECTORS.find((s) => s.id === selectedSector) ?? CANONICAL_SECTORS[0];

  const monkeyItem = profile.inventory?.find((i) => i.id === 'inv-pippi-monkey');
  const sabrinaInTeam = profile.teamAllies?.some((t) => t.id === 'ally-sabrina');

  // Public SSR-safe BI Metrics (strictly zero secrets, no API keys, derived from public mission telemetry)
  const biSectorStats = useMemo(() => {
    return CANONICAL_SECTORS.map((sec) => {
      const list = missions.filter((m) => m.sector === sec.id);
      const completed = list.filter(
        (m) => m.state === 'COMPLETED' || m.state === 'VERIFIED'
      ).length;
      const inFlight = list.filter(
        (m) => m.state === 'IN_PROGRESS' || m.state === 'ACCEPTED' || m.state === 'SUBMITTED'
      ).length;
      return {
        sector: sec.id,
        color: sec.color,
        total: list.length,
        completed,
        inFlight,
      };
    });
  }, [missions]);

  if (!visible) return null;

  const goPrev = () => setPageIndex((p) => (p - 1 + TOTAL_PAGES) % TOTAL_PAGES);
  const goNext = () => setPageIndex((p) => (p + 1) % TOTAL_PAGES);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    swipeStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (swipeStartX.current === null) return;
    const dx = e.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(dx) >= 34) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpenMode('ICON');
    }
  };

  const pageTitles = [
    'Domains & Prozesse',
    'BI SSR-Dashboard',
    'Mission Pippi · Claim { 7 }',
    'BA Analytics & AMVI',
    'Datenschutz & Compliance',
    'Inventar & Team',
  ];

  const baBars =
    baModelTab === 'AMVI'
      ? [
          { label: 'Techn. Leistung', pct: 40, color: '#67E8F9' },
          { label: 'Marketing', pct: 25, color: '#F9BF21' },
          { label: 'Verbesserung', pct: 20, color: '#B794F4' },
          { label: 'Nachfrage', pct: 15, color: '#4ADE80' },
        ]
      : baModelTab === 'EXECUTION'
        ? [
            { label: 'Completion', pct: 35, color: '#4ADE80' },
            { label: 'Security', pct: 30, color: '#F87171' },
            { label: 'Quality', pct: 20, color: '#67E8F9' },
            { label: 'Efficiency', pct: 15, color: '#F9BF21' },
          ]
        : [
            { label: 'Correctness', pct: 50, color: '#67E8F9' },
            { label: 'Instruction', pct: 20, color: '#B794F4' },
            { label: 'Efficiency', pct: 15, color: '#4ADE80' },
            { label: 'Robustness', pct: 15, color: '#F9BF21' },
          ];

  if (openMode === 'ICON') {
    return (
      <aside
        aria-label="Interaktives 3D Sternen-Logbuch (Icon-Größe unten rechts)"
        className={`fixed bottom-16 right-2 sm:bottom-5 sm:right-5 z-40 ${
          reducedMotion ? '' : 'u7-starbook-float'
        }`}
      >
        <div className="relative flex items-center justify-center">
          {/* Mini curved page layers on the right edge to keep the 3D Star Book silhouette */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-1.5 top-1.5 bottom-1.5 w-2.5 rounded-r-xl border-r border-y border-slate-100/45 bg-gradient-to-l from-[#0d1b3a] to-[#1e356a]"
          />
          <button
            type="button"
            onClick={() => setOpenMode('HALF')}
            aria-expanded={false}
            aria-label={`Sternen-Logbuch aufklappen (Aktive Domain: ${activeSectorDef.name}, Seite ${pageIndex + 1})`}
            title={`Sternen-Logbuch aufklappen · ${activeSectorDef.name}`}
            style={{
              borderColor: c1,
              boxShadow: `0 10px 26px ${c1}44, inset 0 0 16px ${c2}33`,
            }}
            className="group relative flex h-14 w-14 min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl border-2 bg-[#081229]/90 backdrop-blur-xl transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#67E8F9]"
          >
            <BookOpen
              className="h-6 w-6 transition-transform group-hover:scale-110"
              style={{ color: c1 }}
              aria-hidden="true"
            />
            <span
              aria-hidden="true"
              style={{ backgroundColor: c3 }}
              className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full"
            />
            <span
              aria-hidden="true"
              style={{ color: c2 }}
              className="absolute bottom-1 right-1.5 font-mono text-[9px] font-bold leading-none"
            >
              {pageIndex + 1}
            </span>
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Interaktives 3D Sternen-Logbuch (aufgeklappt mit gewölbten Blättern)"
      className={`fixed bottom-16 right-2 sm:bottom-5 sm:right-5 z-40 ${
        reducedMotion ? '' : 'u7-starbook-float'
      }`}
    >
      <div className="u7-starbook-scene relative flex flex-col items-end">
        {/* 3D Half-Open / Full-Open Book Shell with Visible Curved Page Edges (Wölbungen) */}
        <div
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          style={{
            filter: `drop-shadow(0 14px 30px ${c1}44)`,
            touchAction: 'pan-y',
          }}
          className={`relative select-none ${
            openMode === 'HALF'
              ? 'u7-starbook-halfopen w-[332px] sm:w-[390px]'
              : 'u7-starbook-fullopen w-[348px] sm:w-[540px]'
          }`}
        >
          {/* Outer Layered Curved Book Leaves (einzeln sichtbare gewölbte Blätter links & rechts) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-2.5 top-2 bottom-2 w-4 rounded-l-2xl border-l-2 border-y border-slate-200/35 bg-gradient-to-r from-[#0d1b3a] to-[#172b59] -skew-y-2"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-1.5 top-1 bottom-1 w-3 rounded-l-xl border-l-2 border-y border-slate-100/45 bg-gradient-to-r from-[#112247] to-[#1e356a] -skew-y-1"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-2.5 top-2 bottom-2 w-4 rounded-r-2xl border-r-2 border-y border-slate-200/35 bg-gradient-to-l from-[#0d1b3a] to-[#172b59] skew-y-2"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-1.5 top-1 bottom-1 w-3 rounded-r-xl border-r-2 border-y border-slate-100/45 bg-gradient-to-l from-[#112247] to-[#1e356a] skew-y-1"
          />

          {/* Main Book Spread Body */}
          <div
            style={{
              borderColor: c1,
              boxShadow: `inset 0 0 28px ${c2}22, 0 0 28px ${c1}30`,
            }}
            className="relative overflow-hidden rounded-2xl border-2 bg-[#081229]/90 backdrop-blur-xl"
          >
            {/* Header Strip */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-400/20 bg-[#0d1b3a]/85 px-3 py-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <BookOpen className="h-4 w-4 shrink-0" style={{ color: c1 }} aria-hidden="true" />
                <span className="truncate font-display text-xs font-bold" style={{ color: c1 }}>
                  Sternen-Logbuch · S.{pageIndex + 1}/{TOTAL_PAGES}
                </span>
                <span className="hidden sm:inline truncate font-mono text-[10px]" style={{ color: c2 }}>
                  ({pageTitles[pageIndex]})
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setOpenMode((m) => (m === 'HALF' ? 'FULL' : 'HALF'))}
                  aria-label={
                    openMode === 'HALF'
                      ? 'Sternen-Logbuch weiter aufklappen'
                      : 'Sternen-Logbuch halb einklappen'
                  }
                  title={openMode === 'HALF' ? 'Groß aufklappen' : 'Halb aufklappen'}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-400/25 bg-[#081229] text-slate-200 hover:border-[#67E8F9]"
                >
                  {openMode === 'HALF' ? (
                    <Maximize2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Minimize2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setOpenMode('ICON')}
                  aria-expanded={true}
                  aria-label="Sternen-Logbuch auf Icon-Größe zuklappen"
                  title="Auf Icon-Größe zuklappen"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-400/25 bg-[#081229] text-slate-200 hover:border-[#F9BF21] hover:text-[#F9BF21]"
                >
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onHideBook}
                  aria-label="Sternen-Logbuch unsichtbar machen (im Profil wieder aktivierbar)"
                  title="Logbuch ausblenden (im Profil aktivierbar)"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-400/25 bg-[#081229] text-slate-300 hover:border-[#F87171] hover:text-[#F87171]"
                >
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Dual Curved Open Pages with Central Book Spine Shadow (Wölbung) */}
            <div className="relative grid grid-cols-1 sm:grid-cols-12">
              {/* Central Spine Shadow Divider on wider view */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:block absolute left-1/2 top-0 bottom-0 w-4 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/60 to-transparent z-10"
              />

              {/* Left Curved Leaf (Index / Context Spine) */}
              <div className="u7-logbook-leaf-left sm:col-span-5 border-b sm:border-b-0 sm:border-r border-slate-400/20 bg-gradient-to-br from-[#0c1a3a]/90 to-[#081229]/95 p-3 space-y-2 text-[11px]">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span style={{ color: c2 }}>HALB AUFGEKLAPPT</span>
                  <span style={{ color: c3 }}>{selectedSector}</span>
                </div>

                {/* Page Dots / Quick Jump */}
                <div className="grid grid-cols-6 gap-1" role="tablist" aria-label="Logbuch Seiten">
                  {pageTitles.map((title, idx) => {
                    const active = pageIndex === idx;
                    return (
                      <button
                        key={title}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setPageIndex(idx)}
                        title={`Seite ${idx + 1}: ${title}`}
                        style={{
                          borderColor: active ? c1 : 'rgba(148,163,184,0.25)',
                          color: active ? '#081229' : '#CBD5E1',
                          backgroundColor: active ? c1 : '#081229',
                        }}
                        className="min-h-[40px] rounded border font-mono text-[11px] font-bold"
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-slate-400/20 bg-[#081229]/85 p-2">
                  <DomainPlanetLogo sector={selectedSector} size={28} decorative={true} />
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-semibold text-[#F8FAFC] truncate">
                      Domain: <span style={{ color: c1 }}>{activeSectorDef.name}</span>
                    </div>
                    <p className="text-[10px] text-slate-300 leading-snug">
                      {activeSectorDef.domain} ·{' '}
                      <span className="font-mono" style={{ color: c2 }}>
                        {activeTabLabel} / {currentStage}
                      </span>
                    </p>
                  </div>
                </div>

                {/* 7 Domain Planet Illuminators (>= 40px accessible touch grid) */}
                <div className="space-y-1 pt-0.5">
                  <span className="block font-mono text-[10px] text-slate-300">
                    Domain-Planeten:
                  </span>
                  <div className="grid grid-cols-7 gap-1">
                    {CANONICAL_SECTORS.map((sec) => {
                      const active = sec.id === selectedSector;
                      return (
                        <button
                          key={sec.id}
                          type="button"
                          onClick={() => onSelectSector(sec.id)}
                          aria-pressed={active}
                          aria-label={`Domain-Planet ${sec.name} wählen`}
                          title={sec.name}
                          style={{
                            borderColor: active ? '#F8FAFC' : `${sec.color}66`,
                            backgroundColor: active ? `${sec.color}28` : '#081229',
                          }}
                          className="flex min-h-[40px] items-center justify-center rounded-lg border transition-transform hover:scale-105"
                        >
                          <DomainPlanetLogo sector={sec.id} size={20} decorative={true} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Curved Leaf (Active Swiped Page Content) */}
              <div className="u7-logbook-leaf-right sm:col-span-7 bg-gradient-to-bl from-[#0e1f45]/90 to-[#081229]/95 p-3 text-xs space-y-2.5 min-h-[210px] flex flex-col justify-between">
                {/* PAGE 1: Domains & Processes */}
                {pageIndex === 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 font-display text-xs font-bold" style={{ color: c1 }}>
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Seite 1 · Domains &amp; LangGraph-Prozesse</span>
                    </div>
                    <p className="text-[11px] text-slate-200 leading-relaxed">
                      <strong style={{ color: c1 }}>{activeSectorDef.name}</strong> ({activeSectorDef.stationName}):{' '}
                      {activeSectorDef.description}
                    </p>
                    <div className="rounded-lg border border-slate-400/20 bg-[#081229]/85 p-2">
                      <div className="font-mono text-[10px] text-slate-400 mb-1">
                        10-Stufen-Prozesskette (aktuell: {currentStage}):
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {LANGGRAPH_STAGE_ORDER.map((st, idx) => (
                          <span
                            key={st}
                            className={`rounded px-1.5 py-0.5 font-mono text-[9px] ${
                              st === currentStage
                                ? 'bg-[#F9BF21] font-bold text-[#081229]'
                                : 'bg-[#0d1b3a] text-slate-300'
                            }`}
                          >
                            {idx + 1}.{st}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* PAGE 2: Interactive SSR-Safe BI Dashboard (Zero Secrets) */}
                {pageIndex === 1 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-display text-xs font-bold text-[#67E8F9]">
                        <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Seite 2 · BI SSR-Dashboard</span>
                      </span>
                      <span className="font-mono text-[9px] text-[#4ADE80]">0 SECRETS</span>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 text-center font-mono text-[10px] tabular-nums">
                      <div className="rounded-lg border border-slate-400/20 bg-[#081229] p-1.5">
                        <span className="block text-slate-400">Missionen</span>
                        <span className="font-bold text-[#67E8F9]">{missions.length}</span>
                      </div>
                      <div className="rounded-lg border border-slate-400/20 bg-[#081229] p-1.5">
                        <span className="block text-slate-400">Erledigt</span>
                        <span className="font-bold text-[#4ADE80]">
                          {missions.filter((m) => m.state === 'COMPLETED' || m.state === 'VERIFIED').length}
                        </span>
                      </div>
                      <div className="rounded-lg border border-slate-400/20 bg-[#081229] p-1.5">
                        <span className="block text-slate-400">Sektoren</span>
                        <span className="font-bold text-[#F9BF21]">7</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      {biSectorStats
                        .filter((s) => biFocusSector === 'ALL' || s.sector === biFocusSector)
                        .map((st) => {
                          const widthPct = Math.max(18, Math.min(100, st.total * 28));
                          return (
                            <button
                              key={st.sector}
                              type="button"
                              onClick={() =>
                                setBiFocusSector((prev) => (prev === st.sector ? 'ALL' : st.sector))
                              }
                              className="flex w-full items-center gap-2 text-left text-[10px] font-mono hover:bg-slate-800/40 rounded px-1 py-0.5"
                            >
                              <span className="w-16 shrink-0 font-bold" style={{ color: st.color }}>
                                {st.sector}
                              </span>
                              <div className="flex-1 h-2 rounded-full bg-[#081229] overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{ width: `${widthPct}%`, backgroundColor: st.color }}
                                />
                              </div>
                              <span className="w-10 text-right text-slate-300 tabular-nums">
                                {st.completed}/{st.total}
                              </span>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}

                {/* PAGE 3: Mission Pippi Hint + Green { 7 } with "Claim" Left & Right */}
                {pageIndex === 2 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-xs font-bold text-[#F9A8D4]">
                        Seite 3 · Mission Pippi (Hinweis)
                      </span>
                      <span className="font-mono text-[9px] text-[#4ADE80]">
                        {pippiFound ? 'SIGNAL AKTIV' : 'FIKTIVE MISSION'}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-200 leading-relaxed">
                      Spur zu <strong className="text-[#67E8F9]">Mission 001 – Digitale Spur (Pippi)</strong>:
                      Signal B trägt den eindeutigen Prüfwert. Sichere dir das geheime Sternen-Äffchen für dein Inventar!
                    </p>

                    {/* Exact requested layout: Claim  {  7  }  Claim in Green */}
                    <div className="flex items-center justify-center gap-2 rounded-xl border border-[#4ADE80]/55 bg-[#081229] px-3 py-3">
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#4ADE80]">
                        Claim
                      </span>
                      <span className="font-mono text-2xl font-bold text-[#4ADE80]" aria-hidden="true">
                        {'{'}
                      </span>
                      <button
                        type="button"
                        onClick={onClaimMonkey}
                        aria-label="Claim 7 — Äffchen mit Taler und Pferde-T-Shirt ins Inventar holen"
                        className={`min-h-[44px] min-w-[48px] rounded-xl border-2 px-3 font-mono text-xl font-extrabold transition-transform hover:scale-105 ${
                          monkeyItem
                            ? 'border-[#4ADE80] bg-[#4ADE80] text-[#081229]'
                            : 'border-[#4ADE80] bg-[#4ADE80]/20 text-[#4ADE80]'
                        }`}
                      >
                        7
                      </button>
                      <span className="font-mono text-2xl font-bold text-[#4ADE80]" aria-hidden="true">
                        {'}'}
                      </span>
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#4ADE80]">
                        Claim
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                      <span className="text-[#4ADE80]">
                        {monkeyItem
                          ? 'Äffchen im Inventar! Siehe Seite 6 oder Mein Agent → Taler anklicken.'
                          : 'Klicke auf die grüne 7, um den Begleiter im Inventar freizuschalten.'}
                      </span>
                      {onOpenPippiMission && (
                        <button
                          type="button"
                          onClick={onOpenPippiMission}
                          className="underline font-semibold text-[#F9A8D4]"
                        >
                          Zur Mission
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* PAGE 4: Interactive SSR-Safe BA Dashboard (Zero Secrets) */}
                {pageIndex === 3 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-display text-xs font-bold text-[#F9BF21]">
                        <PieChart className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Seite 4 · BA Analytics (SSR-Safe)</span>
                      </span>
                      <span className="font-mono text-[9px] text-[#67E8F9]">PUBLIC METRICS</span>
                    </div>

                    <div className="flex gap-1">
                      {(['AMVI', 'BENCHMARK', 'EXECUTION'] as const).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setBaModelTab(tab)}
                          className={`flex-1 min-h-[40px] rounded border font-mono text-[10px] font-bold ${
                            baModelTab === tab
                              ? 'border-[#F9BF21] bg-[#F9BF21]/20 text-[#F9BF21]'
                              : 'border-slate-400/20 bg-[#081229] text-slate-300'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-1.5 pt-0.5">
                      {baBars.map((bar) => (
                        <div key={bar.label} className="space-y-0.5 text-[10px]">
                          <div className="flex justify-between font-mono">
                            <span className="text-slate-200">{bar.label}</span>
                            <span className="tabular-nums font-bold" style={{ color: bar.color }}>
                              {bar.pct}%
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-[#081229] overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${bar.pct}%`, backgroundColor: bar.color }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="font-mono text-[9px] text-slate-300">
                      Kein Finanzwert · Keine API-Keys oder Server-Secrets im SSR-Export.
                    </p>
                  </div>
                )}

                {/* PAGE 5: Privacy & Compliance */}
                {pageIndex === 4 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 font-display text-xs font-bold text-[#60A5FA]">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Seite 5 · Datenschutz &amp; Compliance</span>
                    </div>
                    <ul className="space-y-1 text-[11px] text-slate-200">
                      <li>• DSGVO Art. 5/25: Keine Tokens/Secrets im LocalStorage.</li>
                      <li>• Standort-Challenge standardmäßig AUS (nur Grob-Raster).</li>
                      <li>• AI Act: UNTRUSTED_DATA Sandbox &amp; NOT_PROVEN Pflicht.</li>
                      <li>• Marketplace: 18 % / ab 250 € 8 % Provision (PUBLICATION=HOLD).</li>
                    </ul>
                    {onOpenCompliance && (
                      <button
                        type="button"
                        onClick={onOpenCompliance}
                        className="min-h-[44px] w-full rounded-lg border border-[#60A5FA]/60 bg-[#081229] px-3 py-2 text-[11px] font-bold text-[#60A5FA] hover:bg-[#60A5FA]/15"
                      >
                        Datenschutz- &amp; Compliance-Audit öffnen
                      </button>
                    )}
                  </div>
                )}

                {/* PAGE 6: Inventory (Monkey + Taler) & Team (#Agentrunner Sabrina) */}
                {pageIndex === 5 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-display text-xs font-bold text-[#4ADE80]">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Seite 6 · Inventar &amp; Team</span>
                      </span>
                      <span className="font-mono text-[9px] text-[#F9BF21]">
                        {sabrinaInTeam ? 'SABRINA IM TEAM' : 'TALER PRÜFEN'}
                      </span>
                    </div>

                    {!monkeyItem ? (
                      <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3 text-[11px] text-slate-300 space-y-2">
                        <p>Noch kein Gefährte im Inventar.</p>
                        <button
                          type="button"
                          onClick={() => setPageIndex(2)}
                          className="min-h-[44px] rounded-lg border border-[#4ADE80]/60 px-3 py-2 font-bold text-[#4ADE80]"
                        >
                          Zu Seite 3 (Claim {'{ 7 }'} Claim)
                        </button>
                      </div>
                    ) : (
                      <MonkeyWithTalerSvg
                        compact
                        talerUsed={monkeyItem.talerUsed}
                        onClickTaler={onClickTalerRecruitSabrina}
                      />
                    )}
                  </div>
                )}

                {/* Swipe & Page Flip Footer */}
                <div className="flex items-center justify-between gap-2 border-t border-slate-400/20 pt-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Vorherige Seite im Sternen-Logbuch"
                    className="min-h-[44px] inline-flex items-center gap-1 rounded-lg border border-slate-400/25 bg-[#081229] px-3 text-[11px] font-semibold text-slate-200 hover:border-[#67E8F9]"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Zurück</span>
                  </button>

                  <span className="font-mono text-[10px] text-slate-300">
                    ← Wischen →
                  </span>

                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Nächste Seite im Sternen-Logbuch"
                    className="min-h-[44px] inline-flex items-center gap-1 rounded-lg border border-slate-400/25 bg-[#081229] px-3 text-[11px] font-semibold text-slate-200 hover:border-[#67E8F9]"
                  >
                    <span>Weiter</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
