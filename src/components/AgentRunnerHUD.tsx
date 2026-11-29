import React, { useState } from 'react';
import { Bell, ChevronDown, ChevronUp, ShieldCheck, WifiOff, Radio, MessageSquare, Target } from 'lucide-react';
import { AgentRunnerProfile, MissionItem, RuntimeStatusState } from '../types/agentRace';
import { RunnerAvatarSvg } from './RunnerAvatarSvg';

interface AgentRunnerHUDProps {
  profile: AgentRunnerProfile;
  activeMission: MissionItem | null;
  runtime: RuntimeStatusState;
  notifications: Array<{ id: string; text: string; timestamp: string; read: boolean }>;
  onMarkNotificationsRead: () => void;
  onOpenRuntimeModal: () => void;
  onNavigateProfile: () => void;
  onNavigateMissions?: () => void;
  onNavigateChat?: () => void;
}

export const AgentRunnerHUD: React.FC<AgentRunnerHUDProps> = ({
  profile,
  activeMission,
  runtime,
  notifications,
  onMarkNotificationsRead,
  onOpenRuntimeModal,
  onNavigateProfile,
  onNavigateMissions,
  onNavigateChat,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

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
      className="sticky top-0 z-40 border-b border-slate-400/20 bg-[#081229]/95 backdrop-blur-md"
      aria-label="CAPITAL-AI Game Cockpit Live HUD"
    >
      {/* Compact Primary Bar */}
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 py-1.5 lg:px-6">
        {/* Left: Brand Logo + Avatar + Runner Name + Class + Sector */}
        <div className="flex min-w-0 items-center gap-2">
          <img
            src="/assets/aistudio/capital-ai-avatar-1024x1024_ca86d9dd.png"
            alt="CAPITAL-AI"
            className="h-8 w-8 shrink-0 rounded-lg border border-[#F9BF21]/40 object-cover"
          />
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
              className="hidden md:flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-400/20 bg-[#0d1b3a] px-2.5 text-xs text-slate-200 hover:border-[#67E8F9]/60"
            >
              <Target className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
            </button>
          )}
          {onNavigateChat && (
            <button
              type="button"
              onClick={onNavigateChat}
              aria-label="Schnellzugriff Spielchat"
              className="hidden md:flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-400/20 bg-[#0d1b3a] px-2.5 text-xs text-slate-200 hover:border-[#F9BF21]/60"
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#F9BF21]" aria-hidden="true" />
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

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                const next = !notifOpen;
                setNotifOpen(next);
                if (next && unreadCount > 0) {
                  onMarkNotificationsRead();
                }
              }}
              aria-expanded={notifOpen}
              aria-label={`Benachrichtigungen (${unreadCount} ungelesen)`}
              className="relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-400/20 bg-[#0d1b3a] text-slate-200 transition-colors hover:border-[#67E8F9]/50"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F9BF21] px-1 font-mono text-[10px] font-bold text-[#081229] tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div
                role="dialog"
                aria-label="HUD Benachrichtigungen"
                className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl border border-slate-400/25 bg-[#0d1b3a] p-3 shadow-2xl z-50"
              >
                <div className="mb-2 flex items-center justify-between border-b border-slate-400/15 pb-2">
                  <span className="text-xs font-semibold text-[#F8FAFC]">
                    Protokoll-Meldungen
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-xs text-[#67E8F9] hover:underline"
                  >
                    Schließen
                  </button>
                </div>
                <ul className="max-h-60 space-y-2 overflow-y-auto text-xs">
                  {notifications.length === 0 ? (
                    <li className="text-slate-400">Keine neuen Ereignisse.</li>
                  ) : (
                    notifications.slice(0, 8).map((n) => (
                      <li
                        key={n.id}
                        className="border-b border-slate-400/10 pb-1.5 last:border-0"
                      >
                        <p className="text-slate-200">{n.text}</p>
                        <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                          {new Date(n.timestamp).toLocaleTimeString('de-DE')}
                        </span>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            )}
          </div>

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
