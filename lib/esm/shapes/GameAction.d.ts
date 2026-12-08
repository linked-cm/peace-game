import { EnforceSignedIn, UserAccountData, UserData } from '@_linked/auth/types/auth';
import { PlayAction } from '@_linked/schema/shapes/PlayAction';
import { Thing } from '@_linked/schema/shapes/Thing';
import { UserAccount } from '@_linked/sioc/shapes/UserAccount';
import { ShapeSet } from '@_linked/core/collections/ShapeSet';
import { QResult } from '@_linked/core/queries/SelectQuery';
import type { ActionTemplateResult } from './ActionTemplate.js';
import { Player } from './Player.js';
import { Team } from './Team.js';
import { Topic } from './Topic.js';
import { type TopicScoreResult } from './TopicScore.js';
export type ActionsQuantityMap = Map<ActionTemplateResult, number>;
export type GameActionResult = QResult<GameAction, {
    quantity: number;
    team: QResult<Team>;
    object: ActionTemplateResult;
    topic: QResult<Topic>;
    agent: QResult<Player>;
}>;
export type SubmitSuccessResult = {
    topicScore: TopicScoreResult;
    actions: GameActionResult[];
    justFinishedGame: boolean;
    user: UserData & {
        givenName?: string;
        familyName?: string;
    };
};
export type SubmitResponse = SubmitSuccessResult | {
    error: string;
} | EnforceSignedIn;
export declare class GameAction extends PlayAction {
    /**
     * indicates that instances of this shape need to have this rdf.type
     */
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    /**
     * instances of this shape need to have exactly one value defined for the given property
     */
    get topic(): Topic;
    get quantity(): number;
    get team(): Team;
    get object(): Thing;
    get actionStatus(): any;
    get participant(): any;
    get location(): any;
    get startTime(): any;
    get endTime(): any;
    get name(): any;
    get alternateName(): any;
    get description(): any;
    get disambiguatingDescription(): any;
    get identifier(): any;
    get image(): any;
    get url(): any;
    get additionalType(): any;
    static submit(topic: QResult<Topic>, actionsAndQuantity: ActionsQuantityMap, overwritePreviousSubmission?: boolean, subPlayer?: Player | UserData): Promise<SubmitResponse>;
    static getGameActionByTopic(topic: QResult<Topic>, player?: UserData): Promise<any>;
    static getAllOf(userAccount: UserAccount): Promise<ShapeSet<GameAction>>;
    static hasFinishedGame(userAccount: UserAccountData, team: Team | QResult<Team>): Promise<boolean>;
}
