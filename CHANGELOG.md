# @linked.cm/peace-game

## 0.5.1

### Patch Changes

- Create Now can read `ActionOption`, `ActionTemplate`, `EventTeam` and `Player`: their yes/no properties name `xsd.boolean` instead of `Boolean.targetClass`, which is the same datatype.
- `Action` and `Topic` name themselves in `actionInstances` and `topicInstances` by package and class name. Loading `src/shapes/Action.ts` through Vitest failed with "Cannot access '_Action' before initialization".

## 0.5.0

### Minor Changes

- 84d47d7: The package is now an `assets` package that owns its IRLCG ontology, so its shapes and ontology can be edited and released together. The ontology namespace and term IRIs are unchanged.
  
  Breaking for importers:
  
  - Requires the `@_linked/core` 3 generation (`@_linked/react` 3, `@_linked/schema` 2, `@_linked/auth` 4, `@linked.cm/profile` 2).
  - `ontologies/irlcg.data` and `ontologies/irlcg.register` are removed. Import `@linked.cm/peace-game/ontologies/index` to register the ontology, and `@linked.cm/peace-game/ontologies/irlcg` for its terms.
  - `package` exports `registerOntologies` instead of `linkedOntology`.
  - The package no longer registers the `irlcg` prefix. Add it to `prefixes` in the app's `linked.app.json`.
  
  The package can now be installed straight from GitHub: a `prepare` script builds `lib/` during the install, because the package is not on npm and `lib/` is not in git.
  
  Moving from the embedded `@linked.cm/irlcg` package: shape IRIs are `https://linked.cm/shape/peace-game/…` (since 0.4.0), where that package used `https://linked.cm/shape/irlcg/…`. Backend call paths carry the new package name too. Stored references to the old IRIs, and older clients that send them, need a migration.

## 0.4.0

### Minor Changes

- Extract the Peace Game participation package from the app into its own public
  package (formerly the embedded `@linked.cm/irlcg` workspace copy). The RDF
  ontology stays under `https://linked.cm/ont/irlcg/`. Shape IRIs follow the new
  package name: `https://linked.cm/shape/peace-game/*`, formerly
  `https://linked.cm/shape/irlcg/*`. Build emits `lib/esm/data/shapes.ttl` for
  Create Now shape import.
