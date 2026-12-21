---
summary: Promote the tested hybrid asset-and-ontology package structure to the real Peace Game package without carrying disposable-repository edits or changing public IRIs.
status: Implementation
---

# Make Peace Game a hybrid asset and ontology package

## Goal and boundary

`@linked.cm/peace-game` becomes an asset package that owns its existing IRLCG ontology and keeps
shipping its existing shapes. The change preserves the npm name, ontology namespace, term IRIs,
and the historical shape IRIs. It does not promote content edits, authorship, versions or release
commits from the disposable validation repository.

This plan changes this package only. Repository-installation UI and host application behavior are
separate work.

## Chosen package contract

The root manifest remains the authority:

```json
{
  "name": "@linked.cm/peace-game",
  "linked": { "kind": "assets" },
  "linkedOntologies": {
    "irlcg": { "namespace": "https://linked.cm/ont/irlcg/" }
  }
}
```

- `linked.kind` changes from `library` to `assets`.
- `linkedOntologies.irlcg` continues to name the one ontology in the package.
- `https://linked.cm/ont/irlcg/` and every term IRI remain unchanged.
- The package registration name remains `@linked.cm/peace-game` and its base remains
  `https://linked.cm/`.
- Historical and current build artifacts show that shape IRIs are already
  `https://linked.cm/shape/peace-game/{Shape}`. No shape migration is introduced. Tests and
  package guidance that say `/shape/irlcg/` are stale and should be corrected.

## Canonical ontology source and registration

`src/data/irlcg.ttl` remains the canonical source. Its `owl:Ontology` node gains only the metadata
required to identify the package-owned vocabulary:

```turtle
vann:preferredNamespacePrefix "irlcg" ;
vann:preferredNamespaceUri "https://linked.cm/ont/irlcg/" .
```

Generated ontology modules must be reproducible from that Turtle and `linkedOntologies`; they are
not hand-edited. The tested host generation writes:

- `src/ontologies/irlcg.ts` — terms only;
- `src/ontologies/index.ts` — one `registerOntologies` call for the package;
- root `src/index.ts` imports `./ontologies/index.js` for registration;
- `src/package.ts` exports the package-bound `registerOntologies`;
- the old generated `irlcg.data.ts` and `irlcg.register.ts` are removed.

The source package and its generator must agree on this layout. A clean install currently declares
`@_linked/core ^2.47.0` and `@_linked/cli ^1.61.0`, while the tested generated layout uses the
`registerOntologies` API of core 3 / CLI 2. The current host CLI was measured against this branch:
it refuses the old modules as stale and requires `linked generate-ontology`. Core 2 does not export
`registerOntologies`, so keeping the old dependency generation cannot produce a reproducible
editable package.

This PR therefore aligns the published core 3 generation as one peer-compatible set: core 3,
CLI 2, React 3, primitives 2, schema 2, auth 4, server-utils 2, SIOC 2, XSD 2 and profile 2.
Upgrading only core and CLI leaves an invalid peer dependency tree. Existing provider/typecheck
cleanup remains outside this package-identity change.

## Production changes versus validation artifacts

Promote:

- asset kind;
- VANN namespace metadata;
- the selected reproducible ontology registration layout;
- ontology/package contract coverage;
- corrected documentation of the generated layout and historical shape slug;
- one changeset for the real package release.

Do not promote:

- `- test` descriptions;
- edits to `abundanceDebrief1` or `cooperationDebrief1` made only to exercise editing;
- ActionPlan ordering unless separately accepted as a product change;
- localhost WebIDs as author, creator, contributor or maintainer;
- versions `0.4.1` / `0.4.2` or release commits from the disposable repository.

## Files expected to change

- `package.json` — package kind and, only if accepted, framework-generation alignment.
- `package-lock.json` — only when dependency alignment is accepted.
- `src/data/irlcg.ttl` — VANN prefix and namespace metadata only.
- `src/package.ts`, `src/index.ts`, `src/ontologies/*` — generated registration layout selected
  above.
- `tests/ontology-contract.test.ts` — package kind, ontology identity, namespace and registration.
- `tests/shape-query-contract.test.ts` — correct stale `/shape/irlcg/` expectations to the
  historically emitted `/shape/peace-game/` IRIs.
