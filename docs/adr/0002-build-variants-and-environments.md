# ADR 0002: build variants and environments

- Status: accepted
- Date: 2026-12-08

## Context

The specification requires development, staging and production environments
with independent Supabase projects, and builds that can be tested side by side.

## Decision

- `app.config.ts` reads `APP_VARIANT` (`development`, `preview`, `production`)
  and sets the app name, bundle identifier / package and deep-link scheme:
  `runtrack-dev`, `runtrack-preview` and `runtrack`.
- `eas.json` sets `APP_VARIANT` per build profile and maps each profile to an
  EAS environment (`development`, `preview`, `production`). Each EAS
  environment holds its own `EXPO_PUBLIC_SUPABASE_URL`,
  `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `EXPO_PUBLIC_APP_ENV`.
- The `preview` profile is the staging environment.
- In GitHub Actions, preview builds use the `staging` GitHub Environment and
  production builds the `production` one.

## Consequences

- Each Supabase project's Auth redirect allow list must contain the scheme of
  the matching variant (for example `runtrack-preview://reset-password`).
- The base identifier `com.yahyachammami.runtrack` is a placeholder that must be
  confirmed before the first store submission, because it cannot change after
  publication.
