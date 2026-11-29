import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import type { RawData } from 'ws';
import type { ChatChannel, ChatMessage, SectorId } from './src/types/agentRace.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MAX_CHAT_HISTORY = 200;
const MAX_MESSAGE_LENGTH = 500;
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 10_000;

const ALLOWED_CHANNELS = new Set<ChatChannel>([
  'UNIVERSE_LOBBY',
  'MISSION_CHAT',
  'SECTOR_CHAT',
  'TEAM_ALLIANCE',
  'INVITATIONS',
  'MATCHMAKING',
  'MODERATOR_VIEW',
]);

const ALLOWED_SECTORS = new Set<SectorId>([
  'PRODUCT',
  'MARKET',
  'GROWTH',
  'RAG',
  'TRUST',
  'PLATFORM',
  'QUALITY',
]);

interface ConnectedRunner {
  clientId: string;
  runnerId: string;
  pseudonym: string;
  sector: SectorId;
  channel: ChatChannel;
  connectedAt: string;
}

type IncomingWsEvent =
  | {
      type: 'chat:hello';
      runnerId?: string;
      pseudonym?: string;
      sector?: string;
      channel?: string;
    }
  | {
      type: 'chat:channel';
      channel?: string;
      pseudonym?: string;
      sector?: string;
    }
  | {
      type: 'chat:send';
      channel?: string;
      content?: string;
      nonce?: string;
      missionId?: string;
      missionTitle?: string;
      missionState?: string;
    }
  | {
      type: 'chat:report';
      messageId?: string;
    };

function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function sanitizeChannel(raw: unknown): ChatChannel {
  if (typeof raw === 'string' && ALLOWED_CHANNELS.has(raw as ChatChannel)) {
    return raw as ChatChannel;
  }
  return 'UNIVERSE_LOBBY';
}

function sanitizeSector(raw: unknown): SectorId {
  if (typeof raw === 'string' && ALLOWED_SECTORS.has(raw as SectorId)) {
    return raw as SectorId;
  }
  return 'RAG';
}

function verifyUpgradeOrigin(req: http.IncomingMessage): boolean {
  const origin = req.headers.origin;
  if (!origin) return true; // Non-browser or same-origin WS client without Origin
  try {
    const parsedOrigin = new URL(origin);
    const forwardedHost = req.headers['x-forwarded-host'];
    const rawHost = Array.isArray(forwardedHost)
      ? forwardedHost[0]
      : forwardedHost || req.headers.host || '';
    const expectedHost = rawHost.split(',')[0].trim();
    if (!expectedHost) return false;
    return parsedOrigin.host === expectedHost;
  } catch {
    return false;
  }
}

// Authoritative server-side chat store
const chatHistory: ChatMessage[] = [
  {
    id: 'ws-sys-welcome',
    channel: 'UNIVERSE_LOBBY',
    senderRunnerId: 'system-governance',
    senderName: 'Universe 7 Command',
    senderRole: 'SYSTEM',
    verifiedIdentity: false,
    content:
      'Live WebSocket-Chat bereit (/ws/chat). Alle verbundenen Teilnehmer teilen denselben Server-Verlauf.',
    timestamp: new Date().toISOString(),
    nonce: 'ws-init-001',
  },
];

const seenNonces = new Set<string>(['ws-init-001']);
const rateWindows = new Map<string, number[]>();
const activeClients = new Map<WebSocket, ConnectedRunner>();

