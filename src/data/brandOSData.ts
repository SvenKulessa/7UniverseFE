import { VIEAssetRecord } from '../types/agentRace';

export type BrandKitId =
  | 'WEB_BRAND_KIT'
  | 'AGENTRUNNER_GAME_KIT'
  | 'THIRD_PARTY_APP_KIT'
  | 'EXTERNAL_PRODUCT_GENERATION_KIT'
  | 'IDENTITY_PROFILE_KIT';

export type PlatformAdapterId =
  | 'WEB'
  | 'ANDROID'
  | 'CHATGPT_MCP'
  | 'GOOGLE_GEMINI'
  | 'MICROSOFT_M365'
  | 'SOCIAL_MEDIA'
  | 'EXTERNAL_PRODUCTS'
  | 'DOCUMENTS';

export type ExternalProductTemplateId =
  | 'DIGITAL_PRODUCT'
  | 'EBOOK_LEARNING'
  | 'BLUEPRINT'
  | 'APP_PLUGIN'
  | 'REPORT_PRESENTATION'
  | 'MARKETPLACE_LISTING'
  | 'VIDEO_SOCIAL_ASSET';

export type ProfileEntityKind =
  | 'UNTERNEHMEN'
  | 'PRODUKT'
  | 'MITARBEITER'
  | 'KI_AGENT'
  | 'AGENTRUNNER';

export interface UploadedBrandAsset {
  id: string;
  title: string;
  category:
    | 'LOGO'
    | 'HERO_GLOBE'
    | 'NEBULA'
    | 'ORBIT_ANALYTICS'
    | 'EIF_FRAMEWORK'
    | 'RACE_EMBLEM'
    | 'MISSION_MEDIA'
    | 'HUB_REFERENCE'
    | 'CARD_REFERENCE';
  url: string;
  mediaType: 'image' | 'video';
  sha256: string;
  consumers: string[];
  licenseNote: string;
  governanceBoundary: 'PUBLIC_SAFE' | 'HOLD_BRAND_REFERENCE' | 'FICTIONAL_MISSION_ONLY';
}

