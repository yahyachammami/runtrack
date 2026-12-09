# RunTrack

RunTrack is a cross-platform running app that helps friends stay together
during group runs and events. It is built with Expo, React Native, TypeScript
and Supabase.

## Current status

Phases 0 and 1 (foundation, authentication, design system) are implemented:

- Email and password registration with email confirmation
- Sign-in, sign-out, password recovery
- Session persistence in SecureStore and protected routes
- Automatic profile creation with a username availability check
- Shared UI components and the dark athletic theme
- CI, database tests, EAS build profiles and release workflows

Groups, events, GPS tracking, live location sharing and history are later
phases and are **not** available yet.

<!-- Screenshots: add once the app has been run on a device. -->

## Technology

Expo SDK 58, React Native, Expo Router, TypeScript (strict), Supabase (Auth,
PostgreSQL, Row Level Security), React Hook Form and Zod, Jest and React Native
Testing Library, pgTAP, Maestro, GitHub Actions, EAS Build and Submit.

## Getting started

```bash
npm ci
cp .env.example .env.local   # add your Supabase URL and publishable key
npm run db:start             # local Supabase (needs Docker)
npm start
```

Full instructions: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Commands

| Command                                     | Purpose                                        |
| ------------------------------------------- | ---------------------------------------------- |
| `npm start`                                 | Start the Expo dev server                      |
| `npm run lint`                              | ESLint                                         |
| `npm run format:check`                      | Prettier check                                 |
| `npm run typecheck`                         | TypeScript                                     |
| `npm test` / `npm run test:coverage`        | Unit and component tests                       |
| `npm run db:start` / `db:reset` / `db:test` | Local Supabase, migrations, pgTAP tests        |
| `npm run db:types`                          | Regenerate database types from the local stack |
| `npm run e2e`                               | Maestro end-to-end flows                       |

## Builds

Builds run on EAS with three profiles: `development`, `preview` (staging) and
`production`. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Authentication](docs/AUTHENTICATION.md)
- [Database](docs/DATABASE.md)
- [Security](docs/SECURITY.md)
- [Testing](docs/TESTING.md)
- [Development](docs/DEVELOPMENT.md)
- [Deployment](docs/DEPLOYMENT.md)

`GPS_TRACKING.md` and `REALTIME.md` will be added with the phases that build
those features.
