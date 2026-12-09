import { describe, expect, it } from '@jest/globals';
import {
  createChunkedStorage,
  splitIntoChunks,
  type KeyValueBackend,
} from '../../src/services/supabase/chunkedStorage';

function memoryBackend() {
  const store = new Map<string, string>();
  const backend: KeyValueBackend = {
    async getItem(key) {
      return store.get(key) ?? null;
    },
    async setItem(key, value) {
      store.set(key, value);
    },
    async removeItem(key) {
      store.delete(key);
    },
  };
  return { store, backend };
}

const utf8Bytes = (value: string) => new TextEncoder().encode(value).length;

describe('splitIntoChunks', () => {
  it('keeps every chunk within the byte limit and preserves the value', () => {
    const value = 'a'.repeat(50) + 'é'.repeat(30) + '🏃'.repeat(20);
    const chunks = splitIntoChunks(value, 16);
    expect(chunks.join('')).toBe(value);
    for (const chunk of chunks) {
      expect(utf8Bytes(chunk)).toBeLessThanOrEqual(16);
    }
  });

  it('never splits a surrogate pair', () => {
    const chunks = splitIntoChunks('🏃🏃🏃', 5);
    expect(chunks).toEqual(['🏃', '🏃', '🏃']);
  });

  it('returns a single empty chunk for an empty value', () => {
    expect(splitIntoChunks('')).toEqual(['']);
  });
});

describe('createChunkedStorage', () => {
  it('round-trips values larger than the SecureStore limit', async () => {
    const { store, backend } = memoryBackend();
    const storage = createChunkedStorage(backend);
    const session = JSON.stringify({ token: 'x'.repeat(5000), name: 'Zoë' });

    await storage.setItem('sb-auth-token', session);

    for (const [key, value] of store) {
      if (key.includes('.chunk.')) {
        expect(utf8Bytes(value)).toBeLessThanOrEqual(1800);
      }
    }
    await expect(storage.getItem('sb-auth-token')).resolves.toBe(session);
  });

  it('removes stale chunks when a shorter value is written', async () => {
    const { store, backend } = memoryBackend();
    const storage = createChunkedStorage(backend, 10);

    await storage.setItem('k', 'a'.repeat(45));
    await storage.setItem('k', 'short');

    expect([...store.keys()].sort()).toEqual(['k.chunk.0', 'k.chunks']);
    await expect(storage.getItem('k')).resolves.toBe('short');
  });

  it('removes all chunks and the legacy entry', async () => {
    const { store, backend } = memoryBackend();
    const storage = createChunkedStorage(backend, 10);
    store.set('k', 'legacy');

    await storage.setItem('k', 'a'.repeat(30));
    await storage.removeItem('k');

    expect(store.size).toBe(0);
    await expect(storage.getItem('k')).resolves.toBeNull();
  });

  it('reads a legacy single-value session and migrates it on next write', async () => {
    const { store, backend } = memoryBackend();
    const storage = createChunkedStorage(backend);
    store.set('k', 'legacy-session');

    await expect(storage.getItem('k')).resolves.toBe('legacy-session');

    await storage.setItem('k', 'new-session');
    expect(store.has('k')).toBe(false);
    await expect(storage.getItem('k')).resolves.toBe('new-session');
  });

  it('treats missing chunks as no session instead of a truncated one', async () => {
    const { store, backend } = memoryBackend();
    const storage = createChunkedStorage(backend, 10);

    await storage.setItem('k', 'a'.repeat(30));
    store.delete('k.chunk.1');

    await expect(storage.getItem('k')).resolves.toBeNull();
  });
});
