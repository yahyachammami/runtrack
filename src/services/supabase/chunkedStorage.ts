/**
 * Expo SecureStore warns about (and on some devices rejects) values larger than
 * 2048 bytes. A Supabase session (access token, refresh token, user object)
 * regularly exceeds that, so the session is split into chunks that each stay
 * under the limit. Every chunk remains in the Keychain / Keystore; nothing is
 * written to unencrypted storage.
 *
 * Layout for a key `k`:
 * - `k.chunks`: number of chunks, written last so a partial write is never read.
 * - `k.chunk.0` … `k.chunk.N-1`: the value split on UTF-8 byte boundaries.
 * - `k`: legacy single-value entry, read as a fallback and removed on write.
 */

export type KeyValueBackend = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

export const MAX_CHUNK_BYTES = 1800;

function utf8Length(codePoint: number) {
  if (codePoint < 0x80) return 1;
  if (codePoint < 0x800) return 2;
  if (codePoint < 0x10000) return 3;
  return 4;
}

/** Splits a string on code-point boundaries so no chunk exceeds `maxBytes` in UTF-8. */
export function splitIntoChunks(value: string, maxBytes = MAX_CHUNK_BYTES) {
  const chunks: string[] = [];
  let current = '';
  let currentBytes = 0;

  for (const char of value) {
    const bytes = utf8Length(char.codePointAt(0) ?? 0);
    if (currentBytes + bytes > maxBytes) {
      chunks.push(current);
      current = '';
      currentBytes = 0;
    }
    current += char;
    currentBytes += bytes;
  }

  if (current.length > 0 || chunks.length === 0) {
    chunks.push(current);
  }
  return chunks;
}

const countKey = (key: string) => `${key}.chunks`;
const chunkKey = (key: string, index: number) => `${key}.chunk.${index}`;

function parseCount(raw: string | null) {
  if (raw === null) return null;
  const count = Number.parseInt(raw, 10);
  if (!Number.isInteger(count) || count < 0) {
    // Treat corrupt metadata as "no stored session" so the user can sign in
    // again instead of being stuck on a failing session restore.
    console.warn('Ignoring corrupt chunk count for a stored session.');
    return null;
  }
  return count;
}

export function createChunkedStorage(
  backend: KeyValueBackend,
  maxBytes = MAX_CHUNK_BYTES,
) {
  async function removeChunks(key: string, fromIndex: number, toIndex: number) {
    for (let index = fromIndex; index < toIndex; index += 1) {
      await backend.removeItem(chunkKey(key, index));
    }
  }

  return {
    async getItem(key: string) {
      const count = parseCount(await backend.getItem(countKey(key)));
      if (count === null) {
        return backend.getItem(key);
      }

      const parts: string[] = [];
      for (let index = 0; index < count; index += 1) {
        const part = await backend.getItem(chunkKey(key, index));
        if (part === null) {
          // Incomplete data: treat as signed out rather than returning a
          // truncated session that would fail to parse.
          return null;
        }
        parts.push(part);
      }
      return parts.join('');
    },

    async setItem(key: string, value: string) {
      const previousCount =
        parseCount(await backend.getItem(countKey(key))) ?? 0;
      const chunks = splitIntoChunks(value, maxBytes);

      // Invalidate first so a crash mid-write cannot expose mixed chunks.
      await backend.removeItem(countKey(key));
      for (const [index, chunk] of chunks.entries()) {
        await backend.setItem(chunkKey(key, index), chunk);
      }
      await backend.setItem(countKey(key), String(chunks.length));

      await removeChunks(key, chunks.length, previousCount);
      await backend.removeItem(key);
    },

    async removeItem(key: string) {
      const count = parseCount(await backend.getItem(countKey(key))) ?? 0;
      await backend.removeItem(countKey(key));
      await removeChunks(key, 0, count);
      await backend.removeItem(key);
    },
  };
}
