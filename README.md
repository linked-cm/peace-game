# `@linked.cm/peace-game`

This package lives in the app repository. It registers the irlcg ontology and
the participation shapes: teams, events, actions and their options,
submissions, scores and medals, meetings, debriefs, places, and the portable
base shapes (`Mission`, `Opportunity`, `RSVP`, `CheckIn`, `CheckOut`,
`Invite`, `Alliance`, `Mentorship`).

- **Terms** live on `https://linked.cm/ont/irlcg/`. The Turtle is their only
  source: `src/data/irlcg.ttl` has an `owl:Class` for every class, with
  `rdfs:subClassOf` the class of the shape it extends, and every property as an
  `owl:ObjectProperty` or `owl:DatatypeProperty`; comments come from the shape
  descriptions.
- **Accessor modules** are generated from it by `linked generate-ontology`
  (`package.json` `"linkedOntologies"`): `src/ontologies/irlcg.ts`
  (`@linked.cm/peace-game/ontologies/irlcg`, one named export per term) and
  `src/ontologies/index.ts`, which registers the ontology. Do not edit them:
  add a term to the Turtle and run the command; `linked build` fails on a stale
  module and checks the shapes against the data. Code references terms through
  the namespace import, never as hard-coded IRIs.
- **Shapes** are `https://linked.cm/shape/peace-game/{ClassName}`.
  `@linked.cm/peace-game/shapes/index` registers them all.

```ts
import { Team, Action, Event } from '@linked.cm/peace-game';
import * as irlcg from '@linked.cm/peace-game/ontologies/irlcg';
```

The package is not on npm. Install it from a GitHub tag; npm builds `lib/` during the install:

```json
"@linked.cm/peace-game": "github:linked-cm/peace-game#v0.5.0"
```

npm 12 also needs `allow-git=all` in the app's `.npmrc`. It warns that this package's `prepare` script
was blocked. That is expected: the build already ran before the package was copied into the app.

App code imports the other modules by subpath, for example
`@linked.cm/peace-game/shapes/ActionSubmission` and
`@linked.cm/peace-game/components/molecules/ActionCard`.

The Peace Torch's `TorchLight` class and properties are irlcg terms; its shape
is the app's `PeaceTorchLight` (`src/shapes/PeaceTorchLight.ts`).

The bonus-action field needs `Combobox` from a primitives release newer
than 1.6.0. Server providers in `src/backend.ts` are not a package export;
adding that file to the build does not typecheck.

Person, Organization, general Event semantics, provenance, and measurements
continue to come from established standards.

See [Ontology precedent and ownership](./docs/ontology-precedent.md).
