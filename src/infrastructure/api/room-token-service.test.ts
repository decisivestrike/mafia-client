import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpError } from './errors';
import {
  RoomTokenService,
  fetchRoomAuthorized,
  roomTokenService,
} from './room-token-service';
import { tokenService } from './token-service';

interface MockResponse {
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}

function issuedToken(token: string, expiresAt = '2099-01-01T00:00:00Z') {
  return {
    ok: true,
    status: 200,
    json: async () => ({ token, expiresAt }),
  } satisfies MockResponse;
}

beforeEach(() => {
  tokenService.setAccessToken('access-token');
});

afterEach(() => {
  vi.restoreAllMocks();
  roomTokenService.clear();
  tokenService.deleteAccessToken();
});

describe('RoomTokenService', () => {
  it('выпускает токен и запоминает его для комнаты', async () => {
    const service = new RoomTokenService();
    const fetch = vi.fn().mockResolvedValue(issuedToken('room-token-1'));
    vi.stubGlobal('fetch', fetch);

    const token = await service.ensureToken('room-1');

    expect(token).toBe('room-token-1');
    expect(service.getToken('room-1')).toBe('room-token-1');

    const [url, init] = fetch.mock.calls[0];

    expect(url.toString()).toContain('/rooms/room-1/ws-token');
    expect(init).toMatchObject({ method: 'POST' });
  });

  it('переиспользует токен той же комнаты', async () => {
    const service = new RoomTokenService();
    const fetch = vi.fn().mockResolvedValue(issuedToken('room-token-1'));
    vi.stubGlobal('fetch', fetch);

    await service.ensureToken('room-1');
    await service.ensureToken('room-1');

    expect(fetch).toHaveBeenCalledOnce();
  });

  it('выпускает новый токен для другой комнаты', async () => {
    const service = new RoomTokenService();
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(issuedToken('room-token-1'))
      .mockResolvedValueOnce(issuedToken('room-token-2'));
    vi.stubGlobal('fetch', fetch);

    await service.ensureToken('room-1');
    const second = await service.ensureToken('room-2');

    expect(second).toBe('room-token-2');
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(service.getToken('room-1')).toBeNull();
  });

  it('выпускает новый токен после clear', async () => {
    const service = new RoomTokenService();
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(issuedToken('room-token-1'))
      .mockResolvedValueOnce(issuedToken('room-token-2'));
    vi.stubGlobal('fetch', fetch);

    await service.ensureToken('room-1');
    service.clear('room-1');

    const second = await service.ensureToken('room-1');

    expect(second).toBe('room-token-2');
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('считает истёкший токен недействительным', async () => {
    const service = new RoomTokenService();
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(issuedToken('old-token', '2000-01-01T00:00:00Z'))
      .mockResolvedValueOnce(issuedToken('new-token'));
    vi.stubGlobal('fetch', fetch);

    await service.ensureToken('room-1');
    const second = await service.ensureToken('room-1');

    expect(second).toBe('new-token');
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('пробрасывает тип и сообщение ошибки выпуска', async () => {
    const service = new RoomTokenService();
    const fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({
        type: 'RoomAccessDenied',
        message: 'Пользователь не состоит в комнате',
      }),
    } satisfies MockResponse);
    vi.stubGlobal('fetch', fetch);

    await expect(service.ensureToken('room-1')).rejects.toMatchObject({
      status: 403,
      type: 'RoomAccessDenied',
      message: 'Пользователь не состоит в комнате',
    });
    await expect(service.ensureToken('room-1')).rejects.toBeInstanceOf(HttpError);
  });
});

describe('fetchRoomAuthorized', () => {
  it('добавляет X-Room-Token к запросу', async () => {
    tokenService.setAccessToken('access-token');
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(issuedToken('room-token-1'))
      .mockResolvedValueOnce({ ok: true, status: 204, json: async () => null });
    vi.stubGlobal('fetch', fetch);

    const response = await fetchRoomAuthorized('/games/game-1/vote', 'room-1', {
      method: 'POST',
    });

    expect(response.status).toBe(204);

    const [, init] = fetch.mock.calls[1];
    const headers = init.headers as Headers;

    expect(headers.get('X-Room-Token')).toBe('room-token-1');
    expect(headers.get('Authorization')).toBe('Bearer access-token');
  });
});
