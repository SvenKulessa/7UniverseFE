export type RuntimeMode = 'DEMO' | 'PREVIEW' | 'VERIFIED_LIVE';

export type FeatureStatus =
  | 'IMPLEMENTED'
  | 'TESTED'
  | 'DEMO_ONLY'
  | 'NOT_PROVEN'
  | 'BLOCKED'
  | 'REVIEW_REQUIRED';

export type SectorId =
  | 'PRODUCT'
  | 'MARKET'
  | 'GROWTH'
  | 'RAG'
  | 'TRUST'
  | 'PLATFORM'
  | 'QUALITY';

export type AnimalClass =
  | 'fox'
  | 'owl'
  | 'wolf'
  | 'cheetah'
  | 'turtle'
  | 'raven'
  | 'dolphin';

export type MissionCategory =
  | 'MAIN'
  | 'SIDE'
  | 'BONUS'
  | 'DAILY_CONCEPT'
  | 'RESEARCH'
  | 'CODING'
  | 'SECURITY'
  | 'PROMPT'
  | 'CREATIVE'
  | 'SOCIAL'
  | 'COOP';

export type MissionState =
  | 'AVAILABLE'
  | 'ACCEPTED'
  | 'IN_PROGRESS'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'VERIFIED'
  | 'COMPLETED'
  | 'BLOCKED'
  | 'REJECTED'
  | 'EXPIRED'
  | 'NOT_PROVEN'
  | 'PREVIEW_ONLY';

export type TechnicalRewardType = 'PROGRESS' | 'QUICK_WIN' | 'X_VIE_POST';

export type ChatChannel =
  | 'UNIVERSE_LOBBY'
  | 'MISSION_CHAT'
  | 'SECTOR_CHAT'
  | 'TEAM_ALLIANCE'
  | 'INVITATIONS'
  | 'MATCHMAKING'
  | 'MODERATOR_VIEW';

export interface SectorDefinition {
  id: SectorId;
  name: string;
  domain: string;
  color: string;
  angleDeg: number;
  stationName: string;
  stationImageUrl: string;
  requiredSkills: string[];
  coopSummary: string;
  unlockThreshold: number;
  description: string;
}

export type ProvableStatus = 'VERIFIED' | 'NOT_PROVEN' | 'BLOCKED' | 'HOLD';

export interface VIEAssetRecord {
  assetId: string;
  brandingVersion: string;
  origin: string;
  licenseStatus: 'ORIGINAL_ASSET_PLACEHOLDER' | 'VIE_GENERATED_PREVIEW' | 'VERIFIED_LICENSED';
  creationPrompt: string;
  formatAndResolution: string;
  sha256: string;
  approvalStatus: ProvableStatus;
  agentRunner: string;
  purpose: string;
  previewPath: string;
}

export interface AuditGateScore {
  track: 'TRUST' | 'QUALITY';
  criterion: string;
  score: number | null; // null => NOT_PROVEN
  status: ProvableStatus;
  note: string;
}

export interface MissionItem {
  id: string;
  title: string;
  sector: SectorId;
  category: MissionCategory;
  state: MissionState;
  summary: string;
  skills: string[];
  rewardType?: TechnicalRewardType;
  rewardPreviewPoints: number; // Strictly preview/contract spec; local runs award 0 real points
  awardsRealPoints: boolean;
  isFictionalPractice?: boolean;
  notice?: string;
  evidenceRequirements: string[];
  coopAllowed: boolean;
  hints?: string[];
  expectedCheckValue?: string;
  updatedAt: string;
}

export interface AvatarConfig {
  bgShape: 'hexagon' | 'circle' | 'shield' | 'diamond';
  primaryColor: string;
  accentColor: string;
  pattern: 'orbit' | 'grid' | 'pulse-free-ring' | 'constellation';
  emblemScale: number;
}

export interface AgentRunnerProfile {
  runnerId: string;
  ownerId: string;
  tenantId: string;
  pseudonym: string;
  animalClass: AnimalClass;
  universeColor: string;
  currentSector: SectorId;
  hardSkills: string[];
  softSkills: string[];
  primaryAbility: string;
  secondaryAbility: string;
  avatar: AvatarConfig;
  entryGifPrompt: string;
  entryGifPreviewLabel: string;
  rulesAccepted: boolean;
  privacyAccepted: boolean;
  genesisStep: number;
  serverRegistered: boolean;
  localGenesisRegistered?: boolean;
  starbookVisible?: boolean;
  jajaBuddyActive?: boolean;
  inventory?: InventoryItem[];
  teamAllies?: TeamAlly[];
  verifiedTechPoints: number | null; // null => NOT_PROVEN
  verifiedMarketingPoints: number | null;
  demoPracticePoints: number;
  lastEvidenceAt: string | null;
  profilePath: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  hasHorseShirt?: boolean;
  hasTalerBehindEar?: boolean;
  talerUsed?: boolean;
  acquiredAt: string;
}

