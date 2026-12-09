# End-to-end tests (Maestro)

These flows drive a development build of the app on a simulator, emulator or
device. They have **not** been run yet: they need Maestro installed, a
development build (`eas build --profile development`) and a Supabase project
with email confirmation disabled or a way to confirm the test account.

```bash
maestro test tests/e2e
```

Flows read the test account from environment variables so no credentials are
committed:

```bash
maestro test -e E2E_EMAIL=runner+e2e@example.test -e E2E_PASSWORD=... tests/e2e/sign-in.yaml
```

Background GPS behaviour (later phases) must still be validated manually on
physical iOS and Android devices; simulators are not sufficient.
