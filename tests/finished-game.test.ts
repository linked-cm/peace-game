import { describe, expect, it } from 'vitest';
import {
  actionTypeFromId,
  hasFinishedRequiredActions,
  isRegularGameActionId,
  regularActionIds,
} from '../src/utils/finishedGame.js';

const root = 'https://www.peacegame.earth/data';
const id = (slug: string) => `${root}/${slug}`;

const catalog = [
  'action1',
  'action2',
  'action3',
  'action4',
  'action5',
  'action6',
  'action7',
  'actionPF2',
  'actionPW1',
  'actionE2',
  'actionEC2',
  'actionED2',
].map((slug) => ({ id: id(slug) }));

describe('actionTypeFromId', () => {
  it('classifies regular and special actions', () => {
    expect(actionTypeFromId(id('action1'))).toBe('regular');
    expect(actionTypeFromId(id('actionPF2'))).toBe('peaceFlame');
    expect(actionTypeFromId(id('actionPW1'))).toBe('peacewalk');
    expect(actionTypeFromId(id('actionE2'))).toBe('event');
    expect(actionTypeFromId(id('actionEC2'))).toBe('eventC');
    expect(actionTypeFromId(id('actionED2'))).toBe('district');
  });
});

describe('isRegularGameActionId', () => {
  it('accepts only action1-7', () => {
    expect(isRegularGameActionId(id('action1'))).toBe(true);
    expect(isRegularGameActionId('action7')).toBe(true);
    expect(isRegularGameActionId(id('actionPF2'))).toBe(false);
    expect(isRegularGameActionId(id('actionPW1'))).toBe(false);
    expect(isRegularGameActionId(id('actionE2'))).toBe(false);
  });
});

describe('regularActionIds', () => {
  it('keeps action1-7 and drops PF2 and event families', () => {
    expect(
      regularActionIds(catalog).map((actionId) => actionId.split('/').pop())
    ).toEqual([
      'action1',
      'action2',
      'action3',
      'action4',
      'action5',
      'action6',
      'action7',
    ]);
  });
});

describe('hasFinishedRequiredActions', () => {
  const required = regularActionIds(catalog);
  const team = 'team-a';
  const scored = (slug: string, score: number, teamId = team) => ({
    action: { id: id(slug) },
    team: { id: teamId },
    score,
  });

  it('is true when every action1-7 has a positive score on the team', () => {
    const totals = [
      scored('action1', 1),
      scored('action2', 2),
      scored('action3', 1),
      scored('action4', 1),
      scored('action5', 1),
      scored('action6', 1),
      scored('action7', 1),
      // leftovers that used to break length-equality checks
      scored('actionPF2', 5),
      scored('actionPW1', 3),
      scored('action1', 9, 'other-team'),
    ];
    expect(hasFinishedRequiredActions(required, totals, team)).toBe(true);
  });

  it('is false when any regular action is still at zero or missing', () => {
    const totals = [
      scored('action1', 1),
      scored('action2', 1),
      scored('action3', 1),
      scored('action4', 1),
      scored('action5', 1),
      scored('action6', 1),
      scored('action7', 0),
    ];
    expect(hasFinishedRequiredActions(required, totals, team)).toBe(false);
    expect(
      hasFinishedRequiredActions(required, totals.slice(0, 6), team)
    ).toBe(false);
  });

  it('does not count scores from another team', () => {
    const totals = [
      scored('action1', 1),
      scored('action2', 1),
      scored('action3', 1),
      scored('action4', 1),
      scored('action5', 1),
      scored('action6', 1),
      scored('action7', 1, 'other-team'),
    ];
    expect(hasFinishedRequiredActions(required, totals, team)).toBe(false);
  });

  it('stays false when only an event family is fully scored', () => {
    const totals = [
      scored('actionPW1', 1),
      scored('actionPW2', 1),
      scored('actionPW3', 1),
      scored('actionPW4', 1),
      scored('actionPW5', 1),
      scored('actionPW6', 1),
      scored('actionPW7', 1),
    ];
    expect(hasFinishedRequiredActions(required, totals, team)).toBe(false);
  });
});
