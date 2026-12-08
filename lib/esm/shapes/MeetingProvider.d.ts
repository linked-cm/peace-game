import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { Meeting } from './Meeting.js';
export declare class MeetingProvider extends ShapeProvider {
    shape: typeof Meeting;
    getRemainingMeeting(additionalMeeting: any): Promise<boolean>;
}