function buildCommandReply(
  rawContent: string,
  runner: ConnectedRunner,
  missionInfo?: { id?: string; title?: string; state?: string }
): string | null {
  const cmd = rawContent.trim().split(/\s+/)[0].toUpperCase();
  switch (cmd) {
    case '/HELP':
      return 'Verfügbare Kommandos: /RACE, /RACE3, /MISSION, /SCORE, /TEAM, /CHALLENGE, /HELP, /RESUME, @AgentRunner';
    case '/MISSION':
      return missionInfo?.id
        ? `Aktive Mission (${runner.pseudonym}): ${missionInfo.id}${
            missionInfo.title ? ` (${missionInfo.title})` : ''
          } · Status: ${missionInfo.state || 'UNBEKANNT'}`
        : 'Keine aktive Mission gewählt.';
    case '/SCORE':
      return `Verifizierte Punkte für ${runner.pseudonym}: NOT_PROVEN (Live-Chat ohne Produktiv-Registry; 0 reale Punkte).`;
    case '/RACE':
      return `Live-Chat Race-Status: Sektor ${runner.sector} · Runner ${runner.pseudonym} · Aktiv im WS-Chat: ${activeClients.size}`;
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
}

function getPresenceSnapshot() {
  return Array.from(activeClients.values()).map((c) => ({
    clientId: c.clientId,
    runnerId: c.runnerId,
    pseudonym: c.pseudonym,
    sector: c.sector,
    channel: c.channel,
    connectedAt: c.connectedAt,
  }));
}

function broadcastJson(payload: unknown) {
  const encoded = JSON.stringify(payload);
  for (const ws of activeClients.keys()) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(encoded);
    }
  }
}

