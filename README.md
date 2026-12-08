# RunTrack

RunTrack is a cross-platform running app focused on helping friends stay
together during group runs and events. It is built with Expo, React Native,
TypeScript, and Supabase.

## Current status

The project is at the authentication and design-system stage. Email/password
registration, sign-in, email confirmation, password recovery, session
persistence, protected routes, and the initial profile schema are implemented.
Groups, events, GPS tracking, live location sharing, and history are future
stages and are not represented as working features yet.

## Local development

1. Install Node.js 22 or later.
2. Install dependencies with `npm ci`.
3. Copy `.env.example` to `.env.local` and add your Supabase project URL and
   publishable key.
4. Apply the profile migration in `supabase/migrations/` to your Supabase
   project.
5. Add the build's confirmation and password-reset redirect URLs to the
   Supabase Auth Redirect URLs allow list. See
   [Authentication setup](./docs/AUTHENTICATION.md).
6. Start the app with `npm start`.

The mobile app stores sessions with Expo SecureStore. Browser builds use browser
local storage. Never include a Supabase service-role key in the app.

## Validation

```sh
npm run lint
npm run typecheck
npm test
npx expo install --check
npx expo export --platform ios
npx expo export --platform android
```
