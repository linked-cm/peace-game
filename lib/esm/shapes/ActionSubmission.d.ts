import { EnforceSignedIn, UserAccountData, UserData } from '@_linked/auth/types/auth';
import { PlayAction } from '@_linked/schema/shapes/PlayAction';
import { UserAccount } from '@_linked/sioc/shapes/UserAccount';
import { ShapeSet } from '@_linked/core/collections/ShapeSet';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { Player } from './Player.js';
import { Team } from './Team.js';
import { ActionOption, type ActionOptionResult } from './ActionOption.js';
import { Action } from './Action.js';
import type { ActionTotalResult } from './ActionTotal.js';
import { Event } from './Event.js';
/**
 * Copy from `GameAction.ts` because we plan to refactor `GameAction` to `ActionSubmission`
 */
export type ActionsQuantityMap = Map<ActionOptionResult, number>;
export type ActionsQuantityEntries = Array<[
    option: QResult<ActionOption>,
    quantity: number
]>;
export type ActionSubmissionResult = QResult<ActionSubmission, {
    quantity: number;
    team: QResult<Team>;
    option: ActionOptionResult;
    action: QResult<Action>;
    agent: QResult<Player>;
    event?: QResult<Event>;
}>;
export type SubmitSuccessResult = {
    actionTotal: ActionTotalResult;
    actions: ActionSubmissionResult[];
    justFinishedGame: boolean;
    user: UserData & {
        givenName?: string;
        familyName?: string;
    };
};
export type SubmitResponse = SubmitSuccessResult | {
    error: string;
} | EnforceSignedIn;
export declare class ActionSubmission extends PlayAction {
    /**
     * indicates that instances of this shape need to have this rdf.type
     */
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    /**
     * instances of this shape need to have exactly one value defined for the given property
     */
    get action(): Action;
    get quantity(): number;
    get team(): Team;
    get option(): ActionOption;
    get event(): Event;
    static submit(action: QResult<Action>, actionsAndQuantity: ActionsQuantityMap, overwritePreviousSubmission?: boolean, subPlayer?: UserAccountData | Player | UserData): Promise<SubmitResponse>;
    static getActionSubmissionByAction(action: QResult<Action>, player?: UserData): Promise<any>;
    static getAllOf(userAccount: UserAccount): Promise<ShapeSet<ActionSubmission>>;
    static hasFinishedGame(userAccount: UserAccountData, team: Team | QResult<Team>): Promise<boolean>;
}