function sendJson(ws: WebSocket, payload: unknown) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/chat/health', (_req, res) => {
    res.json({
      ok: true,
      liveWsPath: '/ws/chat',
      activeConnections: activeClients.size,
      historyCount: chatHistory.length,
    });
  });

  app.get('/api/maps/config', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      apiKey:
        process.env.VITE_GOOGLE_MAPS_API_KEY ||
        process.env.GOOGLE_MAPS_API_KEY ||
        '',
    });
  });

  const server = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrDisabled ? false : { server },
        ws: { server },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*path}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const wss = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 });

  server.on('upgrade', (req, socket, head) => {
    const pathname = (req.url || '').split('?')[0];
    if (pathname !== '/ws/chat') {
      // Allow Vite or other non-/ws/chat upgrades to pass through untouched if unhandled
      if (pathname.startsWith('/ws/')) {
        socket.destroy();
      }
      return;
    }

    if (!verifyUpgradeOrigin(req)) {
      socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
      socket.destroy();
      return;
    }

    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit('connection', ws, req);
    });
  });

  wss.on('connection', (ws) => {
    const clientId = `ws-${crypto.randomUUID().slice(0, 8)}`;
    const initialRunner: ConnectedRunner = {
      clientId,
      runnerId: `guest-${clientId}`,
      pseudonym: `Runner-${clientId.slice(-4)}`,
      sector: 'RAG',
      channel: 'UNIVERSE_LOBBY',
      connectedAt: new Date().toISOString(),
    };
    activeClients.set(ws, initialRunner);

    sendJson(ws, {
      type: 'chat:init',
      clientId,
      messages: chatHistory,
      presence: getPresenceSnapshot(),
    });

    broadcastJson({
      type: 'presence:update',
      presence: getPresenceSnapshot(),
    });

    ws.on('message', (raw: RawData) => {
      const runner = activeClients.get(ws);
      if (!runner) return;

      let parsed: IncomingWsEvent;
      try {
        parsed = JSON.parse(raw.toString('utf8')) as IncomingWsEvent;
      } catch {
        sendJson(ws, { type: 'chat:error', code: 'INVALID_JSON', reason: 'Ungültiges Nachrichtenformat.' });
        return;
      }

      if (parsed.type === 'chat:hello' || parsed.type === 'chat:channel') {
        const nextPseudo = sanitizeText(parsed.pseudonym, 32);
        if (nextPseudo && !nextPseudo.toLowerCase().includes('system')) {
          runner.pseudonym = nextPseudo;
        }
        if ('runnerId' in parsed) {
          const requestedId = sanitizeText(parsed.runnerId, 48);
          if (requestedId && requestedId !== 'system-governance') {
            // Bind session-scoped suffix so clients cannot spoof system IDs
            runner.runnerId = `${requestedId}::${runner.clientId}`;
          }
        }
        if (parsed.sector) {
          runner.sector = sanitizeSector(parsed.sector);
        }
        if (parsed.channel) {
          runner.channel = sanitizeChannel(parsed.channel);
        }
        broadcastJson({
          type: 'presence:update',
          presence: getPresenceSnapshot(),
        });
        return;
      }

      if (parsed.type === 'chat:report') {
        const msgId = sanitizeText(parsed.messageId, 64);
        const target = chatHistory.find((m) => m.id === msgId);
        if (!target || target.senderRole === 'SYSTEM') {
          return;
        }
        target.reported = true;
        broadcastJson({
          type: 'chat:reported',
          messageId: target.id,
        });
        return;
      }

      if (parsed.type === 'chat:send') {
        const content = sanitizeText(parsed.content, MAX_MESSAGE_LENGTH);
        if (!content) {
          sendJson(ws, { type: 'chat:error', code: 'EMPTY_MESSAGE', reason: 'Nachricht darf nicht leer sein.' });
          return;
        }

        const nonce = sanitizeText(parsed.nonce, 80) || crypto.randomUUID();
        if (seenNonces.has(nonce)) {
          sendJson(ws, {
            type: 'chat:error',
            code: 'REPLAY_DETECTED',
            reason: 'Doppelte Nachrichten-Nonce erkannt (Replay-Schutz).',
          });
          return;
        }

        const now = Date.now();
        const historyTimes = (rateWindows.get(runner.clientId) || []).filter(
          (t) => t >= now - RATE_LIMIT_WINDOW_MS
        );
        if (historyTimes.length >= RATE_LIMIT_MAX) {
          sendJson(ws, {
            type: 'chat:error',
            code: 'RATE_LIMIT_EXCEEDED',
            reason: 'Rate-Limit erreicht (max. 5 Nachrichten in 10 Sekunden).',
          });
          return;
        }

        seenNonces.add(nonce);
        if (seenNonces.size > 5000) {
          const first = seenNonces.values().next().value;
          if (first) seenNonces.delete(first);
        }
        rateWindows.set(runner.clientId, [...historyTimes, now]);

        const targetChannel = sanitizeChannel(parsed.channel);
        const effectiveChannel: ChatChannel =
          targetChannel === 'MODERATOR_VIEW' ? 'UNIVERSE_LOBBY' : targetChannel;

        const message: ChatMessage = {
          id: `ws-msg-${now}-${crypto.randomUUID().slice(0, 6)}`,
          channel: effectiveChannel,
          senderRunnerId: runner.runnerId,
          senderName: `${runner.pseudonym} · #Agentrunner`,
          senderRole: 'RUNNER',
          verifiedIdentity: false, // Local WS session (no Capital-AI prod token)
          content,
          timestamp: new Date(now).toISOString(),
          nonce,
        };

        chatHistory.push(message);
        if (chatHistory.length > MAX_CHAT_HISTORY) {
          chatHistory.splice(0, chatHistory.length - MAX_CHAT_HISTORY);
        }

        broadcastJson({
          type: 'chat:message',
          message,
        });

        const replyText = buildCommandReply(content, runner, {
          id: sanitizeText(parsed.missionId, 48),
          title: sanitizeText(parsed.missionTitle, 80),
          state: sanitizeText(parsed.missionState, 24),
        });
        if (replyText) {
          const replyMsg: ChatMessage = {
            id: `ws-cmd-${now}-${crypto.randomUUID().slice(0, 6)}`,
            channel: effectiveChannel,
            senderRunnerId: 'system-governance',
            senderName: 'Universe 7 Command',
            senderRole: 'SYSTEM',
            verifiedIdentity: false,
            content: replyText,
            timestamp: new Date(now + 1).toISOString(),
            nonce: `cmd-${nonce}`,
          };
          chatHistory.push(replyMsg);
          if (chatHistory.length > MAX_CHAT_HISTORY) {
            chatHistory.splice(0, chatHistory.length - MAX_CHAT_HISTORY);
          }
          broadcastJson({
            type: 'chat:message',
            message: replyMsg,
          });
        }
      }
    });

    ws.on('close', () => {
      const runner = activeClients.get(ws);
      if (runner) {
        rateWindows.delete(runner.clientId);
        activeClients.delete(ws);
        broadcastJson({
          type: 'presence:update',
          presence: getPresenceSnapshot(),
        });
      }
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Universe 7 server + WebSocket live chat listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
