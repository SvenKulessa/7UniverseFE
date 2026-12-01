import React, { useState } from 'react';
import { Users, UserCheck, Send } from 'lucide-react';
import { AgentRunnerProfile, SectorId } from '../types/agentRace';
import { CANONICAL_SECTORS } from '../data/universeData';

interface AllianceCenterProps {
  profile: AgentRunnerProfile;
  onNotify: (msg: string) => void;
}

export const AllianceCenter: React.FC<AllianceCenterProps> = ({ profile, onNotify }) => {
  const [matchmakingOptIn, setMatchmakingOptIn] = useState(false);
  const [preferredSector, setPreferredSector] = useState<SectorId>(profile.currentSector);
  const [inviteTarget, setInviteTarget] = useState('');
  const [sentInvites, setSentInvites] = useState<Array<{ id: string; target: string; sector: SectorId }>>([]);

  const handleCreateInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inviteTarget.trim();
    if (!cleaned) return;
    setSentInvites((prev) => [
      { id: `inv-${Date.now()}`, target: cleaned, sector: preferredSector },
      ...prev,
    ]);
    setInviteTarget('');
    onNotify(`Einladung an Pseudonym "${cleaned}" lokal vorgemerkt (DEMO_ONLY).`);
  };

  return (
    <section
      aria-label="Allianzen und freiwillige Spielersuche"
      className="u7-panel rounded-2xl border border-slate-400/20 bg-[#0a1633]/90 p-4 sm:p-5 space-y-4 text-xs"
    >
      <div className="flex items-start justify-between gap-2 border-b border-slate-400/15 pb-3">
        <div>
          <h3 className="font-display text-base font-bold text-[#F8FAFC]">
            Allianzen & Freiwillige Spielersuche
          </h3>
          <p className="text-slate-400">
            Spielersuche erfolgt ausschließlich über freiwillig veröffentlichte Pseudonyme – keine erzwungene Teamzuordnung.
          </p>
        </div>
        <Users className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
      </div>

      <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-400/20 bg-[#081229] p-3">
        <div>
          <span className="font-semibold text-[#F8FAFC]">
            Pseudonym für freiwillige Spielersuche freigeben
          </span>
          <span className="block text-[11px] text-slate-400">
            Öffentlich sichtbar: {matchmakingOptIn ? `${profile.pseudonym} (${preferredSector})` : 'Ausgeschaltet'}
          </span>
        </div>
        <input
          type="checkbox"
          checked={matchmakingOptIn}
          onChange={(e) => {
            setMatchmakingOptIn(e.target.checked);
            onNotify(
              e.target.checked
                ? 'Freiwillige Spielersuche lokal aktiviert.'
                : 'Spielersuche deaktiviert.'
            );
          }}
          className="h-4 w-4 accent-[#67E8F9]"
        />
      </label>

      <form onSubmit={handleCreateInvite} className="grid gap-2 sm:grid-cols-3">
        <input
          type="text"
          value={inviteTarget}
          onChange={(e) => setInviteTarget(e.target.value)}
          placeholder="Veröffentlichtes Pseudonym…"
          aria-label="Pseudonym für Kooperations-Einladung"
          className="min-h-[42px] rounded-lg border border-slate-400/30 bg-[#081229] px-3 text-[#F8FAFC]"
        />
        <select
          aria-label="Sektor für Kooperation"
          value={preferredSector}
          onChange={(e) => setPreferredSector(e.target.value as SectorId)}
          className="min-h-[42px] rounded-lg border border-slate-400/30 bg-[#081229] px-2.5 text-[#F8FAFC]"
        >
          {CANONICAL_SECTORS.map((s) => (
            <option key={s.id} value={s.id}>
              Sektor {s.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-[#F9BF21] px-3 font-bold text-[#081229]"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Einladen (Lokal)</span>
        </button>
      </form>

      {profile.teamAllies && profile.teamAllies.length > 0 && (
        <div className="rounded-xl border border-[#4ADE80]/40 bg-[#081229] p-3 space-y-2">
          <div className="font-semibold text-[#4ADE80]">Aktive Team-Gefährten</div>
          <ul className="space-y-1.5">
            {profile.teamAllies.map((ally) => (
              <li
                key={ally.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#4ADE80]/25 bg-[#0d1b3a] px-3 py-2"
              >
                <div>
                  <div className="font-mono font-bold text-[#F8FAFC]">{ally.handle}</div>
                  <div className="text-[11px] text-slate-300">
                    {ally.role} · via {ally.recruitedVia}
                  </div>
                </div>
                <span className="font-mono text-[10px] text-[#F9BF21]">TEAM</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {sentInvites.length > 0 && (
        <ul className="space-y-1.5">
          {sentInvites.map((inv) => (
            <li
              key={inv.id}
              className="flex items-center justify-between rounded-lg border border-slate-400/15 bg-[#081229] px-3 py-2"
            >
              <span className="flex items-center gap-2 text-slate-200">
                <UserCheck className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                <span>
                  Einladung an <strong>{inv.target}</strong> · Sektor {inv.sector}
                </span>
              </span>
              <span className="font-mono text-[10px] text-slate-400">DEMO_ONLY</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
