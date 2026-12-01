import React, { useEffect, useRef, useState } from 'react';
import { Send, Flag, VolumeX, Shield, Tv, Radio, WifiOff, Users } from 'lucide-react';
import {
  AgentRunnerProfile,
  ChatChannel,
  ChatMessage,
  MissionItem,
  RuntimeMode,
} from '../types/agentRace';
import { checkChatRateAndReplay, verifyModeratorAction } from '../engine/gameSecurity';
import { LiveChatConnectionState, LiveChatParticipant } from '../hooks/useLiveChatSocket';

interface MultiplayerChatProps {
  profile: AgentRunnerProfile;
  messages: ChatMessage[];
  activeMission: MissionItem | null;
  runtimeMode: RuntimeMode;
  connectionState: LiveChatConnectionState;
  liveParticipants: LiveChatParticipant[];
  onSendMessage: (params: {
    channel: ChatChannel;
    content: string;
    nonce: string;
    missionId?: string;
    missionTitle?: string;
    missionState?: string;
  }) => boolean;
  onChangeChannel?: (channel: ChatChannel) => void;
  onReportMessage: (id: string) => void;
  onMuteRunner: (runnerId: string) => void;
  onNotify: (msg: string) => void;
}

const CHANNELS: Array<{ id: ChatChannel; label: string; colors: [string, string, string] }> = [
  { id: 'UNIVERSE_LOBBY', label: 'Universe Lobby', colors: ['#67E8F9', '#B794F4', '#F9BF21'] },
  { id: 'MISSION_CHAT', label: 'Missionschat', colors: ['#4ADE80', '#60A5FA', '#F9BF21'] },
  { id: 'SECTOR_CHAT', label: 'Sektor-Chat', colors: ['#F9A8D4', '#67E8F9', '#B794F4'] },
  { id: 'TEAM_ALLIANCE', label: 'Team & Allianz', colors: ['#F9BF21', '#4ADE80', '#60A5FA'] },
  { id: 'INVITATIONS', label: 'Einladungen', colors: ['#B794F4', '#F9A8D4', '#67E8F9'] },
  { id: 'MATCHMAKING', label: 'Spielersuche', colors: ['#60A5FA', '#4ADE80', '#F9BF21'] },
  { id: 'MODERATOR_VIEW', label: 'Moderator-Ansicht', colors: ['#F87171', '#F9BF21', '#67E8F9'] },
];

const QUICK_COMMANDS: Array<{ cmd: string; colors: [string, string, string] }> = [
  { cmd: '/RACE', colors: ['#67E8F9', '#B794F4', '#F9BF21'] },
  { cmd: '/RACE3', colors: ['#F9BF21', '#4ADE80', '#67E8F9'] },
  { cmd: '/MISSION', colors: ['#4ADE80', '#60A5FA', '#F9BF21'] },
  { cmd: '/SCORE', colors: ['#B794F4', '#F9A8D4', '#67E8F9'] },
  { cmd: '/TEAM', colors: ['#60A5FA', '#4ADE80', '#B794F4'] },
  { cmd: '/CHALLENGE', colors: ['#F9A8D4', '#F9BF21', '#F87171'] },
  { cmd: '/HELP', colors: ['#67E8F9', '#4ADE80', '#60A5FA'] },
  { cmd: '/RESUME', colors: ['#F87171', '#B794F4', '#F9BF21'] },
];

const PRESENCE_TRIADS: Array<[string, string, string]> = [
  ['#67E8F9', '#B794F4', '#F9BF21'],
  ['#4ADE80', '#60A5FA', '#F9BF21'],
  ['#F9A8D4', '#B794F4', '#67E8F9'],
  ['#F9BF21', '#F87171', '#67E8F9'],
];

