import { ImageObject } from '@_linked/schema/shapes/ImageObject';
import { Thing } from '@_linked/schema/shapes/Thing';
import { ShapeSet } from '@_linked/core/collections/ShapeSet';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { ActionTemplate, type ActionTemplateResult } from './ActionTemplate.js';
import { ScoreConfiguration } from './score_config/ScoreConfiguration.js';
export type TopicResult = QResult<Topic, {
    id: string;
    identifier: string;
    name: string;
    description: string;
    actionTemplates: ActionTemplateResult[];
    scoreConfiguration: QResult<ScoreConfiguration>;
    image: QResult<ImageObject, {
        contentUrl: string;
    }>;
}>;
export declare class Topic extends Thing {
    /**
     * indicates that instances of this shape need to have this rdf.type
     */
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    get scoreConfiguration(): ScoreConfiguration;
    get topicInstances(): ShapeSet<Topic>;
    get category(): string;
    get actionTemplates(): ShapeSet<ActionTemplate>;
    /**
     * Get a topic by its identifier.
     * @param identifier The identifier of the topic.
     * @returns The topic result if found, or an error object.
     */
    static getTopic(identifier: string): Promise<TopicResult | {
        error: string;
    }>;
    /**
     * Get main topics (topic1-7) excluding event and special topics.
     * @returns A list of main topics.
     */
    static getTopics(): Promise<Topic[]>;
    get alternateName(): any;
    get disambiguatingDescription(): any;
    get url(): any;
    get additionalType(): any;
}
