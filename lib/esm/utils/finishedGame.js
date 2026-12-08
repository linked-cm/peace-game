/**
 * Helpers for "finished the game" detection used by ActionSubmission.hasFinishedGame.
 *
 * Confetti / GameCompletion only celebrate the regular action1-7 journey.
 * Extra catalog actions (actionPF2, PW/E/EC/ED) must not inflate the required
 * set, and leftover ActionTotals from other teams must not block a true finish.
 */
/** Explicit regular Peace Game actions — the only set that unlocks confetti. */
export const REGULAR_ACTION_SLUGS = [
    'action1',
    'action2',
    'action3',
    'action4',
    'action5',
    'action6',
    'action7',
];
const REGULAR_ACTION_SLUG_SET = new Set(REGULAR_ACTION_SLUGS);
/** Same rules as Action.getActionType — kept here so unit tests stay shape-free. */
export function actionTypeFromId(id) {
    if (!id)
        return 'regular';
    let actionName = id.includes('/') ? id.split('/').pop() || id : id;
    actionName = actionName.replace(/^\/+/, '');
    const identifier = actionName.toLowerCase().replace(/^action/, '');
    if (identifier.startsWith('pw'))
        return 'peacewalk';
    if (identifier === 'pf2')
        return 'peaceFlame';
    if (identifier.startsWith('ec'))
        return 'eventC';
    if (identifier.startsWith('ed'))
        return 'district';
    if (identifier.startsWith('e'))
        return 'event';
    return 'regular';
}
export function actionSlugFromId(id) {
    if (!id)
        return '';
    const segment = id.includes('/') ? id.split('/').pop() || id : id;
    return segment.replace(/^\/+/, '');
}
/** True when this id is one of action1-7 (URI or bare slug). */
export function isRegularGameActionId(id) {
    return REGULAR_ACTION_SLUG_SET.has(actionSlugFromId(id));
}
/** Ids that must all have a positive score for the regular (action1-7) journey. */
export function regularActionIds(actions) {
    return actions
        .filter((action) => action.id && isRegularGameActionId(action.id))
        .map((action) => action.id);
}
/**
 * True when every required action has a positive score on the given team
 * (or on any team when teamId is omitted). Extra totals are ignored.
 */
export function hasFinishedRequiredActions(requiredActionIds, actionTotals, teamId) {
    var _a, _b;
    if (requiredActionIds.length === 0)
        return false;
    const scoreByAction = new Map();
    for (const total of actionTotals) {
        const actionId = (_a = total.action) === null || _a === void 0 ? void 0 : _a.id;
        if (!actionId)
            continue;
        if (teamId && ((_b = total.team) === null || _b === void 0 ? void 0 : _b.id) && total.team.id !== teamId)
            continue;
        scoreByAction.set(actionId, Math.max(scoreByAction.get(actionId) || 0, Number(total.score) || 0));
    }
    return requiredActionIds.every((id) => (scoreByAction.get(id) || 0) > 0);
}
//# sourceMappingURL=finishedGame.js.map