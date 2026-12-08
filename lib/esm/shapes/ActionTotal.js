var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var ActionTotal_1;
import { ImageObject } from '@_linked/schema/shapes/ImageObject';
import { Server } from '@_linked/server-utils/utils/Server';
import * as sioc from '@_linked/sioc/ontologies/sioc';
import { UserAccount } from '@_linked/sioc/shapes/UserAccount';
import * as xsd from '@_linked/xsd/ontologies/xsd';
import { ShapeSet } from '@_linked/core/collections/ShapeSet';
import { Shape } from '@_linked/core/shapes/Shape';
import { literalProperty, objectProperty } from '@_linked/core/shapes/SHACL';
import * as irlcg from '../ontologies/irlcg.js';
import { linkedShape } from '../package.js';
import { Team } from './Team.js';
import { Action } from './Action.js';
import { Event } from './Event.js';
let ActionTotal = ActionTotal_1 = class ActionTotal extends Shape {
    get creator() {
        return undefined;
    }
    get action() {
        return undefined;
    }
    //store the team
    get team() {
        return undefined;
    }
    get event() {
        return undefined;
    }
    get medal() {
        return 0;
    }
    get score() {
        return 0;
    }
    get images() {
        return undefined;
    }
    static getOrCreateFor(action, creator, // | UserData | Player,
    currentTeam, event) {
        return Server.call(this, 'getOrCreateActionTotal', action, creator, currentTeam, event);
    }
    static getGameBoardTotals() {
        return Server.call(this, 'getGameBoardTotals');
    }
    static getEventTotals(eventUri) {
        return Server.call(this, 'getEventTotals', eventUri);
    }
    static getMyActionTotals(userAccount, allTeams = false) {
        return Server.call(this, 'getMyActionTotals', userAccount, allTeams);
    }
    static getAllOf(creator) {
        return Server.call(this, 'getAllOf', creator);
    }
    static getAllOfByUser(user, currentTeam) {
        return Server.call(this, 'getAllOfByUser', user, currentTeam);
    }
    static getAllOfByUsers(users, currentTeam) {
        return Server.call(this, 'getAllOfByUsers', users, currentTeam);
    }
    static async cleanupActionTotal(accounts, selectedAccount) {
        console.log('cleaning up ActionTotal...');
        // get all for all accounts in the group
        // normally will get 2 accounts with all the ActionTotals by the accounts
        const items = await Promise.all(accounts.map((userAccountData) => {
            return ActionTotal_1.getAllOf(userAccountData);
        }));
        if (items.length >= 1) {
            // map to store highest scores by team and topic
            // the reason to map the team because we need to make sure the data is not duplicated or removed when compare
            const highestScores = new Map();
            // map to store the ActionTotal by team
            const teamMap = new Map();
            // group ActionTotal items by team
            items.forEach((itemSet) => {
                itemSet.forEach((item) => {
                    var _a, _b, _c;
                    const teamId = (_a = item === null || item === void 0 ? void 0 : item.team) === null || _a === void 0 ? void 0 : _a.id;
                    const actionId = (_b = item === null || item === void 0 ? void 0 : item.action) === null || _b === void 0 ? void 0 : _b.id;
                    if (!teamId || !actionId) {
                        throw new Error(`Cannot merge ActionTotal ${item.id}: missing team or action reference`);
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
                    const action = item.action;
                    const score = item.score;
                    const eventId = ((_a = item.event) === null || _a === void 0 ? void 0 : _a.id) || '__no_event__';
                    const actionEventKey = `${action.id}\u0000${eventId}`;
                    // check if teamId exists in the highestScores map
                    // to make sure compare data on the same team
                    if (!highestScores.has(teamId)) {
                        highestScores.set(teamId, new Map());
                    }
                    const teamScores = highestScores.get(teamId);
                    const highestScoreItem = teamScores.get(actionEventKey);
                    const highestScore = (highestScoreItem === null || highestScoreItem === void 0 ? void 0 : highestScoreItem.score) || 0;
                    // compare the same topic and keep the highest score
                    if (!highestScoreItem || score > highestScore) {
                        item.score = score;
                        teamScores.set(actionEventKey, item);
                        console.log('update highest score: ', item.id);
                    }
                    else {
                        console.log('skip highest score: ', item.id);
                    }
                });
            });
            // convert back the highest scores from all teams into a single array
            // example: [ActionTotalResult, ActionTotalResult, ...]
            const highestItems = Array.from(highestScores.values()).flatMap((teamScores) => Array.from(teamScores.values()));
            // set the creator to the selected account
            for (const item of highestItems) {
                // item.creator = selectedAccount;
                await ActionTotal_1.update({
                    creator: { id: selectedAccount.id },
                }).for(item);
                console.log('saving ActionTotal:', item.id, ', with account', selectedAccount.id);
            }
            // remove the other TopicScores
            // create a Set of IDs from highestItems to compare by ID instead of reference
            const highestItemIds = new Set(highestItems.map((item) => item.id));
            // Use the original cross-account records so losers owned by a source
            // account are removed before that account is deleted.
            const allItems = items.flat();
            for (const otherItem of allItems) {
                // compare by ID, not by reference (includes() uses reference equality which fails here)
                if (!highestItemIds.has(otherItem.id)) {
                    console.log('removing ActionTotal:', otherItem.id);
                    await ActionTotal_1.delete({ id: otherItem.id });
                }
            }
            if (allItems.length === highestItems.length) {
                console.log('no ActionTotals to remove');
            }
        }
        console.log('cleaned up ActionTotal is done');
    }
};
ActionTotal.targetClass = irlcg.ActionTotal;
__decorate([
    objectProperty({
        path: sioc.has_creator,
        minCount: 1,
        maxCount: 1,
        description: 'Player who this action count belongs to.',
        shape: UserAccount,
    }),
    __metadata("design:type", UserAccount),
    __metadata("design:paramtypes", [])
], ActionTotal.prototype, "creator", null);
__decorate([
    objectProperty({
        path: irlcg.action,
        shape: Action,
        minCount: 1,
        maxCount: 1,
        description: 'Action this score is associated with.',
    }),
    __metadata("design:type", Action),
    __metadata("design:paramtypes", [])
], ActionTotal.prototype, "action", null);
__decorate([
    objectProperty({
        path: irlcg.team,
        description: 'Team context for this action total.',
        minCount: 1,
        maxCount: 1,
        shape: Team,
    }),
    __metadata("design:type", Team),
    __metadata("design:paramtypes", [])
], ActionTotal.prototype, "team", null);
__decorate([
    objectProperty({
        path: irlcg.event,
        description: 'Event context for this action total. Links to the Event this score belongs to.',
        maxCount: 1,
        required: false,
        shape: Event,
    }),
    __metadata("design:type", Event),
    __metadata("design:paramtypes", [])
], ActionTotal.prototype, "event", null);
__decorate([
    literalProperty({
        path: irlcg.medal,
        datatype: xsd.integer,
        minInclusive: 1,
        maxInclusive: 3,
        maxCount: 1,
        in: [1, 2, 3],
        description: 'The type of medal (1= Bronze, 2= Silver, 3= Gold).',
    })
    /**
     * The type of medal (enums).
     * 1= Bronze
     * 2= Silver
     * 3= Gold
     */
    ,
    __metadata("design:type", Number),
    __metadata("design:paramtypes", [])
], ActionTotal.prototype, "medal", null);
__decorate([
    literalProperty({
        path: irlcg.score,
        datatype: xsd.integer,
        maxCount: 1,
        description: 'The total action count for the topic. Can be recalculated by looking at all the individual GameActions of the user for this topic',
    })
    /**
     * The total score for the topic. Can be recalculated by looking at all the individual GameActions of the user for this topic
     */
    ,
    __metadata("design:type", Number),
    __metadata("design:paramtypes", [])
], ActionTotal.prototype, "score", null);
__decorate([
    objectProperty({
        path: irlcg.hasImage,
        required: false,
        shape: ImageObject,
    }),
    __metadata("design:type", ShapeSet),
    __metadata("design:paramtypes", [])
], ActionTotal.prototype, "images", null);
ActionTotal = ActionTotal_1 = __decorate([
    linkedShape({
        description: "A player's total count of actions for a topic & team. Links to UserAccount, not the Player itself. Has team relationships, medal achievements and optional uploaded images for this topic. (score, points, achievement)",
    })
], ActionTotal);
export { ActionTotal };
//# sourceMappingURL=ActionTotal.js.map