import { UserAccountData } from '@_linked/auth/types/auth';
import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { ActionPlan } from './ActionPlan.js';
import { Action } from './Action.js';
export declare class ActionPlanProvider extends ShapeProvider {
    shape: typeof ActionPlan;
    loadActionPlan(action: QResult<Action>): Promise<{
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
        intendedMedal: number;
    } & {
        planGrowingEdge: string;
    } & {
        planIntentionStatement: string;
    } & {
        scheduledTime1: Date;
    } & {
        scheduledTime2: Date;
    } & {
        scheduledTime3: Date;
    } & {
        scheduledTime4: Date;
    } & {
        scheduledTime5: Date;
    } & {
        scheduledTime6: Date;
    } & {
        scheduledTime7: Date;
    } & {
        scheduledTimeEnd1: Date;
    } & {
        scheduledTimeEnd2: Date;
    } & {
        scheduledTimeEnd3: Date;
    } & {
        scheduledTimeEnd4: Date;
    } & {
        scheduledTimeEnd5: Date;
    } & {
        scheduledTimeEnd6: Date;
    } & {
        scheduledTimeEnd7: Date;
    } & {
        planTeamSupport: string;
    } & {
        event: {
            id: string;
        };
    })>;
    /**
     * get all ActionPlan by account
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
        intendedMedal: number;
    } & {
        planGrowingEdge: string;
    } & {
        planIntentionStatement: string;
    } & {
        scheduledTime1: Date;
    } & {
        scheduledTime2: Date;
    } & {
        scheduledTime3: Date;
    } & {
        scheduledTime4: Date;
    } & {
        scheduledTime5: Date;
    } & {
        scheduledTime6: Date;
    } & {
        scheduledTime7: Date;
    } & {
        scheduledTimeEnd1: Date;
    } & {
        scheduledTimeEnd2: Date;
    } & {
        scheduledTimeEnd3: Date;
    } & {
        scheduledTimeEnd4: Date;
    } & {
        scheduledTimeEnd5: Date;
    } & {
        scheduledTimeEnd6: Date;
    } & {
        scheduledTimeEnd7: Date;
    } & {
        planTeamSupport: string;
    } & {
        event: {
            id: string;
        };
    })[]>;
}
