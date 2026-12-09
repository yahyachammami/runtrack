# Development

## Prerequisites

- Node.js 22 (see `.nvmrc`) and npm
- Docker Desktop, for the local Supabase stack
- Xcode and/or Android Studio, or a physical device with a development build
- Optional: Maestro for end-to-end tests

## Setup

```bash
npm ci
cp .env.example .env.local
npm run db:start
```

`db:start` prints the local API URL and publishable key; put them in
`.env.local`. Then:

```bash
npm start
```

The app uses `expo-dev-client`, so run it in a development build
(`npx expo run:ios`, `npx expo run:android` or
`eas build --profile development`). Expo Go also works for the screens built so
far.

Local Supabase sends emails to its mail testing UI (URL printed by
`db:start`), so confirmation and reset links can be opened from there.

## Everyday commands

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
npm run db:reset   # re-apply all migrations from scratch
npm run db:test
```

## Branches and commits

- `main`: production-ready. `develop`: integration. Work on `feature/*`,
  `fix/*` or `hotfix/*` branches and merge with pull requests.
- Commit messages follow Conventional Commits, for example
  `feat(auth): add username availability check`.
- Fill in the pull request template, including database and security notes.

## Adding a dependency

Use `npx expo install <package>` so versions match the Expo SDK, and explain in
the pull request why it is needed.