export const UPLOADED_BRAND_ASSETS: UploadedBrandAsset[] = [
  {
    id: 'cai-logo-1024',
    title: 'CAPITAL-AI Original Logo (1024×1024)',
    category: 'LOGO',
    url: '/assets/aistudio/capital-ai-avatar-1024x1024_ca86d9dd.png',
    mediaType: 'image',
    sha256: 'ca86d9dd1551ff1e5febf900516bcc74a016229a8d44f31ce7b7e53fc1068f8d',
    consumers: ['AgentRunnerHUD', 'BrandOSCenter', '1080x1080 PNG Compositor', 'WEB_BRAND_KIT'],
    licenseNote: 'Originales CAPITAL-AI Markenlogo (unverändert, deterministisches Compositing)',
    governanceBoundary: 'PUBLIC_SAFE',
  },
  {
    id: 'cai-hero-globe-zero',
    title: 'Original Hero Globe Zero',
    category: 'HERO_GLOBE',
    url: '/assets/aistudio/21fd3146fe4b83a22c6380f3575d019ce0d8ea65f13666fa0b9be93193da6aa0_a6e3e53c.png',
    mediaType: 'image',
    sha256: 'a6e3e53cad39d8b2a136c068a6de94b888cadca9d3aa2829aaab9de86dfa99a7',
    consumers: ['GenesisStation', 'UniverseGameField', 'AGENTRUNNER_GAME_KIT'],
    licenseNote: 'Originaler CAPITAL-AI Hero Globe Zero als Spielfeldzentrum',
    governanceBoundary: 'PUBLIC_SAFE',
  },
  {
    id: 'cai-nebula-universe7',
    title: 'Original CAPITAL-AI Nebula',
    category: 'NEBULA',
    url: '/assets/aistudio/file_00000000f39c81f4887c499d2b487dc0_e426dc1d.png',
    mediaType: 'image',
    sha256: 'e426dc1ddb2c91fc4713b4af1a71df8425119233d8b3c0103734ca93ec66aa0e',
    consumers: ['UniverseGameField', 'App Global Atmospheric Backdrop', 'BrandOSCenter'],
    licenseNote: 'Originaler globaler Universe-7-Nebula-Hintergrund',
    governanceBoundary: 'PUBLIC_SAFE',
  },
  {
    id: 'cai-analytics-orbit',
    title: 'Analytics Universe Orbit (7-Farben-Telemetrie)',
    category: 'ORBIT_ANALYTICS',
    url: '/assets/aistudio/analytics-universe-orbit_e691753f.webp',
    mediaType: 'image',
    sha256: 'e691753fd5ffd8db1a9b0ad878c56f091409a55a8fcd8c06ecbe9ebef0b69c65',
    consumers: ['Leaderboard', 'WEB_BRAND_KIT', 'BrandOSCenter'],
    licenseNote: 'Holografischer 7-Sektoren-Analytics-Orbit (WebP)',
    governanceBoundary: 'PUBLIC_SAFE',
  },
  {
    id: 'cai-eif-framework',
    title: 'CAPITAL-AI EIF (Enterprise Intelligence Framework)',
    category: 'EIF_FRAMEWORK',
    url: '/assets/aistudio/file_00000000112881f4b691c42b6bb05669_1f6aebd1.png',
    mediaType: 'image',
    sha256: '1f6aebd14a8e6de6f5b7a9d04b4191db5e54893285e09dbd2e0f8f859d0b34cd',
    consumers: ['TrustQualityReview', 'BrandOSCenter', 'EXTERNAL_PRODUCT_GENERATION_KIT'],
    licenseNote: 'GOVERN · BUILD · GROW · VERIFY mit 7-Farben-Spektral Balken',
    governanceBoundary: 'PUBLIC_SAFE',
  },
  {
    id: 'cai-race3-emblem',
    title: 'CAPITAL-AI RACE3 #Agentrunner Emblem',
    category: 'RACE_EMBLEM',
    url: '/assets/aistudio/file_000000002a6082439e9b9100ba616d28_eb2b9d33.png',
    mediaType: 'image',
    sha256: 'eb2b9d333c29babf67bc4ede3bcf6270eb88ab147d729bfcacf939e668ecd7f4',
    consumers: ['TrustQualityReview (3-Run Loop)', 'AGENTRUNNER_GAME_KIT', 'SocialChallengeArena'],
    licenseNote: 'RACE3-Motiv mit 7-Sektoren-Ring und capital-ai.online/agent-race',
    governanceBoundary: 'PUBLIC_SAFE',
  },
  {
    id: 'cai-pippi-fictional-badge',
    title: 'UNIVERSE_7 FIND PIPPI (Fiktive Spielmission)',
    category: 'MISSION_MEDIA',
    url: '/assets/aistudio/file_00000000c41881f4b5445ff71d6e3781_c5441b43.png',
    mediaType: 'image',
    sha256: 'c5441b4384201541cb09603779f2c10ccac8684d2c75fa7248051daf939735d7',
    consumers: ['MissionDetail (digital-trace-001)', 'BrandOSCenter'],
    licenseNote: 'Ausdrücklich gekennzeichnet als FIKTIVE SPIELMISSION · #Agentrunner',
    governanceBoundary: 'FICTIONAL_MISSION_ONLY',
  },
  {
    id: 'cai-pippi-20s-video',
    title: 'AgentRunner Find Pippi 20s MP4-Short',
    category: 'MISSION_MEDIA',
    url: '/assets/aistudio/AgentRunner_Find_Pippi_20s_1__c0b0dd26.mp4',
    mediaType: 'video',
    sha256: 'c0b0dd26ce3d7c8b8e73d10c4208733c180f482954e9f7529f6112e88cb10154',
    consumers: ['SocialChallengeArena (social-dual-001 YouTube Short)', 'MissionDetail'],
    licenseNote: 'Vorschau-Videoasset für SmartClip/YouTube-Short-Pipeline (PUBLICATION=HOLD)',
    governanceBoundary: 'FICTIONAL_MISSION_ONLY',
  },
  {
    id: 'cai-hub-profile-spec',
    title: 'CAPITAL-AI Hub & Profile Hub UI-Referenz (Violett/Cyan/Gold)',
    category: 'HUB_REFERENCE',
    url: '/assets/aistudio/file_000000006b4881f4a7a31b48337995ee_b26e4995.png',
    mediaType: 'image',
    sha256: 'b26e49958f89931ac3223a37da10f5c49d5c2c3982b69979c360e743819ce803',
    consumers: ['BrandOSCenter', 'IDENTITY_PROFILE_KIT', 'WEB_BRAND_KIT'],
    licenseNote: 'Interne Designsystem- & Branding-Manifest-Referenz (Farbregel 2–4 aktive Farben)',
    governanceBoundary: 'HOLD_BRAND_REFERENCE',
  },
  {
    id: 'cai-hub-analytics-spec',
    title: 'CAPITAL-AI Analytics Hub & Farbregel-Referenz (Cyan/Gold/Rosé)',
    category: 'HUB_REFERENCE',
    url: '/assets/aistudio/file_000000006e848210878b47dd20f5e844_b2c2a436.png',
    mediaType: 'image',
    sha256: 'b2c2a4361cfd93be93b4fd088a702a7b43e4f8c711c36c25f1c08f45d744ac57',
    consumers: ['BrandOSCenter', 'WEB_BRAND_KIT', 'THIRD_PARTY_APP_KIT'],
    licenseNote: 'Interne Designsystem-Referenz mit 7-Stufen-Analytics-Prozess & 6 Farbpaaren',
    governanceBoundary: 'HOLD_BRAND_REFERENCE',
  },
  {
    id: 'cai-dobbie-card-ref',
    title: 'DOBBIE Mobile Card Referenz (+5 / +15 / +40)',
    category: 'CARD_REFERENCE',
    url: '/assets/aistudio/Screenshot_20261128_173100_d9a9c224.jpg',
    mediaType: 'image',
    sha256: 'd9a9c22420bedbb1270ce3f6979674e27fc79bd6bedbd199a3b3df435114dbf8',
    consumers: ['AgentAvatarEditor (Konzeptreferenz)', 'EvidenceVault'],
    licenseNote: 'Konzeptreferenz für Agent 002 DOBBIE & Punkteregeln (+5 / +15 / +40); nicht automatisch registriert',
    governanceBoundary: 'HOLD_BRAND_REFERENCE',
  },
];

