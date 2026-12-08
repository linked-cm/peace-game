import type { UserAccountData } from '@_linked/auth/types/auth';
import type { QResult } from '@_linked/core/queries/SelectQuery';
import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { AudioHistory, AudioHistoryResult, AudioHistorySaveInput } from './AudioHistory.js';
import { Action } from './Action.js';
export declare class AudioHistoryProvider extends ShapeProvider {
    shape: typeof AudioHistory;
    /**
     * Load or create the canonical history record for the signed-in account.
     */
    loadAudioHistory(action: QResult<Action>, programKey: string, language: string): Promise<AudioHistoryResult>;
    /**
     * Merge a client snapshot into the canonical signed-in history record.
     */
    saveAudioHistory(payload: AudioHistorySaveInput): Promise<AudioHistoryResult>;
    /**
     * Return all audio-history records owned by one account.
     */
    getAllOf(creator: UserAccountData): Promise<AudioHistoryResult[]>;
    /**
     * Find all records for one creator/action/program/language scope.
     */
    private findByScope;
    /**
     * Create the scoped record when missing and collapse duplicates into one canonical item.
     */
    private ensureCanonicalRecord;
    /**
     * Merge one persisted duplicate into the canonical payload shape.
     */
    private mergePersistedRecords;
    /**
     * Merge incoming client state into the persisted record.
     */
    private mergeAudioHistory;
    /**
     * Merge heard-track payloads and keep the earliest valid completion time per track.
     */
    private mergeHeardTracks;
    /**
     * Parse heard-track JSON and discard keys outside the known playlist.
     */
    private normalizeHeardTracks;
    /**
     * Accept only track keys that belong to the requested program.
     */
    private normalizeTrackKey;
    /**
     * Normalize client playback time to a safe persisted integer.
     */
    private normalizeCurrentTime;
    /**
     * Parse Date objects or ISO-like strings and reject invalid timestamps.
     */
    private parseDate;
}
