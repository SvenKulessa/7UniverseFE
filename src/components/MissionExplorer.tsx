import React, { useMemo, useState } from 'react';
import { Filter, Search, ChevronRight } from 'lucide-react';
import { MissionCategory, MissionItem, MissionState, SectorId } from '../types/agentRace';
import { CANONICAL_SECTORS } from '../data/universeData';

interface MissionExplorerProps {
  missions: MissionItem[];
  selectedMissionId: string;
  selectedSectorFilter: SectorId | 'ALL';
  onSectorFilterChange: (sector: SectorId | 'ALL') => void;
  onSelectMission: (missionId: string) => void;
}

const CATEGORY_LABELS: Record<MissionCategory, string> = {
  MAIN: 'Hauptmission',
  SIDE: 'Nebenmission',
  BONUS: 'Bonus',
  DAILY_CONCEPT: 'Daily (Konzept)',
  RESEARCH: 'Research',
  CODING: 'Coding',
  SECURITY: 'Security',
  PROMPT: 'Prompt',
  CREATIVE: 'Creative',
  SOCIAL: 'Social',
  COOP: 'Kooperation',
};

export const MissionExplorer: React.FC<MissionExplorerProps> = ({
  missions,
  selectedMissionId,
  selectedSectorFilter,
  onSectorFilterChange,
  onSelectMission,
}) => {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<MissionCategory | 'ALL'>('ALL');
  const [stateFilter, setStateFilter] = useState<MissionState | 'ALL'>('ALL');

  const filteredMissions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return missions.filter((m) => {
      if (selectedSectorFilter !== 'ALL' && m.sector !== selectedSectorFilter) return false;
      if (categoryFilter !== 'ALL' && m.category !== categoryFilter) return false;
      if (stateFilter !== 'ALL' && m.state !== stateFilter) return false;
      if (
        q &&
        !m.title.toLowerCase().includes(q) &&
        !m.id.toLowerCase().includes(q) &&
        !m.summary.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [missions, selectedSectorFilter, categoryFilter, stateFilter, query]);

  return (
    <section
      aria-label="Missionszentrale Explorer"
      className="u7-panel flex flex-col rounded-2xl border border-slate-400/20 bg-[#0a1633]/90 p-4"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-400/15 pb-3">
        <div>
          <h2 className="font-display text-base font-bold text-[#F8FAFC]">
            Missionszentrale
          </h2>
          <p className="text-xs text-slate-400 tabular-nums">
            {filteredMissions.length} von {missions.length} Missionen
          </p>
        </div>
        <Filter className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
      </div>

      {/* Search & Filters */}
      <div className="mt-3 space-y-2.5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Mission, ID oder Skill suchen…"
            aria-label="Missionen durchsuchen"
            className="min-h-[42px] w-full rounded-lg border border-slate-400/25 bg-[#081229] pl-9 pr-3 text-xs text-[#F8FAFC] placeholder:text-slate-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
          <select
            aria-label="Nach Sektor filtern"
            value={selectedSectorFilter}
            onChange={(e) => onSectorFilterChange(e.target.value as SectorId | 'ALL')}
            className="min-h-[40px] rounded-lg border border-slate-400/25 bg-[#081229] px-2.5 text-xs text-[#F8FAFC]"
          >
            <option value="ALL">Alle 7 Sektoren</option>
            {CANONICAL_SECTORS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} — {s.domain}
              </option>
            ))}
          </select>

          <select
            aria-label="Nach Kategorie filtern"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as MissionCategory | 'ALL')}
            className="min-h-[40px] rounded-lg border border-slate-400/25 bg-[#081229] px-2.5 text-xs text-[#F8FAFC]"
          >
            <option value="ALL">Alle Kategorien</option>
            {(Object.keys(CATEGORY_LABELS) as MissionCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>

          <select
            aria-label="Nach Status filtern"
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value as MissionState | 'ALL')}
            className="min-h-[40px] rounded-lg border border-slate-400/25 bg-[#081229] px-2.5 text-xs text-[#F8FAFC]"
          >
            <option value="ALL">Alle Zustände</option>
            <option value="AVAILABLE">AVAILABLE</option>
            <option value="ACCEPTED">ACCEPTED</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="SUBMITTED">SUBMITTED</option>
            <option value="UNDER_REVIEW">UNDER_REVIEW</option>
            <option value="VERIFIED">VERIFIED</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="PREVIEW_ONLY">PREVIEW_ONLY</option>
            <option value="BLOCKED">BLOCKED</option>
            <option value="NOT_PROVEN">NOT_PROVEN</option>
          </select>
        </div>
      </div>

      {/* Mission List */}
      <ul className="mt-3 max-h-[520px] space-y-2 overflow-y-auto pr-1" role="list">
        {filteredMissions.length === 0 ? (
          <li className="rounded-xl border border-slate-400/15 bg-[#081229]/70 p-4 text-xs text-slate-400">
            Keine Mission entspricht dem aktuellen Filter.
          </li>
        ) : (
          filteredMissions.map((m) => {
            const sectorColor =
              CANONICAL_SECTORS.find((s) => s.id === m.sector)?.color ?? '#67E8F9';
            const isSelected = m.id === selectedMissionId;

            return (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => onSelectMission(m.id)}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl border p-3 text-left transition-colors min-h-[56px] ${
                    isSelected
                      ? 'border-[#67E8F9] bg-[#0d1b3a]'
                      : 'border-slate-400/15 bg-[#081229]/75 hover:border-slate-300/35'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold text-[#F8FAFC]">
                      {m.title}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                      <span className="font-mono font-semibold" style={{ color: sectorColor }}>
                        {m.sector}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{CATEGORY_LABELS[m.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-slate-300">{m.state}</span>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                </button>
              </li>
            );
          })
        )}
      </ul>
    </section>
  );
};
