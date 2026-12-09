# ADR 0001: chunked SecureStore session storage

- Status: accepted
- Date: 2026-12-08

## Context

Supabase sessions must persist across app restarts and are sensitive (they
contain refresh tokens). Expo SecureStore (Keychain on iOS, Keystore-backed on
Android) is the right place for them, but it warns about and on some devices
rejects values over 2048 bytes. A Supabase session regularly exceeds that.

## Options

1. Store the session in AsyncStorage: simple, but unencrypted.
2. Encrypt the session with a key kept in SecureStore and store the ciphertext
   in AsyncStorage (Supabase's documented pattern). Requires AES and random
   number libraries.
3. Split the session into chunks under the limit, all stored in SecureStore.

## Decision

Option 3, implemented in `src/services/supabase/chunkedStorage.ts`. Chunks are
split on UTF-8 byte boundaries (max 1800 bytes) and the chunk count is written
last, so an interrupted write reads as "signed out" rather than as a corrupt
session. Sessions saved by older builds as a single value are still read.

## Consequences

- The whole session stays in hardware-backed storage, with no new crypto
  dependencies.
- Each read or write makes several SecureStore calls. This happens only on
  session restore and token refresh.
