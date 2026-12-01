import React from 'react';
import {
  Rocket,
  ShieldCheck,
  Compass,
  GraduationCap,
  Radio,
  Database,
  Sparkles,
  Award,
} from 'lucide-react';
import {
  LICENSED_CONTEXT_BADGES,
  UNIVERSE_7_COLOR_PALETTE,
  LicensedContextBadge,
} from '../data/starshipQuestData';
import { SectorId } from '../types/agentRace';
import { DomainPlanetLogo } from './DomainPlanetLogo';

interface LicensedBadgesShowcaseProps {
  activeSector?: SectorId;
  compact?: boolean;
  onSelectSector?: (sector: SectorId) => void;
}

const BADGE_ICON_MAP: Record<LicensedContextBadge['iconKey'], React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>> = {
  rocket: Rocket,
  shield: ShieldCheck,
  compass: Compass,
  graduation: GraduationCap,
  radio: Radio,
  database: Database,
  sparkles: Sparkles,
};

export const LicensedBadgesShowcase: React.FC<LicensedBadgesShowcaseProps> = ({
  activeSector,
  compact = false,
  onSelectSector,
}) => {
  return (
    <section
      aria-label="CAPITAL-AI 7Universe Branding Kit & Lizenzierte Kontext-Badges"
      className="u7-panel overflow-hidden rounded-2xl border border-slate-400/20 bg-[#0a1633]/90"
    >
      {/* Unified 7-Color Spectrum Signature */}
      <div className="h-1.5 w-full u7-spectrum-bar" aria-hidden="true" />

      <div className="p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-[#F9BF21]" aria-hidden="true" />
            <h2 className="font-display text-sm font-bold text-[#F8FAFC]">
              7Universe Branding Kit · Lizenzierte Assets & Kontext-Badges
            </h2>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            7 kanonische Farben · Lucide MIT + CAPITAL-AI Originale
          </span>
        </div>

        {/* All 7 Official Universe Branding Colors + Domain Planet Logos */}
        <div
          role="group"
          aria-label="Alle 7 kanonischen Capital-AI Universe-7 Planeten & Branding-Farben"
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2"
        >
          {UNIVERSE_7_COLOR_PALETTE.map((col) => {
            const isSelected = activeSector === col.sector;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => onSelectSector?.(col.sector)}
                aria-pressed={isSelected}
                className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition-colors min-h-[48px] ${
                  isSelected
                    ? 'bg-[#0d1b3a] border-[#F8FAFC]/70'
                    : 'bg-[#081229]/90 border-slate-400/20 hover:border-slate-300/45'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-1.5">
                  <DomainPlanetLogo sector={col.sector} size={26} decorative={true} />
                  <span className="font-mono text-[10px] font-bold text-slate-200">
                    {col.hex}
                  </span>
                </div>
                <span
                  className="mt-1.5 text-[11px] font-semibold leading-tight"
                  style={{ color: col.hex }}
                >
                  {col.sector}
                </span>
                {!compact && (
                  <span className="mt-0.5 text-[10px] text-slate-400 leading-tight line-clamp-1">
                    {col.role}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Context-Bound Licensed Badges */}
        {!compact && (
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {LICENSED_CONTEXT_BADGES.map((badge) => {
              const Icon = BADGE_ICON_MAP[badge.iconKey];
              return (
                <article
                  key={badge.id}
                  className="flex items-start gap-2.5 rounded-xl border border-slate-400/20 bg-[#081229]/85 p-2.5 text-xs"
                >
                  {badge.assetUrl ? (
                    <img
                      src={badge.assetUrl}
                      alt={badge.title}
                      className="h-10 w-10 shrink-0 rounded-lg border object-cover"
                      style={{ borderColor: badge.accentHex }}
                    />
                  ) : (
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border bg-[#0d1b3a]"
                      style={{ borderColor: badge.accentHex, color: badge.accentHex }}
                    >
                      <Icon className="h-5 w-5" aria-hidden={true} />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate font-semibold text-[#F8FAFC]">
                        {badge.title}
                      </span>
                      <span
                        className="font-mono text-[10px] font-bold shrink-0"
                        style={{ color: badge.accentHex }}
                      >
                        {badge.sector}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[10px] text-[#4ADE80]">
                      Lizenz: {badge.licenseLabel}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[10px] text-slate-400">
                      {badge.provenanceNote}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
