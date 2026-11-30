# Release Process

- Releases are made by semantic-release in `.github/workflows/release.yml`, on pushes to `alpha` only. The `main` trigger is commented out on purpose; do not re-enable it unless the overseer asks.
- `alpha` publishes prereleases to the npm `alpha` dist-tag (e.g. `2.0.0-alpha.1`). `.releaserc` also lists `main` (stable) and `beta`.
- `main` is kept on the same commit as `alpha`.
- Feature work goes into a branch from `alpha`, and its PR targets `alpha`.
- Commit types decide the version: `feat` → minor, `fix` → patch, `chore` / `docs` / `ci` / `test` → no release. Breaking changes need `feat!:` and a `BREAKING CHANGE:` footer, or the major version is not bumped.
- Released so far: `1.0.0` (stable, npm `latest`) and `2.0.0-alpha.*` (the typed `FormActionState`, see `MIGRATION.md`).
