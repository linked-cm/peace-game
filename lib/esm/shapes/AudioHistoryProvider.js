var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Auth } from '@_linked/auth/utils/auth';
import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { AudioHistory, } from './AudioHistory.js';
import { internal } from '@_linked/server-utils/utils/callable';
const PROGRAM_TRACK_KEYS = {
    'empowerment-audio': [
        'empowerment-01',
        'empowerment-02',
        'empowerment-03',
        'empowerment-04',
        'empowerment-05',
        'empowerment-06',
        'empowerment-07',
        'empowerment-08',
        'empowerment-09',
    ],
};
export class AudioHistoryProvider extends ShapeProvider {
    constructor() {
        super(...arguments);
        this.shape = AudioHistory;
    }
    /**
     * Load or create the canonical history record for the signed-in account.
     */
    async loadAudioHistory(action, programKey, language) {
        const auth = this.request.linkedAuth;
        const userAccount = auth === null || auth === void 0 ? void 0 : auth.userAccount;
        if (!auth || !userAccount) {
            return Auth.enforceSignedIn();
        }
        if (!action || !programKey || !language) {
            throw new Error('No provided action, programKey, or language.');
        }
        const records = await this.findByScope(userAccount, action, programKey, language);
        const canonical = await this.ensureCanonicalRecord(records, userAccount, action, programKey, language);
        return canonical;
    }
    /**
     * Merge a client snapshot into the canonical signed-in history record.
     */
    async saveAudioHistory(payload) {
        const auth = this.request.linkedAuth;
        const userAccount = auth === null || auth === void 0 ? void 0 : auth.userAccount;
        if (!auth || !userAccount) {
            return Auth.enforceSignedIn();
        }
        const { action, programKey, language } = payload;
        if (!action || !programKey || !language) {
            throw new Error('No provided action, programKey, or language.');
        }
        const records = await this.findByScope(userAccount, action, programKey, language);
        const canonical = await this.ensureCanonicalRecord(records, userAccount, action, programKey, language);
        const merged = this.mergeAudioHistory(canonical, payload, programKey);
        const updatedRecord = await AudioHistory.update({
            activeTrackKey: merged.activeTrackKey || null,
            currentTimeSeconds: merged.currentTimeSeconds,
            heardTracksJson: merged.heardTracksJson,
            updatedAt: merged.updatedAt,
        }).for(canonical);
        return updatedRecord;
    }
    /**
     * Return all audio-history records owned by one account.
     */
    async getAllOf(creator) {
        if (!creator) {
            return [];
        }
        return (await AudioHistory.select((a) => {
            return [
                a.creator,
                a.action,
                a.programKey,
                a.language,
                a.activeTrackKey,
                a.currentTimeSeconds,
                a.heardTracksJson,
                a.updatedAt,
            ];
        }).where((a) => a.creator.equals({ id: creator.id })));
    }
    /**
     * Find all records for one creator/action/program/language scope.
     */
    async findByScope(userAccount, action, programKey, language) {
        return (await AudioHistory.select((a) => {
            return [
                a.creator,
                a.action,
                a.programKey,
                a.language,
                a.activeTrackKey,
                a.currentTimeSeconds,
                a.heardTracksJson,
                a.updatedAt,
            ];
        }).where((a) => {
            return a.creator
                .equals({ id: userAccount.id })
                .and(a.action.equals({ id: action.id }))
                .and(a.programKey.equals(programKey))
                .and(a.language.equals(language));
        }));
    }
    /**
     * Create the scoped record when missing and collapse duplicates into one canonical item.
     */
    async ensureCanonicalRecord(records, userAccount, action, programKey, language) {
        if (records.length === 0) {
            await AudioHistory.create({
                creator: userAccount,
                action: { id: action.id },
                programKey,
                language,
                currentTimeSeconds: 0,
                heardTracksJson: '{}',
                updatedAt: new Date(),
            });
            const createdRecords = await this.findByScope(userAccount, action, programKey, language);
            return this.ensureCanonicalRecord(createdRecords, userAccount, action, programKey, language);
        }
        const sortedRecords = [...records].sort((left, right) => left.id.localeCompare(right.id));
        const canonical = sortedRecords[0];
        const duplicates = sortedRecords.slice(1);
        if (duplicates.length === 0) {
            return canonical;
        }
        const merged = duplicates.reduce((current, duplicate) => this.mergePersistedRecords(current, duplicate, canonical.programKey), {
            activeTrackKey: this.normalizeTrackKey(canonical.programKey, canonical.activeTrackKey),
            currentTimeSeconds: this.normalizeCurrentTime(canonical.currentTimeSeconds),
            heardTracksJson: canonical.heardTracksJson || '{}',
            updatedAt: canonical.updatedAt || new Date(),
        });
        const updatedCanonical = await AudioHistory.update({
            activeTrackKey: merged.activeTrackKey || null,
            currentTimeSeconds: merged.currentTimeSeconds,
            heardTracksJson: merged.heardTracksJson,
            updatedAt: merged.updatedAt,
        }).for(canonical);
        await Promise.all(duplicates.map((duplicate) => AudioHistory.delete({ id: duplicate.id })));
        return updatedCanonical;
    }
    /**
     * Merge one persisted duplicate into the canonical payload shape.
     */
    mergePersistedRecords(canonical, duplicate, programKey) {
        const mergedHeardTracks = this.mergeHeardTracks(canonical.heardTracksJson, duplicate.heardTracksJson, programKey);
        const canonicalTimestamp = this.parseDate(canonical.updatedAt);
        const duplicateTimestamp = this.parseDate(duplicate.updatedAt);
        const duplicateIsNewer = duplicateTimestamp !== null &&
            (canonicalTimestamp === null || duplicateTimestamp > canonicalTimestamp);
        return {
            activeTrackKey: duplicateIsNewer
                ? this.normalizeTrackKey(programKey, duplicate.activeTrackKey)
                : this.normalizeTrackKey(programKey, canonical.activeTrackKey),
            currentTimeSeconds: duplicateIsNewer
                ? this.normalizeCurrentTime(duplicate.currentTimeSeconds)
                : this.normalizeCurrentTime(canonical.currentTimeSeconds),
            heardTracksJson: JSON.stringify(mergedHeardTracks),
            updatedAt: canonicalTimestamp && duplicateTimestamp
                ? canonicalTimestamp > duplicateTimestamp
                    ? canonical.updatedAt
                    : duplicate.updatedAt
                : canonical.updatedAt || duplicate.updatedAt || new Date(),
        };
    }
    /**
     * Merge incoming client state into the persisted record.
     */
    mergeAudioHistory(existing, payload, programKey) {
        var _a;
        const serverTimestamp = this.parseDate(existing.updatedAt);
        const clientTimestamp = this.parseDate(payload.clientUpdatedAt);
        const clientIsNewer = clientTimestamp !== null &&
            (serverTimestamp === null || clientTimestamp > serverTimestamp);
        const mergedHeardTracks = this.mergeHeardTracks(existing.heardTracksJson, (_a = payload.heardTracksJson) !== null && _a !== void 0 ? _a : '{}', programKey);
        return {
            activeTrackKey: clientIsNewer
                ? this.normalizeTrackKey(programKey, payload.activeTrackKey)
                : this.normalizeTrackKey(programKey, existing.activeTrackKey),
            currentTimeSeconds: clientIsNewer
                ? this.normalizeCurrentTime(payload.currentTimeSeconds)
                : this.normalizeCurrentTime(existing.currentTimeSeconds),
            heardTracksJson: JSON.stringify(mergedHeardTracks),
            updatedAt: new Date(),
        };
    }
    /**
     * Merge heard-track payloads and keep the earliest valid completion time per track.
     */
    mergeHeardTracks(serverJson, incomingJson, programKey) {
        const serverMap = this.normalizeHeardTracks(programKey, serverJson);
        const incomingMap = this.normalizeHeardTracks(programKey, incomingJson);
        const mergedKeys = new Set([
            ...Object.keys(serverMap),
            ...Object.keys(incomingMap),
        ]);
        const merged = {};
        for (const trackKey of mergedKeys) {
            const serverEntry = serverMap[trackKey];
            const incomingEntry = incomingMap[trackKey];
            const serverCompletedAt = this.parseDate(serverEntry === null || serverEntry === void 0 ? void 0 : serverEntry.completedAt);
            const incomingCompletedAt = this.parseDate(incomingEntry === null || incomingEntry === void 0 ? void 0 : incomingEntry.completedAt);
            if (serverCompletedAt && incomingCompletedAt) {
                merged[trackKey] = {
                    completedAt: serverCompletedAt <= incomingCompletedAt
                        ? serverCompletedAt.toISOString()
                        : incomingCompletedAt.toISOString(),
                };
                continue;
            }
            if (serverCompletedAt) {
                merged[trackKey] = { completedAt: serverCompletedAt.toISOString() };
                continue;
            }
            if (incomingCompletedAt) {
                merged[trackKey] = { completedAt: incomingCompletedAt.toISOString() };
                continue;
            }
            if (serverEntry) {
                merged[trackKey] = serverEntry;
                continue;
            }
            if (incomingEntry) {
                merged[trackKey] = incomingEntry;
            }
        }
        return merged;
    }
    /**
     * Parse heard-track JSON and discard keys outside the known playlist.
     */
    normalizeHeardTracks(programKey, json) {
        try {
            const parsed = JSON.parse(json || '{}');
            const allowedTrackKeys = new Set(PROGRAM_TRACK_KEYS[programKey] || []);
            const normalized = {};
            for (const [trackKey, entry] of Object.entries(parsed || {})) {
                if (!allowedTrackKeys.has(trackKey)) {
                    continue;
                }
                normalized[trackKey] = entry && typeof entry === 'object' ? entry : {};
            }
            return normalized;
        }
        catch (_error) {
            return {};
        }
    }
    /**
     * Accept only track keys that belong to the requested program.
     */
    normalizeTrackKey(programKey, trackKey) {
        const allowedTrackKeys = new Set(PROGRAM_TRACK_KEYS[programKey] || []);
        return trackKey && allowedTrackKeys.has(trackKey) ? trackKey : null;
    }
    /**
     * Normalize client playback time to a safe persisted integer.
     */
    normalizeCurrentTime(currentTimeSeconds) {
        return Math.max(0, Math.floor(currentTimeSeconds !== null && currentTimeSeconds !== void 0 ? currentTimeSeconds : 0));
    }
    /**
     * Parse Date objects or ISO-like strings and reject invalid timestamps.
     */
    parseDate(value) {
        if (!value) {
            return null;
        }
        const parsed = value instanceof Date
            ? value
            : new Date(typeof value === 'string' ? value : '');
        return Number.isNaN(parsed.getTime()) ? null : parsed;
    }
}
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String, String]),
    __metadata("design:returntype", Promise)
], AudioHistoryProvider.prototype, "findByScope", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array, Object, Object, String, String]),
    __metadata("design:returntype", Promise)
], AudioHistoryProvider.prototype, "ensureCanonicalRecord", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String]),
    __metadata("design:returntype", Object)
], AudioHistoryProvider.prototype, "mergePersistedRecords", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String]),
    __metadata("design:returntype", void 0)
], AudioHistoryProvider.prototype, "mergeAudioHistory", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Object)
], AudioHistoryProvider.prototype, "mergeHeardTracks", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Object)
], AudioHistoryProvider.prototype, "normalizeHeardTracks", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], AudioHistoryProvider.prototype, "normalizeTrackKey", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], AudioHistoryProvider.prototype, "normalizeCurrentTime", null);
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AudioHistoryProvider.prototype, "parseDate", null);
//# sourceMappingURL=AudioHistoryProvider.js.map