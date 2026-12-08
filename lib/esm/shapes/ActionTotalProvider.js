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
import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { callable, internal } from '@_linked/server-utils/utils/callable';
import { UserAccount } from '@linked.cm/profile/shapes/UserAccount';
import { cached } from '../utils/cached.js';
import { Player } from './Player.js';
import { Team } from './Team.js';
import { ActionTotal } from './ActionTotal.js';
import { Action } from './Action.js';
import { isAdminEmail } from '../utils/admin.js';
/**
 * Copy from `TopicScoreProvider` because we plan to refactor TopicScoreProvider to ActionTotalProvider
 */
function collapseActionTotalsByAction(rows) {
    const byAction = new Map();
    const withoutAction = [];
    rows.forEach((row) => {
        var _a;
        const actionId = (_a = row === null || row === void 0 ? void 0 : row.action) === null || _a === void 0 ? void 0 : _a.id;
        if (!actionId) {
            withoutAction.push(row);
            return;
        }
        const current = byAction.get(actionId);
        if (!current) {
            byAction.set(actionId, {
                ...row,
                score: row.score || 0,
                medal: row.medal || 0,
            });
            return;
        }
        current.score = (current.score || 0) + (row.score || 0);
        current.medal = Math.max(current.medal || 0, row.medal || 0);
    });
    return [...byAction.values(), ...withoutAction];
}
export class ActionTotalProvider extends ShapeProvider {
    constructor() {
        super(...arguments);
        this.shape = ActionTotal;
    }
    async getOrCreateActionTotal(action, creator, currentTeam, event) {
        var _a, _b, _c, _d;
        if (!action || !((_a = creator === null || creator === void 0 ? void 0 : creator.accountOf) === null || _a === void 0 ? void 0 : _a.id) || !currentTeam) {
            throw new Error('No provided action, creator identity, or current team.');
        }
        // Query by canonical person identity so duplicate UserAccount records do
        // not split one player's score across multiple ActionTotals.
        // Previously this used getAllOf(creator) which filters by the player's DB currentTeam,
        // NOT the currentTeam parameter. When those differ (e.g. player switched teams in DB
        // but frontend still passes the old team), it would fail to find the existing record
        // and create a duplicate ActionTotal.
        // Now also filters by event when provided to ensure correct ActionTotal is found/created.
        const existingResults = await ActionTotal.select((at) => {
            return [
                at.action,
                at.score,
                at.medal,
                at.team,
                at.event,
                at.creator.select((c) => [c.accountOf]),
                at.images.select((img) => [img.contentUrl]),
            ];
        }).where((at) => {
            let condition = at.creator.accountOf
                .equals({ id: creator.accountOf.id })
                .and(at.team.equals({ id: currentTeam.id }))
                .and(at.action.equals({ id: action.id }));
            // Filter by event if provided to ensure correct ActionTotal is found
            // This prevents returning wrong ActionTotal when multiple exist for same creator+team+action but different events
            if (event === null || event === void 0 ? void 0 : event.id) {
                condition = condition.and(at.event.equals({ id: event.id }));
            }
            // If no event provided, don't filter by event (for backward compatibility)
            // This allows finding ActionTotals regardless of event status
            return condition;
        });
        const existing = existingResults.find((at) => (at.score || 0) > 0) || existingResults[0];
        if (existing) {
            console.log(`${process.pid} - returning existing actiontotal ${existing.id} - score ${existing.score} - medal ${existing.medal} for ${action.id} - ${creator.id}${(event === null || event === void 0 ? void 0 : event.id) ? ` - event ${event.id}` : ''}`);
            return existing;
        }
        // Determine event ID: use provided event, or fetch from player's currentTeam if not provided
        let eventId;
        if (event === null || event === void 0 ? void 0 : event.id) {
            eventId = event.id;
        }
        else {
            const existingPlayer = await Player.select((p) => [
                p.currentTeam.select((t) => [t.attendsEvents]),
            ])
                .where((p) => p.equals(creator.accountOf))
                .one();
            eventId = (_d = (_c = (_b = existingPlayer === null || existingPlayer === void 0 ? void 0 : existingPlayer.currentTeam) === null || _b === void 0 ? void 0 : _b.attendsEvents) === null || _c === void 0 ? void 0 : _c[0]) === null || _d === void 0 ? void 0 : _d.id;
        }
        // create new ActionTotal instance
        const createData = {
            action: {
                id: action.id,
            },
            // Reference the account and its person by IRI. Passing the caller's full
            // object makes core read the nested player fields (currentTeam, name) as
            // a Person mutation, which fails when the account was loaded with them.
            creator: { id: creator.id, accountOf: { id: creator.accountOf.id } },
            team: {
                id: currentTeam.id,
            },
            score: 0,
            // No medal yet. medal only allows 1, 2, or 3, so 0 is rejected on create.
        };
        // add event if this is an event action
        if (eventId) {
            createData.event = {
                id: eventId,
            };
        }
        const at = (await ActionTotal.create(createData));
        console.log(`${process.pid} - created actiontotal ${at.id} - for ${action.id} - ${creator.id}${eventId ? ` - event ${eventId}` : ''}`);
        return at;
    }
    getTotalPlayers() {
        // Plan 003: count UserAccounts whose Player is EITHER registered
        // (withoutAuthentication = false, i.e. they have a real sign-in) OR has
        // submitted at least one Peace Action (hasTakenAction = true).
        //
        // We're conservative here: existing signed-up users keep counting regardless
        // of their action history. The only Players we exclude are guest accounts
        // (withoutAuthentication = true) that have never submitted a Peace Action.
        // Lighting the Peace Torch alone does NOT make a guest count — torch lighting
        // is an atmospheric event, not a Peace Action.
        //
        // The lincd query API does not support boolean filters on nested object
        // properties (see GameActionProvider.ts:100 comment), so we load + filter in
        // memory. The 5-minute cache hides the cost. At millions-scale of guest
        // UserAccounts this is a known scalability concern (plan 003 R7) and a follow-up
        // should move to a denormalized counter.
        return cached(async () => {
            var _a;
            const accounts = await UserAccount.select((ua) => {
                return [
                    ua.email,
                    ua.accountOf
                        .as(Player)
                        .select((p) => [p.withoutAuthentication, p.hasTakenAction]),
                ];
            });
            const adminEmail = (_a = process.env.ADMIN_EMAIL) === null || _a === void 0 ? void 0 : _a.trim().toLowerCase();
            return accounts.filter((a) => {
                var _a;
                if (adminEmail &&
                    typeof a.email === 'string' &&
                    a.email.trim().toLowerCase() === adminEmail) {
                    return false;
                }
                const p = (_a = a.accountOf) !== null && _a !== void 0 ? _a : {};
                // Count if registered (withoutAuthentication is false/missing) OR has submitted any action.
                return p.withoutAuthentication !== true || p.hasTakenAction === true;
            }).length;
        }, ['totalPlayers'], 5 * 60 * 1000); // cache for 5 minutes
    }
    /**
     * Get total actions taken by all users or for a specific team.
     *
     * @param currentTeam if provided, only count actions for that team
     * @returns total actions sum of ActionTotals
     */
    getTotalActions({ currentTeam = null, } = {}) {
        return cached(async () => {
            let actionTotals;
            if (currentTeam) {
                // get ActionTotal for specific team
                actionTotals = await ActionTotal.select((at) => {
                    return [at.score, at.creator.select((c) => [c.email])];
                }).where((at) => {
                    return at.team.equals({ id: currentTeam.id });
                });
            }
            else {
                // get ActionTotal for all teams
                actionTotals = await ActionTotal.select((at) => {
                    return [at.score, at.creator.select((c) => [c.email])];
                });
            }
            // filter out admin accounts for global stats only, not team-specific stats
            const totalActions = actionTotals
                .filter((actionTotal) => {
                const userAccount = actionTotal.creator;
                // Only filter admin for global totals, not team-specific totals
                return currentTeam ? true : !this.isAdmin(userAccount === null || userAccount === void 0 ? void 0 : userAccount.email);
            })
                .reduce((total, actionTotal) => {
                return total + (actionTotal.score || 0);
            }, 0);
            return totalActions;
        }, ['getTotalActions', currentTeam], 5 * 60 * 1000); // cache for 5 minutes
    }
    /**
     * Enhanced method to get action totals including instance scores
     * Main actions (action1-7) should include their event action scores (actionE2-6)
     *
     * @param actionTotalMap Map of action string ID to base score
     * @returns Map with actions and their total scores (including instances)
     */
    async enhanceActionTotalsWithInstances(actionTotalMap) {
        const enhancedMap = new Map();
        // Get all actions with their instances using new LINCD query
        const allActions = await Action.select((a) => {
            return [a.actionInstances];
        });
        // Build mapping: main action -> [event actions that belong to it]
        const mainToEventMap = new Map();
        const eventActionIds = new Set();
        allActions.forEach((action) => {
            if (action.actionInstances && action.actionInstances.length > 0) {
                // This is an event action that has main action instances
                const eventActionId = action.id;
                eventActionIds.add(eventActionId);
                action.actionInstances.forEach((mainAction) => {
                    const mainActionId = mainAction.id;
                    if (!mainToEventMap.has(mainActionId)) {
                        mainToEventMap.set(mainActionId, []);
                    }
                    // push event action id to main action id if it exists
                    const eventActions = mainToEventMap.get(mainActionId);
                    if (eventActions) {
                        eventActions.push(eventActionId);
                    }
                });
            }
        });
        // Collect all main actions to process
        const mainActionsToProcess = new Set();
        // Add main actions that have direct scores
        actionTotalMap.forEach((score, actionId) => {
            if (!eventActionIds.has(actionId)) {
                mainActionsToProcess.add(actionId);
            }
        });
        // Add main actions that have event actions with scores
        mainToEventMap.forEach((eventActions, mainActionId) => {
            const hasEventScores = eventActions.some((eventActionId) => (actionTotalMap.get(eventActionId) || 0) > 0);
            if (hasEventScores) {
                mainActionsToProcess.add(mainActionId);
            }
        });
        // Calculate enhanced scores for each main action
        mainActionsToProcess.forEach((mainActionId) => {
            let totalScore = actionTotalMap.get(mainActionId) || 0;
            // Add scores from related event actions
            const eventActions = mainToEventMap.get(mainActionId) || [];
            eventActions.forEach((eventActionId) => {
                totalScore += actionTotalMap.get(eventActionId) || 0;
            });
            // Only include actions with actual scores
            if (totalScore > 0) {
                enhancedMap.set(mainActionId, totalScore);
            }
        });
        return enhancedMap;
    }
    /**
     * Enhanced method to get medal totals including instance medals
     * Main actions (action1-7) should include their event action medals (actionE2-6)
     * For medals, we take the MAXIMUM medal value, not the sum (since medals are ordinal: 1=bronze, 2=silver, 3=gold)
     *
     * @param medalMap Map of action string ID to medal value (1=bronze, 2=silver, 3=gold)
     * @returns Map with actions and their best medals (including instances)
     */
    async enhanceMedalsWithInstances(medalMap) {
        const enhancedMap = new Map();
        // Get all actions with their instances using new LINCD query
        const allActions = await Action.select((a) => {
            return [a.actionInstances];
        });
        // Build mapping: main action -> [event actions that belong to it]
        const mainToEventMap = new Map();
        const eventActionIds = new Set();
        allActions.forEach((action) => {
            if (action.actionInstances && action.actionInstances.length > 0) {
                // This is an event action that has main action instances
                const eventActionId = action.id;
                eventActionIds.add(eventActionId);
                action.actionInstances.forEach((mainAction) => {
                    const mainActionId = mainAction.id;
                    if (!mainToEventMap.has(mainActionId)) {
                        mainToEventMap.set(mainActionId, []);
                    }
                    // push event action id to main action id if it exists
                    const eventActions = mainToEventMap.get(mainActionId);
                    if (eventActions) {
                        eventActions.push(eventActionId);
                    }
                });
            }
        });
        // Collect all main actions to process
        const mainActionsToProcess = new Set();
        // Add main actions that have direct medals
        medalMap.forEach((medal, actionId) => {
            if (!eventActionIds.has(actionId)) {
                mainActionsToProcess.add(actionId);
            }
        });
        // Add main actions that have event actions with medals
        mainToEventMap.forEach((eventActions, mainActionId) => {
            const hasEventMedals = eventActions.some((eventActionId) => (medalMap.get(eventActionId) || 0) > 0);
            if (hasEventMedals) {
                mainActionsToProcess.add(mainActionId);
            }
        });
        // Calculate enhanced medals for each main action - take MAXIMUM, not sum
        mainActionsToProcess.forEach((mainActionId) => {
            let bestMedal = medalMap.get(mainActionId) || 0;
            // Take maximum medal from related event actions
            const eventActions = mainToEventMap.get(mainActionId) || [];
            eventActions.forEach((eventActionId) => {
                const eventMedal = medalMap.get(eventActionId) || 0;
                bestMedal = Math.max(bestMedal, eventMedal);
            });
            // Only include actions with actual medals
            if (bestMedal > 0) {
                enhancedMap.set(mainActionId, bestMedal);
            }
        });
        return enhancedMap;
    }
    async getGlobalActionTotal() {
        const actionTotals = await ActionTotal.select((at) => {
            return [at.score, at.action, at.creator.select((c) => [c.email])];
        });
        // filter out admin accounts and build action totals map
        const globalActionTotal = new Map();
        actionTotals
            .filter((actionTotal) => {
            const userAccount = actionTotal.creator;
            return !this.isAdmin(userAccount === null || userAccount === void 0 ? void 0 : userAccount.email);
        })
            .forEach((actionTotal) => {
            var _a;
            const actionId = (_a = actionTotal.action) === null || _a === void 0 ? void 0 : _a.id;
            if (actionId) {
                const currentScore = globalActionTotal.has(actionId)
                    ? globalActionTotal.get(actionId)
                    : 0;
                const newScore = (currentScore || 0) + (actionTotal.score || 0);
                globalActionTotal.set(actionId, newScore);
            }
        });
        // Enhance totals to include instance scores
        const enhancedGlobalActionTotal = await this.enhanceActionTotalsWithInstances(globalActionTotal);
        // convert Map to plain object for cleaner JSON response
        const globalActionTotalObject = {};
        enhancedGlobalActionTotal.forEach((score, actionId) => {
            globalActionTotalObject[actionId] = score;
        });
        return { globalActionTotal: globalActionTotalObject };
    }
    async getTeamActionTotals(team, eventId) {
        var _a;
        // Get team with current members to verify membership
        const teamWithMembers = await Team.select((t) => {
            return [t.members];
        })
            .where((t) => {
            return t.equals(team);
        })
            .one();
        if (!teamWithMembers) {
            return { teamActionTotals: {} };
        }
        const adminAccount = process.env.ADMIN_EMAIL
            ? await UserAccount.select((ua) => {
                return [ua.accountOf, ua.email];
            })
                .where((ua) => ua.email.equals(process.env.ADMIN_EMAIL))
                .one()
            : null;
        const adminPlayerId = (_a = adminAccount === null || adminAccount === void 0 ? void 0 : adminAccount.accountOf) === null || _a === void 0 ? void 0 : _a.id;
        // Create set of current member IDs for efficient lookup
        const currentMemberIds = new Set((teamWithMembers.members || [])
            .filter((member) => member.id !== adminPlayerId)
            .map((member) => member.id));
        const actionTotals = await ActionTotal.select((t) => {
            return [
                t.score,
                t.action,
                t.team,
                t.event,
                t.creator.select((c) => [c.email, c.accountOf]),
            ];
        }).where((t) => {
            let condition = t.team.equals(team);
            if (eventId) {
                condition = condition.and(t.event.equals({ id: eventId }));
            }
            return condition;
        });
        // build action totals map (only for current team members)
        const teamActionTotals = new Map();
        actionTotals.forEach((actionTotal) => {
            var _a, _b, _c;
            const creatorId = (_b = (_a = actionTotal.creator) === null || _a === void 0 ? void 0 : _a.accountOf) === null || _b === void 0 ? void 0 : _b.id;
            const actionId = (_c = actionTotal.action) === null || _c === void 0 ? void 0 : _c.id;
            // Only include if creator is still a current member of the team and
            // exclude the configured admin account to align with live/event totals.
            if (actionId && creatorId && currentMemberIds.has(creatorId)) {
                const currentScore = teamActionTotals.has(actionId)
                    ? teamActionTotals.get(actionId)
                    : 0;
                const newScore = (currentScore || 0) + (actionTotal.score || 0);
                teamActionTotals.set(actionId, newScore);
            }
        });
        // Enhance totals to include instance scores
        const enhancedTeamActionTotals = await this.enhanceActionTotalsWithInstances(teamActionTotals);
        // convert Map to plain object for cleaner JSON response
        const teamActionTotalsObject = {};
        enhancedTeamActionTotals.forEach((score, actionId) => {
            teamActionTotalsObject[actionId] = score;
        });
        return { teamActionTotals: teamActionTotalsObject };
    }
    /**
     * Get all ActionTotals for a specific creator or UserAccount.
     *
     * @param creator
     * @returns
     */
    async getAllOf(creator) {
        // make sure creator is valid
        if (!creator) {
            return [];
        }
        const userActionTotals = await ActionTotal.select((at) => {
            return [
                at.action,
                at.score,
                at.medal,
                at.team,
                at.event,
                at.creator.select((c) => [c.accountOf]),
                at.images.select((img) => [img.contentUrl]),
            ];
        }).where((at) => {
            return at.creator.equals({ id: creator.id });
        });
        return userActionTotals;
    }
    /**
     * Get all ActionTotals for a specific user by UserData.
     *
     * @param user - UserData object
     * @param currentTeam - Optional team to filter by, defaults to user's current team
     * @returns ActionTotal array for the user
     */
    async getAllOfByUser(user, currentTeam) {
        if (!user) {
            throw new Error('User is required');
        }
        // get the user account first
        const userAccount = await UserAccount.select((ua) => {
            return [ua.accountOf];
        })
            .where((ua) => {
            return ua.accountOf.equals(user);
        })
            .one();
        if (!userAccount) {
            console.warn('No user account found for user:', user.id);
            return [];
        }
        let targetTeam = currentTeam;
        if (!targetTeam) {
            // get the user current team
            const player = await Player.select((p) => {
                return [p.currentTeam];
            })
                .where((p) => {
                return p.equals(user);
            })
                .one();
            if (!player || !player.currentTeam) {
                console.warn('No current team found for user:', user.id);
                return [];
            }
            targetTeam = player.currentTeam;
        }
        const userActionTotals = await ActionTotal.select((at) => {
            return [at.action, at.score, at.medal, at.team, at.creator];
        }).where((at) => {
            return at.creator
                .equals({ id: userAccount.id })
                .and(at.team.equals(targetTeam));
        });
        return userActionTotals;
    }
    /**
     * Get all ActionTotals for multiple users in a single batch query.
     * This is much more efficient than calling getAllOfByUser multiple times.
     *
     * @param users - Array of UserData objects
     * @param currentTeam - Team to filter by
     * @returns Object with user IDs as keys and their ActionTotal arrays as values
     */
    async getAllOfByUsers(users, currentTeam) {
        if (!users || users.length === 0) {
            return {};
        }
        if (!currentTeam) {
            throw new Error('Team is required for batch query');
        }
        // create a Set of user IDs for efficient lookup
        const userIdSet = new Set(users.map((user) => user.id));
        // get all action totals for the team and include creator information
        const allActionTotals = await ActionTotal.select((at) => {
            return [
                at.action.select((a) => [a.name, a.identifier]),
                at.score,
                at.medal,
                at.team,
                at.creator.select((c) => [c.accountOf]),
            ];
        }).where((at) => {
            return at.team.equals(currentTeam);
        });
        // group the results by user ID
        const resultObj = {};
        // initialize empty arrays for all users
        users.forEach((user) => {
            resultObj[user.id] = [];
        });
        // filter and group action totals by user
        allActionTotals.forEach((actionTotal) => {
            var _a, _b;
            // skip if topicScore is empty or invalid
            if (!actionTotal ||
                !actionTotal.creator ||
                !actionTotal.creator.accountOf ||
                !actionTotal.action) {
                return;
            }
            const userId = (_b = (_a = actionTotal.creator) === null || _a === void 0 ? void 0 : _a.accountOf) === null || _b === void 0 ? void 0 : _b.id;
            if (userId && userIdSet.has(userId)) {
                if (!resultObj[userId]) {
                    resultObj[userId] = [];
                }
                resultObj[userId].push(actionTotal);
            }
        });
        // One person can have more than one ActionTotal for the same action,
        // for example an older total and a later create. Personal and team
        // totals already add those scores. The teammates modal should too,
        // so the same action is not listed twice.
        Object.keys(resultObj).forEach((userId) => {
            resultObj[userId] = collapseActionTotalsByAction(resultObj[userId]);
        });
        return resultObj;
    }
    async getMyActionTotals(userAccount, allTeams = false) {
        var _a, _b, _c;
        if (!userAccount) {
            throw new Error('User account is required');
        }
        const user = userAccount.accountOf;
        let player;
        let eventId;
        if (!allTeams) {
            player = await Player.select((p) => {
                return [p.currentTeam.select((t) => [t.attendsEvents])];
            })
                .where((p) => {
                return p.equals(user);
            })
                .one();
            if (!player || !player.currentTeam) {
                throw new Error('No current team found for user');
            }
            // Get event ID if team is in event mode
            eventId = (_c = (_b = (_a = player.currentTeam) === null || _a === void 0 ? void 0 : _a.attendsEvents) === null || _b === void 0 ? void 0 : _b[0]) === null || _c === void 0 ? void 0 : _c.id;
        }
        let myActionTotals = new Map();
        let myMedalAction = new Map();
        //get the action totals of this user
        //either get those for ANY team (so overall totals)
        // or only get those of the current team of the user (based on the allTeams flag)
        // Also filter by event if in event mode to ensure correct aggregation
        let actionTotals = await ActionTotal.select((at) => {
            return [
                at.score,
                at.action.select((action) => [
                    action.name,
                    action.identifier,
                    action.description,
                    action.image.select((img) => [img.contentUrl]),
                ]),
                at.team,
                at.event,
                at.medal,
                at.creator,
            ];
        }).where((t) => {
            let condition;
            if (allTeams) {
                condition = t.creator.equals(userAccount);
            }
            else {
                condition = t.team
                    .equals(player.currentTeam)
                    .and(t.creator.equals(userAccount));
            }
            // Filter by event if in event mode to prevent mixing event and non-event scores
            if (eventId) {
                condition = condition.and(t.event.equals({ id: eventId }));
            }
            // If not in event mode (eventId is undefined), don't filter by event
            // This maintains backward compatibility for non-event teams
            return condition;
        });
        actionTotals.forEach((actionTotal) => {
            // skip if actionTotal doesn't have a valid action
            if (!actionTotal.action || !actionTotal.action.id) {
                // console.warn(`ActionTotal has no valid action: ${actionTotal.action?.id || 'unknown'}, skipping actionTotal: ${actionTotal.id}`);
                return;
            }
            // set medal. Get the maximum medal score for this topic amongst scores of this user for different teams
            let medalScore = actionTotal.medal;
            // console.log(`actionTotal ${actionTotal.id}, action: ${actionTotal.action.id}, has medal score ${medalScore}, actual score: ${actionTotal.score}`);
            let bestMedal = myMedalAction.has(actionTotal.action.id)
                ? Math.max(myMedalAction.get(actionTotal.action.id) || 0, medalScore)
                : medalScore;
            myMedalAction.set(actionTotal.action.id, bestMedal);
            // set total score (which may be the sum of scores for the same action & user but under multiple teams)
            let newScore = (myActionTotals.has(actionTotal.action.id)
                ? myActionTotals.get(actionTotal.action.id) || 0
                : 0) + actionTotal.score;
            // console.log(`Setting ${actionTotal.action.id} total score to: ${newScore}`);
            myActionTotals.set(actionTotal.action.id, newScore);
        });
        const enhancedMyActionTotals = await this.enhanceActionTotalsWithInstances(myActionTotals);
        const enhancedMyMedalAction = await this.enhanceMedalsWithInstances(myMedalAction);
        // convert Maps to plain objects for cleaner JSON response
        const actionTotalsObject = {};
        const medalActionObject = {};
        enhancedMyActionTotals.forEach((score, actionId) => {
            actionTotalsObject[actionId] = score;
        });
        enhancedMyMedalAction.forEach((medal, actionId) => {
            medalActionObject[actionId] = medal;
        });
        return {
            myActionTotals: actionTotalsObject,
            myMedalAction: medalActionObject,
        };
    }
    getGameBoardTotals() {
        var _a, _b, _c;
        let auth = this.request.linkedAuth;
        if (!auth) {
            console.log(`Must be signed in to get game board totals`);
            return Auth.enforceSignedIn();
        }
        return cached(async () => {
            var _a, _b;
            console.log('Calculating game board totals...');
            const account = auth.userAccount;
            const user = auth.user;
            const totalPlayer = await this.getTotalPlayers();
            let totalActions = await this.getTotalActions();
            let globalActionTotalResult = await this.getGlobalActionTotal();
            let globalActionTotal = globalActionTotalResult.globalActionTotal;
            // ValidationReport.printForShapeInstances(ActionTotal);
            const player = await Player.select((p) => {
                return [p.currentTeam.select((t) => [t.identifier, t.attendsEvents])];
            })
                .where((p) => {
                return p.equals(user);
            })
                .one();
            const currentTeam = player === null || player === void 0 ? void 0 : player.currentTeam;
            const currentEventId = (_b = (_a = currentTeam === null || currentTeam === void 0 ? void 0 : currentTeam.attendsEvents) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.id;
            let teamActionTotalsResult = (currentTeam === null || currentTeam === void 0 ? void 0 : currentTeam.id)
                ? await this.getTeamActionTotals(currentTeam, currentEventId)
                : { teamActionTotals: {} };
            // Use false to get only actions of the current team for personal totals
            let myActionTotals = await this.getMyActionTotals(account, false);
            return {
                totalPlayer,
                totalActions,
                myActionTotals,
                teamActionTotals: teamActionTotalsResult,
                globalActionTotal: { globalActionTotal },
            };
        }, ['gameboardtotals', (_a = auth.user) === null || _a === void 0 ? void 0 : _a.id, (_c = (_b = auth.user) === null || _b === void 0 ? void 0 : _b.currentTeam) === null || _c === void 0 ? void 0 : _c.id], 1000 * 60 * 5); // cache for 5 minutes per user and team
    }
    /**
     * Get event totals for a specific team or the current user's team.
     * Uses the new Team structure with attendsEvents.
     *
     * @param teamId - Optional ID of the team to get totals for. If not provided, uses current user's team.
     * @returns Promise<EventTotals> - Object containing totalPlayer and totalActions
     */
    getEventTotals(teamId) {
        var _a;
        const userAccount = (_a = this.request.linkedAuth) === null || _a === void 0 ? void 0 : _a.userAccount;
        return cached(async () => {
            var _a, _b;
            try {
                // get team: by ID if provided, otherwise from current user
                let team = null;
                if (teamId) {
                    // get team by ID
                    team = await Team.select((t) => [
                        t.members,
                        t.attendsEvents.select((e) => [e.actions, e.isEventMode]),
                    ])
                        .where((t) => t.equals({ id: teamId }))
                        .one();
                }
                else if (userAccount) {
                    // get team from current team of the user
                    const player = await Player.select((p) => [
                        p.currentTeam.select((t) => [
                            t.members,
                            t.attendsEvents.select((e) => [e.actions, e.isEventMode]),
                        ]),
                    ])
                        .where((p) => p.equals(userAccount.accountOf))
                        .one();
                    team = (player === null || player === void 0 ? void 0 : player.currentTeam) || null;
                }
                const teamWithMembers = team;
                const currentEvent = (_a = teamWithMembers === null || teamWithMembers === void 0 ? void 0 : teamWithMembers.attendsEvents) === null || _a === void 0 ? void 0 : _a[0];
                // treat any non-trial team that attends an event as event-scoped for totals,
                // even when the event keeps the regular 5-menu experience (isEventMode=false).
                if (!teamWithMembers ||
                    Team.isTrialTeam(teamWithMembers) ||
                    !currentEvent) {
                    return { totalPlayer: 0, totalActions: 0 };
                }
                // check if user is admin
                const adminAccount = process.env.ADMIN_EMAIL
                    ? await UserAccount.select((ua) => {
                        return [ua.accountOf, ua.email];
                    })
                        .where((ua) => ua.email.equals(process.env.ADMIN_EMAIL))
                        .one()
                    : null;
                const adminPlayerId = (_b = adminAccount === null || adminAccount === void 0 ? void 0 : adminAccount.accountOf) === null || _b === void 0 ? void 0 : _b.id;
                const members = (teamWithMembers.members || []).filter((member) => (member === null || member === void 0 ? void 0 : member.id) !== adminPlayerId);
                const actionTotals = await ActionTotal.select((at) => {
                    return [at.score, at.creator.select((c) => [c.email])];
                }).where((at) => {
                    return at.team
                        .equals({ id: teamWithMembers.id })
                        .and(at.event.equals({ id: currentEvent.id }));
                });
                const totalPlayer = members.length;
                const totalActions = actionTotals.reduce((sum, actionTotal) => {
                    var _a;
                    if (this.isAdmin((_a = actionTotal.creator) === null || _a === void 0 ? void 0 : _a.email)) {
                        return sum;
                    }
                    return sum + (actionTotal.score || 0);
                }, 0);
                return { totalPlayer, totalActions };
            }
            catch (error) {
                console.error('Error getting event totals:', error);
                return { totalPlayer: 0, totalActions: 0 };
            }
        }, ['getEventTotals', teamId, userAccount === null || userAccount === void 0 ? void 0 : userAccount.id], 1 * 60 * 1000 // cache for 1 minute
        );
    }
    // check if user is admin
    isAdmin(userEmail) {
        return isAdminEmail(userEmail);
    }
}
__decorate([
    callable('user'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], ActionTotalProvider.prototype, "getOrCreateActionTotal", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Map]),
    __metadata("design:returntype", Promise)
], ActionTotalProvider.prototype, "enhanceActionTotalsWithInstances", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Map]),
    __metadata("design:returntype", Promise)
], ActionTotalProvider.prototype, "enhanceMedalsWithInstances", null);
__decorate([
    callable('user'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Boolean]),
    __metadata("design:returntype", Promise)
], ActionTotalProvider.prototype, "getMyActionTotals", null);
__decorate([
    callable('user'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ActionTotalProvider.prototype, "getEventTotals", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Boolean)
], ActionTotalProvider.prototype, "isAdmin", null);
//# sourceMappingURL=ActionTotalProvider.js.map