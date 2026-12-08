/**
 * Calculates reporting percentages from positive, unique member participation.
 * Event actions remain visible at 0%, while scored legacy actions are retained.
 */
export function calculateTeamParticipation(memberIds, scores, actions) {
    const members = new Set(memberIds);
    if (members.size === 0)
        return {};
    const participantsByAction = new Map();
    scores.forEach(({ creatorId, actionId, score }) => {
        if (!creatorId ||
            !actionId ||
            !members.has(creatorId) ||
            (score !== null && score !== void 0 ? score : 0) <= 0) {
            return;
        }
        const participants = participantsByAction.get(actionId) || new Set();
        participants.add(creatorId);
        participantsByAction.set(actionId, participants);
    });
    const actionsById = new Map(actions.map((action) => [action.id, action]));
    participantsByAction.forEach((_, actionId) => {
        if (!actionsById.has(actionId)) {
            actionsById.set(actionId, { id: actionId });
        }
    });
    return Object.fromEntries(Array.from(actionsById, ([actionId, action]) => {
        var _a;
        return [
            actionId,
            {
                action,
                percentage: Math.round(((((_a = participantsByAction.get(actionId)) === null || _a === void 0 ? void 0 : _a.size) || 0) / members.size) * 100),
            },
        ];
    }));
}
//# sourceMappingURL=teamParticipation.js.map