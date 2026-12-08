import { EnforceSignedIn, UserAccountData, UserData } from '@_linked/auth/types/auth';
import { Person } from '@_linked/schema/shapes/Person';
import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { QResult } from '@_linked/core/queries/SelectQuery';
import type { EventTotals } from '../types/gameboard.js';
import { Player } from './Player.js';
import { Team } from './Team.js';
import { Topic } from './Topic.js';
import { TopicScore, type TopicScoreResult, type GameBoardTotalsResult } from './TopicScore.js';
export declare class TopicScoreProvider extends ShapeProvider {
    shape: typeof TopicScore;
    getOrCreateTopicScore(topic: QResult<Topic>, creator: UserAccountData, currentTeam: QResult<Team>): Promise<TopicScoreResult>;
    /**
     * Update the score of a TopicScore instance.
     *
     * @param topicScore
     * @param newScore
     * @param subPlayer
     */
    updateTopicScore(topicScore: TopicScore, newScore: number, subPlayer: Player): Promise<any>;
    getTotalPlayers(): any;
    /**
     * Get total actions taken by all users or for a specific team.
     *
     * @param currentTeam if provided, only count actions for that team
     * @returns total actions sum of TopicScores
     */
    getTotalActions({ currentTeam, }?: {
        currentTeam?: QResult<Team> | null;
    }): any;
    getPlayerMedalScore(): Promise<EnforceSignedIn | {
        teamMedalPlayers: Map<Person, number>;
        collectedMedal: any[];
    }>;
    /**
     * Enhanced method to get topic totals including instance scores
     * Main topics (topic1-7) should include their event topic scores (topicE2-6)
     *
     * @param topicScoreMap Map of topic string ID to base score
     * @returns Map with topics and their total scores (including instances)
     */
    private enhanceTopicTotalsWithInstances;
    /**
     * Enhanced method to get medal totals including instance medals
     * Main topics (topic1-7) should include their event topic medals (topicE2-6)
     * For medals, we take the MAXIMUM medal value, not the sum (since medals are ordinal: 1=bronze, 2=silver, 3=gold)
     *
     * @param medalMap Map of topic string ID to medal value (1=bronze, 2=silver, 3=gold)
     * @returns Map with topics and their best medals (including instances)
     */
    private enhanceMedalsWithInstances;
    getGlobalTopicTotal(): Promise<{
        globalTopicTotal: Record<string, number>;
    }>;
    getTeamTopicTotals(team: QResult<Team>): Promise<{
        teamTopicTotals: Record<string, number>;
    }>;
    /**
     * Get all TopicScores for a specific creator or UserAccount.
     *
     * @param creator
     * @returns
     */
    getAllOf(creator: UserAccountData): Promise<TopicScoreResult[]>;
    /**
     * Get all TopicScores for a specific user by UserData.
     *
     * @param user - UserData object
     * @param currentTeam - Optional team to filter by, defaults to user's current team
     * @returns TopicScore array for the user
     */
    getAllOfByUser(user: UserData, currentTeam?: QResult<Team>): Promise<({
        score: number;
    } & {
        id: string;
    } & {
        medal: number;
    } & {
        creator: {
            id: string;
        };
    } & {
        topic: {
            id: string;
        };
    } & {
        team: {
            id: string;
        };
    })[]>;
    /**
     * Get all TopicScores for multiple users in a single batch query.
     * This is much more efficient than calling getAllOfByUser multiple times.
     *
     * @param users - Array of UserData objects
     * @param currentTeam - Team to filter by
     * @returns Object with user IDs as keys and their TopicScore arrays as values
     */
    getAllOfByUsers(users: UserData[], currentTeam: QResult<Team>): Promise<Record<string, any[]>>;
    getMyTopicTotals(userAccount: UserAccountData, allTeams?: boolean): Promise<{
        myTopicTotals: Record<string, number>;
        myMedalTopic: Record<string, number>;
    }>;
    getGameBoardTotals(): Promise<GameBoardTotalsResult> | EnforceSignedIn;
    /**
     * Get event totals for a specific event team or the current user's team.
     *
     * @param eventId - Optional ID of the event team to get totals for
     * @returns Promise<EventTotals> - Object containing totalPlayer and totalActions
     */
    getEventTotals(eventId?: string): Promise<EventTotals>;
    /**
     * Get the event team either by ID or from the current user's team.
     *
     * @param eventId - Optional ID of the event team
     * @param userAccount - Current user account
     * @returns QResult<EventTeam> - The event team or null if not found
     */
    private getEventTeam;
    isAdmin(userEmail: string): boolean;
}
