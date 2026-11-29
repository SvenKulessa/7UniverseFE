import { useCallback, useEffect, useRef, useState } from 'react';
import { ChatChannel, ChatMessage, SectorId } from '../types/agentRace';

export type LiveChatConnectionState = 'CONNECTING' | 'CONNECTED' | 'RECONNECTING' | 'OFFLINE';

export interface LiveChatParticipant {
  clientId: string;
  runnerId: string;
  pseudonym: string;
  sector: SectorId;
  channel: ChatChannel;
  connectedAt: string;
}

interface UseLiveChatSocketOptions {
  runnerId: string;
  pseudonym: string;
  sector: SectorId;
  fallbackMessages: ChatMessage[];
  onServerError?: (reason: string) => void;
}

export function useLiveChatSocket({
  runnerId,
  pseudonym,
  sector,
  fallbackMessages,
  onServerError,
}: UseLiveChatSocketOptions) {
  const [connectionState, setConnectionState] = useState<LiveChatConnectionState>('CONNECTING');
  const [messages, setMessages] = useState<ChatMessage[]>(fallbackMessages);
  const [participants, setParticipants] = useState<LiveChatParticipant[]>([]);
  const [selfClientId, setSelfClientId] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const pendingQueueRef = useRef<string[]>([]);
  const reconnectTimerRef = useRef<number | null>(null);
  const retryCountRef = useRef(0);
  const unmountedRef = useRef(false);
  const activeChannelRef = useRef<ChatChannel>('UNIVERSE_LOBBY');
  const latestMetaRef = useRef({ runnerId, pseudonym, sector });
  latestMetaRef.current = { runnerId, pseudonym, sector };
  const onServerErrorRef = useRef(onServerError);
  onServerErrorRef.current = onServerError;

  const mergeMessagesIdempotent = useCallback((incoming: ChatMessage[]) => {
    setMessages((prev) => {
      const byId = new Map<string, ChatMessage>();
      for (const m of prev) byId.set(m.id, m);
      for (const m of incoming) byId.set(m.id, m);
      return Array.from(byId.values()).sort(
        (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
    });
  }, []);

  const sendPayload = useCallback((payload: unknown) => {
    const serialized = JSON.stringify(payload);
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(serialized);
      return true;
    }
    // Queue pending events during transient reconnects
    pendingQueueRef.current = [...pendingQueueRef.current.slice(-19), serialized];
    return false;
  }, []);

  useEffect(() => {
    unmountedRef.current = false;

    const connect = () => {
      if (unmountedRef.current) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws/chat`;

      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;
        setConnectionState((prev) => (prev === 'CONNECTED' ? 'CONNECTED' : 'CONNECTING'));

        ws.onopen = () => {
          retryCountRef.current = 0;
          setConnectionState('CONNECTED');
          const meta = latestMetaRef.current;
          ws.send(
            JSON.stringify({
              type: 'chat:hello',
              runnerId: meta.runnerId,
              pseudonym: meta.pseudonym,
              sector: meta.sector,
              channel: activeChannelRef.current,
            })
          );

          if (pendingQueueRef.current.length > 0) {
            const queued = [...pendingQueueRef.current];
            pendingQueueRef.current = [];
            for (const item of queued) {
              ws.send(item);
            }
          }
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(String(event.data));
            if (data.type === 'chat:init') {
              if (typeof data.clientId === 'string') {
                setSelfClientId(data.clientId);
              }
              if (Array.isArray(data.messages)) {
                mergeMessagesIdempotent(data.messages);
              }
              if (Array.isArray(data.presence)) {
                setParticipants(data.presence);
              }
            } else if (data.type === 'chat:message' && data.message) {
              mergeMessagesIdempotent([data.message]);
            } else if (data.type === 'chat:reported' && data.messageId) {
              setMessages((prev) =>
                prev.map((m) => (m.id === data.messageId ? { ...m, reported: true } : m))
              );
            } else if (data.type === 'presence:update' && Array.isArray(data.presence)) {
              setParticipants(data.presence);
            } else if (data.type === 'chat:error' && data.reason) {
              onServerErrorRef.current?.(String(data.reason));
            }
          } catch {
            // Ignore malformed frame
          }
        };

        ws.onclose = () => {
          if (wsRef.current === ws) {
            wsRef.current = null;
          }
          if (unmountedRef.current) return;
          setConnectionState('RECONNECTING');
          const delayMs = Math.min(10_000, 1000 * Math.pow(2, retryCountRef.current));
          retryCountRef.current += 1;
          reconnectTimerRef.current = window.setTimeout(connect, delayMs);
        };

        ws.onerror = () => {
          setConnectionState('RECONNECTING');
        };
      } catch {
        setConnectionState('OFFLINE');
      }
    };

    connect();

    return () => {
      unmountedRef.current = true;
      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [mergeMessagesIdempotent]);

  // Keep server presence synced when user updates pseudonym or sector
  useEffect(() => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: 'chat:channel',
          channel: activeChannelRef.current,
          pseudonym,
          sector,
        })
      );
    }
  }, [pseudonym, sector]);

  const sendLiveMessage = useCallback(
    (params: {
      channel: ChatChannel;
      content: string;
      nonce: string;
      missionId?: string;
      missionTitle?: string;
      missionState?: string;
    }) => {
      return sendPayload({
        type: 'chat:send',
        ...params,
      });
    },
    [sendPayload]
  );

  const reportLiveMessage = useCallback(
    (messageId: string) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, reported: true } : m))
      );
      sendPayload({
        type: 'chat:report',
        messageId,
      });
    },
    [sendPayload]
  );

  const changeLiveChannel = useCallback(
    (channel: ChatChannel) => {
      activeChannelRef.current = channel;
      sendPayload({
        type: 'chat:channel',
        channel,
        pseudonym: latestMetaRef.current.pseudonym,
        sector: latestMetaRef.current.sector,
      });
    },
    [sendPayload]
  );

  return {
    connectionState,
    messages,
    participants,
    selfClientId,
    sendLiveMessage,
    reportLiveMessage,
    changeLiveChannel,
  };
}