export const UNIVERSAL_BRAND_KITS: Array<{
  id: BrandKitId;
  name: string;
  target: string;
  activeColorPair: string;
  summary: string;
  includes: string[];
  assetIds: string[];
}> = [
  {
    id: 'WEB_BRAND_KIT',
    name: 'WEB_BRAND_KIT',
    target: 'Capital-AI Homepage, Hub & Analytics',
    activeColorPair: 'Cyan (#67E8F9) + Gold (#F9BF21) + Violett (#B794F4)',
    summary: 'Web-Designsystem mit CSS-Variablen, Hero Globe Zero, Nebula, Orbit-Visuals und 2–4-Farben-Regel.',
    includes: ['CSS Custom Properties', 'Original-Logo SVG/PNG', 'Nebula & Analytics Orbit', 'WCAG 2.2 AA Fokus & Kontrast'],
    assetIds: ['cai-logo-1024', 'cai-hero-globe-zero', 'cai-nebula-universe7', 'cai-analytics-orbit'],
  },
  {
    id: 'AGENTRUNNER_GAME_KIT',
    name: 'AGENTRUNNER_GAME_KIT',
    target: 'AgentRunner – Universe 7 (/agent-race)',
    activeColorPair: 'Gold (#F9BF21) + Cyan (#67E8F9) + 7-Sektoren-Spektrum',
    summary: 'Vollständige Spielidentität für Spielfeld, Stationen, HUD, Missionskarten, Chat, Badges und RACE3-Loop.',
    includes: ['7-Sektoren-Orbit', 'Hero Globe Zero Zentrum', 'RACE3 & Fiktive Missions-Badges', 'Owner-Isolation & HUD'],
    assetIds: ['cai-hero-globe-zero', 'cai-race3-emblem', 'cai-pippi-fictional-badge', 'cai-dobbie-card-ref'],
  },
  {
    id: 'THIRD_PARTY_APP_KIT',
    name: 'THIRD_PARTY_APP_KIT',
    target: 'ChatGPT/MCP, Android, Google/Gemini, M365',
    activeColorPair: 'Cyan (#67E8F9) + Blau (#60A5FA) + Gold (#F9BF21)',
    summary: 'Wiederverwendbare Adapter-Tokens, kompakte HUD-Karten und Icon-Assets ohne unautorisierte Shell-Manipulation.',
    includes: ['MCP Apps HUD Card', 'Android Material/XML Tokens', 'M365 Theme JSON', 'Gemini Tool Attribution'],
    assetIds: ['cai-logo-1024', 'cai-eif-framework'],
  },
  {
    id: 'EXTERNAL_PRODUCT_GENERATION_KIT',
    name: 'EXTERNAL_PRODUCT_GENERATION_KIT',
    target: 'VIE Templates (E-Books, Blueprints, Plugins, Reports)',
    activeColorPair: 'Gold (#F9BF21) + Cyan (#67E8F9) + Grün (#4ADE80)',
    summary: 'Deterministisches Logo-Compositing über das Original-Logo auf 7 standardisierten Produkt-Templates.',
    includes: ['Deterministischer Canvas-Compositor', 'Branding-Version-Stempel', 'Rechteklassifikation', 'PNG/WebP-Export'],
    assetIds: ['cai-logo-1024', 'cai-eif-framework', 'cai-nebula-universe7'],
  },
  {
    id: 'IDENTITY_PROFILE_KIT',
    name: 'IDENTITY_PROFILE_KIT',
    target: 'Unternehmen, Produkt, Mitarbeiter, KI-Agent, AgentRunner',
    activeColorPair: 'Sektorfarbe + Gold (#F9BF21) + Spektralring',
    summary: 'Einheitliche Generierung von Avataren, Identity Rings, Bannern, Rollenbadges (getrennt von Berechtigungen) & 1080×1080 Social-Grafiken.',
    includes: ['5 Entitätstypen', '7-Farben-Identity-Ring', 'Rollen-/Rechte-Trennung', '1080×1080 PNG-Export'],
    assetIds: ['cai-logo-1024', 'cai-hub-profile-spec', 'cai-race3-emblem'],
  },
];

