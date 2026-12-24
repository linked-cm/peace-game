---
summary: The package builds itself when an app installs it from GitHub, because it is not on npm. Released as 0.5.0.
---

# 002 — Install from GitHub

## PR

### Summary

Makes `@linked.cm/peace-game` installable straight from GitHub, and sets version 0.5.0. The package is
not published to npm and `lib/` is not in git, so until now a GitHub install had no `lib/` and its
main entry point was missing. Peace Game needs this before it can replace its embedded `packages/irlcg`.

### Changes

- **`prepare` script:** runs the build. npm runs it while installing from GitHub. It skips a checkout in
  an app's `packages-local/`: `linked localize` builds that one, and a broken build there must not stop
  the app's `npm install`.
- **`build` script:** `linked build` instead of `npm exec linked build`, which looks up an unrelated npm
  package named `linked` when the CLI is not installed.
- **Version 0.5.0:** the changeset from #2 is applied to `CHANGELOG.md`, with a line about this change.
- **`README.md`, `AGENTS.md`:** how to install from a tag, and the release steps without npm. Two outdated
  README statements are removed.

No source code changes.

### Verification

Node 24.15.0, npm 12.2.0. The installs use the `.npmrc` and `allowScripts` of Peace
Game's `cn-connect`, with `allow-git=root` instead of `all`.

| Check | Result |
|---|---|
| `npm install` from this branch on GitHub | exit 0, 270 files in `lib/`, `shapes.ttl` present |
| `npm ci` with `NODE_ENV=production`, from a local git URL | exit 0, 270 files, one copy of `@_linked/core` |
| App install of a version with a syntax error, from a local git URL | exit 1, as it should |
| App install with the same error in a `packages-local/` checkout | exit 0; it was exit 1 before the skip was added |
| Loading the installed package in Node | 35 shapes registered, main entry has 25 exports |
| `npm test` | `Tests  92 passed (92)` |
| `npx linked generate-ontology` | `Every ontology module is current.` |
| `npm run typecheck` | 72 errors, the number recorded for `main` in report 001 |

This repository has no CI workflow, so these are local runs.

### Good to know

- npm warns that this package's `prepare` script was blocked. The build has already run by then.
- An install takes longer, because npm also installs the dev dependencies to build the package.
- An install with `ignore-scripts` succeeds without `lib/`. The README warns about this.
- The build runs with the installer's environment variables, like any install script.

### After merging

1. Tag the merge commit `v0.5.0`. Do not move `v0.4.0`: Peace Game's `cn-connect` uses it.
2. Do not run `changeset publish`.

### Follow-ups

Recorded in Peace Game's `docs/plans/012-upgrade-roadmap.md`: install `v0.5.0` in Peace Game itself,
including its CI and production build. That was
not tested here, nor was opening the package through Create Now. Peace Game's `.npmrc` can then use
`allow-git=root`.
