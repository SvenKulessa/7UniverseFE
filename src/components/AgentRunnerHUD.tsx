import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ShieldCheck, WifiOff, Radio, MessageSquare, Target } from 'lucide-react';
import { AgentRunnerProfile, MissionItem, RuntimeStatusState } from '../types/agentRace';
import { RunnerAvatarSvg } from './RunnerAvatarSvg';

interface AgentRunnerHUDProps {
  profile: AgentRunnerProfile;
  activeMission: MissionItem | null;
  runtime: RuntimeStatusState;
  notifications?: Array<{ id: string; text: string; timestamp: string; read: boolean }>;
  onMarkNotificationsRead?: () => void;
  onOpenRuntimeModal: () => void;
  onNavigateProfile: () => void;
  onNavigateMissions?: () => void;
  onNavigateChat?: () => void;
}

export const AgentRunnerHUD: React.FC<AgentRunnerHUDProps> = ({
  profile,
  activeMission,
  runtime,
  onOpenRuntimeModal,
  onNavigateProfile,
  onNavigateMissions,
  onNavigateChat,
}) => {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const verifiedPointsText =
    profile.verifiedTechPoints === null
      ? 'NOT_PROVEN'
      : `${profile.verifiedTechPoints} Pkt`;

  const registeredText =
    runtime.registeredParticipants === null
      ? 'NOT_PROVEN (—)'
      : String(runtime.registeredParticipants);

  const active5mText =
    runtime.activeParticipants5m === null
      ? 'NOT_PROVEN (—)'
      : String(runtime.activeParticipants5m);

  const evidenceTimestampText = profile.lastEvidenceAt
    ? new Date(profile.lastEvidenceAt).toLocaleTimeString('de-DE', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'NOT_PROVEN';

  return (
    <header
      className="sticky top-0 z-40 border-b border-[#67E8F9]/25 bg-[#081229]/75 backdrop-blur-xl"
      aria-label="CAPITAL-AI Game Cockpit Live HUD"
    >
      {/* Compact Primary Bar */}
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 py-1.5 lg:px-6">
        {/* Left: Avatar + Runner Name + Class + Sector (Blue logo removed per user direction) */}
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onNavigateProfile}
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center gap-2.5 rounded-lg pr-2 text-left transition-colors hover:bg-slate-800/60"
            title="AgentRunner-Profil öffnen"
          >
            <RunnerAvatarSvg
              animalClass={profile.animalClass}
              avatar={profile.avatar}
              size={36}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-[#F8FAFC]">
                <span className="truncate max-w-[115px] sm:max-w-[175px]">
                  {profile.pseudonym}
                </span>
                <span className="text-slate-500" aria-hidden="true">·</span>
                <span className="font-mono text-xs text-[#67E8F9] capitalize whitespace-nowrap">
                  {profile.animalClass}
                </span>
                {profile.jajaBuddyActive && (
                  <span className="hidden sm:inline-block rounded border border-[#4ADE80]/60 bg-[#4ADE80]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#4ADE80]">
                    jaja Buddy
                  </span>
                )}
              </div>
              <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-400">
                <span
                  className="inline-block h-2 w-2 rounded-sm"
                  style={{ backgroundColor: profile.universeColor }}
                  aria-hidden="true"
                />
                <span className="font-mono">{profile.currentSector}</span>
                <span aria-hidden="true">·</span>
                <span>Rang: NOT_PROVEN</span>
                <span aria-hidden="true">·</span>
                <span>#AgentRunner</span>
              </div>
            </div>
          </button>
        </div>

        {/* Center Desktop Telemetry Strip */}
        <div className="hidden xl:flex items-center gap-4 text-xs text-slate-300">
          <div>
            <span className="text-slate-400">Punkte: </span>
            <span className="font-mono tabular-nums font-medium text-[#F9BF21]">
              {verifiedPointsText}
            </span>
          </div>
          <span className="text-slate-600" aria-hidden="true">/</span>
          <div>
            <span className="text-slate-400">Aktiv (5m): </span>
            <span className="font-mono tabular-nums text-slate-200">{active5mText}</span>
          </div>
          <span className="text-slate-600" aria-hidden="true">/</span>
          <div className="max-w-[180px] truncate">
            <span className="text-slate-400">Mission: </span>
            <span className="font-medium text-[#F8FAFC]">
              {activeMission ? activeMission.id : 'Keine'}
            </span>
          </div>
          <span className="text-slate-600" aria-hidden="true">/</span>
          <div>
            <span className="text-slate-400">Update: </span>
            <span className="font-mono tabular-nums text-slate-200">{evidenceTimestampText}</span>
          </div>
        </div>

        {/* Right: Quick Access (Missions, Chat) + Mode + Notifications + Mobile Expand */}
        <div className="flex shrink-0 items-center gap-1.5">
          {onNavigateMissions && (
            <button
              type="button"
              onClick={onNavigateMissions}
              aria-label="Schnellzugriff Missionen"
              className="hidden md:flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-400/25 bg-[#0d1b3a] px-2.5 text-xs text-slate-200 hover:border-[#67E8F9]/60"
            >
              <Target className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
            </button>
          )}
          {onNavigateChat && (
            <button
              type="button"
              onClick={onNavigateChat}
              aria-label="Schnellzugriff Spielchat"
              className="hidden md:flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-400/25 bg-[#0d1b3a] px-2.5 text-xs text-slate-200 hover:border-[#F9BF21]/60"
            >
              <MessageSquare className="h-4 w-4 text-[#F9BF21]" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenRuntimeModal}
            className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-400/25 bg-[#0d1b3a] px-2.5 py-1.5 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#67E8F9]/60 whitespace-nowrap shrink-0"
            title="Laufzeitmodus und Backend-Status prüfen"
          >
            {runtime.mode === 'VERIFIED_LIVE' ? (
              <Radio className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
            ) : runtime.mode === 'PREVIEW' ? (
              <ShieldCheck className="h-3.5 w-3.5 text-[#F9BF21]" aria-hidden="true" />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
            )}
            <span className="font-mono">{runtime.mode}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileExpanded((prev) => !prev)}
            aria-expanded={mobileExpanded}
            aria-label="Mobile Cockpit-Details einblenden"
            className="flex xl:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-400/20 bg-[#0d1b3a] text-slate-200"
          >
            {mobileExpanded ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Expandable Mobile Telemetry Drawer */}
      {mobileExpanded && (
        <div className="border-t border-slate-400/15 bg-[#0a1633] px-4 py-3 text-xs xl:hidden">
          <div className="grid grid-cols-2 gap-y-2 gap-x-4">
            <div>
              <span className="block text-slate-400">Sektor & Farbe</span>
              <span className="font-mono text-[#F8FAFC]">
                {profile.currentSector} · {profile.universeColor}
              </span>
            </div>
            <div>
              <span className="block text-slate-400">Verifizierte Punkte / Rang</span>
              <span className="font-mono text-[#F9BF21] tabular-nums">{verifiedPointsText}</span>
            </div>
            <div>
              <span className="block text-slate-400">Registriert / Aktiv (5m)</span>
              <span className="font-mono text-slate-200 tabular-nums">
                {registeredText} / {active5mText}
              </span>
            </div>
            <div>
              <span className="block text-slate-400">Letzte Verifikation</span>
              <span className="font-mono text-slate-200 tabular-nums">{evidenceTimestampText}</span>
            </div>
            <div className="col-span-2">
              <span className="block text-slate-400">Laufende Mission</span>
              <span className="text-[#F8FAFC]">
                {activeMission ? `${activeMission.title} (${activeMission.state})` : 'Keine aktive Mission'}
              </span>
            </div>
            <div className="col-span-2 pt-1 text-[11px] text-slate-400">
              CAPITAL-AI · GAME COCKPIT · Status: {runtime.connectionLabel}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
