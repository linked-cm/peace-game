---
summary: Peace Game is now an assets package that owns its editable IRLCG ontology, on the core 3 framework generation. Ontology IRIs are unchanged; shape IRIs differ from the embedded package it replaces.
---

# 001 — Hybrid asset and ontology package

## PR

### Summary

Makes `@linked.cm/peace-game` an `assets` package that owns its IRLCG ontology, so a host app can
edit the shapes and the ontology together and release them as one package. The npm name, the
ontology namespace and every term IRI stay the same.

### Changes

- **Manifest:** `linked.kind` goes from `library` to `assets`. The `@_linked/*` packages and
  `@linked.cm/profile` move together to the core 3 generation.
- **Ontology data:** `src/data/irlcg.ttl` gains its preferred prefix and namespace. No term changes.
- **Generated modules:** `src/ontologies/index.ts` registers the ontology and replaces
  `irlcg.data.ts` and `irlcg.register.ts`.
- **Tests and docs:** they still expected `/shape/irlcg/…`. The build has emitted
  `/shape/peace-game/…` since 0.4.0, and they now match it. A new test checks that the ontology
  is registered.

**Breaking for importers:** `ontologies/irlcg.data` and `ontologies/irlcg.register` are gone,
`package` exports `registerOntologies` instead of `linkedOntology`, the `irlcg` prefix is no longer
registered (add it to `prefixes` in the app's `linked.app.json`), and core 3 is required. The
changeset is therefore a minor bump (the package is on 0.x).

**Moving from the embedded `@linked.cm/irlcg` package needs a migration.** That package emits
`/shape/irlcg/…`. The rename to `@linked.cm/peace-game` in 0.4.0 changed the shape IRIs and the
backend call paths. This PR does not cause that change, and does not solve it: stored references
and older clients still use the old values.

### Verification

- `npm test`: `Tests  92 passed (92)`. `main` gives `Tests  5 failed | 86 passed (91)`; all five
  failures came from the shape IRI change in 0.4.0.
- `npx linked build`: `Build successful with warnings`. The warning is that `n3` and `sharp` are
  not declared as dependencies.
- `npx linked generate-ontology`: `Every ontology module is current.`
- `npm run typecheck` still fails, with 72 errors on both `main` and this branch, the same per file
  and error code.
- This repository has no CI workflow, so these are local runs.

### Deviations

- The plan first expected to upgrade only core and the CLI. That leaves an invalid peer dependency
  tree, so the whole generation moved together.
- The plan treated the `planeAccess` test failure as unrelated. It had the same cause as the other
  four, so its two fixture IRIs were corrected too. The access rules themselves are unchanged.

### Follow-ups

Recorded only here:

- Plan the shape IRI and call path migration before an app replaces `@linked.cm/irlcg` with this
  package.
- Clear the 72 existing type errors.
- Declare `n3` and `sharp`, or remove their use.

## Details

### Package contract

```json
{
  "linked": { "kind": "assets" },
  "linkedOntologies": { "irlcg": { "namespace": "https://linked.cm/ont/irlcg/" } }
}
```

`linked.kind` is a single value. The one `linkedOntologies` entry is what marks the package as also
owning an ontology. The registration name stays `@linked.cm/peace-game` and its base
`https://linked.cm/`.

### Why the framework generation moved

CLI 2 rejects the old generated modules, and their replacement needs `registerOntologies`, which
core 2 does not have. The matching set is core 3, CLI 2, React 3, primitives 2, schema 2, auth 4,
server-utils 2, SIOC 2, XSD 2 and profile 2. `--force` and `--legacy-peer-deps` were rejected: they
can install two copies of the framework, which makes shape identity unreliable.

### Shape IRIs

Shape IRIs are `https://linked.cm/shape/peace-game/{ClassName}`. Core derives the slug from the
registration name, so extracting `@linked.cm/irlcg` as `@linked.cm/peace-game` moved every shape
from `/shape/irlcg/`. The 0.4.0 changelog and `AGENTS.md` said the old slug was kept; both are
corrected. The `peace-game` slug stays because it matches the package name.

In `planeAccess.test.ts` the old IRI named an unregistered shape, so the read rule correctly refused
it and the test failed.

### Left out on purpose

The structure was first tried in a separate test copy. These parts of it were not brought over:

- placeholder edits to descriptions;
- author, creator and maintainer links to local test identities;
- its version numbers and release commits;
- the display order it gave the `ActionPlan` properties, which was not a reviewed product change.
