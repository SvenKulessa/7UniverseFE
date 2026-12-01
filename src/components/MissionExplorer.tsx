import React, { useMemo, useState } from 'react';
import { Filter, Search, ChevronRight, X } from 'lucide-react';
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

  const activeSectorDef = useMemo(
    () => CANONICAL_SECTORS.find((s) => s.id === selectedSectorFilter) ?? null,
    [selectedSectorFilter]
  );

  const sectorScopeTotal = useMemo(
    () =>
      selectedSectorFilter === 'ALL'
        ? missions.length
        : missions.filter((m) => m.sector === selectedSectorFilter).length,
    [missions, selectedSectorFilter]
  );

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

  const searchInputId = 'mission-explorer-search';

  return (
    <section
      aria-label="Missionszentrale Explorer"
      className="u7-panel u7-glass flex flex-col rounded-2xl border border-[#67E8F9]/35 bg-[#0a1633]/80 p-4"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-400/20 pb-3">
        <div>
          <h2 className="font-display text-base font-bold text-[#F8FAFC]">
            Missionszentrale
          </h2>
          <p className="text-xs text-slate-300 tabular-nums">
            {filteredMissions.length} von {sectorScopeTotal} Missionen
            {activeSectorDef ? ` in ${activeSectorDef.id}` : ' (alle Sektoren)'}
          </p>
        </div>
        <Filter className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
      </div>

      {/* Live count announcement for screenreaders */}
      <div className="sr-only" aria-live="polite">
        {filteredMissions.length} Missionen gefunden
        {activeSectorDef ? ` im Sektor ${activeSectorDef.name}` : ' über alle Sektoren'}.
      </div>

      {/* Search & Filters (Universe-7 bordered selection fields, max 3 colors per field) */}
      <div className="mt-3 grid grid-cols-1 gap-2.5">
        <div>
          <label
            htmlFor={searchInputId}
            className="mb-1 flex items-center justify-between gap-2 text-[11px] font-medium text-slate-300"
          >
            <span>Suche nach Name oder ID</span>
            <span
              className="font-mono text-[10px]"
              style={{ color: activeSectorDef?.color ?? '#67E8F9' }}
            >
              {activeSectorDef ? `Sektor: ${activeSectorDef.id}` : 'Alle Sektoren'}
            </span>
          </label>
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3 h-4 w-4 text-[#67E8F9]"
              aria-hidden="true"
            />
            <input
              id={searchInputId}
              type="search"
              inputMode="search"
              enterKeyHint="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                activeSectorDef
                  ? `Name oder ID in ${activeSectorDef.id}…`
                  : 'Missionsname oder ID suchen…'
              }
              aria-label={
                activeSectorDef
                  ? `Missionen nach Name oder ID im Sektor ${activeSectorDef.name} durchsuchen`
                  : 'Missionen nach Name oder ID über alle Sektoren durchsuchen'
              }
              className="u7-select-field min-h-[48px] w-full rounded-xl border bg-[#081229]/85 pl-9 pr-11 text-xs text-[#F8FAFC] placeholder:text-slate-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Suchfeld leeren"
                className="absolute right-1 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
          <select
            aria-label="Nach Sektor filtern"
            value={selectedSectorFilter}
            onChange={(e) => onSectorFilterChange(e.target.value as SectorId | 'ALL')}
            style={{ borderColor: '#67E8F9' }}
            className="u7-select-field min-h-[48px] rounded-xl border bg-[#081229]/85 px-3 text-xs text-[#F8FAFC]"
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
            style={{ borderColor: '#B794F4' }}
            className="u7-select-field min-h-[48px] rounded-xl border bg-[#081229]/85 px-3 text-xs text-[#F8FAFC]"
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
            style={{ borderColor: '#F9BF21' }}
            className="u7-select-field min-h-[48px] rounded-xl border bg-[#081229]/85 px-3 text-xs text-[#F8FAFC]"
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

      {/* Responsive CSS-Grid Mission List */}
      <ul
        className="mt-3 grid max-h-[520px] grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 overflow-y-auto pr-1"
        role="list"
      >
        {filteredMissions.length === 0 ? (
          <li className="col-span-full rounded-xl border border-slate-400/15 bg-[#081229]/70 p-4 text-xs text-slate-300 space-y-2">
            <p>Keine Mission entspricht dem aktuellen Suchbegriff oder Filter.</p>
            <div className="flex flex-wrap gap-2">
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="min-h-[44px] rounded-lg border border-[#67E8F9]/40 bg-[#0d1b3a] px-3 text-xs font-medium text-[#67E8F9]"
                >
                  Suche zurücksetzen
                </button>
              )}
              {selectedSectorFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => onSectorFilterChange('ALL')}
                  className="min-h-[44px] rounded-lg border border-slate-400/30 bg-[#0d1b3a] px-3 text-xs font-medium text-slate-200"
                >
                  In allen 7 Sektoren suchen
                </button>
              )}
            </div>
          </li>
        ) : (
          filteredMissions.map((m) => {
            const sectorColor =
              CANONICAL_SECTORS.find((s) => s.id === m.sector)?.color ?? '#67E8F9';
            const isSelected = m.id === selectedMissionId;
            const isDone = m.state === 'COMPLETED' || m.state === 'VERIFIED';
            const isInFlight =
              m.state === 'ACCEPTED' || m.state === 'IN_PROGRESS' || m.state === 'SUBMITTED';

            return (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => onSelectMission(m.id)}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors min-h-[64px] ${
                    isSelected
                      ? 'border-[#67E8F9] bg-[#0d1b3a]'
                      : 'border-slate-400/15 bg-[#081229]/75 hover:border-slate-300/35'
                  }`}
                >
                  {/* Responsive SVG Sector & Status Ring */}
                  <svg
                    viewBox="0 0 28 28"
                    className="h-7 w-7 shrink-0"
                    aria-hidden="true"
                  >
                    <circle
                      cx="14"
                      cy="14"
                      r="11"
                      fill="none"
                      stroke={sectorColor}
                      strokeOpacity="0.25"
                      strokeWidth="2.5"
                    />
                    <circle
                      cx="14"
                      cy="14"
                      r="11"
                      fill="none"
                      stroke={sectorColor}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeDasharray={isDone ? '69.1 69.1' : isInFlight ? '36 69.1' : '16 69.1'}
                      transform="rotate(-90 14 14)"
                    />
                    <circle
                      cx="14"
                      cy="14"
                      r="3.5"
                      fill={isSelected ? '#F9BF21' : sectorColor}
                    />
                  </svg>

                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold text-[#F8FAFC]">
                      {m.title}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                      <span className="font-mono font-semibold" style={{ color: sectorColor }}>
                        {m.sector}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[10px] text-slate-300">{m.id}</span>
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

