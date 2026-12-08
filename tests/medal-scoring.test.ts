import { describe, expect, it } from 'vitest';
import type { QResult } from '@_linked/core/queries/SelectQuery';
import type { Action } from '../src/shapes/Action.js';
import type { ActionSubmissionResult } from '../src/shapes/ActionSubmission.js';
import { OnceScoreAlgorithm } from '../src/shapes/score_config/OnceScoreAlgorithm.js';
import { ThresholdScoreAlgorithm } from '../src/shapes/score_config/ThresholdScoreAlgorithm.js';

// Medal values as ActionSubmissionProvider stores them: 0 none, 1 bronze, 2 silver, 3 gold.
const NONE = 0;
const BRONZE = 1;
const SILVER = 2;
const GOLD = 3;

const action = { id: 'action' } as QResult<Action>;

function submission(optionId: string, quantity = 1): ActionSubmissionResult {
  return { id: `submission-${optionId}`, quantity, option: { id: optionId } } as never;
}

describe('OnceScoreAlgorithm', () => {
  const templates = { gold: 'gold-option', silver: 'silver-option', bronze: 'bronze-option' };
  const medal = (...optionIds: string[]) =>
    OnceScoreAlgorithm.calculateTotalScore(action, optionIds.map((id) => submission(id)), 0, templates);

  it('awards the medal of the submitted template', () => {
    expect(medal('bronze-option')).toBe(BRONZE);
    expect(medal('silver-option')).toBe(SILVER);
    expect(medal('gold-option')).toBe(GOLD);
  });

  it('awards the highest medal among all submissions, in any order', () => {
    expect(medal('gold-option', 'bronze-option')).toBe(GOLD);
    expect(medal('bronze-option', 'silver-option')).toBe(SILVER);
  });

  it('gives no medal for bonus or unmarked options', () => {
    expect(medal('bonus-option')).toBe(NONE);
    expect(medal('bonus-option', 'other-option')).toBe(NONE);
  });

  it('ignores the total score', () => {
    expect(
      OnceScoreAlgorithm.calculateTotalScore(action, [submission('bonus-option')], 1_000, templates)
    ).toBe(NONE);
  });
});

describe('ThresholdScoreAlgorithm', () => {
  const thresholds = { gold: 30, silver: 20, bronze: 10 };
  const medal = (score: number, medalScore = thresholds) =>
    ThresholdScoreAlgorithm.calculateTotalScore(action, [], score, medalScore);

  it('gives no medal below the bronze threshold', () => {
    expect(medal(0)).toBe(NONE);
    expect(medal(9)).toBe(NONE);
  });

  it('awards a medal from its threshold up (inclusive)', () => {
    expect(medal(10)).toBe(BRONZE);
    expect(medal(19)).toBe(BRONZE);
    expect(medal(20)).toBe(SILVER);
    expect(medal(29)).toBe(SILVER);
    expect(medal(30)).toBe(GOLD);
    expect(medal(1_000)).toBe(GOLD);
  });

  it('gives no medal without a threshold configuration', () => {
    expect(ThresholdScoreAlgorithm.calculateTotalScore(action, [], 1_000, undefined)).toBe(NONE);
  });

  it('awards gold for any score when every threshold is 0', () => {
    // Zero thresholds are what a ThresholdScoreAlgorithm with no stored values reads as.
    expect(medal(0, { gold: 0, silver: 0, bronze: 0 })).toBe(GOLD);
  });
});
