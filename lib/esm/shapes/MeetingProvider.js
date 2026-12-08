import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { Meeting } from './Meeting.js';
export class MeetingProvider extends ShapeProvider {
    constructor() {
        super(...arguments);
        this.shape = Meeting;
    }
    async getRemainingMeeting(additionalMeeting) {
        let remainingMeeting = (await Meeting.selectAll()).length;
        if (remainingMeeting > 8) {
            return false;
        }
        else if (additionalMeeting) {
            return true;
        }
        else {
            return true;
        }
    }
}
//# sourceMappingURL=MeetingProvider.js.map