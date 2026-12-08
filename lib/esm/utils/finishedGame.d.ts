/**
 * Helpers for "finished the game" detection used by ActionSubmission.hasFinishedGame.
 *
 * Confetti / GameCompletion only celebrate the regular action1-7 journey.
 * Extra catalog actions (actionPF2, PW/E/EC/ED) must not inflate the required
 * set, and leftover ActionTotals from other teams must not block a true finish.
 */
export type ActionRef = {
    id?: string;
};
export type ActionTotalRef = {
    action?: {
        id?: string;
    };
    team?: {
        id?: string;
    };
    score?: number;
};
export type ActionType = 'regular' | 'event' | 'eventC' | 'peacewalk' | 'district' | 'peaceFlame';
/** Explicit regular Peace Game actions — the only set that unlocks confetti. */
export declare const REGULAR_ACTION_SLUGS: readonly ["action1", "action2", "action3", "action4", "action5", "action6", "action7"];
/** Same rules as Action.getActionType — kept here so unit tests stay shape-free. */
export declare function actionTypeFromId(id: string): ActionType;
export declare function actionSlugFromId(id: string): string;
/** True when this id is one of action1-7 (URI or bare slug). */
export declare function isRegularGameActionId(id: string): boolean;
/** Ids that must all have a positive score for the regular (action1-7) journey. */
export declare function regularActionIds(actions: ActionRef[]): string[];
/**
 * True when every required action has a positive score on the given team
 * (or on any team when teamId is omitted). Extra totals are ignored.
 */
export declare function hasFinishedRequiredActions(requiredActionIds: string[], actionTotals: ActionTotalRef[], teamId?: string): boolean;
