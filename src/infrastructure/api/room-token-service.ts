import { toHttpError } from './errors';
import { fetchAuthorized } from './utils';

export interface RoomTokenResponse {
  token: string;
  expiresAt: string;
}

interface RoomTokenSession {
  roomId: string;
  token: string;
  expiresAt: number;
}

const EXPIRY_SKEW_MS = 60_000;
const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;

/**
 * Хранит room-токен только в памяти.
 *
 * Токен привязан к комнате и вкладке, поэтому не попадает в cookie или
 * localStorage. При полной перезагрузке страницы выпускается новый токен.
 */
export class RoomTokenService {
  private session: RoomTokenSession | null = null;
  private issuePromise: { roomId: string; promise: Promise<string> } | null = null;

  getToken(roomId: string): string | null {
    if (this.session === null || this.session.roomId !== roomId) {
      return null;
    }

    if (this.session.expiresAt <= Date.now() + EXPIRY_SKEW_MS) {
      return null;
    }

    return this.session.token;
  }

  async ensureToken(roomId: string): Promise<string> {
    const token = this.getToken(roomId);

    if (token !== null) {
      return token;
    }

    return this.issue(roomId);
  }

  async issue(roomId: string): Promise<string> {
    if (this.issuePromise?.roomId === roomId) {
      return this.issuePromise.promise;
    }

    const promise = this.createIssuePromise(roomId);
    this.issuePromise = { roomId, promise };

    try {
      return await promise;
    } finally {
      if (this.issuePromise?.promise === promise) {
        this.issuePromise = null;
      }
    }
  }

  clear(roomId?: string) {
    if (roomId === undefined || this.session?.roomId === roomId) {
      this.session = null;
    }
  }

  private async createIssuePromise(roomId: string): Promise<string> {
    const response = await fetchAuthorized(`/rooms/${roomId}/ws-token`, {
      method: 'POST',
    });

    if (!response.ok) {
      throw await toHttpError(response);
    }

    const data = (await response.json()) as RoomTokenResponse;
    const parsedExpiresAt = Date.parse(data.expiresAt);

    this.session = {
      roomId,
      token: data.token,
      expiresAt: Number.isNaN(parsedExpiresAt)
        ? Date.now() + DEFAULT_TTL_MS
        : parsedExpiresAt,
    };

    return data.token;
  }
}

export const roomTokenService = new RoomTokenService();

/** fetch игрового действия с актуальным room-токеном комнаты */
export async function fetchRoomAuthorized(
  endpoint: string,
  roomId: string,
  init: RequestInit = {},
): Promise<Response> {
  const token = await roomTokenService.ensureToken(roomId);
  const headers = new Headers(init.headers);

  headers.set('X-Room-Token', token);

  return fetchAuthorized(endpoint, { ...init, headers });
}
