var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { PlayAction } from '@_linked/schema/shapes/PlayAction';
import { Server } from '@_linked/server-utils/utils/Server';
import * as xsd from '@_linked/xsd/ontologies/xsd';
import { literalProperty, objectProperty, } from '@_linked/core/shapes/SHACL';
import * as irlcg from '../ontologies/irlcg.js';
import { linkedShape } from '../package.js';
import { Team } from './Team.js';
import { ActionOption } from './ActionOption.js';
import { Action } from './Action.js';
import { Event } from './Event.js';
let ActionSubmission = class ActionSubmission extends PlayAction {
    /**
     * instances of this shape need to have exactly one value defined for the given property
     */
    get action() {
        return undefined;
    }
    get quantity() {
        return 0;
    }
    get team() {
        return undefined;
    }
    get option() {
        return undefined;
    }
    get event() {
        return undefined;
    }
    static submit(action, actionsAndQuantity, overwritePreviousSubmission = false, subPlayer) {
        const entries = Array.from(actionsAndQuantity, ([option, quantity]) => [{ id: option.id }, quantity]);
        return Server.call(this, {
            method: 'submit',
            overwriteData: true,
        }, action, entries, overwritePreviousSubmission, subPlayer);
    }
    static getActionSubmissionByAction(action, player) {
        return Server.call(this, 'getActionSubmissionByAction', action, player);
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
ActionSubmission.targetClass = irlcg.ActionSubmission;
__decorate([
    objectProperty({
        path: irlcg.action,
        shape: Action,
        minCount: 1,
        maxCount: 1,
        description: 'Action this action fulfills',
    }),
    __metadata("design:type", Action),
    __metadata("design:paramtypes", [])
], ActionSubmission.prototype, "action", null);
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
], ActionSubmission.prototype, "quantity", null);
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
], ActionSubmission.prototype, "team", null);
__decorate([
    objectProperty({
        path: irlcg.option,
        shape: ActionOption,
        minCount: 1,
        maxCount: 1,
        description: 'Action option this action fulfills',
    }),
    __metadata("design:type", ActionOption),
    __metadata("design:paramtypes", [])
], ActionSubmission.prototype, "option", null);
__decorate([
    objectProperty({
        path: irlcg.event,
        description: 'Event context for this action submission. Links to the Event this submission belongs to.',
        maxCount: 1,
        required: false,
        shape: Event,
    }),
    __metadata("design:type", Event),
    __metadata("design:paramtypes", [])
], ActionSubmission.prototype, "event", null);
ActionSubmission = __decorate([
    linkedShape({
        description: "A player's submission of points for completing a specific action within a topic/action. Has quantity of actions, the team, and action template (using the 'object' property) relationships. (submission, score, entry)",
    })
], ActionSubmission);
export { ActionSubmission };
//# sourceMappingURL=ActionSubmission.js.map