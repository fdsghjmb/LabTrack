import { describe, expect, it, vi } from 'vitest';
import { load, save } from './storage';

describe('storage', () => {
  it('зберігає й читає значення', () => {
    save('key', { a: 1 });
    expect(load('key', null)).toEqual({ a: 1 });
  });

  it('повертає запасне значення, якщо ключа немає', () => {
    expect(load('missing', 'fallback')).toBe('fallback');
  });

  it('повертає запасне значення при пошкодженому JSON', () => {
    localStorage.setItem('broken', '{not json');
    expect(load('broken', [])).toEqual([]);
  });

  it('не падає, якщо сховище недоступне для запису', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    expect(() => save('key', 1)).not.toThrow();
  });
});
