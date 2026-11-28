import React, { useRef, useState } from 'react';
import { Send, Flag, VolumeX, Shield, Tv } from 'lucide-react';
import {
  AgentRunnerProfile,
  ChatChannel,
  ChatMessage,
  MissionItem,
  RuntimeMode,
} from '../types/agentRace';
import { checkChatRateAndReplay, verifyModeratorAction } from '../engine/gameSecurity';

interface MultiplayerChatProps {
  profile: AgentRunnerProfile;
  messages: ChatMessage[];
  activeMission: MissionItem | null;
  runtimeMode: RuntimeMode;
  onSendMessage: (msg: ChatMessage) => void;
  onReportMessage: (id: string) => void;
  onMuteRunner: (runnerId: string) => void;
  onNotify: (msg: string) => void;
}

const CHANNELS: Array<{ id: ChatChannel; label: string }> = [
  { id: 'UNIVERSE_LOBBY', label: 'Universe Lobby' },
  { id: 'MISSION_CHAT', label: 'Missionschat' },
  { id: 'SECTOR_CHAT', label: 'Sektor-Chat' },
  { id: 'TEAM_ALLIANCE', label: 'Team & Allianz' },
  { id: 'INVITATIONS', label: 'Einladungen' },
  { id: 'MATCHMAKING', label: 'Spielersuche' },
  { id: 'MODERATOR_VIEW', label: 'Moderator-Ansicht' },
];

const QUICK_COMMANDS = [
  '/RACE',
  '/RACE3',
  '/MISSION',
  '/SCORE',
  '/TEAM',
  '/CHALLENGE',
  '/HELP',
  '/RESUME',
];

