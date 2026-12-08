import { UserAccountData, UserData } from '@_linked/auth/types/auth';
import { Person } from '@_linked/schema/shapes/Person';
import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { EventTeam } from './EventTeam.js';
import { type ActionsQuantityMap, GameAction, type GameActionResult, type SubmitResponse } from './GameAction.js';
import { Team, type TeamWithEvents } from './Team.js';
import { Topic } from './Topic.js';
export declare class GameActionProvider extends ShapeProvider {
    shape: typeof GameAction;
    submit(topic: QResult<Topic>, actionsAndQuantity: ActionsQuantityMap, overwritePreviousSubmission?: boolean, subPlayer?: UserData): Promise<SubmitResponse>;
    hasFinishedGame(userAccount: UserAccountData, team: TeamWithEvents): Promise<boolean>;
    /**
     * Get all game actions for a user, optionally filtered by topic and team.
     *
     * @param user
     * @param topic
     * @param currentTeam
     * @returns
     */
    getAllOfQuery(user: UserData, topic?: QResult<Topic>, currentTeam?: QResult<Team | EventTeam>): Promise<GameActionResult[]>;
    getAllOf(user: Person): Promise<({
        topic: {
            id: string;
        };
    } & {
        id: string;
    } & {
        agent: {
            id: string;
        };
    } & {
        team: {
            id: string;
        };
    } & {
        quantity: number;
    })[]>;
    getGameActionByTopic(topic: QResult<Topic>, forPlayer?: UserData): Promise<import("@_linked/auth/types/auth").EnforceSignedIn | {
        gameActions: GameActionResult[];
        customActionTemplates: any[];
    }>;
}
