# Changelog — AgentRunner – Universe 7 & Universal Brand OS

## [1.1.0-brand-os-demo] - 2026-11-28

### Added & Consolidated
- `CAPITAL_AI_UNIVERSE_BRAND_OS@1` (`BRAND_OS_MANIFEST.json`, `src/data/brandOSData.ts`, `src/components/BrandOSCenter.tsx`) im Cockpit-Tab **Brand OS** verdrahtet.
- Alle **11 authentischen Upload-Assets** (`/assets/aistudio/...`) mit verifizierten SHA-256-Hashes nativ eingebunden:
  - Original CAPITAL-AI Logo (1024×1024) in `AgentRunnerHUD`, `UniverseGameField`, `BrandOSCenter` und deterministischen PNG-Exporten (`AgentAvatarEditor`, Produkt-Generator).
  - Original Hero Globe Zero (rund beschnitten) in `GenesisStation` & `UniverseGameField`.
  - Original CAPITAL-AI Nebula als globaler Backdrop (`App.tsx`) & Spielfeld-Tiefe (`UniverseGameField`).
  - Analytics Universe Orbit (WebP) in `Leaderboard`.
  - CAPITAL-AI EIF & RACE3 `#Agentrunner` Emblem in `TrustQualityReview`.
  - UNIVERSE_7 `FIND PIPPI` Fiktive Spielmission Emblem & 20s MP4-Short in `MissionDetail` & `SocialChallengeArena`.
  - Hub/Analytics Manifest-Referenzen & DOBBIE Mobile Card Referenz in `BrandOSCenter` & `AgentAvatarEditor` (strikt getrennt als `HOLD_BRAND_REFERENCE`).
- **5 Universal Brand Kits** (`WEB_BRAND_KIT`, `AGENTRUNNER_GAME_KIT`, `THIRD_PARTY_APP_KIT`, `EXTERNAL_PRODUCT_GENERATION_KIT`, `IDENTITY_PROFILE_KIT`) & **8 Plattformadapter** (`WEB`, `ANDROID`, `CHATGPT_MCP`, `GOOGLE_GEMINI`, `MICROSOFT_M365`, `SOCIAL_MEDIA`, `EXTERNAL_PRODUCTS`, `DOCUMENTS`).
- Testsuite auf **12/12 Tests** (`npx tsx tests/agent-race.test.ts`) erweitert.

## [1.0.0-demo] - 2026-11-28

### Added
- Universe-7 Design-Tokens (`--u7-*`), interaktives `UniverseGameField` mit 7 Sektoren, `AgentRunnerHUD`, `AgentAvatarEditor`, `MissionExplorer`, `MissionDetail`, `SkillTree`, `PromptArena`, `MultiplayerChat`, `AllianceCenter`, `Leaderboard`, `EvidenceVault`, `SocialChallengeArena`, `PrivacyChallenge`, `TrustQualityReview`, `CheckpointManager` und `RuntimeStatus`.
