# Security Model — `AGENT_RACE_API_SECURITY@1`

## Vertrauensgrenzen & Schutzmaßnahmen

1. **Besitzer-, Tenant- und Runner-Isolation** (`src/engine/gameSecurity.ts`)
   - `verifyOwnershipAndTenant` erzwingt strikte Gleichheit von `ownerId`, `tenantId` und `runnerId`.
   - Manipulierte Runner-IDs (`RUNNER_ID_TAMPERED`) und mandantenübergreifende Zugriffe (`TENANT_MISMATCH`) werden abgewiesen.

2. **Moderatoren-Trennung**
   - `verifyModeratorAction` erlaubt `REPORT`, `MUTE`, `HIDE_SPAM`, blockiert jedoch `TAKEOVER_RUNNER` und `TRANSFER_POINTS` (`MOD_PRIVILEGE_VIOLATION`).

3. **Prompt-Isolation (`UNTRUSTED_DATA`)**
   - Alle Teilnehmer-Prompts werden über `inspectUntrustedPrompt` auf Override- und Exfiltrationsmuster geprüft.
   - Verbindliche Sandbox-Vorgabe: `NETWORK=DENY`, `CREDENTIALS=DENY`, `PRODUCTION_ACCESS=DENY`.
   - VFD-Tags bleiben bis zur verifizierten Registry als `UNVERIFIED_TAG_ONLY` markiert.

4. **Chat-Replay & Rate-Limiting**
   - `checkChatRateAndReplay` prüft eindeutige Nonces gegen Replay-Angriffe und begrenzt die Frequenz auf max. 5 Nachrichten pro 10 Sekunden.

5. **API-Adapter Fail-Closed (`src/adapters/GameApiAdapter.ts`)**
   - Keine Token im `localStorage` oder `sessionStorage`.
   - Exakte Same-Origin-Prüfung, `redirect: 'error'`, `X-Requested-With`-CSRF-Schutz, `Idempotency-Key` auf Mutationen.
   - `VERIFIED_LIVE` ist ohne bestätigtes Backend-Readback blockiert (`LIVE_READBACK_REQUIRED`).

6. **Datenschutz & HOLD**
   - Geolocation standardmäßig deaktiviert, ohne Serverübertragung und ohne Runner-ID-Verknüpfung.
   - Social-Publishing (`social-dual-001`) bleibt `HOLD`.
