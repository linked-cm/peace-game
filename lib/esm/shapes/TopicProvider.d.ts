import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { Topic, type TopicResult } from './Topic.js';
export declare class TopicProvider extends ShapeProvider {
    shape: typeof Topic;
    getTopic(identifier: string): Promise<TopicResult | {
        error: string;
    }>;
    /**
     * Get main topics (topic1-7) with caching
     * Excludes event and other special topics
     */
    getTopics(): Promise<any>;
}
