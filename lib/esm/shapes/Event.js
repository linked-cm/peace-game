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
import { Action } from './Action.js';
import * as irlcg from '../ontologies/irlcg.js';
import { literalProperty, objectProperty } from '@_linked/core/shapes/SHACL';
import * as xsd from '@_linked/xsd/ontologies/xsd';
import { ImageObject } from '@_linked/schema/shapes/ImageObject';
import { Organization } from '@_linked/schema/shapes/Organization';
import { Boolean } from '@_linked/xsd/shapes/Boolean';
import { ShapeSet } from '@_linked/core/collections/ShapeSet';
import { Event as SchemaEvent } from '@_linked/schema/shapes/Event';
import { Server } from '@_linked/server-utils/utils/Server';
let Event = class Event extends SchemaEvent {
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
    get isEventMode() {
        return false;
    }
    get allowTeamSelection() {
        return false;
    }
    get pinned() {
        return false;
    }
    get purpleTheme() {
        return false;
    }
    get route() {
        return '';
    }
    get actions() {
        return undefined;
    }
    get defaultTeam() {
        return undefined;
    }
    /**
     * Get Event by ID or identifier
     *
     * @param eventId ID or identifier of the event
     * @returns Event or undefined if not found
     */
    static getOne(eventId) {
        return Server.call(this, 'getOne', eventId);
    }
    static findGameboard(eventId) {
        return Server.call(this, 'findGameboard', eventId);
    }
    /**
     * Get all events (no date filtering).
     *
     * @returns Promise resolving to array of all events with id, identifier, name, description, and image
     */
    static getAll() {
        return Server.call(this, 'getAll');
    }
    /**
     * Get active events only.
     * Returns only events that have both startDate and endDate and are currently active
     * (start date <= today <= end date). Events without dates are excluded.
     *
     * @returns Promise resolving to array of active events with id, identifier, name, description, and image
     */
    static getActive() {
        return Server.call(this, 'getActive');
    }
};
Event.targetClass = irlcg.Event;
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
], Event.prototype, "attendance", null);
__decorate([
    objectProperty({
        path: irlcg.eventLogo,
        shape: ImageObject,
        maxCount: 1,
    }),
    __metadata("design:type", ImageObject),
    __metadata("design:paramtypes", [])
], Event.prototype, "eventLogo", null);
__decorate([
    literalProperty({
        path: irlcg.showPeacegameLogo,
        datatype: Boolean.targetClass,
        required: false,
        maxCount: 1,
    }),
    __metadata("design:type", Boolean),
    __metadata("design:paramtypes", [])
], Event.prototype, "showPeacegameLogo", null);
__decorate([
    literalProperty({
        path: irlcg.attendanceInPerson,
        datatype: Boolean.targetClass,
        required: false,
        maxCount: 1,
    }),
    __metadata("design:type", Boolean),
    __metadata("design:paramtypes", [])
], Event.prototype, "attendanceInPerson", null);
__decorate([
    literalProperty({
        path: irlcg.attendanceHome,
        datatype: Boolean.targetClass,
        required: false,
        maxCount: 1,
    }),
    __metadata("design:type", Boolean),
    __metadata("design:paramtypes", [])
], Event.prototype, "attendanceHome", null);
__decorate([
    literalProperty({
        path: irlcg.isEventMode,
        datatype: Boolean.targetClass,
        required: false,
        maxCount: 1,
        description: 'Event mode: true = simplified menu, event totals, event gameboard; false = full menu, regular totals.',
    }),
    __metadata("design:type", Boolean),
    __metadata("design:paramtypes", [])
], Event.prototype, "isEventMode", null);
__decorate([
    literalProperty({
        path: irlcg.allowTeamSelection,
        datatype: Boolean.targetClass,
        required: false,
        maxCount: 1,
        description: 'Controls whether event registration can show a team selector. When enabled, signup may choose the default team or another team already associated with the event.',
    }),
    __metadata("design:type", Boolean),
    __metadata("design:paramtypes", [])
], Event.prototype, "allowTeamSelection", null);
__decorate([
    literalProperty({
        path: irlcg.pinned,
        datatype: Boolean.targetClass,
        required: false,
        maxCount: 1,
        description: 'Pins this event to the top of quick-event lists.',
    }),
    __metadata("design:type", Boolean),
    __metadata("design:paramtypes", [])
], Event.prototype, "pinned", null);
__decorate([
    literalProperty({
        path: irlcg.purpleTheme,
        datatype: Boolean.targetClass,
        required: false,
        maxCount: 1,
        description: 'Uses the purple featured-event card theme.',
    }),
    __metadata("design:type", Boolean),
    __metadata("design:paramtypes", [])
], Event.prototype, "purpleTheme", null);
__decorate([
    literalProperty({
        path: irlcg.route,
        datatype: xsd.string,
        required: false,
        maxCount: 1,
        description: 'Optional application route opened by this event card instead of registration.',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], Event.prototype, "route", null);
__decorate([
    objectProperty({
        path: irlcg.action,
        shape: Action,
    }),
    __metadata("design:type", ShapeSet),
    __metadata("design:paramtypes", [])
], Event.prototype, "actions", null);
__decorate([
    objectProperty({
        path: irlcg.defaultTeam,
        shape: Organization,
        class: irlcg.Team,
        maxCount: 1,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [])
], Event.prototype, "defaultTeam", null);
Event = __decorate([
    linkedShape({
        description: 'A unique kind of team created for specific events with start and end dates. Represents event-based teams with attendance tracking and time-bound participation. (event, event team)',
    })
], Event);
export { Event };
//# sourceMappingURL=Event.js.map