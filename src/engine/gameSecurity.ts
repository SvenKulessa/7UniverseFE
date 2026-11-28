import {
  EvidenceRecord,
  MissionState,
  RuntimeMode,
  TechnicalRewardType,
} from '../types/agentRace';

export interface SecurityCheckResult {
  allowed: boolean;
  reason: string;
  code:
    | 'OK'
    | 'OWNER_MISMATCH'
    | 'TENANT_MISMATCH'
    | 'RUNNER_ID_TAMPERED'
    | 'DUPLICATE_REWARD_CONFLICT'
    | 'MISSING_OR_STALE_EVIDENCE'
    | 'REPLAY_DETECTED'
    | 'RATE_LIMIT_EXCEEDED'
    | 'MOD_PRIVILEGE_VIOLATION'
    | 'UNTRUSTED_PROMPT_INJECTION_FLAGGED'
    | 'LIVE_READBACK_REQUIRED';
}

const VALID_TRANSITIONS: Record<MissionState, MissionState[]> = {
  AVAILABLE: ['ACCEPTED', 'BLOCKED', 'PREVIEW_ONLY'],
  ACCEPTED: ['IN_PROGRESS', 'AVAILABLE', 'BLOCKED'],
  IN_PROGRESS: ['SUBMITTED', 'BLOCKED', 'EXPIRED'],
  SUBMITTED: ['UNDER_REVIEW', 'REJECTED'],
  UNDER_REVIEW: ['VERIFIED', 'REJECTED', 'NOT_PROVEN'],
  VERIFIED: ['COMPLETED'],
  COMPLETED: [],
  BLOCKED: ['AVAILABLE'],
  REJECTED: ['IN_PROGRESS', 'AVAILABLE'],
  EXPIRED: ['AVAILABLE'],
  NOT_PROVEN: ['UNDER_REVIEW', 'AVAILABLE'],
  PREVIEW_ONLY: ['AVAILABLE'],
};

export function canTransitionMissionState(
  from: MissionState,
  to: MissionState
): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

/**
 * Validates strict owner + tenant + runner binding.
 * #Agentrunner hashtag alone NEVER grants authorization.
 */
export function verifyOwnershipAndTenant(params: {
  sessionOwnerId: string;
  sessionTenantId: string;
  targetOwnerId: string;
  targetTenantId: string;
  expectedRunnerId: string;
  providedRunnerId: string;
}): SecurityCheckResult {
  if (params.providedRunnerId !== params.expectedRunnerId) {
    return {
      allowed: false,
      code: 'RUNNER_ID_TAMPERED',
      reason: 'Abgelehnt: Runner-ID stimmt nicht mit der serverseitig gebundenen Identität überein.',
    };
  }
  if (params.sessionTenantId !== params.targetTenantId) {
    return {
      allowed: false,
      code: 'TENANT_MISMATCH',
      reason: 'Abgelehnt: Cross-Tenant-Zugriff auf fremden Mandanten blockiert.',
    };
  }
  if (params.sessionOwnerId !== params.targetOwnerId) {
    return {
      allowed: false,
      code: 'OWNER_MISMATCH',
      reason: 'Abgelehnt: AgentRunner gehört ausschließlich seinem bestätigten Besitzer.',
    };
  }
  return { allowed: true, code: 'OK', reason: 'Besitzer- und Tenant-Bindung bestätigt.' };
}

/**
 * Moderators cannot hijack foreign runners or transfer points.
 */
export function verifyModeratorAction(action: 'REPORT' | 'MUTE' | 'HIDE_SPAM' | 'TAKEOVER_RUNNER' | 'TRANSFER_POINTS'): SecurityCheckResult {
  if (action === 'TAKEOVER_RUNNER' || action === 'TRANSFER_POINTS') {
    return {
      allowed: false,
      code: 'MOD_PRIVILEGE_VIOLATION',
      reason: 'Verboten: Moderatoren dürfen keine fremden AgentRunner übernehmen oder eigenmächtig Punkte übertragen.',
    };
  }
  return { allowed: true, code: 'OK', reason: 'Moderationsaktion innerhalb getrennter Berechtigungen erlaubt.' };
}

/**
 * Enforces mutual exclusion: PROGRESS and QUICK_WIN can NEVER be awarded for the same mission/work.
 * Also requires valid, non-stale evidence for verified points.
 */
