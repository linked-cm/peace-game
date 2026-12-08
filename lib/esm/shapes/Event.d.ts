import { Action, type ActionResult } from './Action.js';
import { ImageObject } from '@_linked/schema/shapes/ImageObject';
import { ShapeSet } from '@_linked/core/collections/ShapeSet';
import { Event as SchemaEvent } from '@_linked/schema/shapes/Event';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { type Team } from './Team.js';
export type ImageObjectResult = QResult<ImageObject, {
    contentUrl: string;
}>;
export type EventResult = QResult<SchemaEvent, {
    identifier: string;
    name: string;
    actions: ActionResult[];
    description?: string;
    alternateName?: string;
    startDate?: Date;
    endDate?: Date;
    image: ImageObjectResult | null;
    disambiguatingDescription?: string;
    showPeacegameLogo?: boolean;
    isEventMode?: boolean;
    allowTeamSelection?: boolean;
    pinned?: boolean;
    purpleTheme?: boolean;
    route?: string;
    eventLogo?: ImageObjectResult | null;
    defaultTeam?: (QResult<Team> & {
        identifier?: string;
    }) | null;
}>;
export declare class Event extends SchemaEvent {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    get attendance(): string;
    get eventLogo(): ImageObject;
    get showPeacegameLogo(): boolean;
    get attendanceInPerson(): boolean;
    get attendanceHome(): boolean;
    get isEventMode(): boolean;
    get allowTeamSelection(): boolean;
    get pinned(): boolean;
    get purpleTheme(): boolean;
    get route(): string;
    get actions(): ShapeSet<Action>;
    get defaultTeam(): Team;
    /**
     * Get Event by ID or identifier
     *
     * @param eventId ID or identifier of the event
     * @returns Event or undefined if not found
     */
    static getOne(eventId: number | string): Promise<any>;
    static findGameboard(eventId: string): Promise<{
        showPeacegameLogo: boolean;
        eventLogo: ImageObjectResult | null;
    }>;
    /**
     * Get all events (no date filtering).
     *
     * @returns Promise resolving to array of all events with id, identifier, name, description, and image
     */
    static getAll(): Promise<EventResult[] | null>;
    /**
     * Get active events only.
     * Returns only events that have both startDate and endDate and are currently active
     * (start date <= today <= end date). Events without dates are excluded.
     *
     * @returns Promise resolving to array of active events with id, identifier, name, description, and image
     */
    static getActive(): Promise<EventResult[] | null>;
}
