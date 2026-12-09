# Database

Supabase PostgreSQL. All schema changes are migrations in
`supabase/migrations/`; nothing is changed by hand in any environment.

## Current schema

### `public.profiles`

Application profile, one per Auth user. Authentication identity stays in
`auth.users`; this table holds application data.

| Column                     | Type          | Notes                                                                  |
| -------------------------- | ------------- | ---------------------------------------------------------------------- |
| `id`                       | `uuid` PK     | References `auth.users(id)`, `on delete cascade`                       |
| `email`                    | `text`        | Copied from `auth.users`, kept in sync by trigger, not client-writable |
| `display_name`             | `text`        | 2-80 characters after trimming                                         |
| `username`                 | `text`        | `^[a-z0-9][a-z0-9_.]{2,29}$`, unique case-insensitively                |
| `avatar_url`               | `text`        | Nullable                                                               |
| `preferred_units`          | `text`        | `kilometers` (default) or `miles`                                      |
| `running_preferences`      | `jsonb`       | Object, default `{}`                                                   |
| `visibility_settings`      | `jsonb`       | Object, default `{"profile":"private"}`                                |
| `created_at`, `updated_at` | `timestamptz` | `updated_at` maintained by trigger                                     |

Indexes: primary key on `id`; unique `profiles_username_lower_idx` on
`lower(username)`.

### Functions and triggers

| Name                               | Type                                                          | Purpose                                                                                                                                              |
| ---------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `create_profile_for_new_user`      | trigger on `auth.users` insert, security definer              | Creates the profile from sign-up metadata. Invalid or missing display name or username aborts the sign-up, so no Auth user exists without a profile. |
| `sync_profile_email`               | trigger on `auth.users` email update, security definer        | Copies the new email to the profile.                                                                                                                 |
| `set_profile_updated_at`           | trigger on `profiles` update                                  | Sets `updated_at`.                                                                                                                                   |
| `is_username_available(candidate)` | RPC, security definer, callable by `anon` and `authenticated` | Returns whether a username is valid and free. Reveals nothing else.                                                                                  |

Supabase Auth reports a failing profile trigger as a generic "Database error
saving new user"; the app checks `is_username_available` first to give a clear
message.

## Row Level Security

RLS is enabled on `profiles`. Table privileges are revoked from `anon` and
`authenticated`, then granted narrowly:

| Role            | Select       | Insert            | Update                                                                       | Delete                                |
| --------------- | ------------ | ----------------- | ---------------------------------------------------------------------------- | ------------------------------------- |
| `anon`          | no           | no                | no                                                                           | no                                    |
| `authenticated` | own row only | no (trigger only) | own row; only display name, username, avatar, units, preferences, visibility | no (cascades from Auth user deletion) |

Policies and grants are tested in `supabase/tests/database/profiles.test.sql`.

## PostGIS

Not enabled yet. It arrives with the first location tables (Phase 4).

## Migration process

1. Create a migration: `npx supabase@3.5.0 migration new <snake_case_name>`.
2. Apply it locally from an empty database: `npm run db:reset`.
3. Add or update pgTAP tests and run `npm run db:test`.
4. Regenerate `database.types.ts` with `npm run db:types`.
5. Open a pull request. CI applies all migrations to a fresh local stack, runs
   the database linter and the pgTAP tests, and rejects edits to existing
   migrations. Destructive statements need the
   `destructive-migration-approved` label.
6. Remote projects are migrated manually by a maintainer (see
   [DEPLOYMENT.md](DEPLOYMENT.md)). CI never migrates a remote database.
