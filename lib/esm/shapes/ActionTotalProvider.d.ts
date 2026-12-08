import { EnforceSignedIn, UserAccountData, UserData } from '@_linked/auth/types/auth';
import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { QResult } from '@_linked/core/queries/SelectQuery';
import type { EventTotals } from '../types/gameboard.js';
import { Team } from './Team.js';
import type { GameBoardTotalsResult } from './TopicScore.js';
import { ActionTotal, type ActionTotalResult } from './ActionTotal.js';
import { Action } from './Action.js';
export declare class ActionTotalProvider extends ShapeProvider {
    shape: typeof ActionTotal;
    getOrCreateActionTotal(action: QResult<Action>, creator: UserAccountData, currentTeam: QResult<Team>, event?: {
        id: string;
    }): Promise<ActionTotalResult>;
    getTotalPlayers(): any;
    /**
     * Get total actions taken by all users or for a specific team.
     *
     * @param currentTeam if provided, only count actions for that team
     * @returns total actions sum of ActionTotals
     */
    getTotalActions({ currentTeam, }?: {
        currentTeam?: QResult<Team> | null;
    }): any;
    /**
     * Enhanced method to get action totals including instance scores
     * Main actions (action1-7) should include their event action scores (actionE2-6)
     *
     * @param actionTotalMap Map of action string ID to base score
     * @returns Map with actions and their total scores (including instances)
     */
    private enhanceActionTotalsWithInstances;
    /**
     * Enhanced method to get medal totals including instance medals
     * Main actions (action1-7) should include their event action medals (actionE2-6)
     * For medals, we take the MAXIMUM medal value, not the sum (since medals are ordinal: 1=bronze, 2=silver, 3=gold)
     *
     * @param medalMap Map of action string ID to medal value (1=bronze, 2=silver, 3=gold)
     * @returns Map with actions and their best medals (including instances)
     */
    private enhanceMedalsWithInstances;
    getGlobalActionTotal(): Promise<{
        globalActionTotal: Record<string, number>;
    }>;
    getTeamActionTotals(team: QResult<Team>, eventId?: string): Promise<{
        teamActionTotals: Record<string, number>;
    }>;
    /**
     * Get all ActionTotals for a specific creator or UserAccount.
     *
     * @param creator
     * @returns
     */
    getAllOf(creator: UserAccountData): Promise<ActionTotalResult[]>;
    /**
     * Get all ActionTotals for a specific user by UserData.
     *
     * @param user - UserData object
     * @param currentTeam - Optional team to filter by, defaults to user's current team
     * @returns ActionTotal array for the user
     */
    getAllOfByUser(user: UserData, currentTeam?: QResult<Team>): Promise<({
        team: {
            id: string;
        };
    } & {
        id: string;
    } & {
        score: number;
    } & {
        action: {
            id: string;
        };
    } & {
        creator: {
            id: string;
        };
    } & {
        medal: number;
    })[]>;
    /**
     * Get all ActionTotals for multiple users in a single batch query.
     * This is much more efficient than calling getAllOfByUser multiple times.
     *
     * @param users - Array of UserData objects
     * @param currentTeam - Team to filter by
     * @returns Object with user IDs as keys and their ActionTotal arrays as values
     */
    getAllOfByUsers(users: UserData[], currentTeam: QResult<Team>): Promise<Record<string, any[]>>;
    getMyActionTotals(userAccount: UserAccountData, allTeams?: boolean): Promise<{
        myActionTotals: Record<string, number>;
        myMedalAction: Record<string, number>;
    }>;
    getGameBoardTotals(): Promise<GameBoardTotalsResult> | EnforceSignedIn;
    /**
     * Get event totals for a specific team or the current user's team.
     * Uses the new Team structure with attendsEvents.
     *
     * @param teamId - Optional ID of the team to get totals for. If not provided, uses current user's team.
     * @returns Promise<EventTotals> - Object containing totalPlayer and totalActions
     */
    getEventTotals(teamId?: string): Promise<EventTotals>;
    isAdmin(userEmail: string): boolean;
}