- `README.md` and `AGENTS.md` — generated layout and shape-IRI guidance made consistent with the
  measured artifacts.
- `.changeset/*.md` and `.changeset/config.json` — real package release metadata.

No provider, component, scoring, screen or application behavior changes.

## Architecture compliance

This repository has no architecture series. Its governing documents are:

- `AGENTS.md`: public ontology namespace and package registration cannot change without migration;
- `README.md`: Turtle is canonical and generated modules are not hand-edited;
- `docs/ontology-precedent.md`: only portable participation semantics belong in IRLCG and class
  hierarchy follows shape inheritance.

The design preserves all public ontology identities and changes no term or hierarchy. Correcting
the stale shape-slug sentence is not a migration: `lib/esm/data/shapes.ttl` at historical commit
`d8d9969` already emits `/shape/peace-game/`.

## Verification strategy

### Fast gates

From the package root:

```bash
npx vitest run --config vitest.config.ts tests/ontology-contract.test.ts tests/shape-query-contract.test.ts
npx linked build
git diff --check
```

The focused contract tests must pass, and the build must emit ontology and shape artifacts without
stale-module errors. The generated artifact must retain:

```text
https://linked.cm/ont/irlcg/
https://linked.cm/shape/peace-game/
```

### Broader gates and known baseline

`npm test` currently has four failures outside the new ontology contract: three stale
`/shape/irlcg/` expectations and one `planeAccess` failure. This work corrects the three shape-IRI
expectations because they directly contradict historical artifacts; the unrelated `planeAccess`
failure is not widened into this package-identity change.

`npm run typecheck` currently reports a large pre-existing baseline across backend/provider code
and missing third-party declarations. Record the before/after output; require no new errors in
changed files. A repository-wide type cleanup is not part of this change.

No full consumer application test is run in this package PR. After release/install access is
available, acceptance is one read-only discovery plus a draft edit in a disposable environment;
it must not alter the namespace or bring validation metadata back into this repository.

## Pitfalls

- Treating the disposable repository's version as the real release version.
- Copying generated modules without aligning their runtime API.
- Mistaking the stale `/shape/irlcg/` test text for an emitted public artifact.
- Letting a generator reformat semantic Turtle content beyond the ontology header; inspect the RDF
  meaning, not only the textual diff.
- Expanding the PR into existing provider/typecheck cleanup.

## Remaining approval

Approve the measured dependency boundary before implementation: core 5 / CLI 2 are part of this
PR because the current host rejects the old generated modules and core 2 lacks their replacement
API. If their clean installation forces additional framework upgrades, stop and return to plan
rather than silently widening the migration.

## Implementation tasks

## Implementation progress

### Phase 1 — Resumed; registry approval pending

The first clean `npm install` after selecting core 5 / CLI 2 stopped with `ERESOLVE`: the direct
`@_linked/react@2.1.0` peer requires core `^2.46.0`. Registry inspection then showed that CLI 2
belongs to the published core 3 generation, whose matching packages are react 3, primitives 2,
schema 2, auth 4, server-utils 2 and the related ontology packages. The direct
`@linked.cm/profile@1.0.0` dependency still declares the old core 2/react 2/schema 1 generation.

`--force` and `--legacy-peer-deps` remain rejected: they would install incompatible framework
copies and make shape identity unreliable. Profile 2.0.0 has since been built and staged by its
release workflow, but npm reports only 1.0.0 until the staged release is approved. The manifest is
now aligned to the peer-compatible generation; lockfile completion and final verification wait for
that registry approval while source-only phases continue.

### Dependency graph

```text
Phase 1: reproducible generation boundary
    ↓
Phase 2a: package contract and generated ontology
    ├── Phase 2b: contract tests and stale shape-IRI corrections
    └── Phase 2c: package documentation
             ↓
Phase 3: integrated build and release review
```

Phases 2a–2c may be prepared in parallel only after Phase 1 establishes the installed core/CLI
contract. They land together because generated source, tests and documentation describe one
package format. No stubs are useful: generated modules must use the real installed API.

### Phase 1 — Establish the reproducible framework generation

**Changes**

1. Update only `@_linked/core` to the current compatible 5.x range and `@_linked/cli` to the
   current compatible 2.x range in `package.json`.
