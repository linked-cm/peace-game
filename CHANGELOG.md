# @linked.cm/peace-game

## 0.4.0

### Minor Changes

- Extract the Peace Game participation package from the app into its own public
  package (formerly the embedded `@linked.cm/irlcg` workspace copy). RDF ontology
  and shape IRIs stay under `https://linked.cm/ont/irlcg/` and
  `https://linked.cm/shape/irlcg/*`. Build emits `lib/esm/data/shapes.ttl` for
  Create Now shape import.
