import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { ActionDebrief } from './ActionDebrief.js';
import { UserAccountData } from '@_linked/auth/types/auth';
import { Action } from './Action.js';
export declare class ActionDebriefProvider extends ShapeProvider {
    shape: typeof ActionDebrief;
    loadActionDebrief(action: QResult<Action>): Promise<{
        [x: string]: any;
    } | ({
        creator: {
            id: string;
        };
    } & {
        id: string;
    } & {
        team: {
            id: string;
        };
    } & {
        action: {
            id: string;
        };
    } & {
        event: {
            id: string;
        };
    } & {
        debriefplanGrowingEdge: string;
    } & {
        debriefactionsTaken: string;
    } & {
        debriefLearnings: string;
    } & {
        debriefProblems: string;
    })>;
    /**
     * get all ActionDebrief by account
     *
     * @param create
     * @returns
     */
    getAllOf(create: UserAccountData): Promise<({
        creator: {
            id: string;
        };
    } & {
        id: string;
    } & {
        team: {
            id: string;
        };
    } & {
        action: {
            id: string;
        };
    } & {
        debriefplanGrowingEdge: string;
    } & {
        debriefactionsTaken: string;
    } & {
        debriefLearnings: string;
    } & {
        debriefProblems: string;
    })[]>;
}
