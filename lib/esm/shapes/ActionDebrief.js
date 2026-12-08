var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var ActionDebrief_1;
import { Thing } from '@_linked/schema/shapes/Thing';
import { Server } from '@_linked/server-utils/utils/Server';
import * as sioc from '@_linked/sioc/ontologies/sioc';
import { UserAccount } from '@_linked/sioc/shapes/UserAccount';
import { disallowProperty, literalProperty, objectProperty, } from '@_linked/core/shapes/SHACL';
import * as irlcg from '../ontologies/irlcg.js';
import { linkedShape } from '../package.js';
import { Team } from './Team.js';
import { Action } from './Action.js';
import { Event } from './Event.js';
let ActionDebrief = ActionDebrief_1 = class ActionDebrief extends Thing {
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
    get debriefplanGrowingEdge() {
        return '';
    }
    get debriefactionsTaken() {
        return '';
    }
    get debriefDescription() {
        return '';
    }
    get debriefLearnings() {
        return '';
    }
    get debriefProblems() {
        return '';
    }
    static loadActionDebrief(action) {
        return Server.call(this, 'loadActionDebrief', action);
    }
    static getAllOf(creator) {
        return Server.call(this, 'getAllOf', creator);
    }
    static async cleanupAction(accounts, selectedAccount, scoreFn) {
        console.log(`cleaning up ActionDebrief...`);
        // get all for all accounts in the group
        // normally will get 2 accounts with all the ActionDebriefs by the accounts
        const items = await Promise.all(accounts.map((userAccountData) => {
            return ActionDebrief_1.getAllOf(userAccountData);
        }));
        if (items.length >= 1) {
            // map to store highest scores by team and action
            // the reason to map the team because we need to make sure the data is not duplicated or removed when compare
            const highestScores = new Map();
            // map to store the ActionTotal by team
            const teamMap = new Map();
            // group ActionDebrief items by team
            items.forEach((itemSet) => {
                itemSet.forEach((item) => {
                    var _a, _b, _c;
                    const teamId = (_a = item === null || item === void 0 ? void 0 : item.team) === null || _a === void 0 ? void 0 : _a.id;
                    const actionId = (_b = item === null || item === void 0 ? void 0 : item.action) === null || _b === void 0 ? void 0 : _b.id;
                    if (!teamId || !actionId) {
                        throw new Error(`Cannot merge ActionDebrief ${item.id}: missing team or action reference`);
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
            // example: [ActionDebriefResult, ActionDebriefResult, ...]
            const highestItems = Array.from(highestScores.values()).flatMap((teamScores) => Array.from(teamScores.values()));
            // connect the final account and preserve all fields
            for (const item of highestItems) {
                await ActionDebrief_1.update({
                    creator: { id: selectedAccount.id },
                }).for(item);
                console.log('saving ActionDebrief:', item.id, ', with account', selectedAccount.id);
            }
            // remove the other ActionDebriefs
            // create a Set of IDs from highestItems to compare by ID instead of reference
            const highestItemIds = new Set(highestItems.map((item) => item.id));
            // Delete losers from the original cross-account result set. Re-querying
            // only the selected account misses losing records still owned by a
            // source account, which would become orphaned when that account is removed.
            const allItems = items.flat();
            for (const otherItem of allItems) {
                // compare by ID, not by reference (includes() uses reference equality which fails here)
                if (!highestItemIds.has(otherItem.id)) {
                    console.log('removing ActionDebrief:', otherItem.id);
                    await ActionDebrief_1.delete({ id: otherItem.id });
                }
            }
            if (allItems.length === highestItems.length) {
                console.log('no ActionDebriefs to remove');
            }
        }
        console.log(`clean ActionDebrief is done.`);
    }
    // ── Disallowed inherited properties from Thing ──────────────────────
    // ActionDebrief uses only its own custom debrief properties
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
ActionDebrief.targetClass = irlcg.ActionDebrief;
__decorate([
    objectProperty({
        path: sioc.has_creator,
        description: 'Player who authored this reflection',
        shape: UserAccount,
        minCount: 1,
        maxCount: 1,
    }),
    __metadata("design:type", UserAccount),
    __metadata("design:paramtypes", [])
], ActionDebrief.prototype, "creator", null);
__decorate([
    objectProperty({
        path: irlcg.team,
        description: 'Team context for this debrief',
        shape: Team,
        minCount: 1,
        maxCount: 1,
    }),
    __metadata("design:type", Team),
    __metadata("design:paramtypes", [])
], ActionDebrief.prototype, "team", null);
__decorate([
    objectProperty({
        path: irlcg.action,
        shape: Action,
        minCount: 1,
        maxCount: 1,
        description: 'Action being reflected upon (Subject, Action)',
    }),
    __metadata("design:type", Action),
    __metadata("design:paramtypes", [])
], ActionDebrief.prototype, "action", null);
__decorate([
    objectProperty({
        path: irlcg.event,
        description: 'Event context for this action debrief. Links to the Event this debrief belongs to.',
        maxCount: 1,
        required: false,
        shape: Event,
    }),
    __metadata("design:type", Event),
    __metadata("design:paramtypes", [])
], ActionDebrief.prototype, "event", null);
__decorate([
    literalProperty({
        path: irlcg.debriefplanGrowingEdge,
        maxCount: 1,
        description: 'Personal development frontier where player is actively evolving and pushing boundaries',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], ActionDebrief.prototype, "debriefplanGrowingEdge", null);
__decorate([
    literalProperty({
        path: irlcg.debriefactionsTaken,
        maxCount: 1,
        description: 'Specific actions completed during this activity',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], ActionDebrief.prototype, "debriefactionsTaken", null);
__decorate([
    literalProperty({
        path: irlcg.debriefDescription,
        maxCount: 1,
        description: 'Overview summary of the experience',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], ActionDebrief.prototype, "debriefDescription", null);
__decorate([
    literalProperty({
        path: irlcg.debriefLearnings,
        maxCount: 1,
        description: 'Key insights and knowledge gained from experience',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], ActionDebrief.prototype, "debriefLearnings", null);
__decorate([
    literalProperty({
        path: irlcg.debriefProblems,
        maxCount: 1,
        description: 'Obstacles, difficulties, or challenges encountered',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], ActionDebrief.prototype, "debriefProblems", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionDebrief.prototype, "name", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionDebrief.prototype, "alternateName", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionDebrief.prototype, "description", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionDebrief.prototype, "disambiguatingDescription", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionDebrief.prototype, "identifier", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionDebrief.prototype, "image", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionDebrief.prototype, "url", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionDebrief.prototype, "additionalType", null);
ActionDebrief = ActionDebrief_1 = __decorate([
    linkedShape({
        description: 'Player reflection capturing lessons learned, challenges faced, and personal growth areas from game activities (debrief, reflection, review, assessment)',
    })
], ActionDebrief);
export { ActionDebrief };
//# sourceMappingURL=ActionDebrief.js.map