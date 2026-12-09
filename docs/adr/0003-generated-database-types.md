# ADR 0003: generated database types

- Status: accepted
- Date: 2026-12-09 (replaces the temporary hand-written types from 2026-12-08)

## Context

The Supabase client is typed with `Database` from
`src/services/supabase/database.types.ts`. Types were first written by hand
because no local stack was running.

## Decision

The file is generated from the local database with `npm run db:types` and must
be regenerated with every migration. The generated output was compared with
the hand-written version: same table, columns and function.

The generator ignores CHECK constraints and column grants, so
`preferred_units` is typed as `string` and the insert and update types list
every column. The profiles feature therefore defines its own `Profile` type
(`src/features/profiles/types/profile.ts`) with `preferred_units` narrowed to
`'kilometers' | 'miles'`, checked at runtime by `toProfile`. Insert and update
restrictions remain enforced by database grants and RLS.

## Consequences

- Types cannot silently drift from the schema, as long as `db:types` is run
  after each migration.
- Generating types needs the local stack (Docker).
