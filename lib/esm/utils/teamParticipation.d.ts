import type { TeamParticipation } from '../shapes/Team.js';
type ParticipationScore = {
    creatorId?: string;
    actionId?: string;
    score?: number;
};
type ParticipationAction = TeamParticipation['action'];
/**
 * Calculates reporting percentages from positive, unique member participation.
 * Event actions remain visible at 0%, while scored legacy actions are retained.
 */
export declare function calculateTeamParticipation(memberIds: Iterable<string>, scores: ParticipationScore[], actions: ParticipationAction[]): Record<string, TeamParticipation>;
export {};
