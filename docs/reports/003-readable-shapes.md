---
summary: Create Now can read four more shapes (ActionOption, ActionTemplate, EventTeam, Player), and Action and Topic no longer fail to load from source. Released as 0.5.1.
---

# 003 — Shapes Create Now can read

## PR

### Summary

Create Now reads a package's shape files as text. It could not read 7 of the 25 shapes in
`src/shapes`: `Action`, `ActionOption`, `ActionTemplate`, `Event`, `EventTeam`, `Player` and `Topic`.
This fixes four of them, and a load-order error in `Action` that failed one Peace Game unit test.
Sets version 0.5.1.

### Changes

- **Datatypes:** the 18 yes/no properties name `xsd.boolean` instead of `Boolean.targetClass`. Both are
  `http://www.w3.org/2001/XMLSchema#boolean`; Create Now only reads the first.
- **`Action` and `Topic`:** `actionInstances` and `topicInstances` point at their own shape by package
  and class name. Using the class itself failed with `Cannot access '_Action' before initialization`
  when Vitest loaded the source.
- **New test:** `tests/shape-source-contract.test.ts` refuses both patterns. Its two source checks fail
  on the old code.
- **Version 0.5.1**, `CHANGELOG.md`, and the install tag in `README.md`.

Shape IRIs, properties, datatypes and counts do not change, so no data or app code has to change.

### Verification

Node 24.15.0, npm 12.2.0.

| Check | Result |
|---|---|
| `npm test` | `Tests  95 passed (95)` |
| `npx linked generate-ontology` | `Every ontology module is current.` |
| `npm run typecheck` | 72 errors, the same number as before |
| All 245 property definitions after the build, before and after | identical |
| Create Now's shape reader (branch `github-app-access-flow`) | reads 22 of 25 shapes; it was 18 |
| Create Now's import check, clean workspace | no conflicts |

Peace Game (`cn-connect` with its core 3 upgrade, in a temporary copy) with this version installed from git:

| Check | Result |
|---|---|
| `npm ci` | exit 0, 270 files in `lib/`, the app uses one `@_linked/core` |
| Typecheck | no errors |
| Unit tests | `160 passed`, twice in a row. In the run before that, one database test hit its 5-second limit. With 0.5.0 a test file failed on the load-order error |
| Node tests | `pass 116`, `skipped 1` |
| Production build | passed, 418 artifacts |
| API suite | `295 passed`, including 3 tests marked as expected failures; the same with 0.5.0 |
| Browser suite | `50 passed`, `2 skipped` (they need a chat server); the same with 0.5.0 |

This repository has no CI workflow, so these are local runs. Not tested: importing the package by hand
in Create Now, phone builds, and real player data.

### After merging

1. Tag the merge commit `v0.5.1`. Do not move `v0.4.0` or `v0.5.0`.
2. Do not run `changeset publish`.

### Follow-ups

- **Create Now** still cannot read `Action` and `Topic` (a shape that points at itself) and `Event` (its
  parent is imported under another name). That needs a change in Create Now's
  `src/utils/shapeGenerators.ts`.
- **Peace Game** moves to this version in its `docs/plans/012-upgrade-roadmap.md`, step B2. With
  `allow-git=root`, npm refuses to change the version in an existing install; use
  `npm install --allow-git=all` once. `npm ci` works with `allow-git=root`.
