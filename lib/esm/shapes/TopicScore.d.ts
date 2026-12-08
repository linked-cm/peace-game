import { UserAccountData, UserData } from '@_linked/auth/types/auth';
import { ImageObject } from '@_linked/schema/shapes/ImageObject';
import { UserAccount } from '@_linked/sioc/shapes/UserAccount';
import { ShapeSet } from '@_linked/core/collections/ShapeSet';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { Shape } from '@_linked/core/shapes/Shape';
import type { EventTotals } from '../types/gameboard.js';
import { Player } from './Player.js';
import { Team } from './Team.js';
import { Topic } from './Topic.js';
export type TopicScoreResult = QResult<TopicScore, {
    creator: UserAccountData;
    topic: QResult<Topic>;
    team: QResult<Team>;
    medal: number;
    score: number;
    images?: QResult<ImageObject, {
        contentUrl: string;
    }>[] | null;
}>;
export type GameBoardTotalsResult = {
    totalPlayer: number;
    totalActions: number;
    myTopicTotals: {
        myTopicTotals: Record<string, number>;
        myMedalTopic: Record<string, number>;
    };
    teamTopicTotals: {
        teamTopicTotals: Record<string, number>;
    };
    globalTopicTotal: {
        globalTopicTotal: Record<string, number>;
    };
};
export declare class TopicScore extends Shape {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    get creator(): UserAccount;
    get topic(): Topic;
    get team(): Team;
    get medal(): number;
    get score(): number;
    get images(): ShapeSet<ImageObject>;
    static getOrCreateFor(topic: QResult<Topic>, creator: UserAccountData, // | UserData | Player,
    currentTeam: QResult<Team>): Promise<TopicScoreResult>;
    static updateTopicScore(topicScore: TopicScore, newScore: number, subPlayer: Player): Promise<TopicScore>;
    static getGameBoardTotals(): Promise<GameBoardTotalsResult>;
    static getEventTotals(eventUri?: string): Promise<EventTotals>;
    static getMyTopicTotals(userAccount: QResult<UserAccount>, allTeams?: boolean): Promise<{
        myTopicTotals: Record<string, number>;
        myMedalTopic: Record<string, number>;
    }>;
    static getAllOf(creator: UserAccountData): Promise<TopicScoreResult[]>;
    static getAllOfByUser(user: UserData, currentTeam?: QResult<Team>): Promise<TopicScore[]>;
    static getAllOfByUsers(users: UserData[], currentTeam: QResult<Team>): Promise<Record<string, TopicScore[]>>;
    static getPlayerMedalScore(): Promise<TopicScore>;
    static cleanupTopicScore(accounts: UserAccountData[], selectedAccount: UserAccountData): Promise<void>;
}