export interface TeamAlly {
  id: string;
  handle: string;
  role: string;
  recruitedVia: string;
  joinedAt: string;
}

export interface EvidenceRecord {
  id: string;
  missionId: string;
  runnerId: string;
  ownerId: string;
  kind: 'MERGE_VERIFIED' | 'QUALITY_AUDIT' | 'VIE_POST' | 'LOCAL_SIMULATION' | 'SOCIAL_DRAFT';
  rewardType?: TechnicalRewardType;
  pointsAwarded: number;
  verified: boolean;
  status: FeatureStatus;
  hashSha256: string;
  createdAt: string;
  notes: string;
}

export interface ChatMessage {
  id: string;
  channel: ChatChannel;
  senderRunnerId: string;
  senderName: string;
  senderRole: 'RUNNER' | 'MODERATOR' | 'SYSTEM';
  verifiedIdentity: boolean;
  content: string;
  timestamp: string;
  nonce: string;
  reported?: boolean;
  muted?: boolean;
}

export interface PromptDraft {
  id: string;
  title: string;
  sector: SectorId;
  hardSkills: string[];
  softSkills: string[];
  role: string;
  taskDescription: string;
  vfdTags: string[]; // Always flagged UNVERIFIED_TAG_ONLY until verified registry
  outputFormat: 'JSON' | 'MARKDOWN' | 'DIFF_PATCH' | 'CHECKLIST';
  securityRequirements: string[];
  evidenceCriteria: string[];
  createdAt: string;
}

export type LangGraphStage =
  | 'GENESIS'
  | 'MISSION_SELECTION'
  | 'SKILL_ROUTING'
  | 'EXECUTION'
  | 'EVIDENCE'
  | 'TRUST_REVIEW'
  | 'QUALITY_REVIEW'
  | 'REWARD'
  | 'CHECKPOINT'
  | 'RESUME';

export interface BenchmarkSnapshot {
  runIndex: number;
  versionTag: string;
  sha256: string;
  correctness: number;
  instruction: number;
  efficiency: number;
  robustness: number;
  weightedScore: number;
  executionCompletion: number;
  executionSecurity: number;
  executionQuality: number;
  executionEfficiency: number;
  executionScore: number;
  trustPassed: boolean;
  qualityPassed: boolean;
  timestamp: string;
}

export interface ImprovementCandidate {
  id: string;
  triggeredAfterRun: number;
  stagnationDetected: boolean;
  benchmarkGap: number;
  targetPromptOrTask: string;
  proposedChange: string;
  previousVersionTag: string;
  previousSha256: string;
  governanceStatus: 'HOLD_REVIEW_REQUIRED' | 'ROLLED_BACK';
}

export interface CheckpointSnapshot {
  id: string;
  label: string;
  createdAt: string;
  sha256: string;
  stage: LangGraphStage;
  runnerId: string;
  ownerId: string;
  activeMissionId: string;
  missionStates: Record<string, MissionState>;
  runCount: number;
  benchmarkHistory: BenchmarkSnapshot[];
}

export interface RuntimeStatusState {
  mode: RuntimeMode;
  backendReachable: boolean;
  backendReadbackVerified: boolean;
  connectionLabel: 'LOKALE SIMULATION (DEMO)' | 'VORSCHAU (NICHT VERIFIZIERT)' | 'VERIFIED_LIVE';
  registeredParticipants: number | null; // null => NOT_PROVEN
  activeParticipants5m: number | null; // null => NOT_PROVEN
  lastReadbackAt: string | null;
  guestCapacityCap: number; // Reference cap = 100 (NOT participant count)
  publicationHold: boolean;
}

export interface AccessibilityPreferences {
  largeText: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
  textOnlyMap: boolean;
}

export interface SelfTestResult {
  id: string;
  category: 'TRUST' | 'QUALITY' | 'ACCESSIBILITY' | 'GAMEPLAY';
  title: string;
  passed: boolean;
  detail: string;
  executedAt: string;
}
