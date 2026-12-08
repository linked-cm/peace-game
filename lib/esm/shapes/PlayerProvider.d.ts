import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import type { EnforceSignedIn, UserAccountData } from '@_linked/auth/types/auth';
import { Player } from './Player.js';
export declare class PlayerProvider extends ShapeProvider {
    shape: typeof Player;
    loadById(id: string): Promise<{
        identifier: string;
    } & {
        id: string;
    }>;
    /**
     * Get all sub-players or members for the current team user
     * @returns An array of UserAccountData for each sub-player
     */
    getSubPlayers(): Promise<UserAccountData[] | EnforceSignedIn>;
}