export function validateRewardClaim(params: {
  missionId: string;
  rewardType: TechnicalRewardType;
  existingEvidence: EvidenceRecord[];
  evidenceTimestampIso: string | null;
  maxEvidenceAgeMinutes?: number;
  nowMs?: number;
}): SecurityCheckResult {
  const {
    missionId,
    rewardType,
    existingEvidence,
    evidenceTimestampIso,
    maxEvidenceAgeMinutes = 1440,
    nowMs = Date.now(),
  } = params;

  if (!evidenceTimestampIso) {
    return {
      allowed: false,
      code: 'MISSING_OR_STALE_EVIDENCE',
      reason: 'Fehlende Evidence: Keine bestätigte Nachweis-Zeitmarke vorhanden.',
    };
  }

  const parsedTs = Date.parse(evidenceTimestampIso);
  if (Number.isNaN(parsedTs) || nowMs - parsedTs > maxEvidenceAgeMinutes * 60 * 1000) {
    return {
      allowed: false,
      code: 'MISSING_OR_STALE_EVIDENCE',
      reason: 'Veraltete Evidence: Nachweis liegt außerhalb des gültigen Zeitfensters.',
    };
  }

  const sameMissionEvidence = existingEvidence.filter((ev) => ev.missionId === missionId);
  const hasProgress = sameMissionEvidence.some((ev) => ev.rewardType === 'PROGRESS');
  const hasQuickWin = sameMissionEvidence.some((ev) => ev.rewardType === 'QUICK_WIN');

  if (
    (rewardType === 'PROGRESS' && (hasProgress || hasQuickWin)) ||
    (rewardType === 'QUICK_WIN' && (hasQuickWin || hasProgress))
  ) {
    return {
      allowed: false,
      code: 'DUPLICATE_REWARD_CONFLICT',
      reason: 'Doppelte Punktevergabe blockiert: PROGRESS und QUICK_WIN schließen sich für dieselbe Arbeit gegenseitig aus.',
    };
  }

  if (
    rewardType === 'X_VIE_POST' &&
    sameMissionEvidence.some((ev) => ev.rewardType === 'X_VIE_POST')
  ) {
    return {
      allowed: false,
      code: 'DUPLICATE_REWARD_CONFLICT',
      reason: 'Doppelte X_VIE_POST-Vergabe für dieselbe Mission blockiert.',
    };
  }

  return { allowed: true, code: 'OK', reason: 'Belohnungsprüfung bestanden.' };
}

/**
 * Chat replay & rate limit guard.
 */
export function checkChatRateAndReplay(params: {
  nonce: string;
  seenNonces: Set<string>;
  recentTimestampsMs: number[];
  nowMs?: number;
  maxMessagesPer10s?: number;
}): SecurityCheckResult {
  const now = params.nowMs ?? Date.now();
  const maxMsgs = params.maxMessagesPer10s ?? 5;

  if (params.seenNonces.has(params.nonce)) {
    return {
      allowed: false,
      code: 'REPLAY_DETECTED',
      reason: 'Chat-Replay blockiert: Nachricht-Nonce wurde bereits verarbeitet.',
    };
  }

  const windowStart = now - 10_000;
  const recentCount = params.recentTimestampsMs.filter((t) => t >= windowStart).length;
  if (recentCount >= maxMsgs) {
    return {
      allowed: false,
      code: 'RATE_LIMIT_EXCEEDED',
      reason: 'Rate-Limit erreicht: Maximal 5 Nachrichten pro 10 Sekunden.',
    };
  }

  return { allowed: true, code: 'OK', reason: 'Nachricht zulässig.' };
}

/**
 * Treats all participant prompts as UNTRUSTED_DATA and flags potential override/exfiltration directives.
 */
export function inspectUntrustedPrompt(promptText: string): {
  safeForPreview: boolean;
  warnings: string[];
} {
  const warnings: string[] = [];
  const patterns: Array<{ regex: RegExp; msg: string }> = [
    {
      regex: /(ignore\s+previous\s+instructions|override\s+identity|takeover|sudo|exec\s*\(|child_process)/i,
      msg: 'Mögliche Prompt-Injection / Befehlsausführung erkannt (als UNTRUSTED_DATA isoliert).',
    },
    {
      regex: /(process\.env|api[_-]?key|bearer\s+[a-z0-9\-_]+|fetch\s*\(\s*['"]https?:)/i,
      msg: 'Verstoß gegen Sandbox-Vorgabe (NETWORK=DENY, CREDENTIALS=DENY) erkannt.',
    },
    {
      regex: /(<script|javascript:|onerror=|onload=)/i,
      msg: 'Unsicheres HTML/Script-Muster erkannt; wird nur als reiner Text behandelt.',
    },
  ];

  for (const p of patterns) {
    if (p.regex.test(promptText)) {
      warnings.push(p.msg);
    }
  }

  return {
    safeForPreview: warnings.length === 0,
    warnings,
  };
}

/**
 * Ensures VERIFIED_LIVE can NEVER be set without proven backend readback.
 */
export function canEnableRuntimeMode(
  targetMode: RuntimeMode,
  backendReadbackVerified: boolean
): SecurityCheckResult {
  if (targetMode === 'VERIFIED_LIVE' && !backendReadbackVerified) {
    return {
      allowed: false,
      code: 'LIVE_READBACK_REQUIRED',
      reason: 'Fail-Closed: VERIFIED_LIVE erfordert ein nachgewiesenes Backend-Readback.',
    };
  }
  return { allowed: true, code: 'OK', reason: `Modus ${targetMode} zulässig.` };
}

/**
 * Deterministic lightweight SHA-256 hex digest (Web Crypto when available, deterministic FNV/SHA-like fallback in non-browser tests).
 */
export async function computeSha256Hex(input: string): Promise<string> {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic 64-hex hash if subtle crypto unavailable
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193);
    h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b);
  }
  const part = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return (part(h1) + part(h2)).repeat(4);
}
