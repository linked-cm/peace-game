export * from './shapes/ActionDebriefProvider.js';
export * from './shapes/AudioHistoryProvider.js';
export * from './shapes/ActionPlanProvider.js';
export * from './shapes/EventTeamProvider.js';
export * from './shapes/GameActionProvider.js';
export * from './shapes/MeetingProvider.js';
export * from './shapes/PeaceGameDebriefProvider.js';
export * from './shapes/PlayerProvider.js';
export * from './shapes/ResourceProvider.js';
export * from './shapes/TeamProvider.js';
export * from './shapes/TopicProvider.js';
export * from './shapes/TopicScoreProvider.js';
export * from './shapes/ActionSubmissionProvider.js';
export * from './shapes/ActionTotalProvider.js';
export * from './shapes/ActionProvider.js';
export * from './shapes/EventProvider.js';
import { ImageObject } from '@_linked/schema/shapes/ImageObject';
import { BackendProvider } from '@_linked/server-utils/utils/BackendProvider';
import { Player } from './shapes/Player.js';
export default class IrlcgBackend extends BackendProvider {
    uploadImage(): Promise<unknown>;
    getActionTotalImages(uri: string): Promise<{
        uri: string;
        contentUrl: string;
    }[]>;
    deleteActionTotalImage(uri: string, imageUri: string, subPlayer: Player): Promise<{
        images: import("@_linked/core/queries/SelectQuery.js").QResult<ImageObject, {
            contentUrl: string;
        }>[];
        actionTotal: any;
    }>;
}
