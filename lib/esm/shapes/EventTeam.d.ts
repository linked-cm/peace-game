import { Team } from './Team.js';
import { Action } from './Action.js';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { ImageObject } from '@_linked/schema/shapes/ImageObject';
import { ShapeSet } from '@_linked/core/collections/ShapeSet';
export declare class EventTeam extends Team {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    get startDate(): Date;
    get endDate(): Date;
    get attendance(): string;
    get eventLogo(): ImageObject;
    get showPeacegameLogo(): boolean;
    get attendanceInPerson(): boolean;
    get attendanceHome(): boolean;
    get actions(): ShapeSet<Action>;
    /**
     * Get EventTeam by ID or identifier
     *
     * @param teamId ID or identifier of the event team
     * @returns EventTeam or undefined if not found
     */
    static getEventTeamById(teamId: number | string): Promise<any>;
    static getEventGameboard(teamUri: string): Promise<{
        showPeacegameLogo: boolean;
        eventLogo: QResult<ImageObject & {
            contentUrl: string;
        }> | null;
    }>;
    /**
     * Creates a new EventTeam
     *
     * @param name
     * @param subtitle
     * @param description introduction message
     * @param closingMessage
     * @param startDate
     * @param endDate
     * @param image
     * @param showPeacegameLogo
     * @param eventLogo
     * @param customIdentifier
     * @param actionIdentifiers
     * @returns
     */
    static createEventTeam(name: string, subtitle: string, description: string, closingMessage: string, startDate: Date, endDate: Date, image: {
        dataUrl: string;
        format: string;
    }, showPeacegameLogo?: boolean, eventLogo?: {
        dataUrl: string;
        format: string;
    }, customIdentifier?: string, actionIdentifiers?: string): Promise<any>;
    static getAllEventTeams(): Promise<any>;
    static isEventTeam(team: Team | EventTeam | QResult<Team>): team is EventTeam;
}
