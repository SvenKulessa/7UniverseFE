# AgentRunner – Universe 7

**Slogan:** CREATE. CONNECT. COMPETE. EVOLVE.  
Become an AgentRunner. Write your own story.

Zielroute: `/agent-race` · Status: `DEMO_ONLY` / `PREVIEW` (mit Fail-Closed `GameApiAdapter` für CAPITAL-AI).

## Funktionsübersicht & Kennzeichnung

| Bereich | Status | Beschreibung |
| --- | --- | --- |
| Universe 7 Branding & Tokens | `IMPLEMENTED` | Kanonische CSS-Tokens (`--u7-*`), Genesis Globe Zero, Nebula-Backdrop |
| Interaktives Spielfeld (7 Sektoren) | `IMPLEMENTED` | Zoom, Sektorauswahl, Stationsfortschritt, barrierefreie Listenansicht |
| AgentRunner HUD & MCP Preview | `IMPLEMENTED` | Kompaktes Mobile- & Desktop-HUD mit `NOT_PROVEN`-Ehrlichkeit |
| AgentRunner Genesis & 1080×1080 PNG | `IMPLEMENTED` | 10-Schritte-Setup, SVG-Avatar-Editor, 1080×1080 PNG-Export, Profillink |
| GIF-Eintrittschallenge | `DEMO_ONLY` | Lokale Vorschau ohne produktiven Server-Upload |
| Startmission `digital-trace-001` | `TESTED` | Interaktives Signal-Rätsel (Prüfwert `7`), Fiktiv-Hinweis, 0 reale Punkte |
| Prompt Engineering Arena | `TESTED` | Skill-Filter, `UNTRUSTED_DATA`, Sandbox (`NETWORK=DENY`), 4 Exportformate |
| Multiplayer Chat & Allianzen | `TESTED` | 7 Kanäle, Slash-Kommandos, Replay/Rate-Limit, Moderator-Grenzen |
| Social Challenge `social-dual-001` | `BLOCKED` | Entwurfs-Adapter, SHA-256 Asset-Hash, `PUBLICATION=HOLD` |
| Privacy Challenge | `IMPLEMENTED` | Standardmäßig AUS, grobe lokale Auflösung, sofort abschaltbar |
| LangGraph 3-Run Improvement Loop | `TESTED` | Deterministische State Machine, Stagnationserkennung, SHA-Rollback |
| Serverseitige Live-Punkte / AMVI | `NOT_PROVEN` | Erfordert verifiziertes Readback von `/api/agent-race/*` |

## Lokaler Start & Verifikation

```bash
npm run dev
npm run build
npm run lint
npx tsx tests/agent-race.test.ts
```
