# Testing

## Commands

| Command                 | What it runs                       | Needs                                      |
| ----------------------- | ---------------------------------- | ------------------------------------------ |
| `npm test`              | Jest unit and component tests      | nothing                                    |
| `npm run test:coverage` | Same, with coverage in `coverage/` | nothing                                    |
| `npm run db:test`       | pgTAP tests in `supabase/tests/`   | Docker and `npm run db:start`              |
| `npm run e2e`           | Maestro flows in `tests/e2e/`      | Maestro, a development build, test account |

## What is covered

- **Unit** (`tests/unit/`): auth input schemas, auth error mapping, deep-link
  parsing, chunked session storage.
- **Component** (`tests/component/`, React Native Testing Library): UI
  components, and the sign-up screen's validation, username check and success
  path, with Supabase mocked.
- **Database** (`supabase/tests/database/`): profile creation trigger,
  username rules and case-insensitive uniqueness, email sync,
  `is_username_available`, and RLS for anonymous users, the owner and other
  users.
- **End-to-end** (`tests/e2e/`): Welcome navigation, registration, sign-in,
  session persistence across a restart, sign-out.

## Not yet run

- The pgTAP tests passed locally (17 of 17) on 2026-12-09. CI also runs them
  on every pull request; the CI run itself has not happened yet.
- The Maestro flows have not been run: they need a development build and a
  test account.
- Nothing has been tested against a hosted Supabase project or on a physical
  device yet.

## Rules

- Mock data only in tests and clearly labelled fixtures.
- Never commit real credentials. Maestro reads `E2E_EMAIL`, `E2E_USERNAME`
  and `E2E_PASSWORD` from the command line.
- Device-dependent features (background GPS, from Phase 4) must be validated
  on physical iOS and Android devices.
