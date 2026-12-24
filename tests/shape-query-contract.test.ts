import { describe, expect, it } from 'vitest';
import { getShapeClass } from '@_linked/core/utils/ShapeClass';
import { Event } from '../src/shapes/Event.js';
import { Player } from '../src/shapes/Player.js';
import * as irlcg from '../src/ontologies/irlcg.js';

describe('IRLCG relationship query contract', () => {
  it('serializes the player team event traversal used by PeaceGame', () => {
    const query = Player.select((player) => [
      player.currentTeam.select((team) => [
        team.attendsEvents.select((event) => [
          event.identifier,
          event.actions,
        ]),
      ]),
    ]);

    expect(query.toJSON()).toMatchObject({
      shape: 'https://linked.cm/shape/peace-game/Player',
      fields: [
        {
          currentTeam: [
            {
              attendsEvents: ['identifier', 'actions'],
            },
          ],
        },
      ],
    });
  });

  it('serializes the event default team traversal through Organization', () => {
    const query = Event.select((event) => [
      event.defaultTeam.select((team) => [team.identifier, team.name]),
    ]);

    expect(query.toJSON()).toMatchObject({
      shape: 'https://linked.cm/shape/peace-game/Event',
      fields: [{ defaultTeam: ['identifier', 'name'] }],
    });
  });

  it('keeps the PeaceGame Team registered after loading the package root', async () => {
    await import('../src/backend.js');
    await import('../src/index.js');

    const team = getShapeClass('https://linked.cm/shape/peace-game/Team');
    const propertyPaths = team?.shape.propertyShapes.map(
      (property) =>
        typeof property.path === 'string' ? property.path : property.path?.id
    );

    expect(propertyPaths).toContain(
      irlcg.attendsEvents.id
    );
  });
});
