import { Event } from '@_linked/schema/shapes/Event';
export declare class Meeting extends Event {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    get meetingType(): string;
    static getRemainingMeeting(additional: boolean): Promise<any>;
    get attendees(): any;
    get location(): any;
    get superEvent(): any;
    get image(): any;
    get alternateName(): any;
    get disambiguatingDescription(): any;
    get identifier(): any;
    get url(): any;
    get additionalType(): any;
}
