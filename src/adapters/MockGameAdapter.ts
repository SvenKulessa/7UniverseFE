import { INITIAL_MISSIONS } from '../data/universeData';
import {
  AgentRaceApiDashboardResponse,
  AgentRaceApiMissionResponse,
  AgentRaceApiStatusResponse,
  AgentRaceApiTasksResponse,
  GuestJoinCandidateRequest,
  GuestJoinCandidateResponse,
  IGameApiAdapter,
} from './GameApiAdapter';

/**
 * Deterministic local simulation adapter.
 * Strictly honors anti-fabrication rules:
 * - Never invents live players or participant counts (returns null => rendered as NOT_PROVEN / "—")
 * - Never grants real verified points
 * - Marks guest join as NOT_PROVEN locally
 */
export class MockGameAdapter implements IGameApiAdapter {
  readonly kind = 'MOCK_LOCAL' as const;

  async getMission(): Promise<AgentRaceApiMissionResponse> {
    return {
      missionId: 'digital-trace-001',
      title: 'Mission 001 – Digitale Spur',
      state: 'AVAILABLE',
      verifiedReadback: false,
    };
  }

  async getTasks(): Promise<AgentRaceApiTasksResponse> {
    return {
      tasks: INITIAL_MISSIONS,
      verifiedReadback: false,
    };
  }

  async getStatus(): Promise<AgentRaceApiStatusResponse> {
    return {
      ok: true,
      registeredParticipants: null,
      activeParticipants5m: null,
      lastReadbackAt: null,
      guestCapacityCap: 100,
    };
  }

  async getDashboard(): Promise<AgentRaceApiDashboardResponse> {
    return {
      verifiedTechPoints: null,
      verifiedMarketingPoints: null,
      lastEvidenceAt: null,
      verifiedReadback: false,
    };
  }

  async joinAsGuestCandidate(req: GuestJoinCandidateRequest): Promise<GuestJoinCandidateResponse> {
    return {
      accepted: false,
      guestCapacityCap: 100,
      status: 'NOT_PROVEN',
      message: `Lokaler Gast-Kandidat "${req.pseudonym}" vorbereitet (DEMO_ONLY). Serverseitige Registrierung erfordert aktives CAPITAL-AI Backend.`,
    };
  }

  async probeBackendReadback(): Promise<{ reachable: boolean; verified: boolean; reason: string }> {
    return {
      reachable: false,
      verified: false,
      reason: 'MockGameAdapter aktiv: Kein Live-Backend verbunden. Lokale Simulation läuft deterministisch.',
    };
  }
}