export const PLATFORM_ADAPTERS: Array<{
  id: PlatformAdapterId;
  name: string;
  formats: string[];
  capabilityStatus: 'IMPLEMENTED' | 'HOLD_CAPABILITY_CHECK';
  constraints: string;
}> = [
  {
    id: 'WEB',
    name: 'Web (React / Vite / CSS)',
    formats: ['SVG', 'PNG', 'WebP', 'AVIF', 'CSS-Variablen', 'JSON'],
    capabilityStatus: 'IMPLEMENTED',
    constraints: 'WCAG 2.2 AA, prefers-reduced-motion, >=48px Touch-Ziele, Same-Origin.',
  },
  {
    id: 'ANDROID',
    name: 'Android (Material / Kotlin Compose)',
    formats: ['XML colors.xml', 'PNG (mdpi–xxxhdpi)', 'Adaptive Icon SVG'],
    capabilityStatus: 'IMPLEMENTED',
    constraints: '48dp Touch-Targets, TalkBack ContentDescriptions, kein physischer Gerätetest in Sandbox.',
  },
  {
    id: 'CHATGPT_MCP',
    name: 'ChatGPT / Offizielle MCP Apps',
    formats: ['MCP HUD Card', 'JSON Schema'],
    capabilityStatus: 'IMPLEMENTED',
    constraints: 'Nur offizielle MCP-App-Flächen; keine native Header-/Titel-Manipulation.',
  },
  {
    id: 'GOOGLE_GEMINI',
    name: 'Google / Gemini',
    formats: ['JSON Design Tokens', 'PNG/WebP'],
    capabilityStatus: 'IMPLEMENTED',
    constraints: 'Keine eigenmächtige Aktivierung kostenpflichtiger APIs oder neuer OAuth-Scopes.',
  },
  {
    id: 'MICROSOFT_M365',
    name: 'Microsoft / M365',
    formats: ['M365 Theme JSON', 'SVG/PNG'],
    capabilityStatus: 'IMPLEMENTED',
    constraints: 'Nur statischer Theme-Export; keine Tenant-Push-Berechtigung aktiviert.',
  },
  {
    id: 'SOCIAL_MEDIA',
    name: 'Social Media (IG / YouTube)',
    formats: ['1080×1080 PNG', 'MP4-Short'],
    capabilityStatus: 'HOLD_CAPABILITY_CHECK',
    constraints: 'PUBLICATION=HOLD · Rechte, Einwilligung & Budget=0 EUR Pflicht.',
  },
  {
    id: 'EXTERNAL_PRODUCTS',
    name: 'Externe Produkte (VIE)',
    formats: ['PNG', 'WebP', 'JSON Metadata'],
    capabilityStatus: 'IMPLEMENTED',
    constraints: 'Deterministisches Logo-Compositing mit Provenienz & Rechteklassifikation.',
  },
  {
    id: 'DOCUMENTS',
    name: 'Dokumente & Präsentationen',
    formats: ['Markdown', 'JSON Tokens', 'SVG', 'PNG'],
    capabilityStatus: 'IMPLEMENTED',
    constraints: 'Archivziel: CAPITAL-AI/10_Product/Branding & CAPITAL-AI/80_Legal/Licenses (HOLD).',
  },
];

