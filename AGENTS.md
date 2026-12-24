# AGENTS.md — @linked.cm/peace-game

Staged in the **linked-cm** org (npm scope `@linked.cm`) pending René's review; moves to linked-fw only after approval.

Extracted from `serve-earth/serve-community` `packages/irlcg` with its history (2026-10-03). Consumers: Serve, `@serve.earth/schedule`.

## Do not change without a migration

- The ontology namespace `https://linked.cm/ont/irlcg/` and `linkedPackage('@linked.cm/peace-game', { baseUri: 'https://linked.cm/' })` in `src/package.ts`. The package name and the registration name are the same. Shape IRIs use the `peace-game` slug, which comes from that name. The embedded `@linked.cm/irlcg` package this one replaces used `/shape/irlcg/`; an app moving from it needs a migration.

## Rules

- Ontology and portable base Shapes only — no app scoring, screens or providers (see README and `docs/ontology-precedent.md`).
- `ontologies/irlcg.ts` contains generated term references; `ontologies/index.ts` registers it. `shapes/index.ts` holds only side-effect imports.
- ESM-only; every export resolves to `lib/esm`. Releases go through changesets (`npx changeset`). The package is not published to npm: never run `changeset publish`. After the version PR merges, tag `v<version>` on `main`; apps install that tag from GitHub. Never move a tag.
