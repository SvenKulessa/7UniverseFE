# Test Report — AgentRunner – Universe 7

Ausgeführter Testbefehl: `npx tsx tests/agent-race.test.ts` (Exit-Code `0`)

## Ausgeführte TRUST- & QUALITY-Tests (11/11 bestanden)

| # | Kategorie | Testfall | Ergebnis |
| --- | --- | --- | --- |
| 1 | `QUALITY` | Kanonische 7 Sektoren & 7 Tierklassen gemäß Vertrag | `PASS` |
| 2 | `QUALITY` | Startmission `digital-trace-001` (Fiktiv-Hinweis, 0 reale Punkte, Prüfwert `7`) | `PASS` |
| 3 | `QUALITY` | Missions-Zustandsautomat (`AVAILABLE → ACCEPTED → … → COMPLETED`) | `PASS` |
| 4 | `TRUST` | Getrennte Demo- & Live-Zustände (`VERIFIED_LIVE` Fail-Closed ohne Readback) | `PASS` |
| 5 | `TRUST` | Owner-Isolation, Cross-Tenant-Abwehr & manipulierte Runner-IDs | `PASS` |
| 6 | `TRUST` | Moderator-Grenzen (Takeover & Punktetransfer blockiert) | `PASS` |
| 7 | `TRUST` | Doppelte Punktevergabe (`PROGRESS` vs. `QUICK_WIN`) & veraltete Evidence blockiert | `PASS` |
| 8 | `TRUST` | Chat-Replay (Nonce) & Rate-Limit (max. 5/10s) | `PASS` |
| 9 | `TRUST` | `UNTRUSTED_DATA` Prompt-Sandbox-Prüfung | `PASS` |
| 10 | `QUALITY` | Benchmark-, Execution- & AMVI-Gewichte + 3-Run Improvement Loop (`HOLD_REVIEW_REQUIRED`) | `PASS` |
| 11 | `TRUST` | SHA-256 Integritäts-Hash & Fail-Closed API-Adapter (`MockGameAdapter` / `GameApiAdapter`) | `PASS` |

## Offene / Nicht produktiv nachgewiesene Bereiche (`NOT_PROVEN` / `DEMO_ONLY`)

- Produktiver GIF-Upload & Server-Registrierung (`POST /api/agent-race/join`): `DEMO_ONLY` / `NOT_PROVEN` (erfordert aktives CAPITAL-AI Backend).
- Echte Punktevergabe & öffentliche Rankings: `NOT_PROVEN` (in lokaler Vorschau deaktiviert).
- Social Publishing (`social-dual-001`): `BLOCKED` (`PUBLICATION=HOLD`).
- Browser-Interaktionstests (Navigation, 1080×1080 PNG-Export, Listenansicht, Checkpoint-Export/Import): In der UI unter **Trust · Quality · Tests** ausführbar.
