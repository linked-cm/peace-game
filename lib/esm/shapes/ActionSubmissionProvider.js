var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Auth } from '@_linked/auth/utils/auth';
import { asset } from '@_linked/core/utils/LinkedFileStorage';
import { LinkedLiveUpdate } from '@_linked/server-utils/utils/LinkedLiveUpdates';
import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { callable, internal } from '@_linked/server-utils/utils/callable';
import { Player } from './Player.js';
import { OnceScoreAlgorithm } from './score_config/OnceScoreAlgorithm.js';
import { ThresholdScoreAlgorithm } from './score_config/ThresholdScoreAlgorithm.js';
import { ActionSubmission, } from './ActionSubmission.js';
import { Action } from './Action.js';
import { ActionOption } from './ActionOption.js';
import { ActionTotal } from './ActionTotal.js';
import { ActionTotalProvider } from './ActionTotalProvider.js';
import { formatDisplayName } from '../utils/helper.js';
import { hasFinishedRequiredActions, regularActionIds, } from '../utils/finishedGame.js';
/**
 * Copy from `GameActionProvider.ts` because we plan to refactor `GameActionProvider` to `ActionSubmissionProvider`
 */
// Prevent accidental or abusive large entries in a single submit.
const MAX_ACTION_QUANTITY = 10;
/** What one unit of a player's custom (bonus) option scores, as the bonus action form makes it. */
const CUSTOM_OPTION_POINTS = 1;
// Daily limits are per user, per action, per team/event.
const DAILY_ACTION_QUANTITY_LIMIT = 50;
// Action 2 / Oneness is the befriending action, so conference players can
// reasonably submit more of these in one day.
const ONENESS_DAILY_ACTION_QUANTITY_LIMIT = 200;
const DELEGATED_SUBMISSION_FORBIDDEN = 'Only the current team leader can submit actions for a member of that team';
/** Build account queries with the account shape configured by the host app. */
export const createSubmissionAccountQuery = () => Auth.accountType.select((account) => [
    account.accountOf
        .as(Player)
        .select((player) => [
        player.currentTeam.select((team) => [
            team.attendsEvents.select((event) => [event.isEventMode]),
        ]),
        player.givenName,
        player.familyName,
        player.address,
    ]),
]);
export class ActionSubmissionProvider extends ShapeProvider {
    constructor() {
        super(...arguments);
        this.shape = ActionSubmission;
    }
    /**
     * Normalize regular and event action identifiers to their action number.
     * Examples: action2, E2, EC2, ED2, PW2 all become "2".
     */
    getActionNumber(action) {
        var _a, _b;
        const actionId = ((_a = action === null || action === void 0 ? void 0 : action.id) === null || _a === void 0 ? void 0 : _a.split('/').pop()) || '';
        const actionIdentifier = String((action === null || action === void 0 ? void 0 : action.identifier) || '');
        const actionKey = actionIdentifier || actionId;
        return (((_b = actionKey
            .toLowerCase()
            .replace(/^action/, '')
            .match(/\d+$/)) === null || _b === void 0 ? void 0 : _b[0]) || '');
    }
    /** Action 2 / Oneness gets the higher daily limit; all other actions use the default. */
    getDailyActionQuantityLimit(action) {
        return this.getActionNumber(action) === '2'
            ? ONENESS_DAILY_ACTION_QUANTITY_LIMIT
            : DAILY_ACTION_QUANTITY_LIMIT;
    }
    isUserAccountTarget(target) {
        var _a;
        // The RPC target may be either a person or a specific account. Preserve an
        // explicit account so duplicate accounts for one person do not split scores.
        return Boolean(target && 'accountOf' in target && ((_a = target.accountOf) === null || _a === void 0 ? void 0 : _a.id) && target.id);
    }
    /**
     * Authorize acting as another player before loading or changing their data.
     * A leader may submit only for members of the team they currently lead.
     */
    async authorizeDelegatedSubmission(signedInUser, targetUser) {
        var _a;
        if (targetUser.id === signedInUser.id) {
            return { authorizedTeamId: null };
        }
        const submittingPlayer = await Player.select((p) => [
            p.currentTeam.select((t) => [
                t.teamLeader,
                t.members.select((member) => [member.givenName]),
            ]),
        ]).for({ id: signedInUser.id });
        const submittingTeam = submittingPlayer === null || submittingPlayer === void 0 ? void 0 : submittingPlayer.currentTeam;
        const teamMembers = Array.isArray(submittingTeam === null || submittingTeam === void 0 ? void 0 : submittingTeam.members)
            ? submittingTeam.members
            : (submittingTeam === null || submittingTeam === void 0 ? void 0 : submittingTeam.members)
                ? [submittingTeam.members]
                : [];
        const isCurrentTeamLeader = ((_a = submittingTeam === null || submittingTeam === void 0 ? void 0 : submittingTeam.teamLeader) === null || _a === void 0 ? void 0 : _a.id) === signedInUser.id;
        const targetIsCurrentTeamMember = teamMembers.some((member) => member.id === targetUser.id);
        if (!isCurrentTeamLeader || !targetIsCurrentTeamMember) {
            return { error: DELEGATED_SUBMISSION_FORBIDDEN };
        }
        return { authorizedTeamId: submittingTeam.id };
    }
    async resolveSubmissionTarget(auth, requestedTarget) {
        var _a, _b, _c;
        // Resolve the target to a UserAccount first: ActionTotal.creator is an
        // account, while ActionSubmission.agent and team membership use the person.
        const requestedAccount = this.isUserAccountTarget(requestedTarget)
            ? requestedTarget
            : null;
        const requestedUser = (requestedAccount === null || requestedAccount === void 0 ? void 0 : requestedAccount.accountOf) || requestedTarget || auth.user;
        const authorization = await this.authorizeDelegatedSubmission(auth.user, requestedUser);
        if ('error' in authorization) {
            return authorization;
        }
        const targetAccountId = (requestedAccount === null || requestedAccount === void 0 ? void 0 : requestedAccount.id) || (!requestedTarget ? (_a = auth.userAccount) === null || _a === void 0 ? void 0 : _a.id : null);
        // Include team events in the same query so all records created by submit()
        // share the target player's team and event scope.
        const accountQuery = createSubmissionAccountQuery();
        const userAccount = targetAccountId
            ? await accountQuery.for({ id: targetAccountId })
            : await accountQuery
                .where((account) => account.accountOf.equals(requestedUser))
                .one();
        if (!userAccount || ((_b = userAccount.accountOf) === null || _b === void 0 ? void 0 : _b.id) !== requestedUser.id) {
            console.warn('User account not found for user', requestedUser.id);
            return { error: 'User account not found' };
        }
        const user = userAccount.accountOf;
        const currentTeam = user === null || user === void 0 ? void 0 : user.currentTeam;
        if (!((_c = currentTeam === null || currentTeam === void 0 ? void 0 : currentTeam.attendsEvents) === null || _c === void 0 ? void 0 : _c.length)) {
            console.warn('No current team or attendsEvents found for user', user.id);
            return { error: 'No current team or attendsEvents found for user' };
        }
        if (authorization.authorizedTeamId &&
            currentTeam.id !== authorization.authorizedTeamId) {
            // Membership authorization and account resolution are separate queries;
            // recheck the team to prevent submitting through a stale account payload.
            return { error: DELEGATED_SUBMISSION_FORBIDDEN };
        }
        const currentEvent = currentTeam.attendsEvents[0];
        if (!(currentEvent === null || currentEvent === void 0 ? void 0 : currentEvent.id)) {
            return { error: 'No current event found for user' };
        }
        return { userAccount, user, currentTeam, currentEvent };
    }
    /**
     * The submitted options must be the action's own options or custom options (a player's bonus
     * action). Answers the action's option ids for scoring.
     */
    async checkSubmittedOptions(actionId, optionIds) {
        var _a;
        const stored = await Action.select((a) => [a.actionOptions])
            .where((a) => a.equals({ id: actionId }))
            .one();
        const actionOptionIds = new Set(((_a = stored === null || stored === void 0 ? void 0 : stored.actionOptions) !== null && _a !== void 0 ? _a : []).map((option) => option.id));
        const others = [...new Set(optionIds)].filter((id) => !actionOptionIds.has(id));
        for (const id of others) {
            const option = await ActionOption.select((o) => [o.isCustom])
                .where((o) => o.equals({ id }))
                .one();
            if (!(option === null || option === void 0 ? void 0 : option.isCustom)) {
                return { error: 'This option does not belong to the action' };
            }
        }
        return { actionOptionIds };
    }
    /**
     * Submit one or more action-option quantities for the signed-in player.
     *
     * Important rules enforced here:
     * - Every single submitted quantity is capped by MAX_ACTION_QUANTITY.
     * - Daily limits are scoped by user + action + current team + current event.
     * - New submissions receive startTime so future daily-limit checks can count them.
     */
    async submit(action, actionsAndQuantity, overwritePreviousSubmission = false, subPlayer) {
        var _a;
        const auth = this.request.linkedAuth;
        if (!auth) {
            console.warn('Must be logged in to submit an action submission');
            return Auth.enforceSignedIn();
        }
        if (!(action === null || action === void 0 ? void 0 : action.id)) {
            console.warn('Action not found', action === null || action === void 0 ? void 0 : action.id);
            return { error: 'Action not found' };
        }
        // Only the action's id comes from the client; everything else about it (its identifier, which
        // sets the daily limit) is read from the store.
        const storedAction = await Action.select((a) => [a.identifier])
            .where((a) => a.equals({ id: action.id }))
            .one();
        if (!storedAction) {
            return { error: 'Action not found' };
        }
        action = {
            id: storedAction.id,
            identifier: storedAction.identifier,
        };
        if (!Array.isArray(actionsAndQuantity) ||
            actionsAndQuantity.some((entry) => { var _a; return !Array.isArray(entry) || entry.length !== 2 || !((_a = entry[0]) === null || _a === void 0 ? void 0 : _a.id); })) {
            return { error: 'Invalid action quantities' };
        }
        const actionQuantities = actionsAndQuantity.map(([option, quantity]) => ({
            optionId: option.id,
            quantity,
        }));
        const target = await this.resolveSubmissionTarget(auth, subPlayer);
        if ('error' in target) {
            return target;
        }
        const { userAccount, user, currentTeam, currentEvent } = target;
        // Per-submit protection: block a single request from adding too many
        // actions at once, even if the frontend validation is bypassed.
        const dailyActionQuantityLimit = this.getDailyActionQuantityLimit(action);
        const submittedQuantity = actionQuantities.reduce((total, { quantity }) => total + Number(quantity || 0), 0);
        for (const { quantity } of actionQuantities) {
            const numericQuantity = Number(quantity);
            if (!Number.isInteger(numericQuantity) ||
                numericQuantity <= 0 ||
                numericQuantity > MAX_ACTION_QUANTITY) {
                return {
                    error: `Action quantity must be a whole number between 1 and ${MAX_ACTION_QUANTITY}`,
                };
            }
        }
        // Every option must be one of the action's own options, or a player's custom option (scored
        // as a one-point bonus below, whatever it stores).
        const optionCheck = await this.checkSubmittedOptions(action.id, actionQuantities.map(({ optionId }) => optionId));
        if ('error' in optionCheck) {
            return optionCheck;
        }
        const { actionOptionIds } = optionCheck;
        // Track deleted submission IDs so we can filter them out of the query
        // results below. ActionSubmission.delete() may not propagate immediately
        // in the in-memory LINCD store, causing "ghost" submissions to appear
        // in subsequent queries within the same request.
        const deletedIds = new Set();
        if (overwritePreviousSubmission) {
            //delete all previous actions for this topic by this user
            //except the custom created options
            const previousActions = await ActionSubmission.select((as) => {
                return [
                    as.action,
                    as.agent,
                    as.team,
                    as.event,
                    as.option.select((o) => [
                        o.name,
                        o.points,
                        o.isBonus,
                        o.isCustom,
                        o.identifier,
                        o.description,
                    ]),
                ];
            }).where((as) => {
                let condition = as.action
                    .equals({ id: action.id })
                    .and(as.agent.equals(user))
                    .and(as.team.equals(currentTeam));
                // Filter by event if in event mode to ensure only submissions for this event are deleted
                if (currentEvent === null || currentEvent === void 0 ? void 0 : currentEvent.id) {
                    condition = condition.and(as.event.equals({ id: currentEvent.id }));
                }
                return condition;
            });
            // since checking for isBonus is not possible in the query, we filter it out manually
            const filteredPreviousActions = previousActions.filter((action) => {
                const option = action.option;
                return !option.isBonus;
            });
            const previousActionIds = filteredPreviousActions.map(({ id }) => ({
                id,
            }));
            if (previousActionIds.length > 0) {
                previousActionIds.forEach(({ id }) => deletedIds.add(id));
                await ActionSubmission.delete(previousActionIds);
            }
        }
        // When nothing to submit and not overwriting, return existing ActionTotal without overwriting
        // This prevents resetting score to 0 when user accidentally submits empty form
        if (actionQuantities.length === 0 && !overwritePreviousSubmission) {
            const existingActionTotal = await ActionTotal.getOrCreateFor({ id: action.id }, userAccount, currentTeam, currentEvent ? { id: currentEvent.id } : undefined);
            return {
                actionTotal: existingActionTotal,
                actions: [],
                justFinishedGame: false,
                user: user,
            };
        }
        // Daily limit window uses the server's local day. Every new submission gets
        // startTime below, and older records without startTime are ignored here
        // because we cannot safely place them into a specific day.
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const startOfTomorrow = new Date(startOfToday);
        startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);
        // Count only this user's submissions for the same action/team/event. This
        // keeps daily limits separate when the same player participates in multiple
        // teams or events.
        const todaysActionSubmissions = await ActionSubmission.select((as) => {
            return [as.quantity, as.startTime];
        }).where((as) => {
            let condition = as.action
                .equals({ id: action.id })
                .and(as.agent.equals(user))
                .and(as.team.equals(currentTeam));
            if (currentEvent === null || currentEvent === void 0 ? void 0 : currentEvent.id) {
                condition = condition.and(as.event.equals({ id: currentEvent.id }));
            }
            return condition;
        });
        const todaysQuantity = todaysActionSubmissions
            .filter((submission) => {
            if (deletedIds.has(submission.id))
                return false;
            const startTime = submission.startTime
                ? new Date(submission.startTime)
                : null;
            return (startTime && startTime >= startOfToday && startTime < startOfTomorrow);
        })
            .reduce((total, submission) => total + Number(submission.quantity || 0), 0);
        if (todaysQuantity + submittedQuantity > dailyActionQuantityLimit) {
            return {
                error: `Daily action limit reached. You can submit up to ${dailyActionQuantityLimit} actions per action each day.`,
            };
        }
        // Create new submissions after validation passes. startTime is required for
        // daily-limit enforcement on future submits.
        const now = new Date();
        const actionPromises = actionQuantities.map(async ({ optionId, quantity }) => {
            const actionSubmission = await ActionSubmission.create({
                action: { id: action.id },
                quantity: quantity,
                agent: { id: user.id },
                team: { id: currentTeam.id },
                option: { id: optionId },
                event: { id: currentEvent.id },
                startTime: now,
            });
            return actionSubmission;
        });
        const actions = await Promise.all(actionPromises);
        // Plan 003: flip Player.hasTakenAction true on first submission. The flag
        // powers ActionTotalProvider.getTotalPlayers() so guest Players who only lit
        // the torch don't inflate the player count. Safe to set repeatedly.
        await Player.update({ hasTakenAction: true }).for(user);
        //calculate the new total score for this action by looking at all the new & previous actions
        const userTopicActions = await this.getAllOfQuery(user, action, currentTeam);
        // Filter out "ghost" submissions that were deleted but may still appear
        // in the query due to in-memory store eventual consistency
        const transformActions = userTopicActions
            .map((as) => {
            return {
                id: as.id,
                quantity: as.quantity,
                team: as.team,
                option: as.option,
                action: as.action,
                agent: as.agent,
            };
        })
            .filter((action) => action !== null && !deletedIds.has(action.id));
        // A custom option (not one of the action's options) counts as a one-point bonus, whatever
        // points or bonus flag it stores: those are written by the client.
        const isCustomOption = (template) => !!(template === null || template === void 0 ? void 0 : template.id) && !actionOptionIds.has(template.id);
        const pointsOf = (template) => isCustomOption(template) ? CUSTOM_OPTION_POINTS : (template === null || template === void 0 ? void 0 : template.points) || 0;
        // calculate total score including bonus actions
        const totalScore = transformActions.reduce((total, action) => {
            return total + action.quantity * pointsOf(action.option);
        }, 0);
        console.log(`Total score: ${totalScore}`);
        // calculate total score without bonus actions
        const totalScoreWithoutBonus = transformActions
            .filter((action) => {
            const template = action.option;
            const isBonus = isCustomOption(template) || (template === null || template === void 0 ? void 0 : template.isBonus) || false;
            return !isBonus;
        })
            .reduce((total, action) => {
            return total + action.quantity * pointsOf(action.option);
        }, 0);
        console.log(`Total score without bonus: ${totalScoreWithoutBonus}`);
        //get or create a new ActionTotal (pass event to ensure correct event-scoped record)
        const actionTotal = await ActionTotal.getOrCreateFor({ id: action.id }, userAccount, currentTeam, currentEvent ? { id: currentEvent.id } : undefined);
        // current implementation of images: they are stored in the topic score
        // and each image is counted as 1 point
        // in the future we may want to restructure this and store images in GameActions
        let finalTotalScore = totalScore;
        let finalTotalScoreWithoutBonus = totalScoreWithoutBonus;
        if (((_a = actionTotal === null || actionTotal === void 0 ? void 0 : actionTotal.images) === null || _a === void 0 ? void 0 : _a.length) > 0) {
            finalTotalScore += actionTotal.images.length;
            finalTotalScoreWithoutBonus += actionTotal.images.length;
            console.log(`Added ${actionTotal.images.length} image points`);
        }
        // Calculate the medal for this score.
        // Load scoreConfiguration by algorithm type in separate queries so the right
        // shape (OnceScoreAlgorithm vs ThresholdScoreAlgorithm) is populated.
        // Using two .as() on the same path can leave template refs unloaded for
        // OnceScoreAlgorithm (e.g. Unity/action3), causing medal to stay 0 despite score > 0.
        let medal = 0;
        const actionWithOnce = await Action.select((t) => [
            t.scoreConfiguration
                .as(OnceScoreAlgorithm)
                .select((a) => [a.bronzeTemplate, a.silverTemplate, a.goldTemplate]),
        ])
            .where((a) => a.equals({ id: action.id }))
            .one();
        const onceConfig = actionWithOnce === null || actionWithOnce === void 0 ? void 0 : actionWithOnce.scoreConfiguration;
        if ((onceConfig === null || onceConfig === void 0 ? void 0 : onceConfig.bronzeTemplate) != null &&
            (onceConfig === null || onceConfig === void 0 ? void 0 : onceConfig.silverTemplate) != null &&
            (onceConfig === null || onceConfig === void 0 ? void 0 : onceConfig.goldTemplate) != null) {
            medal = OnceScoreAlgorithm.calculateTotalScore(action, transformActions, totalScoreWithoutBonus, {
                gold: onceConfig.goldTemplate.id,
                silver: onceConfig.silverTemplate.id,
                bronze: onceConfig.bronzeTemplate.id,
            });
        }
        else {
            const actionWithThreshold = await Action.select((t) => [
                t.scoreConfiguration
                    .as(ThresholdScoreAlgorithm)
                    .select((a) => [a.bronzeMinScore, a.silverMinScore, a.goldMinScore]),
            ])
                .where((a) => a.equals({ id: action.id }))
                .one();
            const thresholdConfig = actionWithThreshold === null || actionWithThreshold === void 0 ? void 0 : actionWithThreshold.scoreConfiguration;
            if ((thresholdConfig === null || thresholdConfig === void 0 ? void 0 : thresholdConfig.bronzeMinScore) != null &&
                (thresholdConfig === null || thresholdConfig === void 0 ? void 0 : thresholdConfig.silverMinScore) != null &&
                (thresholdConfig === null || thresholdConfig === void 0 ? void 0 : thresholdConfig.goldMinScore) != null) {
                // Use totalScoreWithoutBonus (excludes bonus + images) for threshold
                // medal calculation. Medal tiers represent core achievement levels
                // (e.g. Bronze = Audio Program, Silver = Audio + Meditation, Gold = all three).
                // Bonus actions add to the visible score but should NOT inflate the medal tier.
                medal = ThresholdScoreAlgorithm.calculateTotalScore(action, transformActions, totalScoreWithoutBonus, {
                    gold: thresholdConfig.goldMinScore,
                    silver: thresholdConfig.silverMinScore,
                    bronze: thresholdConfig.bronzeMinScore,
                });
            }
        }
        console.log(`Medal: ${medal}`);
        // medal only stores 1, 2, or 3. Writing 0 fails validation and rolls back
        // the score update, so a submit looks like it never happened.
        const medalIsAwarded = medal === 1 || medal === 2 || medal === 3;
        if (!medalIsAwarded) {
            console.warn(`No medal calculated for ${action.id} (score without bonus ${totalScoreWithoutBonus}). The score will update and the stored medal stays ${actionTotal.medal}.`);
        }
        //check if the user had already finished the game before this submission
        const finishedGameBefore = await this.hasFinishedGame(userAccount, currentTeam);
        //update the total score and medal
        const updateActionTotal = await ActionTotal.update({
            score: finalTotalScore,
            ...(medalIsAwarded ? { medal } : {}),
            creator: {
                id: userAccount.id,
                accountOf: { id: userAccount.accountOf.id },
            },
            action: { id: action.id },
            team: { id: currentTeam.id },
            event: { id: currentEvent.id },
        }).for(actionTotal);
        console.log(`Updated action score: ${updateActionTotal.score}, medal: ${updateActionTotal.medal}`);
        if (actionTotal.medal !== medal) {
            const medalName = medal === 1 ? 'Bronze' : medal === 2 ? 'Silver' : 'Gold';
            const displayName = formatDisplayName(user.givenName, user.familyName);
            const currentAction = await Action.select((a) => [a.name, a.identifier])
                .where((a) => a.equals({ id: action.id }))
                .one();
            const actionName = (currentAction === null || currentAction === void 0 ? void 0 : currentAction.name) || (currentAction === null || currentAction === void 0 ? void 0 : currentAction.identifier);
            if (displayName && medal > 0) {
                LinkedLiveUpdate.send('activity', {
                    countryCode: 'us',
                    message: `${displayName} - ${actionName}`,
                    endIcon: asset(`/images/medals/${actionName.toLowerCase()}-${medalName.toLowerCase()}.webp`),
                    eventId: currentEvent.id,
                    teamId: currentTeam.id,
                });
            }
        }
        // check if the user finished the game after this submission
        const finishedGameNow = await this.hasFinishedGame(userAccount, currentTeam);
        const justFinishedGame = !finishedGameBefore && finishedGameNow;
        console.log(`User finished game now: ${justFinishedGame}`);
        // console.log(
        //   `${process.pid} - returning updated topic score ${topicScore.uri} for ${topic.name} - ${user.givenName}: score ${topicScore.score}, medal ${topicScore.medal}`,
        // );
        return {
            actionTotal: updateActionTotal,
            actions,
            justFinishedGame,
            user: user,
        };
    }
    async hasFinishedGame(userAccount, team) {
        const actionTotals = await this.callOtherProvider(ActionTotalProvider).getAllOf(userAccount);
        // Confetti / GameCompletion only for regular action1-7. PW/E/EC/ED/PF never
        // count, even when the team is on an event that happens to use those actions.
        const actions = await Action.select();
        return hasFinishedRequiredActions(regularActionIds(actions), actionTotals, team === null || team === void 0 ? void 0 : team.id);
    }
    /**
     * Get all game actions for a user, optionally filtered by topic and team.
     *
     * @param user
     * @param topic
     * @param currentTeam
     * @returns
     */
    async getAllOfQuery(user, action, currentTeam) {
        var _a;
        if (action && currentTeam) {
            // Get event ID from currentTeam if it's an event team
            // Check if currentTeam has attendsEvents property (could be TeamWithEvents)
            let eventId;
            const teamWithEvents = currentTeam;
            if ((teamWithEvents === null || teamWithEvents === void 0 ? void 0 : teamWithEvents.attendsEvents) &&
                Array.isArray(teamWithEvents.attendsEvents) &&
                teamWithEvents.attendsEvents.length > 0) {
                eventId = (_a = teamWithEvents.attendsEvents[0]) === null || _a === void 0 ? void 0 : _a.id;
            }
            const actionSubmissions = await ActionSubmission.select((as) => {
                return [
                    as.agent,
                    as.action,
                    as.team,
                    as.event,
                    as.quantity,
                    as.option.select((o) => [
                        o.name,
                        o.points,
                        o.isBonus,
                        o.isCustom,
                        o.identifier,
                        o.description,
                    ]),
                ];
            }).where((as) => {
                let condition = as.agent
                    .equals(user)
                    .and(as.action.equals({ id: action.id }))
                    .and(as.team.equals({ id: currentTeam.id }));
                // Filter by event if in event mode to ensure correct ActionSubmissions are found
                if (eventId) {
                    condition = condition.and(as.event.equals({ id: eventId }));
                }
                return condition;
            });
            return actionSubmissions;
        }
        const actionSubmissions = await ActionSubmission.select((as) => {
            return [
                as.agent,
                as.action,
                as.team,
                as.quantity,
                as.option.select((o) => [
                    o.name,
                    o.points,
                    o.isBonus,
                    o.isCustom,
                    o.identifier,
                    o.description,
                ]),
            ];
        }).where((as) => {
            return as.agent.equals({
                id: user.id,
            });
        });
        return actionSubmissions;
    }
    async getActionSubmissionByAction(action, forPlayer) {
        var _a, _b;
        if (!action) {
            console.warn(`Action not found for getActionSubmissionByAction`);
            return {
                actionSubmissions: [],
                customActionTemplates: [],
            };
        }
        let user = (_a = this.request.linkedAuth) === null || _a === void 0 ? void 0 : _a.user;
        let userAccount = (_b = this.request.linkedAuth) === null || _b === void 0 ? void 0 : _b.userAccount;
        if (!userAccount) {
            return Auth.enforceSignedIn();
        }
        // set player from param or authenticated user
        let player;
        if (forPlayer) {
            const existingPerson = await Player.select((p) => {
                return [
                    p.currentTeam.select((t) => [t.attendsEvents]),
                    p.givenName,
                    p.familyName,
                    p.address,
                ];
            })
                .where((p) => {
                return p.equals(forPlayer);
            })
                .one();
            player = existingPerson;
        }
        else {
            const existingPlayer = await Player.select((p) => {
                return [
                    p.currentTeam.select((t) => [t.attendsEvents]),
                    p.givenName,
                    p.familyName,
                    p.address,
                ];
            })
                .where((p) => {
                return p.equals(user);
            })
                .one();
            player = existingPlayer;
        }
        // Use player (not user) for agent filter - correct when querying for sub-player
        const actionSubmissions = await this.getAllOfQuery(player, { id: action.id }, player.currentTeam);
        // get unique custom action templates by id
        const customActionTemplatesMap = new Map();
        actionSubmissions
            .filter((action) => {
            return action.option.isCustom;
        })
            .forEach((action) => {
            const template = action.option;
            // set the template id
            customActionTemplatesMap.set(template.id, template);
        });
        const customActionTemplates = Array.from(customActionTemplatesMap.values());
        return {
            actionSubmissions,
            customActionTemplates,
        };
    }
}
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", String)
], ActionSubmissionProvider.prototype, "getActionNumber", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Number)
], ActionSubmissionProvider.prototype, "getDailyActionQuantityLimit", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Boolean)
], ActionSubmissionProvider.prototype, "isUserAccountTarget", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ActionSubmissionProvider.prototype, "authorizeDelegatedSubmission", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ActionSubmissionProvider.prototype, "resolveSubmissionTarget", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Array]),
    __metadata("design:returntype", Promise)
], ActionSubmissionProvider.prototype, "checkSubmittedOptions", null);
__decorate([
    callable('user'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Array, Boolean, Object]),
    __metadata("design:returntype", Promise)
], ActionSubmissionProvider.prototype, "submit", null);
__decorate([
    callable('user'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ActionSubmissionProvider.prototype, "getActionSubmissionByAction", null);
//# sourceMappingURL=ActionSubmissionProvider.js.map