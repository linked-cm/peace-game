var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import * as schema from '@_linked/schema/ontologies/schema';
import { PlayAction } from '@_linked/schema/shapes/PlayAction';
import { Thing } from '@_linked/schema/shapes/Thing';
import { Server } from '@_linked/server-utils/utils/Server';
import * as xsd from '@_linked/xsd/ontologies/xsd';
import { disallowProperty, literalProperty, objectProperty, } from '@_linked/core/shapes/SHACL';
import * as irlcg from '../ontologies/irlcg.js';
import { linkedShape } from '../package.js';
import { Team } from './Team.js';
import { Topic } from './Topic.js';
let GameAction = class GameAction extends PlayAction {
    /**
     * instances of this shape need to have exactly one value defined for the given property
     */
    get topic() {
        return undefined;
    }
    get quantity() {
        return 0;
    }
    get team() {
        return undefined;
    }
    get object() {
        return undefined;
    }
    // ── Disallowed inherited properties from Action ──────────────────────
    // Keep: agent (submitter), object (redefined above for action templates)
    get actionStatus() {
        return undefined;
    }
    get participant() {
        return undefined;
    }
    get location() {
        return undefined;
    }
    get startTime() {
        return undefined;
    }
    get endTime() {
        return undefined;
    }
    // ── Disallowed inherited properties from Thing ──────────────────────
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
    static submit(topic, actionsAndQuantity, overwritePreviousSubmission = false, subPlayer) {
        return Server.call(this, {
            method: 'submit',
            overwriteData: true,
        }, topic, actionsAndQuantity, overwritePreviousSubmission, subPlayer);
    }
    static getGameActionByTopic(topic, player) {
        return Server.call(this, 'getGameActionByTopic', topic, player);
    }
    static getAllOf(userAccount) {
        return Server.call(this, 'getAllOf', userAccount);
    }
    static hasFinishedGame(userAccount, team) {
        return Server.call(this, 'hasFinishedGame', userAccount, team);
    }
};
/**
 * indicates that instances of this shape need to have this rdf.type
 */
GameAction.targetClass = irlcg.GameAction;
__decorate([
    objectProperty({
        path: irlcg.topic,
        shape: Topic,
        minCount: 1,
        maxCount: 1,
        description: 'Topic/Action this action fulfills',
    }),
    __metadata("design:type", Topic),
    __metadata("design:paramtypes", [])
], GameAction.prototype, "topic", null);
__decorate([
    literalProperty({
        datatype: xsd.integer,
        path: irlcg.quantity,
        description: 'Number of action(s) completed',
        maxInclusive: 1000,
        maxCount: 1,
    }),
    __metadata("design:type", Number),
    __metadata("design:paramtypes", [])
], GameAction.prototype, "quantity", null);
__decorate([
    objectProperty({
        path: irlcg.team,
        shape: Team,
        minCount: 1,
        maxCount: 1,
        description: 'Team the user was in when they completed the action',
    }),
    __metadata("design:type", Team),
    __metadata("design:paramtypes", [])
], GameAction.prototype, "team", null);
__decorate([
    objectProperty({
        path: schema.object,
        shape: Thing,
        minCount: 1,
        maxCount: 1,
        description: 'Action template this action fulfills',
    }),
    __metadata("design:type", Thing),
    __metadata("design:paramtypes", [])
], GameAction.prototype, "object", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], GameAction.prototype, "actionStatus", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], GameAction.prototype, "participant", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], GameAction.prototype, "location", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], GameAction.prototype, "startTime", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], GameAction.prototype, "endTime", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], GameAction.prototype, "name", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], GameAction.prototype, "alternateName", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], GameAction.prototype, "description", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], GameAction.prototype, "disambiguatingDescription", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], GameAction.prototype, "identifier", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], GameAction.prototype, "image", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], GameAction.prototype, "url", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], GameAction.prototype, "additionalType", null);
GameAction = __decorate([
    linkedShape({
        description: "A player's submission of points for completing a specific action within a topic/action. Has quantity of actions, the team, and action template (using the 'object' property) relationships. (submission, score, entry)",
    })
], GameAction);
export { GameAction };
//# sourceMappingURL=GameAction.js.map