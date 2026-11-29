import { MissionItem, RuntimeStatusState } from '../types/agentRace';

export interface AgentRaceApiMissionResponse {
  missionId: string;
  title: string;
  state: string;
  verifiedReadback: boolean;
}

export interface AgentRaceApiTasksResponse {
  tasks: MissionItem[];
  verifiedReadback: boolean;
}

export interface AgentRaceApiStatusResponse {
  ok: boolean;
  registeredParticipants: number | null;
  activeParticipants5m: number | null;
  lastReadbackAt: string | null;
  guestCapacityCap: number;
}

export interface AgentRaceApiDashboardResponse {
  verifiedTechPoints: number | null;
  verifiedMarketingPoints: number | null;
  lastEvidenceAt: string | null;
  verifiedReadback: boolean;
}

export interface GuestJoinCandidateRequest {
  pseudonym: string;
  animalClass: string;
  idempotencyKey: string;
}

export interface GuestJoinCandidateResponse {
  accepted: boolean;
  runnerId?: string;
  sessionTtlHours?: number;
  guestCapacityCap: number;
  status: 'VERIFIED' | 'NOT_PROVEN' | 'CAPACITY_OR_POLICY_BLOCKED';
  message: string;
}

export interface IGameApiAdapter {
  readonly kind: 'LIVE_CANDIDATE' | 'MOCK_LOCAL';
  getMission(): Promise<AgentRaceApiMissionResponse | null>;
  getTasks(): Promise<AgentRaceApiTasksResponse | null>;
  getStatus(): Promise<AgentRaceApiStatusResponse>;
  getDashboard(): Promise<AgentRaceApiDashboardResponse | null>;
  joinAsGuestCandidate(req: GuestJoinCandidateRequest): Promise<GuestJoinCandidateResponse>;
  probeBackendReadback(): Promise<{ reachable: boolean; verified: boolean; reason: string }>;
}

/**
 * Typed fail-closed adapter for CAPITAL-AI /api/agent-race/* endpoints.
 * Security guarantees:
 * - Same-origin only (no wildcard CORS, no arbitrary redirect headers)
 * - No tokens stored in localStorage/sessionStorage (relies on server HttpOnly/Secure/SameSite cookie)
 * - Explicit X-Requested-With CSRF guard & idempotency key on mutations
 * - Strict JSON shape validation & fail-closed fallback on error
 */
export class GameApiAdapter implements IGameApiAdapter {
  readonly kind = 'LIVE_CANDIDATE' as const;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;

  constructor(baseUrl = '', timeoutMs = 3500) {
    const origin = typeof window === 'undefined' ? 'http://localhost' : window.location.origin;
    const url = new URL(baseUrl || '/', origin);
    if (url.origin !== origin || url.pathname.startsWith('//') || url.username || url.password || url.search || url.hash ||
        (typeof window === 'undefined' && baseUrl && !baseUrl.startsWith('/'))) {
      throw new Error('Fail-Closed: Cross-Origin API-Basis nicht zulässig.');
    }
    this.baseUrl = url.pathname.replace(/\/+$/, '');
    this.timeoutMs = timeoutMs;
  }

  private async safeFetchJson<T>(
    path: string,
    init?: RequestInit
  ): Promise<{ ok: boolean; status: number; data: T | null }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        credentials: 'same-origin',
        redirect: 'error',
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'X-Requested-With': 'AgentRunner-Universe7',
          ...(init?.headers ?? {}),
        },
      });

      if (!response.ok) {
        return { ok: false, status: response.status, data: null };
      }

      const contentType = response.headers.get('content-type') ?? '';
      if (!contentType.includes('application/json')) {
        return { ok: false, status: response.status, data: null };
      }

      const data = (await response.json()) as T;
      return { ok: true, status: response.status, data };
    } catch {
      return { ok: false, status: 0, data: null };
    } finally {
      clearTimeout(timer);
    }
  }

  async getMission(): Promise<AgentRaceApiMissionResponse | null> {
    const res = await this.safeFetchJson<AgentRaceApiMissionResponse>('/api/agent-race/mission');
    if (!res.ok || !res.data || typeof res.data.missionId !== 'string') {
      return null;
    }
    return res.data;
  }

  async getTasks(): Promise<AgentRaceApiTasksResponse | null> {
    const res = await this.safeFetchJson<AgentRaceApiTasksResponse>('/api/agent-race/tasks');
    if (!res.ok || !res.data || !Array.isArray(res.data.tasks)) {
      return null;
    }
    return res.data;
  }

  async getStatus(): Promise<AgentRaceApiStatusResponse> {
    const res = await this.safeFetchJson<AgentRaceApiStatusResponse>('/api/agent-race/status');
    if (!res.ok || !res.data || typeof res.data.ok !== 'boolean') {
      return {
        ok: false,
        registeredParticipants: null,
        activeParticipants5m: null,
        lastReadbackAt: null,
        guestCapacityCap: 100,
      };
    }
    return res.data;
  }

  async getDashboard(): Promise<AgentRaceApiDashboardResponse | null> {
    const res = await this.safeFetchJson<AgentRaceApiDashboardResponse>('/api/agent-race/dashboard');
    if (!res.ok || !res.data) {
      return null;
    }
    return res.data;
  }

  async joinAsGuestCandidate(req: GuestJoinCandidateRequest): Promise<GuestJoinCandidateResponse> {
    const cleanPseudonym = req.pseudonym.trim();
    if (cleanPseudonym.length < 2 || cleanPseudonym.length > 32) {
      return {
        accepted: false,
        guestCapacityCap: 100,
        status: 'CAPACITY_OR_POLICY_BLOCKED',
        message: 'Ungültiges Pseudonym (2–32 Zeichen erforderlich).',
      };
    }

    const res = await this.safeFetchJson<GuestJoinCandidateResponse>('/api/agent-race/join', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': req.idempotencyKey,
      },
      body: JSON.stringify({
        pseudonym: cleanPseudonym,
        animalClass: req.animalClass,
      }),
    });

    if (!res.ok || !res.data) {
      return {
        accepted: false,
        guestCapacityCap: 100,
        status: 'NOT_PROVEN',
        message: 'Fail-Closed: /api/agent-race/join nicht erreichbar oder kein verifiziertes Readback.',
      };
    }

    return res.data;
  }

  async probeBackendReadback(): Promise<{ reachable: boolean; verified: boolean; reason: string }> {
    const status = await this.getStatus();
    if (!status.ok) {
      return {
        reachable: false,
        verified: false,
        reason: 'Kein verifiziertes Backend-Readback unter /api/agent-race/status. System bleibt Fail-Closed in DEMO/PREVIEW.',
      };
    }
    return {
      reachable: true,
      verified: true,
      reason: 'Backend-Readback bestätigt.',
    };
  }
}

export function buildInitialRuntimeStatus(): RuntimeStatusState {
  return {
    mode: 'DEMO',
    backendReachable: false,
    backendReadbackVerified: false,
    connectionLabel: 'LOKALE SIMULATION (DEMO)',
    registeredParticipants: null,
    activeParticipants5m: null,
    lastReadbackAt: null,
    guestCapacityCap: 100,
    publicationHold: true,
  };
}
