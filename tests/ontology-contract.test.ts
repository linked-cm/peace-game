import { readFileSync } from 'node:fs';
import { Parser, type Quad } from 'n3';
import { describe, expect, it } from 'vitest';
import { getAllNodeShapes, getSuperShapes, getTargetClassId } from '@_linked/core/utils/ShapeClass';
import { getRegisteredOntologies } from '@_linked/core/utils/Package';
import * as irlcg from '../src/ontologies/irlcg';
import { portableClasses } from '../src/shapes/irlcgShapes';
import { irlcgPackageBaseUri, peaceGamePackageName } from '../src/package';
import packageJson from '../package.json';
import '../src/shapes/index';

const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type';
const ontologyBaseUri = 'https://linked.cm/ont/irlcg/';
const SUBCLASS_OF = 'http://www.w3.org/2000/01/rdf-schema#subClassOf';
const OWL = 'http://www.w3.org/2002/07/owl#';

const quads: Quad[] = new Parser().parse(
  readFileSync(new URL('../src/data/irlcg.ttl', import.meta.url), 'utf8'),
);
const typesOf = (iri: string) =>
  quads
    .filter((q) => q.subject.value === iri && q.predicate.value === RDF_TYPE)
    .map((q) => q.object.value);
const superClassesOf = (iri: string) =>
  quads
    .filter((q) => q.subject.value === iri && q.predicate.value === SUBCLASS_OF)
    .map((q) => q.object.value);

/** Every term the module exports as a NamedNode, by local name. */
const exportedTerms = Object.values(irlcg).filter(
  (value): value is { id: string } =>
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { id?: unknown }).id === 'string' &&
    (value as { id: string }).id.startsWith(ontologyBaseUri) &&
    (value as { id: string }).id !== ontologyBaseUri,
);

describe('@linked.cm/peace-game ontology contract', () => {
  it('pins package and ontology identity', () => {
    expect(packageJson.linked.kind).toBe('assets');
    expect(packageJson.linkedOntologies).toEqual({
      irlcg: { namespace: ontologyBaseUri },
    });
    expect(peaceGamePackageName).toBe('@linked.cm/peace-game');
    expect(irlcgPackageBaseUri).toBe('https://linked.cm/');
    expect(irlcg.Team.id).toBe('https://linked.cm/ont/irlcg/Team');
    expect(irlcg.ActionPlan.id).toBe('https://linked.cm/ont/irlcg/ActionPlan');
    expect(irlcg.scheduledTime1.id).toBe('https://linked.cm/ont/irlcg/scheduledTime1');
  });

  it('registers the ontology with its data when the shapes are imported', () => {
    const registered = getRegisteredOntologies().filter((o) => o.packageName === peaceGamePackageName);
    expect(registered).toHaveLength(1);
    expect(registered[0]).toMatchObject({
      name: 'irlcg',
      namespace: ontologyBaseUri,
      suggestedPrefix: 'irlcg',
      files: ['../data/irlcg.ttl'],
    });
  });

  it('declares nothing on the retired namespace', () => {
    expect(quads.some((q) => q.subject.value.startsWith('http://lincd.org/ont/irlcg/'))).toBe(false);
  });

  it('declares every exported term as a class or property', () => {
    for (const term of exportedTerms) {
      const local = term.id.slice(ontologyBaseUri.length);
      const expected = /^[A-Z]/.test(local)
        ? [`${OWL}Class`]
        : [`${OWL}ObjectProperty`, `${OWL}DatatypeProperty`];
      const types = typesOf(term.id);
      expect(types, local).toHaveLength(1);
      expect(expected, local).toContain(types[0]);
    }
    for (const term of portableClasses) {
      expect(typesOf(term.id)).toEqual([`${OWL}Class`]);
    }
  });

  it('states the subclass of each shape class as the class of the shape it extends', () => {
    let checked = 0;
    for (const [id, shape] of getAllNodeShapes()) {
      if (!id.startsWith(`${irlcgPackageBaseUri}shape/peace-game/`)) continue;
      const targetClass = getTargetClassId(shape);
      if (!targetClass?.startsWith(ontologyBaseUri)) continue;
      const parent = getSuperShapes(shape)[0];
      const parentClass = parent ? getTargetClassId(parent) : undefined;
      expect(superClassesOf(targetClass), id).toEqual(parentClass ? [parentClass] : []);
      checked++;
    }
    expect(checked).toBeGreaterThan(30);
  });

  it('keeps Action and ActionPlan out of the schema.org Action tree', () => {
    expect(superClassesOf(irlcg.Action.id)).toEqual(['http://schema.org/Thing']);
    expect(superClassesOf(irlcg.ActionPlan.id)).toEqual(['http://schema.org/Thing']);
  });
});
