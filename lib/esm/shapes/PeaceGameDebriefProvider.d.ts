import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { PeaceGameDebrief, type PeaceGameDebriefResult } from './PeaceGameDebrief.js';
import { EnforceSignedIn, UserAccountData } from '@_linked/auth/types/auth';
export declare class PeaceGameDebriefProvider extends ShapeProvider {
    shape: typeof PeaceGameDebrief;
    /**
     * load the PeaceGameDebrief for the current user
     * @returns PeaceGameDebriefResult | EnforceSignedIn
     */
    loadPeaceGameDebrief(): Promise<PeaceGameDebriefResult | EnforceSignedIn | null>;
    /**
     * get all PeaceGameDebrief by user account
     *
     * @param userAccount UserAccountData
     * @returns PeaceGameDebriefResult[]
     */
    getAllOf(userAccount: UserAccountData): Promise<PeaceGameDebriefResult[]>;
}
