import { ImageObject } from '@_linked/schema/shapes/ImageObject';
import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { EventTeam } from './EventTeam.js';
export declare class EventTeamProvider extends ShapeProvider {
    shape: typeof EventTeam;
    /**
     * Get EventTeam by ID or identifier
     *
     * @param teamId ID or identifier of the event team
     * @returns EventTeam or undefined if not found
     */
    getEventTeamById(teamId: number | string): Promise<unknown>;
    getEventGameboard(teamId: string): Promise<{
        showPeacegameLogo: boolean;
        eventLogo: QResult<ImageObject & {
            contentUrl: string;
        }> | null;
    }>;
    createEventTeam(name: string, subtitle: string, description: string, closingMessage: string, startDate: Date, endDate: Date, image: {
        dataUrl: string;
        format: string;
    }, showPeacegameLogo?: boolean, eventLogo?: {
        dataUrl: string;
        format: string;
    }, customIdentifier?: string, actionIdentifiers?: string): Promise<import("@_linked/auth/types/auth.js").EnforceSignedIn | {
        error: string;
        user?: undefined;
        team?: undefined;
    } | {
        user: any;
        team: {
            __id: string;
            identifier: string;
            teamLeader: {
                [x: string]: any;
            };
            members: {
                added: {
                    added: never[];
                    removed: never[];
                }[];
                removed: never[];
            };
            name: string;
            alternateName: string;
            description: string;
            startDate: {
                toString: () => string;
                toDateString: () => string;
                toTimeString: () => string;
                toLocaleString: {
                    (): string;
                    (locales?: string | string[], options?: Intl.DateTimeFormatOptions): string;
                    (locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions): string;
                };
                toLocaleDateString: {
                    (): string;
                    (locales?: string | string[], options?: Intl.DateTimeFormatOptions): string;
                    (locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions): string;
                };
                toLocaleTimeString: {
                    (): string;
                    (locales?: string | string[], options?: Intl.DateTimeFormatOptions): string;
                    (locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions): string;
                };
                valueOf: () => number;
                getTime: () => number;
                getFullYear: () => number;
                getUTCFullYear: () => number;
                getMonth: () => number;
                getUTCMonth: () => number;
                getDate: () => number;
                getUTCDate: () => number;
                getDay: () => number;
                getUTCDay: () => number;
                getHours: () => number;
                getUTCHours: () => number;
                getMinutes: () => number;
                getUTCMinutes: () => number;
                getSeconds: () => number;
                getUTCSeconds: () => number;
                getMilliseconds: () => number;
                getUTCMilliseconds: () => number;
                getTimezoneOffset: () => number;
                setTime: (time: number) => number;
                setMilliseconds: (ms: number) => number;
                setUTCMilliseconds: (ms: number) => number;
                setSeconds: (sec: number, ms?: number) => number;
                setUTCSeconds: (sec: number, ms?: number) => number;
                setMinutes: (min: number, sec?: number, ms?: number) => number;
                setUTCMinutes: (min: number, sec?: number, ms?: number) => number;
                setHours: (hours: number, min?: number, sec?: number, ms?: number) => number;
                setUTCHours: (hours: number, min?: number, sec?: number, ms?: number) => number;
                setDate: (date: number) => number;
                setUTCDate: (date: number) => number;
                setMonth: (month: number, date?: number) => number;
                setUTCMonth: (month: number, date?: number) => number;
                setFullYear: (year: number, month?: number, date?: number) => number;
                setUTCFullYear: (year: number, month?: number, date?: number) => number;
                toUTCString: () => string;
                toISOString: () => string;
                toJSON: (key?: any) => string;
                [Symbol.toPrimitive]: {
                    (hint: "default"): string;
                    (hint: "string"): string;
                    (hint: "number"): number;
                    (hint: string): string | number;
                };
            };
            endDate: {
                toString: () => string;
                toDateString: () => string;
                toTimeString: () => string;
                toLocaleString: {
                    (): string;
                    (locales?: string | string[], options?: Intl.DateTimeFormatOptions): string;
                    (locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions): string;
                };
                toLocaleDateString: {
                    (): string;
                    (locales?: string | string[], options?: Intl.DateTimeFormatOptions): string;
                    (locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions): string;
                };
                toLocaleTimeString: {
                    (): string;
                    (locales?: string | string[], options?: Intl.DateTimeFormatOptions): string;
                    (locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions): string;
                };
                valueOf: () => number;
                getTime: () => number;
                getFullYear: () => number;
                getUTCFullYear: () => number;
                getMonth: () => number;
                getUTCMonth: () => number;
                getDate: () => number;
                getUTCDate: () => number;
                getDay: () => number;
                getUTCDay: () => number;
                getHours: () => number;
                getUTCHours: () => number;
                getMinutes: () => number;
                getUTCMinutes: () => number;
                getSeconds: () => number;
                getUTCSeconds: () => number;
                getMilliseconds: () => number;
                getUTCMilliseconds: () => number;
                getTimezoneOffset: () => number;
                setTime: (time: number) => number;
                setMilliseconds: (ms: number) => number;
                setUTCMilliseconds: (ms: number) => number;
                setSeconds: (sec: number, ms?: number) => number;
                setUTCSeconds: (sec: number, ms?: number) => number;
                setMinutes: (min: number, sec?: number, ms?: number) => number;
                setUTCMinutes: (min: number, sec?: number, ms?: number) => number;
                setHours: (hours: number, min?: number, sec?: number, ms?: number) => number;
                setUTCHours: (hours: number, min?: number, sec?: number, ms?: number) => number;
                setDate: (date: number) => number;
                setUTCDate: (date: number) => number;
                setMonth: (month: number, date?: number) => number;
                setUTCMonth: (month: number, date?: number) => number;
                setFullYear: (year: number, month?: number, date?: number) => number;
                setUTCFullYear: (year: number, month?: number, date?: number) => number;
                toUTCString: () => string;
                toISOString: () => string;
                toJSON: (key?: any) => string;
                [Symbol.toPrimitive]: {
                    (hint: "default"): string;
                    (hint: "string"): string;
                    (hint: "number"): number;
                    (hint: string): string | number;
                };
            };
            showPeacegameLogo: boolean;
            image: {
                [x: string]: any;
            };
            eventLogo: {
                [x: string]: any;
            };
            actions: {
                added: {
                    [x: string]: any;
                }[];
                removed: never[];
            };
            id: string;
        };
        error?: undefined;
    }>;
    /**
     * Upload image currently for event team
     *
     * @param imageData
     * @param teamName
     * @param imageType
     * @returns
     */
    private processImage;
    getAllEventTeams(): any;
}
