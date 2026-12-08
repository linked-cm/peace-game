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
import { Thing } from '@_linked/schema/shapes/Thing';
import * as irlcg from '../ontologies/irlcg.js';
import * as sioc from '@_linked/sioc/ontologies/sioc';
import { disallowProperty, literalProperty, objectProperty, } from '@_linked/core/shapes/SHACL';
import { UserAccount } from '@_linked/sioc/shapes/UserAccount';
import { Server } from '@_linked/server-utils/utils/Server';
import { Team } from './Team.js';
import { Action } from './Action.js';
import { Event } from './Event.js';
let PeaceGameDebrief = class PeaceGameDebrief extends Thing {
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
    get empowermentDebrief1() {
        return '';
    }
    get onenessDebrief1() {
        return '';
    }
    get unityDebrief1() {
        return '';
    }
    get cooperationDebrief1() {
        return '';
    }
    get abundanceDebrief1() {
        return '';
    }
    get loveDebrief1() {
        return '';
    }
    get faithDebrief1() {
        return '';
    }
    get faithDebrief2() {
        return '';
    }
    get faithDebrief3() {
        return '';
    }
    get faithDebrief4() {
        return '';
    }
    get faithDebrief5() {
        return '';
    }
    get faithDebrief6() {
        return '';
    }
    static loadPeaceGameDebrief() {
        return Server.call(this, 'loadPeaceGameDebrief');
    }
    static getAllOf(creator) {
        return Server.call(this, 'getAllOf', {
            userAccount: creator,
        });
    }
    // ── Disallowed inherited properties from Thing ──────────────────────
    // PeaceGameDebrief uses only its own custom debrief properties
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
PeaceGameDebrief.targetClass = irlcg.PeaceGameDebrief;
__decorate([
    objectProperty({
        path: sioc.has_creator,
        minCount: 1,
        maxCount: 1,
        description: 'Player who wrote the debrief for themselves.',
        shape: UserAccount,
    }),
    __metadata("design:type", UserAccount),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "creator", null);
__decorate([
    objectProperty({
        path: irlcg.team,
        shape: Team,
        minCount: 1,
        maxCount: 1,
        description: 'Team context for this debrief',
    }),
    __metadata("design:type", Team),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "team", null);
__decorate([
    objectProperty({
        path: irlcg.action,
        shape: Action,
        maxCount: 1,
        description: 'Optional primary action context. The overall Peace Game Debrief covers all actions.',
    }),
    __metadata("design:type", Action),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "action", null);
__decorate([
    objectProperty({
        path: irlcg.event,
        description: 'Event context for this peace game debrief. Links to the Event this debrief belongs to.',
        maxCount: 1,
        required: false,
        shape: Event,
    }),
    __metadata("design:type", Event),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "event", null);
__decorate([
    literalProperty({
        path: irlcg.empowermentDebrief1,
        maxCount: 1,
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "empowermentDebrief1", null);
__decorate([
    literalProperty({
        path: irlcg.onenessDebrief1,
        maxCount: 1,
        description: 'Debrief response related to oneness topic.',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "onenessDebrief1", null);
__decorate([
    literalProperty({
        path: irlcg.unityDebrief1,
        maxCount: 1,
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "unityDebrief1", null);
__decorate([
    literalProperty({
        path: irlcg.cooperationDebrief1,
        maxCount: 1,
        description: 'Debrief response related to cooperation topic.',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "cooperationDebrief1", null);
__decorate([
    literalProperty({
        path: irlcg.abundanceDebrief1,
        maxCount: 1,
        description: 'Debrief response related to abundance topic.',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "abundanceDebrief1", null);
__decorate([
    literalProperty({
        path: irlcg.loveDebrief1,
        maxCount: 1,
        description: 'Debrief response related to love topic.',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "loveDebrief1", null);
__decorate([
    literalProperty({
        path: irlcg.faithDebrief1,
        maxCount: 1,
        description: 'Debrief response related to faith topic.',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "faithDebrief1", null);
__decorate([
    literalProperty({
        path: irlcg.faithDebrief2,
        maxCount: 1,
        description: 'Debrief response related to faith topic.',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "faithDebrief2", null);
__decorate([
    literalProperty({
        path: irlcg.faithDebrief3,
        maxCount: 1,
        description: 'Debrief response related to faith topic.',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "faithDebrief3", null);
__decorate([
    literalProperty({
        path: irlcg.faithDebrief4,
        maxCount: 1,
        description: 'Debrief response related to faith topic.',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "faithDebrief4", null);
__decorate([
    literalProperty({
        path: irlcg.faithDebrief5,
        maxCount: 1,
        description: 'Debrief response related to faith topic.',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "faithDebrief5", null);
__decorate([
    literalProperty({
        path: irlcg.faithDebrief6,
        maxCount: 1,
        description: 'Debrief response related to faith topic.',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "faithDebrief6", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "name", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "alternateName", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "description", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "disambiguatingDescription", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "identifier", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "image", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "url", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], PeaceGameDebrief.prototype, "additionalType", null);
PeaceGameDebrief = __decorate([
    linkedShape({
        description: 'A comprehensive debrief covering all game actions and themes. Represents overall game reflection with creator, team, action relationships and multi-action insights. (game debrief, final review, summary)',
    })
], PeaceGameDebrief);
export { PeaceGameDebrief };
//# sourceMappingURL=PeaceGameDebrief.js.map