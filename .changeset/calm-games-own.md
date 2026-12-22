---
"@linked.cm/peace-game": minor
---

The package is now an `assets` package that owns its IRLCG ontology, so its shapes and ontology can be edited and released together. The ontology namespace and term IRIs are unchanged.

Breaking for importers:

- Requires the `@_linked/core` 3 generation (`@_linked/react` 3, `@_linked/schema` 2, `@_linked/auth` 4, `@linked.cm/profile` 2).
- `ontologies/irlcg.data` and `ontologies/irlcg.register` are removed. Import `@linked.cm/peace-game/ontologies/index` to register the ontology, and `@linked.cm/peace-game/ontologies/irlcg` for its terms.
- `package` exports `registerOntologies` instead of `linkedOntology`.
- The package no longer registers the `irlcg` prefix. Add it to `prefixes` in the app's `linked.app.json`.

Moving from the embedded `@linked.cm/irlcg` package: shape IRIs are `https://linked.cm/shape/peace-game/…` (since 0.4.0), where that package used `https://linked.cm/shape/irlcg/…`. Backend call paths carry the new package name too. Stored references to the old IRIs, and older clients that send them, need a migration.