export const EXTERNAL_PRODUCT_TEMPLATES: Array<{
  id: ExternalProductTemplateId;
  label: string;
  dimensions: string;
  sectorColor: string;
  subtitleDefault: string;
}> = [
  { id: 'DIGITAL_PRODUCT', label: 'Digitales Produkt', dimensions: '1200×800', sectorColor: '#67E8F9', subtitleDefault: 'CAPITAL-AI Digital Edition' },
  { id: 'EBOOK_LEARNING', label: 'E-Book & Learning-Produkt', dimensions: '900×1200', sectorColor: '#F9BF21', subtitleDefault: 'Universe 7 Learning Guide' },
  { id: 'BLUEPRINT', label: 'Architektur-Blueprint', dimensions: '1280×720', sectorColor: '#60A5FA', subtitleDefault: 'Verified Architecture Blueprint' },
  { id: 'APP_PLUGIN', label: 'App & Plugin-Listing', dimensions: '1080×1080', sectorColor: '#B794F4', subtitleDefault: 'Modular Extension · EIF Ready' },
  { id: 'REPORT_PRESENTATION', label: 'Report & Präsentation', dimensions: '1280×720', sectorColor: '#4ADE80', subtitleDefault: 'Evidence & Governance Report' },
  { id: 'MARKETPLACE_LISTING', label: 'Marketplace-Listing', dimensions: '1200×900', sectorColor: '#F9A8D4', subtitleDefault: 'Universe 7 Marketplace Asset' },
  { id: 'VIDEO_SOCIAL_ASSET', label: 'Produktvideo & Social-Asset', dimensions: '1080×1080', sectorColor: '#F87171', subtitleDefault: '#AgentRunner · HOLD Draft' },
];

export const CONSOLIDATED_VIE_RECORDS: VIEAssetRecord[] = UPLOADED_BRAND_ASSETS.map((a) => ({
  assetId: a.id,
  brandingVersion: 'CAPITAL_AI_UNIVERSE_BRAND_OS@1',
  origin: 'Benutzer-Upload / Kanonisches CAPITAL-AI Markenasset',
  licenseStatus: 'VERIFIED_LICENSED',
  creationPrompt: 'Originalasset unverändert eingebettet (kein KI-Rewrite)',
  formatAndResolution: a.mediaType === 'video' ? 'MP4 · 20s Short' : 'Original Rasterasset',
  sha256: a.sha256,
  approvalStatus: a.governanceBoundary === 'PUBLIC_SAFE' ? 'VERIFIED' : 'HOLD',
  agentRunner: 'BRAND_OS_AUTHORITY',
  purpose: `${a.title} → ${a.consumers.join(', ')}`,
  previewPath: a.url,
}));
