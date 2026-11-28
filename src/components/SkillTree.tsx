import React from 'react';
import { AgentRunnerProfile } from '../types/agentRace';
import { CANONICAL_SECTORS } from '../data/universeData';

interface SkillTreeProps {
  profile: AgentRunnerProfile;
  completedMissionCount: number;
}

export const SkillTree: React.FC<SkillTreeProps> = ({ profile, completedMissionCount }) => {
  return (
    <section
      aria-label="SkillTree Übersicht"
      className="u7-panel rounded-2xl border border-slate-400/20 bg-[#0a1633]/90 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-400/15 pb-3">
        <div>
          <h3 className="font-display text-sm font-bold text-[#F8FAFC]">
            Skill-Baum & Fähigkeiten
          </h3>
          <p className="text-xs text-slate-400">
            Fähigkeitszuordnungen beeinflussen ohne freigegebenen Spielvertrag keine reale Punktwertung.
          </p>
        </div>
        <span className="font-mono text-xs text-[#67E8F9] tabular-nums">
          {completedMissionCount} lokale Abschlüsse
        </span>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 text-xs">
        <div className="rounded-xl border border-slate-400/15 bg-[#081229] p-3">
          <span className="text-slate-400">Hauptfähigkeit</span>
          <p className="mt-1 font-semibold text-[#F9BF21]">{profile.primaryAbility}</p>
          <span className="mt-2.5 block text-slate-400">Nebenfähigkeit</span>
          <p className="mt-1 font-medium text-[#F8FAFC]">{profile.secondaryAbility}</p>
        </div>

        <div className="rounded-xl border border-slate-400/15 bg-[#081229] p-3">
          <span className="text-slate-400">Hard Skills</span>
          <p className="mt-1 text-[#67E8F9]">
            {profile.hardSkills.length > 0 ? profile.hardSkills.join(' · ') : 'Keine gewählt'}
          </p>
          <span className="mt-2.5 block text-slate-400">Soft Skills</span>
          <p className="mt-1 text-slate-200">
            {profile.softSkills.length > 0 ? profile.softSkills.join(' · ') : 'Keine gewählt'}
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {CANONICAL_SECTORS.map((sector) => {
          const overlap = sector.requiredSkills.filter((req) =>
            profile.hardSkills.some((h) => h.toLowerCase().includes(req.toLowerCase().split(' ')[0]))
          ).length;
          return (
            <div
              key={sector.id}
              className="rounded-lg border border-slate-400/15 bg-[#081229]/80 p-2 text-center"
            >
              <div className="font-mono text-[11px] font-bold" style={{ color: sector.color }}>
                {sector.name}
              </div>
              <div className="mt-1 font-mono text-[11px] text-slate-300 tabular-nums">
                Match: {overlap}/{sector.requiredSkills.length}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
