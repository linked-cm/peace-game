---
summary: Peace Game is now an assets package that owns its editable IRLCG ontology, on the core 3 framework generation, with every public IRI unchanged.
---

# 001 — Hybrid asset and ontology package

## PR

### Summary

Makes `@linked.cm/peace-game` an `assets` package that owns its IRLCG ontology, so a host app can
edit the shapes and the ontology together and release them as one package. The npm name, the
ontology namespace, every term IRI and every shape IRI stay the same.

### Changes

- **Manifest:** `linked.kind` goes from `library` to `assets`. The `@_linked/*` packages and
  `@linked.cm/profile` move together to the core 3 generation.
- **Ontology data:** `src/data/irlcg.ttl` gains its preferred prefix and namespace. No term changes.
- **Generated modules:** `src/ontologies/index.ts` registers the ontology and replaces
  `irlcg.data.ts` and `irlcg.register.ts`.
- **Tests and docs:** they said shape IRIs were `/shape/irlcg/…`; the build has always emitted
  `/shape/peace-game/…`. The expectations and guidance now match the build.

**Breaking for importers:** `ontologies/irlcg.data` and `ontologies/irlcg.register` are gone,
`package` exports `registerOntologies` instead of `linkedOntology`, and core 3 is required. The
changeset is therefore a minor bump (the package is on 0.x).

### Verification

- `npm test`: `Tests  91 passed (91)`. `main` gives `Tests  5 failed | 86 passed (91)`; all five
  failures came from the old shape IRI in the tests.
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

### Source and generated files

- `src/data/irlcg.ttl` is the canonical source. Its `owl:Ontology` node gained only
  `vann:preferredNamespacePrefix` and `vann:preferredNamespaceUri`.
- `src/ontologies/irlcg.ts` holds the 152 generated term references.
- `src/ontologies/index.ts` makes one `registerOntologies` call: name, namespace, terms, data file
  and suggested prefix.
- `src/package.ts` exports the package-bound `registerOntologies`.
- `src/index.ts` and `src/shapes/index.ts` import `ontologies/index.js`, so loading either one
  registers the ontology.

To change a term, edit the Turtle and run `npx linked generate-ontology`. `linked build` fails when
a generated module is stale.

### Why the framework generation moved

CLI 2 rejects the old generated modules, and their replacement needs `registerOntologies`, which
core 2 does not have. The matching set is core 3, CLI 2, React 3, primitives 2, schema 2, auth 4,
server-utils 2, SIOC 2, XSD 2 and profile 2. `--force` and `--legacy-peer-deps` were rejected: they
can install two copies of the framework, which makes shape identity unreliable.

### Shape IRIs

Shape IRIs are `https://linked.cm/shape/peace-game/{ClassName}`. `lib/esm/data/shapes.ttl`, tracked
at commit `d8d9969`, already used that slug, so no data migration is needed. Only tests and docs
used `/shape/irlcg/`. In `planeAccess.test.ts` that named an unregistered shape, so the read rule
correctly refused it and the test failed.

### Left out on purpose

The structure was first tried in a separate test copy. These parts of it were not brought over:

- placeholder edits to descriptions;
- author, creator and maintainer links to local test identities;
- its version numbers and release commits;
- the display order it gave the `ActionPlan` properties, which was not a reviewed product change.

### Test coverage

- `tests/ontology-contract.test.ts`: package kind, ontology declaration, term IRIs, retired
  namespace, declared terms, and class hierarchy against shape inheritance. The hierarchy check
  selects shapes by the `/shape/peace-game/` slug.
- `tests/shape-query-contract.test.ts`: shape IRIs in serialized queries, and `Team` registration
  through the package root.
- `src/utils/planeAccess.test.ts`: read and write rules against registered shape IRIs.
