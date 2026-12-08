var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Event } from '@_linked/schema/shapes/Event';
import * as irlcg from '../ontologies/irlcg.js';
import { disallowProperty, literalProperty, } from '@_linked/core/shapes/SHACL';
import { linkedShape } from '../package.js';
import { Server } from '@_linked/server-utils/utils/Server';
let Meeting = class Meeting extends Event {
    get meetingType() {
        return '';
    }
    static getRemainingMeeting(additional) {
        return Server.call(this, 'getRemainingMeeting', additional);
    }
    // ── Disallowed inherited properties from schema Event ─────────────
    // Keep: startDate, endDate (from Event), name, description (from Thing)
    get attendees() {
        return undefined;
    }
    get location() {
        return undefined;
    }
    get superEvent() {
        return undefined;
    }
    get image() {
        return undefined;
    }
    // ── Disallowed inherited properties from Thing ──────────────────────
    get alternateName() {
        return undefined;
    }
    get disambiguatingDescription() {
        return undefined;
    }
    get identifier() {
        return undefined;
    }
    get url() {
        return undefined;
    }
    get additionalType() {
        return undefined;
    }
};
Meeting.targetClass = irlcg.Meeting;
__decorate([
    literalProperty({
        path: irlcg.meetingType,
        maxCount: 1,
        in: ['inPerson', 'online', 'hybrid'],
        description: 'Meeting format (inPerson, online, hybrid)',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], Meeting.prototype, "meetingType", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Meeting.prototype, "attendees", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Meeting.prototype, "location", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Meeting.prototype, "superEvent", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Meeting.prototype, "image", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Meeting.prototype, "alternateName", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Meeting.prototype, "disambiguatingDescription", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Meeting.prototype, "identifier", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Meeting.prototype, "url", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Meeting.prototype, "additionalType", null);
Meeting = __decorate([
    linkedShape({
        description: 'A team meeting event. Represents scheduled gatherings with meeting type (in person or online). (gathering, session, assembly)',
    })
], Meeting);
export { Meeting };
//# sourceMappingURL=Meeting.js.map