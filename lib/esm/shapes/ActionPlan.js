var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var ActionPlan_1;
import { Thing } from '@_linked/schema/shapes/Thing';
import { Server } from '@_linked/server-utils/utils/Server';
import * as sioc from '@_linked/sioc/ontologies/sioc';
import { UserAccount } from '@_linked/sioc/shapes/UserAccount';
import * as xsd from '@_linked/xsd/ontologies/xsd';
import { disallowProperty, literalProperty, objectProperty, } from '@_linked/core/shapes/SHACL';
import * as irlcg from '../ontologies/irlcg.js';
import { linkedShape } from '../package.js';
import { Team } from './Team.js';
import { Action } from './Action.js';
import { Event } from './Event.js';
let ActionPlan = ActionPlan_1 = class ActionPlan extends Thing {
    get creator() {
        return undefined;
    }
    get team() {
        return undefined;
    }
    get action() {
        return undefined;
    }
    get event() {
        return undefined;
    }
    get planGrowingEdge() {
        return '';
    }
    get planIntentionStatement() {
        return '';
    }
    get intendedMedal() {
        return 0;
    }
    get planTeamSupport() {
        return '';
    }
    get scheduledTime1() {
        return null;
    }
    get scheduledTime2() {
        return null;
    }
    get scheduledTime3() {
        return null;
    }
    get scheduledTime4() {
        return null;
    }
    get scheduledTime5() {
        return null;
    }
    get scheduledTime6() {
        return null;
    }
    get scheduledTime7() {
        return null;
    }
    get scheduledTimeEnd1() {
        return null;
    }
    get scheduledTimeEnd2() {
        return null;
    }
    get scheduledTimeEnd3() {
        return null;
    }
    get scheduledTimeEnd4() {
        return null;
    }
    get scheduledTimeEnd5() {
        return null;
    }
    get scheduledTimeEnd6() {
        return null;
    }
    get scheduledTimeEnd7() {
        return null;
    }
    static loadActionPlan(action) {
        return Server.call(this, 'loadActionPlan', action);
    }
    static getAllOf(creator) {
        return Server.call(this, 'getAllOf', creator);
    }
    static async cleanupAction(accounts, selectedAccount, scoreFn) {
        console.log(`cleaning up ActionPlan...`);
        // get all for all accounts in the group
        // normally will get 2 accounts with all the ActionPlans by the accounts
        const items = await Promise.all(accounts.map((userAccountData) => ActionPlan_1.getAllOf(userAccountData)));
        if (items.length >= 1) {
            // map to store highest scores by team and action
            // the reason to map the team because we need to make sure the data is not duplicated or removed when compare
            const highestScores = new Map();
            // map to store the ActionPlan by team
            const teamMap = new Map();
            // group ActionPlan items by team
            items.forEach((itemSet) => {
                itemSet.forEach((item) => {
                    var _a, _b, _c;
                    const teamId = (_a = item === null || item === void 0 ? void 0 : item.team) === null || _a === void 0 ? void 0 : _a.id;
                    const actionId = (_b = item === null || item === void 0 ? void 0 : item.action) === null || _b === void 0 ? void 0 : _b.id;
                    if (!teamId || !actionId) {
                        throw new Error(`Cannot merge ActionPlan ${item.id}: missing team or action reference`);
                    }
                    if (!teamMap.has(teamId)) {
                        teamMap.set(teamId, []);
                    }
                    (_c = teamMap.get(teamId)) === null || _c === void 0 ? void 0 : _c.push(item);
                });
            });
            teamMap.forEach((itemSet, teamId) => {
                itemSet.forEach((item) => {
                    var _a;
                    const actionId = item.action.id;
                    const eventId = ((_a = item.event) === null || _a === void 0 ? void 0 : _a.id) || '__no_event__';
                    const actionEventKey = `${actionId}\u0000${eventId}`;
                    const score = scoreFn(item);
                    // check if teamId exists in the highestScores map
                    // to make sure compare data on the same team
                    if (!highestScores.has(teamId)) {
                        highestScores.set(teamId, new Map());
                    }
                    const teamScores = highestScores.get(teamId);
                    const highestScoreItem = teamScores.get(actionEventKey);
                    const highestScore = highestScoreItem ? scoreFn(highestScoreItem) : 0;
                    // compare the same action and keep the highest score
                    if (!highestScoreItem || score > highestScore) {
                        teamScores.set(actionEventKey, item);
                        console.log('update highest score: ', item.id);
                    }
                    else {
                        console.log('skip highest score: ', item.id);
                    }
                });
            });
            // convert back the highest scores from all teams into a single array
            // example: [ActionPlanResult, ActionPlanResult, ...]
            const highestItems = Array.from(highestScores.values()).flatMap((teamScores) => Array.from(teamScores.values()));
            // connect the final account and preserve all fields
            for (const item of highestItems) {
                await ActionPlan_1.update({
                    creator: { id: selectedAccount.id },
                }).for(item);
                console.log('saving ActionPlan:', item.id, ', with account', selectedAccount.id);
            }
            // remove the other ActionPlans
            // create a Set of IDs from highestItems to compare by ID instead of reference
            const highestItemIds = new Set(highestItems.map((item) => item.id));
            // Use the original cross-account records so losers owned by a source
            // account are removed before that account is deleted.
            const allItems = items.flat();
            for (const otherItem of allItems) {
                // compare by ID, not by reference (includes() uses reference equality which fails here)
                if (!highestItemIds.has(otherItem.id)) {
                    console.log('removing ActionPlan:', otherItem.id);
                    await ActionPlan_1.delete({ id: otherItem.id });
                }
            }
            if (allItems.length === highestItems.length) {
                console.log('no ActionPlans to remove');
            }
        }
        console.log(`clean ActionPlan is done.`);
    }
    // ── Disallowed inherited properties from Thing ──────────────────────
    // ActionPlan uses only its own custom properties (planGrowingEdge, etc.)
    get name() {
        return undefined;
    }
    get alternateName() {
        return undefined;
    }
    get description() {
        return undefined;
    }
    get disambiguatingDescription() {
        return undefined;
    }
    get identifier() {
        return undefined;
    }
    get image() {
        return undefined;
    }
    get url() {
        return undefined;
    }
    get additionalType() {
        return undefined;
    }
};
ActionPlan.targetClass = irlcg.ActionPlan;
__decorate([
    objectProperty({
        path: sioc.has_creator,
        minCount: 1,
        maxCount: 1,
        description: 'Player who created this plan',
        shape: UserAccount,
    }),
    __metadata("design:type", UserAccount),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "creator", null);
__decorate([
    objectProperty({
        path: irlcg.team,
        description: 'Team context for this plan',
        shape: Team,
        minCount: 1,
        maxCount: 1,
    }),
    __metadata("design:type", Team),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "team", null);
__decorate([
    objectProperty({
        path: irlcg.action,
        shape: Action,
        minCount: 1,
        maxCount: 1,
        description: 'Action this action plan is for',
    }),
    __metadata("design:type", Action),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "action", null);
__decorate([
    objectProperty({
        path: irlcg.event,
        description: 'Event context for this action plan. Links to the Event this plan belongs to.',
        maxCount: 1,
        required: false,
        shape: Event,
    }),
    __metadata("design:type", Event),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "event", null);
__decorate([
    literalProperty({
        path: irlcg.planGrowingEdge,
        maxCount: 1,
        description: 'Personal development frontier player intends to explore',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "planGrowingEdge", null);
__decorate([
    literalProperty({
        path: irlcg.planIntentionStatement,
        maxCount: 1,
        description: 'Commitment statement of what player will accomplish',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "planIntentionStatement", null);
__decorate([
    literalProperty({
        path: irlcg.intendedMedal,
        datatype: xsd.integer,
        maxCount: 1,
        in: [1, 2, 3],
        description: 'Target achievement level (1=bronze, 2=silver, 3=gold)',
    }),
    __metadata("design:type", Number),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "intendedMedal", null);
__decorate([
    literalProperty({
        path: irlcg.planTeamSupport,
        maxCount: 1,
        description: 'Support needed from team to achieve plan',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "planTeamSupport", null);
__decorate([
    literalProperty({
        path: irlcg.scheduledTime1,
        datatype: xsd.dateTime,
        maxCount: 1,
        description: 'First scheduled time slot for action',
    }),
    __metadata("design:type", Date),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "scheduledTime1", null);
__decorate([
    literalProperty({
        path: irlcg.scheduledTime2,
        datatype: xsd.dateTime,
        maxCount: 1,
        description: 'Second scheduled time slot for action',
    }),
    __metadata("design:type", Date),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "scheduledTime2", null);
__decorate([
    literalProperty({
        path: irlcg.scheduledTime3,
        datatype: xsd.dateTime,
        maxCount: 1,
        description: 'Third scheduled time slot for action',
    }),
    __metadata("design:type", Date),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "scheduledTime3", null);
__decorate([
    literalProperty({
        path: irlcg.scheduledTime4,
        datatype: xsd.dateTime,
        maxCount: 1,
        description: 'Fourth scheduled time slot for action',
    }),
    __metadata("design:type", Date),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "scheduledTime4", null);
__decorate([
    literalProperty({
        path: irlcg.scheduledTime5,
        datatype: xsd.dateTime,
        maxCount: 1,
        description: 'Fifth scheduled time slot for action',
    }),
    __metadata("design:type", Date),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "scheduledTime5", null);
__decorate([
    literalProperty({
        path: irlcg.scheduledTime6,
        datatype: xsd.dateTime,
        maxCount: 1,
        description: 'Sixth scheduled time slot for action',
    }),
    __metadata("design:type", Date),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "scheduledTime6", null);
__decorate([
    literalProperty({
        path: irlcg.scheduledTime7,
        datatype: xsd.dateTime,
        maxCount: 1,
        description: 'Seventh scheduled time slot for action',
    }),
    __metadata("design:type", Date),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "scheduledTime7", null);
__decorate([
    literalProperty({
        path: irlcg.scheduledTimeEnd1,
        datatype: xsd.dateTime,
        maxCount: 1,
        description: 'End time for first scheduled time slot',
    }),
    __metadata("design:type", Date),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "scheduledTimeEnd1", null);
__decorate([
    literalProperty({
        path: irlcg.scheduledTimeEnd2,
        datatype: xsd.dateTime,
        maxCount: 1,
        description: 'End time for second scheduled time slot',
    }),
    __metadata("design:type", Date),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "scheduledTimeEnd2", null);
__decorate([
    literalProperty({
        path: irlcg.scheduledTimeEnd3,
        datatype: xsd.dateTime,
        maxCount: 1,
        description: 'End time for third scheduled time slot',
    }),
    __metadata("design:type", Date),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "scheduledTimeEnd3", null);
__decorate([
    literalProperty({
        path: irlcg.scheduledTimeEnd4,
        datatype: xsd.dateTime,
        maxCount: 1,
        description: 'End time for fourth scheduled time slot',
    }),
    __metadata("design:type", Date),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "scheduledTimeEnd4", null);
__decorate([
    literalProperty({
        path: irlcg.scheduledTimeEnd5,
        datatype: xsd.dateTime,
        maxCount: 1,
        description: 'End time for fifth scheduled time slot',
    }),
    __metadata("design:type", Date),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "scheduledTimeEnd5", null);
__decorate([
    literalProperty({
        path: irlcg.scheduledTimeEnd6,
        datatype: xsd.dateTime,
        maxCount: 1,
        description: 'End time for sixth scheduled time slot',
    }),
    __metadata("design:type", Date),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "scheduledTimeEnd6", null);
__decorate([
    literalProperty({
        path: irlcg.scheduledTimeEnd7,
        datatype: xsd.dateTime,
        maxCount: 1,
        description: 'End time for seventh scheduled time slot',
    }),
    __metadata("design:type", Date),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "scheduledTimeEnd7", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "name", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "alternateName", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "description", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "disambiguatingDescription", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "identifier", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "image", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "url", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionPlan.prototype, "additionalType", null);
ActionPlan = ActionPlan_1 = __decorate([
    linkedShape({
        description: "Player's planned actions for an action including goals, growing edge, schedule, and intended outcomes (plan, strategy, intentions, commitment)",
    })
], ActionPlan);
export { ActionPlan };
//# sourceMappingURL=ActionPlan.js.map