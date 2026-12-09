# Deployment

Nothing has been deployed yet. This describes the configured pipeline and the
steps a maintainer still has to complete.

## Environments

| Environment | EAS profile   | EAS environment | GitHub Environment | Scheme             | Supabase project           |
| ----------- | ------------- | --------------- | ------------------ | ------------------ | -------------------------- |
| Development | `development` | `development`   | none               | `runtrack-dev`     | local stack or dev project |
| Staging     | `preview`     | `preview`       | `staging`          | `runtrack-preview` | staging project            |
| Production  | `production`  | `production`    | `production`       | `runtrack`         | production project         |

Each EAS environment needs these variables (visibility "plain text" is fine,
they are public):

```text
EXPO_PUBLIC_APP_ENV
EXPO_PUBLIC_SUPABASE_URL
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY
```

See [ADR 0002](adr/0002-build-variants-and-environments.md).

## One-time setup (not done yet)

1. **Git branches.** Rename `master` to `main`, create `develop`, and enable
   branch protection on both: pull requests required, the `CI` checks
   required, no force pushes.
2. **GitHub Environments.** Create `staging` and `production`. Add
   `EXPO_TOKEN` (an Expo robot token) to each. Add required reviewers to
   `production` so production builds and store submissions need approval.
3. **Labels.** Create the `destructive-migration-approved` label.
4. **EAS.** Run `npx eas-cli@latest init` to link the project (this adds
   `extra.eas.projectId` to the config), then set the EAS environment
   variables above.
5. **Identifiers.** Confirm the bundle identifier in `app.config.ts` before the
   first store build.
6. **Supabase.** Create the staging and production projects, enable email
   confirmation, set the password requirements to match `config.jsonc`, add
   the variant's redirect URLs, and apply the migrations (below).
7. **Store credentials.** Configure Apple and Google credentials with
   `eas credentials` and the submit profile in `eas.json`.

## Applying migrations to a hosted project

Run manually by a maintainer, never from CI on a pull request:

```bash
npx supabase@3.5.0 link --project-ref <project-ref>
npx supabase@3.5.0 db push --dry-run
npx supabase@3.5.0 db push
```

Apply to staging first and verify before production.

## Workflows

| Workflow             | Trigger                                                              | What it does                                                                                                                                                                                                                  |
| -------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ci.yml`             | pull requests; pushes to `main` and `develop`; called by release     | Lint, Prettier, TypeScript, Jest with coverage, database tests, Expo config and bundle validation                                                                                                                             |
| `supabase-check.yml` | called by CI                                                         | Migration naming, no edits to existing migrations, destructive-change gate, fresh local apply, `db lint`, pgTAP                                                                                                               |
| `eas-build.yml`      | push to `develop` (preview); manual (any profile); called by release | Runs an EAS build, fails if any platform fails, keeps the build JSON as an artifact                                                                                                                                           |
| `release.yml`        | tag `vX.Y.Z`; manual for submission                                  | Checks the tag matches `package.json` and `app.json`, runs CI, builds production, creates a GitHub release with generated notes and build metadata. A separate manual run submits the latest production build, after approval |

Nothing is submitted to an app store automatically.

## Releasing

1. Bump `version` in `package.json` and `app.json` on `develop`, merge to
   `main`.
2. Tag: `git tag v1.0.0 && git push origin v1.0.0`.
3. Approve the production build in GitHub when prompted.
4. When ready for review, run the **Release** workflow manually with the
   platform to submit, and approve it.
