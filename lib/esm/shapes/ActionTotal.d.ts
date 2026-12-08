import { UserAccountData, UserData } from '@_linked/auth/types/auth';
import { ImageObject } from '@_linked/schema/shapes/ImageObject';
import { UserAccount } from '@_linked/sioc/shapes/UserAccount';
import { ShapeSet } from '@_linked/core/collections/ShapeSet';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { Shape } from '@_linked/core/shapes/Shape';
import type { EventTotals } from '../types/gameboard.js';
import { Team } from './Team.js';
import { Action } from './Action.js';
import { Event } from './Event.js';
/**
 * Copy from `TopicScore` because we plan to refactor TopicScore to ActionTotal
 */
export type ActionTotalResult = QResult<ActionTotal, {
    creator: UserAccountData;
    action: QResult<Action>;
    team: QResult<Team>;
    event?: QResult<Event>;
    medal: number;
    score: number;
    images?: QResult<ImageObject, {
        contentUrl: string;
    }>[] | null;
}>;
export type GameBoardTotalsResult = {
    totalPlayer: number;
    totalActions: number;
    myActionTotals: {
        myActionTotals: Record<string, number>;
        myMedalAction: Record<string, number>;
    };
    teamActionTotals: {
        teamActionTotals: Record<string, number>;
    };
    globalActionTotal: {
        globalActionTotal: Record<string, number>;
    };
};
export declare class ActionTotal extends Shape {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    get creator(): UserAccount;
    get action(): Action;
    get team(): Team;
    get event(): Event;
    get medal(): number;
    get score(): number;
    get images(): ShapeSet<ImageObject>;
    static getOrCreateFor(action: QResult<Action>, creator: UserAccountData, // | UserData | Player,
    currentTeam: QResult<Team>, event?: {
        id: string;
    }): Promise<ActionTotalResult>;
    static getGameBoardTotals(): Promise<GameBoardTotalsResult>;
    static getEventTotals(eventUri?: string): Promise<EventTotals>;
    static getMyActionTotals(userAccount: QResult<UserAccount>, allTeams?: boolean): Promise<{
        myActionTotals: Record<string, number>;
        myMedalAction: Record<string, number>;
    }>;
    static getAllOf(creator: UserAccountData): Promise<ActionTotalResult[]>;
    static getAllOfByUser(user: UserData, currentTeam?: QResult<Team>): Promise<ActionTotal[]>;
    static getAllOfByUsers(users: UserData[], currentTeam: QResult<Team>): Promise<Record<string, ActionTotal[]>>;
    static cleanupActionTotal(accounts: UserAccountData[], selectedAccount: UserAccountData): Promise<void>;
}
