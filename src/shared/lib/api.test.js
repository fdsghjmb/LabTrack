import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, api, getToken, setToken } from './api';

function stubFetch(status, data) {
  const response = {
    ok: status >= 200 && status < 300,
    status,
    json: async () => {
      if (data === undefined) throw new Error('no body');
      return data;
    },
  };
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('токен', () => {
  it('зберігається й видаляється', () => {
    expect(getToken()).toBeNull();
    setToken('abc');
    expect(getToken()).toBe('abc');
    setToken(null);
    expect(getToken()).toBeNull();
  });
});

describe('api', () => {
  it('робить GET за адресою з префіксом /api без тіла й токена', async () => {
    const fetchMock = stubFetch(200, [{ id: 1 }]);
    const data = await api('/labs');
    expect(data).toEqual([{ id: 1 }]);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/labs');
    expect(options.method).toBe('GET');
    expect(options.headers.Authorization).toBeUndefined();
    expect(options.body).toBeUndefined();
  });

  it('додає токен і надсилає тіло як JSON', async () => {
    setToken('secret');
    const fetchMock = stubFetch(201, { id: 'new' });
    await api('/labs', { method: 'POST', body: { title: 'Тема' } });
    const [, options] = fetchMock.mock.calls[0];
    expect(options.headers.Authorization).toBe('Bearer secret');
    expect(options.headers['Content-Type']).toBe('application/json');
    expect(options.body).toBe(JSON.stringify({ title: 'Тема' }));
  });

  it('повертає null для відповіді 204', async () => {
    stubFetch(204);
    expect(await api('/labs/1', { method: 'DELETE' })).toBeNull();
  });

  it('перетворює помилку сервера на ApiError зі статусом і текстом', async () => {
    stubFetch(409, { error: 'Пошта зайнята' });
    await expect(
      api('/auth/register', { method: 'POST', body: {} }),
    ).rejects.toMatchObject({
      name: 'Error',
      message: 'Пошта зайнята',
      status: 409,
    });
  });

  it('використовує типовий текст, якщо тіло помилки не JSON', async () => {
    stubFetch(500);
    const error = await api('/labs').catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe('Помилка запиту');
    expect(error.status).toBe(500);
  });

  it('повідомляє, що сервер недоступний, при збої мережі', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const error = await api('/labs').catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(0);
    expect(error.message).toBe('Сервер недоступний');
  });
});