export const MultiplayerChat: React.FC<MultiplayerChatProps> = ({
  profile,
  messages,
  activeMission,
  runtimeMode,
  connectionState,
  liveParticipants,
  onSendMessage,
  onChangeChannel,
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
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  const visibleMessages = messages.filter(
    (m) =>
      (channel === 'MODERATOR_VIEW' || m.channel === channel) &&
      !mutedIds.has(m.senderRunnerId)
  );

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [visibleMessages.length]);

  const handleSelectChannel = (nextChannel: ChatChannel) => {
    setChannel(nextChannel);
    onChangeChannel?.(nextChannel);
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

    const sentImmediately = onSendMessage({
      channel: channel === 'MODERATOR_VIEW' ? 'UNIVERSE_LOBBY' : channel,
      content: trimmed,
      nonce,
      missionId: activeMission?.id,
      missionTitle: activeMission?.title,
      missionState: activeMission?.state,
    });

    if (!sentImmediately) {
      onNotify('WebSocket verbindet neu – Nachricht für Versand vorgemerkt.');
    }

    setInput('');
  };

  const testModeratorBoundary = (action: 'TAKEOVER_RUNNER' | 'TRANSFER_POINTS') => {
    const check = verifyModeratorAction(action);
    setChatGuardError(check.reason);
    onNotify(check.reason);
  };

  const isLiveConnected = connectionState === 'CONNECTED';
  const activeChannelDef = CHANNELS.find((c) => c.id === channel) ?? CHANNELS[0];

  return (
    <section
      aria-label="Live WebSocket Multiplayer Spielchat"
      style={{ borderColor: `${activeChannelDef.colors[0]}66` }}
      className="u7-panel u7-glass flex flex-col rounded-2xl border p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-400/20 pb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              Live Chat & Kommandos
            </h2>
            <span
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                isLiveConnected
                  ? 'border-[#4ADE80]/60 bg-[#4ADE80]/15 text-[#4ADE80]'
                  : 'border-[#F9BF21]/60 bg-[#F9BF21]/15 text-[#F9BF21]'
              }`}
            >
              {isLiveConnected ? (
                <Radio className="h-3 w-3" aria-hidden="true" />
              ) : (
                <WifiOff className="h-3 w-3" aria-hidden="true" />
              )}
              <span>
                {isLiveConnected ? 'LIVE_WS' : connectionState}
              </span>
            </span>
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Identität: <span className="font-mono text-[#67E8F9]">{profile.pseudonym} · #Agentrunner</span> ·{' '}
            <span className="text-[#F9A8D4]">
              {runtimeMode === 'VERIFIED_LIVE' ? 'Serverseitig gebunden' : 'Live WebSocket-Sitzung'}
            </span>
          </p>
        </div>

        {/* Streamer Mode Preparation (no auto Twitch broadcast) */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setStreamerMode((s) => !s)}
            aria-pressed={streamerMode}
            className={`flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-1 font-semibold backdrop-blur-md ${
              streamerMode
                ? 'border-[#B794F4] bg-[#B794F4]/20 text-[#B794F4]'
                : 'border-[#B794F4]/50 bg-[#081229]/70 text-[#F9A8D4] hover:border-[#67E8F9]'
            }`}
          >
            <Tv className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
            <span>Streamer-Modus</span>
          </button>
        </div>
      </div>

      {/* Real Connected WebSocket Presence Bar (Colorful 3-Color Chips) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#67E8F9]/35 bg-[#081229]/65 px-3 py-2 text-xs backdrop-blur-md">
        <div className="flex items-center gap-1.5 text-slate-200">
          <Users className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
          <span className="font-semibold text-[#F8FAFC] tabular-nums">
            {liveParticipants.length} verbundene Runner im Live-Chat
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {liveParticipants.length === 0 ? (
            <span className="font-mono text-[11px] text-[#F9BF21]">Verbinde mit /ws/chat…</span>
          ) : (
            liveParticipants.slice(0, 8).map((p, idx) => {
              const [c1, c2, c3] = PRESENCE_TRIADS[idx % PRESENCE_TRIADS.length];
              return (
                <span
                  key={p.clientId}
                  style={{ borderColor: `${c1}80`, color: c2 }}
                  className="inline-flex items-center gap-1 rounded-md border bg-[#0d1b3a]/85 px-2 py-0.5 font-mono text-[10px] font-semibold"
                  title={`Sektor ${p.sector} · Kanal ${p.channel}`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: c3 }}
                    aria-hidden="true"
                  />
                  {p.pseudonym} ({p.sector})
                </span>
              );
            })
          )}
        </div>
      </div>

      {streamerMode && (
        <div className="rounded-xl border border-[#B794F4]/45 bg-[#081229]/80 p-3 text-xs space-y-2 backdrop-blur-md">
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

      {/* Channel Tabs (each styled with strict 3-color Universe-7 triad) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Chat-Kanäle">
        {CHANNELS.map((c) => {
          const active = channel === c.id;
          const [cBorder, cText, cDot] = c.colors;
          return (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectChannel(c.id)}
              style={{
                borderColor: active ? cText : `${cBorder}80`,
                boxShadow: active ? `0 0 12px ${cBorder}40` : undefined,
              }}
              className={`min-h-[42px] shrink-0 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all backdrop-blur-md ${
                active ? 'bg-[#0d1b3a]/90' : 'bg-[#081229]/65 hover:bg-[#0d1b3a]/75'
              }`}
            >
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: cDot }}
                aria-hidden="true"
              />
              <span style={{ color: active ? cText : '#F8FAFC' }}>{c.label}</span>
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
              className="min-h-[40px] rounded-md border border-[#F87171]/40 px-2.5 py-1 text-[11px] text-[#F87171]"
            >
              Test: Runner-Übernahme blockieren
            </button>
            <button
              type="button"
              onClick={() => testModeratorBoundary('TRANSFER_POINTS')}
              className="min-h-[40px] rounded-md border border-[#F87171]/40 px-2.5 py-1 text-[11px] text-[#F87171]"
            >
              Test: Punktetransfer blockieren
            </button>
          </div>
        </div>
      )}

      {/* Messages Feed */}
      <div
        className="max-h-72 min-h-[180px] space-y-2 overflow-y-auto rounded-xl border border-[#67E8F9]/30 bg-[#081229]/65 p-3 backdrop-blur-md"
        aria-live="polite"
      >
        {visibleMessages.length === 0 ? (
          <p className="text-xs text-slate-300">
            Noch keine Nachrichten im Kanal {activeChannelDef.label}.
          </p>
        ) : (
          visibleMessages.map((m) => {
            const msgChan = CHANNELS.find((c) => c.id === m.channel) ?? CHANNELS[0];
            const [mBorder, mName, mRole] = msgChan.colors;
            return (
              <div
                key={m.id}
                style={{ borderColor: `${mBorder}45` }}
                className="rounded-lg border bg-[#0d1b3a]/75 p-2.5 text-xs backdrop-blur-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold" style={{ color: mName }}>
                      {m.senderName}
                    </span>
                    <span className="text-slate-500" aria-hidden="true">·</span>
                    <span className="font-mono text-[10px]" style={{ color: mRole }}>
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
            );
          })
        )}
        <div ref={feedEndRef} />
      </div>

      {/* Quick Slash Commands (3 Universe-7 colors per command pill) */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_COMMANDS.map((item) => {
          const [cBorder, cText, cDot] = item.colors;
          return (
            <button
              key={item.cmd}
              type="button"
              onClick={() => setInput(item.cmd)}
              style={{ borderColor: `${cBorder}80`, color: cText }}
              className="min-h-[34px] inline-flex items-center gap-1.5 rounded-md border bg-[#081229]/75 px-2.5 font-mono text-[11px] font-semibold hover:bg-[#0d1b3a]"
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: cDot }} aria-hidden="true" />
              <span>{item.cmd}</span>
            </button>
          );
        })}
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
          className="min-h-[44px] flex-1 rounded-lg border bg-[#081229]/80 px-3 text-xs text-[#F8FAFC] placeholder:text-slate-400"
        />
        <button
          type="submit"
          aria-label="Nachricht senden"
          className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#F9BF21] bg-[#67E8F9] px-4 text-xs font-bold text-[#081229] hover:bg-[#67E8F9]/90"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Senden</span>
        </button>
      </form>
    </section>
  );
};
