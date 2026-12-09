# Architecture

This document describes what is implemented today (Phases 0 and 1:
foundation, authentication, design system). Later phases (groups, events, GPS
tracking, realtime, history) are not built yet and are not described here as if
they exist.

## Layers

| Layer                 | Location                  | Responsibility                                                                                                          |
| --------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Routes (presentation) | `app/`                    | Expo Router screens and layouts. Screens render state and call repositories or hooks; they contain no Supabase queries. |
| Shared UI             | `src/components/ui/`      | Design-system components with no business logic.                                                                        |
| Features              | `src/features/<feature>/` | Feature code split into `components/`, `hooks/`, `repositories/`, `schemas/` and `utils/`.                              |
| App state             | `src/providers/`          | Cross-cutting React context. Today only `AuthProvider` (session state).                                                 |
| External services     | `src/services/supabase/`  | Supabase client, configuration, session storage and database types.                                                     |
| Theme                 | `src/theme/`              | Colour, spacing and radius tokens.                                                                                      |
| Backend               | `supabase/`               | Migrations, local config, seed and pgTAP tests.                                                                         |

## Data flow

```text
Screen ──► feature hook / repository ──► Supabase client ──► Supabase (RLS enforced)
   ▲                                          │
   └──────── AuthProvider ◄── onAuthStateChange ┘
```

- Forms use React Hook Form; input is validated with Zod schemas in
  `src/features/auth/schemas/` before any network call.
- Repositories (`authRepository`, `profileRepository`) are the only modules
  that call Supabase. They return Supabase results or throw; screens turn
  errors into messages with `authErrorMessage`.
- `AuthProvider` restores the session on start, listens for auth changes, and
  starts or stops token refresh as the app moves between foreground and
  background.
- Route protection lives in `app/_layout.tsx` with `Stack.Protected`: the
  `(auth)` group is only available without a session and `(app)` only with one.
  Authorization itself is enforced by Row Level Security, not by the routes.

## Routes

| Route                                                      | Access     | Purpose                      |
| ---------------------------------------------------------- | ---------- | ---------------------------- |
| `/`                                                        | any        | Redirects to Welcome or Home |
| `/(auth)/welcome`, `sign-in`, `sign-up`, `forgot-password` | signed out | Authentication               |
| `/(app)/home`                                              | signed in  | Profile summary and sign-out |
| `/auth-callback`                                           | any        | Email confirmation deep link |
| `/reset-password`                                          | any        | Password reset deep link     |
| `+not-found`                                               | any        | Unknown routes               |

## Deviations from the specification's target structure

- `reset-password` and `auth-callback` are at the root, not in `(auth)`.
  Following a reset or confirmation link creates a session, and `(auth)` is
  only available without one, so these screens would be redirected away
  before the user could finish.
- Home is `/(app)/home`, not `/(app)/index`. Both `app/index.tsx` and
  `app/(app)/index.tsx` would resolve to `/`; the root index keeps the
  signed-in and signed-out redirect in one place.
- The text input component is `TextField` rather than `Input`.
- Folders in the target structure that have no code yet (for example
  `features/tracking`, `services/realtime`) are created when their phase
  starts, rather than committed empty.

## Architectural decisions

- [ADR 0001: chunked SecureStore session storage](adr/0001-chunked-session-storage.md)
- [ADR 0002: build variants and environments](adr/0002-build-variants-and-environments.md)
- [ADR 0003: generated database types](adr/0003-generated-database-types.md)

Server state is handled with a small `useOwnProfile` hook instead of TanStack
Query, because Phase 1 has one query. TanStack Query should be introduced in
Phase 2 when groups add lists, caching and mutations.
