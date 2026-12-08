var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { literalProperty, objectProperty } from '@_linked/core/shapes/SHACL';
import { Thing } from '@_linked/schema/shapes/Thing';
import { Server } from '@_linked/server-utils/utils/Server';
import * as sioc from '@_linked/sioc/ontologies/sioc';
import { UserAccount } from '@_linked/sioc/shapes/UserAccount';
import * as xsd from '@_linked/xsd/ontologies/xsd';
import * as irlcg from '../ontologies/irlcg.js';
import { linkedShape } from '../package.js';
import { Action } from './Action.js';
let AudioHistory = class AudioHistory extends Thing {
    get creator() {
        return undefined;
    }
    get action() {
        return undefined;
    }
    get programKey() {
        return '';
    }
    get language() {
        return '';
    }
    get activeTrackKey() {
        return '';
    }
    get currentTimeSeconds() {
        return 0;
    }
    get heardTracksJson() {
        return '';
    }
    get updatedAt() {
        return undefined;
    }
    /**
     * Load the canonical history record for one action/program/language scope.
     */
    static loadAudioHistory(action, programKey, language) {
        return Server.call(this, 'loadAudioHistory', action, programKey, language);
    }
    /**
     * Merge a client history snapshot into the persisted record.
     */
    static saveAudioHistory(payload) {
        return Server.call(this, 'saveAudioHistory', payload);
    }
    /**
     * Return all audio-history records owned by one account.
     */
    static getAllOf(creator) {
        return Server.call(this, 'getAllOf', creator);
    }
};
AudioHistory.targetClass = irlcg.AudioHistory;
__decorate([
    objectProperty({
        path: sioc.has_creator,
        maxCount: 1,
        description: 'Account that owns this audio history record.',
        shape: UserAccount,
    }),
    __metadata("design:type", UserAccount),
    __metadata("design:paramtypes", [])
], AudioHistory.prototype, "creator", null);
__decorate([
    objectProperty({
        path: irlcg.action,
        shape: Action,
        maxCount: 1,
        description: 'Action this audio history belongs to.',
    }),
    __metadata("design:type", Action),
    __metadata("design:paramtypes", [])
], AudioHistory.prototype, "action", null);
__decorate([
    literalProperty({
        path: irlcg.programKey,
        maxCount: 1,
        description: 'Stable program identifier for the playlist.',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], AudioHistory.prototype, "programKey", null);
__decorate([
    literalProperty({
        path: irlcg.language,
        maxCount: 1,
        description: 'Language variant this history applies to.',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], AudioHistory.prototype, "language", null);
__decorate([
    literalProperty({
        path: irlcg.activeTrackKey,
        maxCount: 1,
        description: 'Track key to resume from.',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], AudioHistory.prototype, "activeTrackKey", null);
__decorate([
    literalProperty({
        path: irlcg.currentTimeSeconds,
        datatype: xsd.integer,
        maxCount: 1,
        description: 'Playback position in seconds for the active track.',
    }),
    __metadata("design:type", Number),
    __metadata("design:paramtypes", [])
], AudioHistory.prototype, "currentTimeSeconds", null);
__decorate([
    literalProperty({
        path: irlcg.heardTracksJson,
        maxCount: 1,
        description: 'Serialized heard-track completion map keyed by stable trackKey.',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], AudioHistory.prototype, "heardTracksJson", null);
__decorate([
    literalProperty({
        path: irlcg.updatedAt,
        datatype: xsd.dateTime,
        maxCount: 1,
        description: 'Server-authored timestamp for the last merged update.',
    }),
    __metadata("design:type", Date),
    __metadata("design:paramtypes", [])
], AudioHistory.prototype, "updatedAt", null);
AudioHistory = __decorate([
    linkedShape({
        description: 'A user-scoped audio playback history record containing resume state and heard-track flags for one action/program/language combination.',
    })
], AudioHistory);
export { AudioHistory };
//# sourceMappingURL=AudioHistory.js.map