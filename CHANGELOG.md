# Changelog — AgentRunner – Universe 7

## [1.0.0-demo] - 2026-11-28

### Added
- Universe-7 Design-Tokens (`--u7-*`), Nebula-Backdrop und Genesis Globe Zero.
- Interaktives `UniverseGameField` mit 7 Sektoren, Zoom, Listenansicht und Stations-Fortschritt.
- Permanentes kompaktes `AgentRunnerHUD` inkl. MCP-Vorschau und `NOT_PROVEN`-Kennzeichnung.
- 10-Schritte-`AgentAvatarEditor` (Genesis) mit lokalem SVG-Editor, 1080×1080 PNG-Export und Profillink.
- `MissionExplorer`, `MissionDetail` (inkl. Startmission `digital-trace-001`) und `SkillTree`.
- `PromptArena` mit `UNTRUSTED_DATA`-Prüfung, Sandbox-Policy, VFD-Tags (`UNVERIFIED_TAG_ONLY`) und 4 Exportformaten.
- `MultiplayerChat` mit 7 Kanälen, Slash-Kommandos, Replay/Rate-Limit und Moderator-Grenzen sowie `AllianceCenter`.
- `Leaderboard`, `EvidenceVault`, `SocialChallengeArena` (`social-dual-001` im `HOLD`-Status) und `PrivacyChallenge`.
- `TrustQualityReview` (LangGraph 10-Stufen-Workflow + 3-Run Improvement Loop + SHA-Rollback), `CheckpointManager` und `RuntimeStatus`.
- Reproduzierbare Testsuite (`tests/agent-race.test.ts`) und vollständige Governance-/Integrationsdokumente.