2. Refresh `package-lock.json` from the package root.
3. Inspect the resolved dependency tree for required peer/range conflicts. Do not add unrelated
   upgrades. If installation requires a broader framework generation change, stop and return to
   plan mode with the exact npm conflict.
4. Confirm the package-owned `linkedPackage` object exposes `registerOntologies` under the resolved
   core version.

**Test specification**

- `resolved generation` — assert `npm ls @_linked/core @_linked/cli` resolves the root package to
  core 5.x and CLI 2.x without `invalid` entries for those two direct dependencies.
- `registration API` — import `@_linked/core/utils/Package` through a minimal Node check and assert
  a `linkedPackage('example', …)` result contains a callable `registerOntologies` member.
- `scope guard` — inspect the manifest diff and assert no other direct dependency range changed.

**Validation**

- Quick phase gate: `npm ls @_linked/core @_linked/cli`; direct versions match the selected
  generation and the command reports no direct invalid dependency.
- Quick phase gate: `git diff --check` exits 0.
- Full review gate deferred: package build and focused tests run after generated source exists in
  Phase 3.

**Commit boundary:** dependency-generation alignment only.

### Phase 2a — Generate and wire the hybrid ontology contract

**Changes**

1. Keep the existing `linked.kind: "assets"` and the sole `linkedOntologies.irlcg` declaration.
2. Keep the VANN prefix and namespace on the `owl:Ontology` node; make no other semantic Turtle
   edit.
3. Run the package's own `linked generate-ontology`.
4. Commit the resulting `src/ontologies/irlcg.ts` and `src/ontologies/index.ts`; remove only the
   obsolete generated files the generator removes.
5. Export the package-bound `registerOntologies` from `src/package.ts` and import
   `./ontologies/index.js` from `src/index.ts` exactly as the generator requires.
6. Inspect the Turtle diff to ensure no smoke-test description, localhost WebID or version metadata
   entered the canonical source.

**Test specification**

- `generated declaration` — assert `src/ontologies/index.ts` registers exactly one ontology named
  `irlcg`, namespace `https://linked.cm/ont/irlcg/`, data file `../data/irlcg.ttl`, and suggested
  prefix `irlcg`.
- `term identity` — assert `Team`, `ActionPlan`, and `scheduledTime1` retain their full existing
  IRIs.
- `root registration` — importing `src/index.ts` registers both package shapes and the IRLCG
  ontology without a duplicate-registration error.
- `artifact identity` — generated shapes retain `/shape/peace-game/`; ontology data retains
  `/ont/irlcg/`.

**Validation**

- Quick phase gate: run `npx linked generate-ontology` a second time and assert `git diff` gains no
  new generated changes (idempotence).
- Quick phase gate: `npx linked build` exits 0 without stale ontology-module errors.
- Quick phase gate: `git diff --check` exits 0.
- Full review gate deferred: focused Vitest contract files in Phase 3.

**Commit boundary:** manifest ontology identity, canonical metadata, generated modules and entry
wiring.

### Phase 2b — Correct and strengthen package contracts

**Changes**

1. Update `tests/ontology-contract.test.ts` for the generated registration layout while preserving
   its package name, namespace, term-type and hierarchy assertions.
2. Fix the three stale `/shape/irlcg/` assertions in `tests/shape-query-contract.test.ts` to the
   historically emitted `/shape/peace-game/` values.
3. Do not alter the unrelated `planeAccess` behavior or its test.

**Test specification**

- `pins package and ontology identity` — assert kind `assets`, one `linkedOntologies` entry, npm
  name `@linked.cm/peace-game`, base URI `https://linked.cm/`, and representative term IRIs.
- `declares no retired namespace` — assert the Turtle contains no subject beginning
  `http://lincd.org/ont/irlcg/`.
- `declares every exported term` — assert every exported IRLCG term has exactly one class or
  property type in the Turtle.
- `shape hierarchy matches ontology` — assert each Peace Game shape whose target is IRLCG has the
  same superclass in Turtle as its extended shape's target class.
- `shape query identity` — assert Player, Event and Team serialize/register under
  `/shape/peace-game/` and Team still exposes the `attendsEvents` path.

**Validation**

- Quick phase gate:
  `npx vitest run --config vitest.config.ts tests/ontology-contract.test.ts tests/shape-query-contract.test.ts`
  exits 0 with all cases passing.