export const MultiplayerChat: React.FC<MultiplayerChatProps> = ({
  profile,
  messages,
  activeMission,
  runtimeMode,
  onSendMessage,
  onReportMessage,
  onMuteRunner,
  onNotify,
}) => {
  const [channel, setChannel] = useState<ChatChannel>('UNIVERSE_LOBBY');
  const [input, setInput] = useState('');
  const [chatGuardError, setChatGuardError] = useState<string | null>(null);
  const [streamerMode, setStreamerMode] = useState(false);
  const [twitchConsent, setTwitchConsent] = useState(false);
  const [mutedIds, setMutedIds] = useState<Set<string>>(new Set());

  const seenNoncesRef = useRef<Set<string>>(new Set());
  const recentTimestampsRef = useRef<number[]>([]);

  const visibleMessages = messages.filter(
    (m) =>
      (channel === 'MODERATOR_VIEW' || m.channel === channel) &&
      !mutedIds.has(m.senderRunnerId)
  );

  const handleCommandResponse = (raw: string): string | null => {
    const cmd = raw.trim().split(/\s+/)[0].toUpperCase();
    switch (cmd) {
      case '/HELP':
        return 'Verfügbare Kommandos: /RACE, /RACE3, /MISSION, /SCORE, /TEAM, /CHALLENGE, /HELP, /RESUME, @AgentRunner';
      case '/MISSION':
        return activeMission
          ? `Aktive Mission: ${activeMission.id} (${activeMission.title}) · Status: ${activeMission.state}`
          : 'Keine aktive Mission gewählt.';
      case '/SCORE':
        return `Verifizierte Punkte: ${
          profile.verifiedTechPoints === null ? 'NOT_PROVEN' : profile.verifiedTechPoints
        } · Lokale Demo-Übungspunkte: ${profile.demoPracticePoints} (keine realen Punkte)`;
      case '/RACE':
        return `Race-Status: Modus ${runtimeMode} · Sektor ${profile.currentSector} · Runner ${profile.pseudonym}`;
      case '/RACE3':
        return 'LangGraph 3-Run Loop aktiv: Nach jedem 3. abgeschlossenen Lauf wird ein Verbesserungskandidat mit Benchmark-GAP geprüft.';
      case '/TEAM':
        return 'Freiwillige Allianz-Suche über veröffentlichte Pseudonyme im Kanal "Spielersuche" oder "Team & Allianz".';
      case '/CHALLENGE':
        return 'Aktive Aufgaben: digital-trace-001 (Übung) & social-dual-001 (HOLD).';
      case '/RESUME':
        return 'Checkpoint-Wiederaufnahme erfolgt im Bereich "Checkpoints & Tests" per SHA-256 Verifikation.';
      default:
        return null;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setChatGuardError(null);
    const trimmed = input.trim();
    if (!trimmed) return;

    const now = Date.now();
    const nonce = `nonce-${profile.runnerId}-${now}-${Math.random().toString(36).slice(2, 7)}`;

    const guard = checkChatRateAndReplay({
      nonce,
      seenNonces: seenNoncesRef.current,
      recentTimestampsMs: recentTimestampsRef.current,
      nowMs: now,
    });

    if (!guard.allowed) {
      setChatGuardError(guard.reason);
      return;
    }

    seenNoncesRef.current.add(nonce);
    recentTimestampsRef.current = [
      ...recentTimestampsRef.current.filter((t) => t >= now - 10_000),
      now,
    ];

    const userMsg: ChatMessage = {
      id: `msg-${now}`,
      channel: channel === 'MODERATOR_VIEW' ? 'UNIVERSE_LOBBY' : channel,
      senderRunnerId: profile.runnerId,
      senderName: `${profile.pseudonym} · #Agentrunner`,
      senderRole: 'RUNNER',
      verifiedIdentity: runtimeMode === 'VERIFIED_LIVE' && profile.serverRegistered,
      content: trimmed,
      timestamp: new Date(now).toISOString(),
      nonce,
    };
    onSendMessage(userMsg);

    const sysReply = handleCommandResponse(trimmed);
    if (sysReply) {
      onSendMessage({
        id: `msg-cmd-${now + 1}`,
        channel: channel === 'MODERATOR_VIEW' ? 'UNIVERSE_LOBBY' : channel,
        senderRunnerId: 'system-governance',
        senderName: 'Universe 7 Command',
        senderRole: 'SYSTEM',
        verifiedIdentity: false,
        content: sysReply,
        timestamp: new Date(now + 1).toISOString(),
        nonce: `cmd-${now}`,
      });
    }

    setInput('');
  };

  const testModeratorBoundary = (action: 'TAKEOVER_RUNNER' | 'TRANSFER_POINTS') => {
    const check = verifyModeratorAction(action);
    setChatGuardError(check.reason);
    onNotify(check.reason);
  };

  return (
    <section
      aria-label="Multiplayer Spielchat"
      className="u7-panel flex flex-col rounded-2xl border border-slate-400/20 bg-[#0a1633]/90 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-400/15 pb-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
            Multiplayer Chat & Kommandos
          </h2>
          <p className="text-xs text-slate-300">
            Identität: <span className="font-mono text-[#67E8F9]">{profile.pseudonym} · #Agentrunner</span> ·{' '}
            {runtimeMode === 'VERIFIED_LIVE' ? 'Serverseitig gebunden' : 'Lokal (DEMO_ONLY)'}
          </p>
        </div>

        {/* Streamer Mode Preparation (no auto Twitch broadcast) */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setStreamerMode((s) => !s)}
            aria-pressed={streamerMode}
            className={`flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1 font-medium ${
              streamerMode
                ? 'border-[#B794F4] bg-[#B794F4]/15 text-[#B794F4]'
                : 'border-slate-400/25 bg-[#081229] text-slate-300'
            }`}
          >
            <Tv className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Streamer-Modus</span>
          </button>
        </div>
      </div>

      {streamerMode && (
        <div className="rounded-xl border border-[#B794F4]/35 bg-[#081229] p-3 text-xs space-y-2">
          <div className="font-semibold text-[#B794F4]">
            Streamer-Modus (Vorbereitung ohne automatische Übertragung)
          </div>
          <p className="text-slate-300">
            Keine automatische Twitch-Übertragung ohne ausdrückliche Rechte- und Teilnehmerfreigabe.
          </p>
          <label className="flex min-h-[38px] cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={twitchConsent}
              onChange={(e) => setTwitchConsent(e.target.checked)}
              className="h-4 w-4 accent-[#B794F4]"
            />
            <span className="text-slate-200">
              Teilnehmerfreigabe dokumentiert (Übertragung bleibt weiterhin HOLD in Demo)
            </span>
          </label>
        </div>
      )}

      {/* Channel Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Chat-Kanäle">
        {CHANNELS.map((c) => {
          const active = channel === c.id;
          return (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setChannel(c.id)}
              className={`min-h-[38px] shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                active
                  ? 'border-[#67E8F9] bg-[#67E8F9]/15 text-[#67E8F9]'
                  : 'border-slate-400/20 bg-[#081229] text-slate-300'
              }`}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Moderator Separation Guard Notice */}
      {channel === 'MODERATOR_VIEW' && (
        <div className="rounded-xl border border-[#F87171]/35 bg-[#081229] p-3 text-xs space-y-2">
          <div className="flex items-center gap-2 font-semibold text-[#F87171]">
            <Shield className="h-4 w-4" aria-hidden="true" />
            <span>Moderator-Ansicht (Getrennte Rollen & Berechtigungen)</span>
          </div>
          <p className="text-slate-300">
            Moderatoren dürfen melden, stummschalten und Spam filtern – jedoch niemals fremde Runner übernehmen oder eigenmächtig Punkte übertragen.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => testModeratorBoundary('TAKEOVER_RUNNER')}
              className="min-h-[36px] rounded-md border border-[#F87171]/40 px-2.5 py-1 text-[11px] text-[#F87171]"
            >
              Test: Runner-Übernahme blockieren
            </button>
            <button
              type="button"
              onClick={() => testModeratorBoundary('TRANSFER_POINTS')}
              className="min-h-[36px] rounded-md border border-[#F87171]/40 px-2.5 py-1 text-[11px] text-[#F87171]"
            >
              Test: Punktetransfer blockieren
            </button>
          </div>
        </div>
      )}

      {/* Messages Feed */}
      <div
        className="max-h-72 min-h-[180px] space-y-2 overflow-y-auto rounded-xl border border-slate-400/15 bg-[#081229] p-3"
        aria-live="polite"
      >
        {visibleMessages.length === 0 ? (
          <p className="text-xs text-slate-400">
            Noch keine Nachrichten im Kanal {CHANNELS.find((c) => c.id === channel)?.label}.
          </p>
        ) : (
          visibleMessages.map((m) => (
            <div
              key={m.id}
              className="rounded-lg border border-slate-400/15 bg-[#0d1b3a]/70 p-2.5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-[#F8FAFC]">{m.senderName}</span>
                  <span className="text-slate-500" aria-hidden="true">·</span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {m.verifiedIdentity ? 'VERIFIED_ID' : m.senderRole}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                    {new Date(m.timestamp).toLocaleTimeString('de-DE')}
                  </span>
                  {m.senderRole !== 'SYSTEM' && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onReportMessage(m.id);
                          onNotify('Nachricht zur Inhaltsmoderation gemeldet.');
                        }}
                        aria-label="Nachricht melden"
                        className="p-1 text-slate-400 hover:text-[#F87171]"
                      >
                        <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMutedIds((prev) => new Set(prev).add(m.senderRunnerId));
                          onMuteRunner(m.senderRunnerId);
                        }}
                        aria-label="Absender stummschalten"
                        className="p-1 text-slate-400 hover:text-[#F9BF21]"
                      >
                        <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              </div>
              <p className="mt-1 text-slate-200 break-words">
                {m.reported ? '[Zur Moderation markiert]' : m.content}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Quick Slash Commands */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => setInput(cmd)}
            className="min-h-[34px] rounded-md border border-slate-400/20 bg-[#081229] px-2.5 font-mono text-[11px] text-[#67E8F9] hover:border-[#67E8F9]"
          >
            {cmd}
          </button>
        ))}
      </div>

      {chatGuardError && (
        <p role="alert" className="text-xs font-medium text-[#F87171]">
          {chatGuardError}
        </p>
      )}

      {/* Message Input */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Nachricht oder Kommando (/HELP, @AgentRunner)…"
          aria-label="Chat-Nachricht eingeben"
          className="min-h-[44px] flex-1 rounded-lg border border-slate-400/30 bg-[#081229] px-3 text-xs text-[#F8FAFC] placeholder:text-slate-500"
        />
        <button
          type="submit"
          aria-label="Nachricht senden"
          className="flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#67E8F9] px-4 text-xs font-bold text-[#081229] hover:bg-[#67E8F9]/90"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Senden</span>
        </button>
      </form>
    </section>
  );
};
