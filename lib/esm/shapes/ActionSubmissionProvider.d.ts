import type { UserAccountData, UserData } from '@_linked/auth/types/auth';
import type { QResult } from '@_linked/core/queries/SelectQuery';
import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { EventTeam } from './EventTeam.js';
import { Player } from './Player.js';
import { Team, type TeamWithEvents } from './Team.js';
import { type ActionsQuantityEntries, ActionSubmission, type ActionSubmissionResult, type SubmitResponse } from './ActionSubmission.js';
import { Action } from './Action.js';
/** Build account queries with the account shape configured by the host app. */
export declare const createSubmissionAccountQuery: () => import("@_linked/core/queries/QueryBuilder.js").SelectBuilder<import("@_linked/sioc/shapes/UserAccount.js").UserAccount, import("@_linked/core/queries/FieldSet.js").FieldSet<((import("@_linked/core/queries/SelectQuery").QueryPrimitive<string, import("@_linked/core/queries/SelectQuery").QShape<Player, null, "">, "givenName"> & import("@_linked/core/expressions/ExpressionMethods.js").StringExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<string>) | (import("@_linked/core/queries/SelectQuery").QueryPrimitive<string, import("@_linked/core/queries/SelectQuery").QShape<Player, null, "">, "familyName"> & import("@_linked/core/expressions/ExpressionMethods.js").StringExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<string>) | import("@_linked/core/queries/SelectQuery").QShape<import("@_linked/schema/shapes/PostalAddress.class.js").PostalAddress, import("@_linked/core/queries/SelectQuery").QShape<Player, null, "">, "address"> | import("@_linked/core/queries/FieldSet.js").FieldSet<import("@_linked/core/queries/FieldSet.js").FieldSet<(import("@_linked/core/queries/SelectQuery").QueryPrimitive<boolean, import("@_linked/core/queries/SelectQuery").QShape<import("./Event.js").Event, null, "">, "isEventMode"> & import("@_linked/core/expressions/ExpressionMethods.js").BooleanExpressionMethods & Pick<import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<boolean>, "countDistinct">)[], import("@_linked/core/queries/SelectQuery").QueryShapeSet<import("./Event.js").Event, import("@_linked/core/queries/SelectQuery").QShape<Team, null, "">, "attendsEvents">>[], import("@_linked/core/queries/SelectQuery").QueryShape<Team, import("@_linked/core/queries/SelectQuery").QShape<Player, null, "">, "currentTeam">>)[], import("@_linked/core/queries/SelectQuery").QueryShape<Player, import("@_linked/core/queries/SelectQuery").QShape<import("@_linked/sioc/shapes/UserAccount.js").UserAccount, null, "">, "accountOf">>[], ({
    accountOf: QResult<Player, {
        givenName: string;
    } & {
        id: string;
    } & {
        familyName: string;
    } & {
        address: {
            id: string;
        };
    } & {
        currentTeam: QResult<Team, {
            attendsEvents: QResult<Team, {} & {
                isEventMode: boolean;
            } & {
                id: string;
            } & {
                isEventMode: boolean;
            }>[];
        } & {
            id: string;
        }>;
    }>;
} & {
    id: string;
})[]>;
export declare class ActionSubmissionProvider extends ShapeProvider {
    shape: typeof ActionSubmission;
    /**
     * Normalize regular and event action identifiers to their action number.
     * Examples: action2, E2, EC2, ED2, PW2 all become "2".
     */
    private getActionNumber;
    /** Action 2 / Oneness gets the higher daily limit; all other actions use the default. */
    private getDailyActionQuantityLimit;
    private isUserAccountTarget;
    /**
     * Authorize acting as another player before loading or changing their data.
     * A leader may submit only for members of the team they currently lead.
     */
    private authorizeDelegatedSubmission;
    private resolveSubmissionTarget;
    /**
     * The submitted options must be the action's own options or custom options (a player's bonus
     * action). Answers the action's option ids for scoring.
     */
    checkSubmittedOptions(actionId: string, optionIds: string[]): Promise<{
        actionOptionIds: Set<string>;
    } | {
        error: string;
    }>;
    /**
     * Submit one or more action-option quantities for the signed-in player.
     *
     * Important rules enforced here:
     * - Every single submitted quantity is capped by MAX_ACTION_QUANTITY.
     * - Daily limits are scoped by user + action + current team + current event.
     * - New submissions receive startTime so future daily-limit checks can count them.
     */
    submit(action: QResult<Action>, actionsAndQuantity: ActionsQuantityEntries, overwritePreviousSubmission?: boolean, subPlayer?: UserAccountData | UserData): Promise<SubmitResponse>;
    hasFinishedGame(userAccount: UserAccountData, team: TeamWithEvents): Promise<boolean>;
    /**
     * Get all game actions for a user, optionally filtered by topic and team.
     *
     * @param user
     * @param topic
     * @param currentTeam
     * @returns
     */
    getAllOfQuery(user: UserData, action?: QResult<Action>, currentTeam?: QResult<Team | EventTeam>): Promise<ActionSubmissionResult[]>;
    getActionSubmissionByAction(action: QResult<Action>, forPlayer?: UserData): Promise<import("@_linked/auth/types/auth").EnforceSignedIn | {
        actionSubmissions: ActionSubmissionResult[];
        customActionTemplates: any[];
    }>;
}