- Quick phase gate: `git diff --check` exits 0.
- Full review gate deferred: `npm test`; the unrelated `planeAccess` baseline may remain, but no
  other test may regress.

**Commit boundary:** contract tests only.

### Phase 2c — Make package guidance match the artifact

**Changes**

1. Update `README.md` to describe `src/ontologies/index.ts` registration and remove obsolete
   `irlcg.data.ts` / `irlcg.register.ts` instructions.
2. Update `AGENTS.md` to preserve `/shape/peace-game/`, the actual historical slug, and describe
   the generated index rule.
3. Keep `docs/ontology-precedent.md` unchanged unless a factual cross-reference must be corrected;
   no ontology-governance decision changes.

**Test specification**

- `generated file references` — assert documentation names only generated files that exist after
  Phase 2a.
- `public identity guidance` — assert docs retain `https://linked.cm/ont/irlcg/` and describe
  `/shape/peace-game/`, with no `/shape/irlcg/` claim.
- `privacy boundary` — assert changed open-source docs contain no private-host product name or
  private repository reference.

**Validation**

- Quick phase gate: `rg -n "irlcg\\.data|irlcg\\.register|shape/irlcg" README.md AGENTS.md docs`
  has no stale generated-layout/shape-slug instruction (legitimate historical text must be
  reviewed rather than blindly removed).
- Quick phase gate: `git diff --check` exits 0.
- Full review gate deferred: documentation review in the PR diff.

**Commit boundary:** package documentation and maintainer guidance only.

### Phase 3 — Integrate, verify and prepare the real release

**Changes**

1. Re-run generation from the clean integrated tree and require no diff.
2. Keep one patch changeset describing the hybrid asset/ontology capability; do not reuse
   disposable-repository version numbers.
3. Inspect the full diff against `main` for forbidden smoke artifacts and unrelated behavior.
4. Record baseline failures exactly; do not hide them or expand into provider cleanup.

**Test specification**

- `clean regeneration` — a second `npx linked generate-ontology` produces no tracked diff.
- `build artifact` — `npx linked build` exits 0; `lib/esm/data/shapes.ttl` contains
  `/shape/peace-game/` and the built ontology source contains `/ont/irlcg/`.
- `forbidden artifacts` — assert the branch diff contains no `- test`, `localhost:4050`, copied
  contributor, or package version `0.4.1` / `0.4.2` from validation releases.
- `release intent` — assert exactly one unreleased changeset names `@linked.cm/peace-game` with a
  patch bump and describes package capability, not a validation run.

**Validation**

- Quick integration gate:

  ```bash
  npx vitest run --config vitest.config.ts tests/ontology-contract.test.ts tests/shape-query-contract.test.ts
  npx linked build
  git diff --check
  ```

- Full review gate: `npm test`; expected result is all task-related tests green, with only the
  independently measured `planeAccess` baseline allowed if it still reproduces on `main`.
- Full review diagnostic: `npm run typecheck`; compare against the recorded pre-change output and
  require no new error in a changed file. Repository-wide existing errors are reported, not fixed.
- Manual diff review: compare against `main`, including generated files and lockfile, before push.

**Commit boundary:** integration adjustments, changeset and plan status update. No PR is opened or
pushed until review/wrap-up is explicitly requested.

## Verification progress

The profile 2.0.0 release is built but remains staged in npm, so final lockfile generation and a
registry-only clean install are pending its approval. For interim verification, profile `main` at
version 2.0.0 was cloned, built and packed into a temporary tarball. It was installed with
`--no-save --package-lock=false`; no temporary path or tarball reference is recorded by the
package.

- `npx linked generate-ontology`: 152 terms; a second run reported every module current and made
  no diff.
- Focused ontology and shape-query contracts: 8/8 passed.
- `npx linked build`: passed; the existing missing-dependency warnings for `n3` and `sharp`
  remain.
- `npm test`: 90/91 passed. The sole failure remains the independently measured
  `planeAccess.test.ts` “admits a plain read of names” baseline.
- `git diff --check`: passed.

The source and behavior are therefore testable while publication is pending. Completion still
requires replacing the temporary install with a registry install, committing the resulting
lockfile, and rerunning the focused gate.

