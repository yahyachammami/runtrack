# Security

Scope: what is implemented in Phases 0 and 1. Location privacy controls arrive
with the location features and will be documented then.

## Authentication

- Supabase Auth with email and password. Email confirmation is required
  (enabled in `supabase/config.jsonc` for local development; must also be
  enabled in each hosted project).
- Passwords: at least 8 characters with lowercase, uppercase and a digit,
  validated in the app and enforced by Supabase Auth
  (`password_requirements = lower_upper_letters_digits`).
- Confirmation and reset links use the implicit flow: tokens arrive in the
  deep link fragment and are passed to `setSession`. Only RunTrack schemes,
  Expo Go and http(s) URLs for the expected route and link type are accepted
  (`src/features/auth/utils/authRedirect.ts`).
- Password reset always reports "if that email is registered…" so it does
  not reveal which emails have accounts.

## Session storage

- iOS and Android: Expo SecureStore (Keychain / Keystore), chunked to stay
  under the value size limit. See
  [ADR 0001](adr/0001-chunked-session-storage.md).
- Web: browser `localStorage` (web is not a target platform; it is used for
  quick checks only).
- Tokens refresh only while the app is in the foreground.
- Android backups exclude SecureStore data (`configureAndroidBackup`).

## Authorization

Authorization is enforced in the database with Row Level Security, not in the
UI. See [DATABASE.md](DATABASE.md) for the policy table. Route guards only
decide which screens to show.

## Secrets

- The app only contains the Supabase URL and publishable key
  (`EXPO_PUBLIC_*`). These are embedded in the bundle and are not secret.
- Service-role or secret keys must never be in the app, in `EXPO_PUBLIC_*`
  variables or in the repository.
- `.env` files are git-ignored. Local values go in `.env.local`; hosted values
  in EAS environment variables.
- GitHub Actions: CI uses no secrets, so it is safe on pull requests from
  forks. `EXPO_TOKEN` is only available to the EAS build and release
  workflows, through the `staging` and `production` GitHub Environments.
  `SUPABASE_ACCESS_TOKEN`, `SUPABASE_PROJECT_REF` and `SUPABASE_DB_PASSWORD`
  are not used by any workflow yet, so they should not be configured yet.

## Personal data

- Profiles are private by default and readable only by their owner.
- Deleting an Auth user deletes the profile (`on delete cascade`). An in-app
  account deletion flow is not built yet.
- Logs must not contain passwords, tokens or precise coordinates.

## Open items

- In-app account deletion and data export (GDPR rights).
- Error monitoring (for example Sentry) with data scrubbing (Phase 8).
- Rate limiting for `is_username_available` relies on Supabase's API limits.
