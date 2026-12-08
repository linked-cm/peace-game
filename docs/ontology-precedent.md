# Ontology precedent and ownership

## Governing test

A portable IRLCG term is admitted only when it represents portable
participation semantics, at least two applications can reasonably consume the
same contract, and no established ontology expresses the required identity
cleanly. Peace Game's own terms (submissions, options, totals, score
configuration, medals, debriefs, meetings, places) share the namespace,
`https://linked.cm/ont/irlcg/`.

| Concept | Canonical precedent | IRLCG decision |
|---|---|---|
| Person / player identity | `schema:Person` | Reuse directly. `Player` is a profile of `schema:Person`, not a new class. |
| Organization | `schema:Organization`; W3C ORG for structure | Reuse directly. Do not mint `irlcg:Organization`. |
| Team | `schema:Organization` | `irlcg:Team ⊑ schema:Organization`. |
| Event | `schema:Event` | `irlcg:Event ⊑ schema:Event`. |
| Action | none: not a `schema:Action` | `irlcg:Action ⊑ schema:Thing`: the static definition of a game action (score configuration, options). |
| Action plan | none: not a `schema:PlanAction` | `irlcg:ActionPlan ⊑ schema:Thing`: a team's plan for one action. |
| Action submission | `schema:PlayAction` | `irlcg:ActionSubmission ⊑ schema:PlayAction`. |
| Mission | no sufficiently precise standard identity | Retain as a portable criteria-goal. |
| Opportunity | Schema.org can describe offers/demands but not this participation call cleanly | Retain the public participation call; ranking stays private policy. |
| RSVP | `schema:JoinAction` | `irlcg:RSVP ⊑ schema:JoinAction`. |
| Check-in / check-out | `schema:Action` | `⊑ schema:Action` (the shapes extend `Action`). Raw observations; they never create credited hours alone. |
| Invitation | `schema:Action` | `⊑ schema:Action`; attribution stays elsewhere. |
| Provenance / verification | PROV-O | Reuse directly in owning domain packages. |
| Quantities / units | QUDT or OM | Reuse when measurement Shapes are introduced. |
| Alliance / mentorship | no stable existing reified relationship contract used by the applications | Retain minimal relationship identities; consent, lifecycle, and policy stay in application profiles. |

## Class hierarchy

`src/data/irlcg.ttl` states `rdfs:subClassOf` only where a shape extends
another shape, and then the class of that shape. The store infers types
through it, so a subclass link the shapes do not state would widen what a
shape selects. `linked build` refuses a mismatch.

## Explicit exclusions

- Serve Causes, impact attribution, gratitude, verified service, tasks,
  scheduling policy, and organizer UI remain Serve-owned.
- Providers, services, UI components, and algorithms are not ontology assets.
  Screens in this repository are not package exports.

## Retired namespace

`http://lincd.org/ont/irlcg/` is retired: stored data is rewritten to
`https://linked.cm/ont/irlcg/` (the app's `scripts/upgrade-006`), and nothing
declares or exports terms on it.
