import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { ImageObject } from '@_linked/schema/shapes/ImageObject';
import { Event } from './Event.js';
export declare class EventProvider extends ShapeProvider {
    shape: typeof Event;
    /**
     * Get a single Event by ID or identifier.
     * Searches by both identifier and internal ID to find matching events.
     *
     * @param eventId - ID or identifier of the event (number or string)
     * @returns Event with full details (identifier, name, description, dates, actions, image, eventLogo) or undefined if not found
     */
    getOne(eventId: number | string): Promise<{
        identifier: string;
    } & {
        id: string;
    } & {
        name: string;
    } & {
        alternateName: string;
    } & {
        description: string;
    } & {
        startDate: Date;
    } & {
        endDate: Date;
    } & {
        actions: QResult<Event, {} & {
            name: string;
        } & {
            id: string;
        } & {
            identifier: string;
        }>[];
    } & {
        image: QResult<ImageObject, {
            contentUrl: string;
        } & {
            id: string;
        }>;
    } & {
        eventLogo: QResult<ImageObject, {
            contentUrl: string;
        } & {
            id: string;
        }>;
    } & {
        showPeacegameLogo: boolean;
    } & {
        showPeacegameLogo: boolean;
    } & {
        pinned: boolean;
    } & {
        pinned: boolean;
    } & {
        purpleTheme: boolean;
    } & {
        purpleTheme: boolean;
    } & {
        route: string;
    }>;
    /**
     * Get gameboard configuration for a specific event.
     * Retrieves the event logo and peacegame logo display settings.
     *
     * @param eventId - The event ID (URI string)
     * @returns Object containing showPeacegameLogo flag and eventLogo image, or defaults if event not found
     */
    findGameboard(eventId: string): Promise<{
        showPeacegameLogo: boolean;
        eventLogo: QResult<ImageObject & {
            contentUrl: string;
        }> | null;
    }>;
    /**
     * Get all events (no date filtering).
     *
     * @returns Array of all events with id, identifier, name, description, and image
     */
    getAll(): Promise<{
        identifier: string;
        id: string;
        name: string;
        description: string;
        image: QResult<ImageObject, {
            contentUrl: string;
        } & {
            id: string;
        }>;
        defaultTeam: QResult<import("./Team.js").Team, {
            identifier: string;
        } & {
            id: string;
        }>;
        startDate: Date;
        endDate: Date;
        pinned: boolean;
        purpleTheme: boolean;
        route: string;
    }[]>;
    /**
     * Get active events only.
     * Returns only events that have both startDate and endDate and are currently active
     * (start date <= today <= end date). Events without dates are excluded.
     * Results are read fresh so admin pin/theme changes appear immediately.
     *
     * @returns Array of active events with id, identifier, name, description, and image
     */
    getActive(): Promise<{
        identifier: string;
        id: string;
        name: string;
        description: string;
        image: QResult<ImageObject, {
            contentUrl: string;
        } & {
            id: string;
        }>;
        defaultTeam: QResult<import("./Team.js").Team, {
            identifier: string;
        } & {
            id: string;
        }>;
        startDate: Date;
        endDate: Date;
        pinned: boolean;
        purpleTheme: boolean;
        route: string;
    }[]>;
    private fetchEventsForList;
}
