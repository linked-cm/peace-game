---
"@linked.cm/peace-game": minor
---

The package is now an `assets` package that owns its IRLCG ontology, so its shapes and ontology can be edited and released together. The ontology namespace, term IRIs and shape IRIs are unchanged.

Breaking for importers:

- Requires the `@_linked/core` 3 generation (`@_linked/react` 3, `@_linked/schema` 2, `@_linked/auth` 4, `@linked.cm/profile` 2).
- `ontologies/irlcg.data` and `ontologies/irlcg.register` are removed. Import `@linked.cm/peace-game/ontologies/index` to register the ontology, and `@linked.cm/peace-game/ontologies/irlcg` for its terms.
- `package` exports `registerOntologies` instead of `linkedOntology`.
