import type { UserAccountData } from '@_linked/auth/types/auth';
import type { QResult } from '@_linked/core/queries/SelectQuery';
import { Thing } from '@_linked/schema/shapes/Thing';
import { UserAccount } from '@_linked/sioc/shapes/UserAccount';
import { Action } from './Action.js';
export interface AudioHistorySaveInput {
    action: QResult<Action>;
    programKey: string;
    language: string;
    activeTrackKey?: string | null;
    currentTimeSeconds?: number;
    heardTracksJson?: string;
    clientUpdatedAt?: Date | string | null;
}
export type AudioHistoryResult = QResult<AudioHistory, {
    creator: UserAccountData;
    action: QResult<Action>;
    programKey: string;
    language: string;
    activeTrackKey?: string;
    currentTimeSeconds: number;
    heardTracksJson: string;
    updatedAt: Date;
}>;
export declare class AudioHistory extends Thing {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    get creator(): UserAccount;
    get action(): Action;
    get programKey(): string;
    get language(): string;
    get activeTrackKey(): string;
    get currentTimeSeconds(): number;
    get heardTracksJson(): string;
    get updatedAt(): Date;
    /**
     * Load the canonical history record for one action/program/language scope.
     */
    static loadAudioHistory(action: QResult<Action>, programKey: string, language: string): Promise<AudioHistoryResult>;
    /**
     * Merge a client history snapshot into the persisted record.
     */
    static saveAudioHistory(payload: AudioHistorySaveInput): Promise<AudioHistoryResult>;
    /**
     * Return all audio-history records owned by one account.
     */
    static getAllOf(creator: UserAccountData): Promise<AudioHistoryResult[]>;
}
