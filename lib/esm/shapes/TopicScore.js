var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var TopicScore_1;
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
import { Topic } from './Topic.js';
let TopicScore = TopicScore_1 = class TopicScore extends Shape {
    get creator() {
        return undefined;
    }
    get topic() {
        return undefined;
    }
    //store the team
    get team() {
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
    static getOrCreateFor(topic, creator, // | UserData | Player,
    currentTeam) {
        return Server.call(this, 'getOrCreateTopicScore', topic, creator, currentTeam);
    }
    static updateTopicScore(topicScore, newScore, subPlayer) {
        return Server.call(this, 'updateTopicScore', topicScore, newScore, subPlayer);
    }
    static getGameBoardTotals() {
        return Server.call(this, 'getGameBoardTotals');
    }
    static getEventTotals(eventUri) {
        return Server.call(this, 'getEventTotals', eventUri);
    }
    static getMyTopicTotals(userAccount, allTeams = false) {
        return Server.call(this, 'getMyTopicTotals', userAccount, allTeams);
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
    static getPlayerMedalScore() {
        return Server.call(this, 'getPlayerMedalScore');
    }
    static async cleanupTopicScore(accounts, selectedAccount) {
        console.log('cleaning up TopicScore...');
        console.log('Accounts to check:', accounts.map((a) => { var _a; return ({ accountId: a.id, userId: (_a = a.accountOf) === null || _a === void 0 ? void 0 : _a.id }); }));
        // get all TopicScores
        try {
            const allTopicScores = await TopicScore_1.select((ts) => [
                ts.score,
                ts.medal,
                ts.creator,
                ts.topic.select((t) => [t.identifier]),
                ts.team.select((t) => [t.identifier]),
            ]);
            console.log(`📊 Total TopicScores in database: ${allTopicScores.length}`);
            // show TopicScores that might be related to these accounts
            const relevantScores = allTopicScores.filter((ts) => {
                var _a;
                const creatorId = String(((_a = ts.creator) === null || _a === void 0 ? void 0 : _a.id) || '');
                return accounts.some((acc) => { var _a; return creatorId === acc.id || creatorId === ((_a = acc.accountOf) === null || _a === void 0 ? void 0 : _a.id); });
            });
            if (relevantScores.length > 0) {
                console.log(`⚠️  Found ${relevantScores.length} TopicScores related to these accounts:`, relevantScores.map((ts) => {
                    var _a, _b, _c;
                    return ({
                        id: ts.id,
                        score: ts.score,
                        medal: ts.medal,
                        topic: (_a = ts.topic) === null || _a === void 0 ? void 0 : _a.identifier,
                        team: (_b = ts.team) === null || _b === void 0 ? void 0 : _b.identifier,
                        creator: String(((_c = ts.creator) === null || _c === void 0 ? void 0 : _c.id) || ''),
                    });
                }));
            }
        }
        catch (e) {
            console.log('Could not query all TopicScores:', (e === null || e === void 0 ? void 0 : e.message) || e);
        }
        // get all for all accounts in the group
        // NOTE: We use direct select query instead of getAllOf() because getAllOf()
        // has a bug and doesn't return all results. The direct query works correctly.
        const items = await Promise.all(accounts.map((userAccountData) => {
            return TopicScore_1.getAllOf(userAccountData);
        }));
        if (items.length >= 1) {
            // map to store highest scores by team and topic
            // the reason to map the team because we need to make sure the data is not duplicated or removed when compare
            const highestScores = new Map();
            // map to store the TopicScore by team
            const teamMap = new Map();
            // group TopicScore items by team
            items.forEach((itemSet) => {
                itemSet.forEach((item) => {
                    var _a, _b;
                    const teamId = (_a = item === null || item === void 0 ? void 0 : item.team) === null || _a === void 0 ? void 0 : _a.id;
                    if (teamId) {
                        if (!teamMap.has(teamId)) {
                            teamMap.set(teamId, []);
                        }
                        (_b = teamMap.get(teamId)) === null || _b === void 0 ? void 0 : _b.push(item);
                    }
                });
            });
            teamMap.forEach((itemSet, teamId) => {
                itemSet.forEach((item) => {
                    const topic = item.topic;
                    const score = item.score;
                    // skip items with null topic references (broken data)
                    // NOTE: some TopicScore records have null topic references due to data integrity issues.
                    // these records cannot be properly compared or merged, so we skip them.
                    if (!topic || !topic.id) {
                        console.warn(`Skipping TopicScore ${item.id} with null topic reference in team ${teamId}`);
                        return;
                    }
                    // check if teamId exists in the highestScores map
                    // to make sure compare data on the same team
                    if (!highestScores.has(teamId)) {
                        highestScores.set(teamId, new Map());
                    }
                    const teamScores = highestScores.get(teamId);
                    const highestScoreItem = teamScores.get(topic.id);
                    const highestScore = (highestScoreItem === null || highestScoreItem === void 0 ? void 0 : highestScoreItem.score) || 0;
                    // compare the same topic and keep the highest score
                    if (!highestScoreItem || score > highestScore) {
                        item.score = score;
                        teamScores.set(topic.id, item);
                        console.log('update highest score: ', item.id);
                    }
                    else {
                        console.log('skip highest score: ', item.id);
                    }
                });
            });
            // convert back the highest scores from all teams into a single array
            // example: [TopicScoreResult, TopicScoreResult, ...]
            const highestItems = Array.from(highestScores.values()).flatMap((teamScores) => Array.from(teamScores.values()));
            // set the creator to the selected account
            for (const item of highestItems) {
                // item.creator = selectedAccount;
                await TopicScore_1.update({
                    creator: selectedAccount,
                }).for(item);
                console.log('saving TopicScore:', item.id, ', with account', selectedAccount.id);
            }
            // remove the other TopicScores
            // create a Set of IDs from highestItems to compare by ID instead of reference
            const highestItemIds = new Set(highestItems.map((item) => item.id));
            const allItems = await TopicScore_1.getAllOf(selectedAccount);
            for (const otherItem of allItems) {
                // compare by ID, not by reference (includes() uses reference equality which fails here)
                if (!highestItemIds.has(otherItem.id)) {
                    console.log('removing TopicScore:', otherItem.id);
                    await TopicScore_1.delete(otherItem);
                }
            }
            if (allItems.length > 0) {
                console.log('no TopicScores to remove');
            }
        }
        console.log('cleaned up TopicScore is done');
    }
};
TopicScore.targetClass = irlcg.TopicScore;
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
], TopicScore.prototype, "creator", null);
__decorate([
    objectProperty({
        path: irlcg.topic,
        shape: Topic,
        minCount: 1,
        maxCount: 1,
        description: 'Topic this score is associated with.',
    }),
    __metadata("design:type", Topic),
    __metadata("design:paramtypes", [])
], TopicScore.prototype, "topic", null);
__decorate([
    objectProperty({
        path: irlcg.team,
        description: 'Team context for this topic score.',
        minCount: 1,
        maxCount: 1,
        shape: Team,
    }),
    __metadata("design:type", Team),
    __metadata("design:paramtypes", [])
], TopicScore.prototype, "team", null);
__decorate([
    literalProperty({
        path: irlcg.medal,
        datatype: xsd.integer,
        minInclusive: 1,
        maxExclusive: 3,
        maxCount: 1,
        in: [
            1, // Bronze
            2, // Silver
            3, // Gold
        ],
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
], TopicScore.prototype, "medal", null);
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
], TopicScore.prototype, "score", null);
__decorate([
    objectProperty({
        path: irlcg.hasImage,
        required: false,
        shape: ImageObject,
    }),
    __metadata("design:type", ShapeSet),
    __metadata("design:paramtypes", [])
], TopicScore.prototype, "images", null);
TopicScore = TopicScore_1 = __decorate([
    linkedShape({
        description: "A player's total count of actions for a topic & team. Links to UserAccount, not the Player itself. Has team relationships, medal achievements and optional uploaded images for this topic. (score, points, achievement)",
    })
], TopicScore);
export { TopicScore };
//# sourceMappingURL=TopicScore.js.map