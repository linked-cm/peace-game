var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { linkedShape } from '../package.js';
import { Team } from './Team.js';
import { Action } from './Action.js';
import * as irlcg from '../ontologies/irlcg.js';
import { literalProperty, objectProperty } from '@_linked/core/shapes/SHACL';
import * as xsd from '@_linked/xsd/ontologies/xsd';
import { Server } from '@_linked/server-utils/utils/Server';
import { ImageObject } from '@_linked/schema/shapes/ImageObject';
import { Boolean } from '@_linked/xsd/shapes/Boolean';
import { ShapeSet } from '@_linked/core/collections/ShapeSet';
let EventTeam = class EventTeam extends Team {
    get startDate() {
        return undefined;
    }
    get endDate() {
        return undefined;
    }
    get attendance() {
        return '';
    }
    get eventLogo() {
        return undefined;
    }
    get showPeacegameLogo() {
        return false;
    }
    get attendanceInPerson() {
        return false;
    }
    get attendanceHome() {
        return false;
    }
    get actions() {
        return undefined;
    }
    /**
     * Get EventTeam by ID or identifier
     *
     * @param teamId ID or identifier of the event team
     * @returns EventTeam or undefined if not found
     */
    static getEventTeamById(teamId) {
        return Server.call(this, 'getEventTeamById', teamId);
    }
    static getEventGameboard(teamUri) {
        return Server.call(this, 'getEventGameboard', teamUri);
    }
    /**
     * Creates a new EventTeam
     *
     * @param name
     * @param subtitle
     * @param description introduction message
     * @param closingMessage
     * @param startDate
     * @param endDate
     * @param image
     * @param showPeacegameLogo
     * @param eventLogo
     * @param customIdentifier
     * @param actionIdentifiers
     * @returns
     */
    static createEventTeam(name, subtitle, description, closingMessage, startDate, endDate, image, showPeacegameLogo, eventLogo, customIdentifier, actionIdentifiers) {
        return Server.call(this, 'createEventTeam', name, subtitle, description, closingMessage, startDate, endDate, image, showPeacegameLogo, eventLogo, customIdentifier, actionIdentifiers);
    }
    static getAllEventTeams() {
        return Server.call(this, 'getAllEventTeams');
    }
    static isEventTeam(team) {
        //TODO: make this better, probably with a type check
        if (!team)
            return false;
        const id = team.id || team.id;
        if (id) {
            return id.includes('event-teams');
        }
        return false;
    }
};
EventTeam.targetClass = irlcg.EventTeam;
__decorate([
    literalProperty({
        path: irlcg.startDate,
        datatype: xsd.dateTime,
        maxCount: 1,
    }),
    __metadata("design:type", Date),
    __metadata("design:paramtypes", [])
], EventTeam.prototype, "startDate", null);
__decorate([
    literalProperty({
        path: irlcg.endDate,
        maxCount: 1,
        datatype: xsd.dateTime,
    }),
    __metadata("design:type", Date),
    __metadata("design:paramtypes", [])
], EventTeam.prototype, "endDate", null);
__decorate([
    literalProperty({
        path: irlcg.attendance,
        // required: true,
        datatype: xsd.string,
        maxCount: 1,
        description: 'Indicates if this event is in person (at a physical location) or from home (online).',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], EventTeam.prototype, "attendance", null);
__decorate([
    objectProperty({
        path: irlcg.eventLogo,
        shape: ImageObject,
        maxCount: 1,
    }),
    __metadata("design:type", ImageObject),
    __metadata("design:paramtypes", [])
], EventTeam.prototype, "eventLogo", null);
__decorate([
    literalProperty({
        path: irlcg.showPeacegameLogo,
        datatype: Boolean.targetClass,
        required: false,
        maxCount: 1,
    }),
    __metadata("design:type", Boolean),
    __metadata("design:paramtypes", [])
], EventTeam.prototype, "showPeacegameLogo", null);
__decorate([
    literalProperty({
        path: irlcg.attendanceInPerson,
        datatype: Boolean.targetClass,
        required: false,
        maxCount: 1,
    }),
    __metadata("design:type", Boolean),
    __metadata("design:paramtypes", [])
], EventTeam.prototype, "attendanceInPerson", null);
__decorate([
    literalProperty({
        path: irlcg.attendanceHome,
        datatype: Boolean.targetClass,
        required: false,
        maxCount: 1,
    }),
    __metadata("design:type", Boolean),
    __metadata("design:paramtypes", [])
], EventTeam.prototype, "attendanceHome", null);
__decorate([
    objectProperty({
        path: irlcg.action,
        shape: Action,
    }),
    __metadata("design:type", ShapeSet),
    __metadata("design:paramtypes", [])
], EventTeam.prototype, "actions", null);
EventTeam = __decorate([
    linkedShape({
        description: 'A unique kind of team created for specific events with start and end dates. Represents event-based teams with attendance tracking and time-bound participation. (event, event team)',
    })
], EventTeam);
export { EventTeam };
//# sourceMappingURL=EventTeam.js.map