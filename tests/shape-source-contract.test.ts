/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getAllNodeShapes } from '@_linked/core/utils/ShapeClass';
import { Action } from '../src/shapes/Action.js';
import { Topic } from '../src/shapes/Topic.js';

const shapesDir = resolve(import.meta.dirname, '../src/shapes');
const sources = readdirSync(shapesDir, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.ts'))
  .map((file) => ({ file, text: readFileSync(resolve(shapesDir, file), 'utf8') }));

describe('shape source', () => {
  it('states each datatype as an ontology term, which Create Now can read', () => {
    const unreadable = sources.flatMap(({ file, text }) =>
      [...text.matchAll(/datatype:\s*([^,\n]+)/g)]
        .filter(([, value]) => !/^xsd\.\w+$/.test(value))
        .map(([, value]) => `${file}: ${value}`),
    );
    expect(sources.length).toBeGreaterThan(20);
    expect(unreadable).toEqual([]);
  });

  it('has no shape that uses its own class in its decorators', () => {
    const selfReferences = sources.flatMap(({ file, text }) => {
      const name = /export class (\w+)/.exec(text)?.[1];
      return name && new RegExp(`shape:\\s*${name}\\b`).test(text) ? [file] : [];
    });
    expect(selfReferences).toEqual([]);
  });

  it('still points the instances of Action and Topic at their own shape', () => {
    const shapes = getAllNodeShapes();
    for (const [shapeClass, label] of [
      [Action, 'actionInstances'],
      [Topic, 'topicInstances'],
    ] as const) {
      const id = (shapeClass as unknown as { shape: { id: string } }).shape.id;
      const property = [...shapes].find(([key]) => key === id)?.[1].propertyShapes.find((p) => p.label === label);
      const value = property?.valueShape as { id?: string } | undefined;
      expect(value?.id).toBe(id);
    }
  });
});
