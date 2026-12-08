var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Thing } from '@_linked/schema/shapes/Thing';
import { Server } from '@_linked/server-utils/utils/Server';
import { ShapeSet } from '@_linked/core/collections/ShapeSet';
import { disallowProperty, literalProperty, objectProperty, } from '@_linked/core/shapes/SHACL';
import * as irlcg from '../ontologies/irlcg.js';
import { linkedShape } from '../package.js';
import { ActionTemplate } from './ActionTemplate.js';
import { ScoreConfiguration } from './score_config/ScoreConfiguration.js';
let Topic = class Topic extends Thing {
    get scoreConfiguration() {
        return undefined;
    }
    get topicInstances() {
        return undefined;
    }
    get category() {
        return '';
    }
    get actionTemplates() {
        return undefined;
    }
    /**
     * Get a topic by its identifier.
     * @param identifier The identifier of the topic.
     * @returns The topic result if found, or an error object.
     */
    static getTopic(identifier) {
        return Server.call(this, 'getTopic', identifier);
    }
    /**
     * Get main topics (topic1-7) excluding event and special topics.
     * @returns A list of main topics.
     */
    static getTopics() {
        return Server.call(this, 'getTopics');
    }
    // ── Disallowed inherited properties from Thing ──────────────────────
    // Keep: name, description, identifier, image (used in TopicProvider queries)
    get alternateName() {
        return undefined;
    }
    get disambiguatingDescription() {
        return undefined;
    }
    get url() {
        return undefined;
    }
    get additionalType() {
        return undefined;
    }
};
/**
 * indicates that instances of this shape need to have this rdf.type
 */
Topic.targetClass = irlcg.Topic;
__decorate([
    objectProperty({
        path: irlcg.scoreConfiguration,
        shape: ScoreConfiguration,
        maxCount: 1,
        description: 'How actions are counted for this topic.',
    }),
    __metadata("design:type", ScoreConfiguration),
    __metadata("design:paramtypes", [])
], Topic.prototype, "scoreConfiguration", null);
__decorate([
    objectProperty({
        path: irlcg.hasInstance,
        shape: Topic,
    }),
    __metadata("design:type", ShapeSet),
    __metadata("design:paramtypes", [])
], Topic.prototype, "topicInstances", null);
__decorate([
    literalProperty({
        path: irlcg.category,
        maxCount: 1,
        description: 'A collection of related topics forming a broader theme.',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], Topic.prototype, "category", null);
__decorate([
    objectProperty({
        path: irlcg.actionTemplate,
        shape: ActionTemplate,
        description: 'Action templates associated with this topic.',
    }),
    __metadata("design:type", ShapeSet),
    __metadata("design:paramtypes", [])
], Topic.prototype, "actionTemplates", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Topic.prototype, "alternateName", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Topic.prototype, "disambiguatingDescription", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Topic.prototype, "url", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Topic.prototype, "additionalType", null);
Topic = __decorate([
    linkedShape({
        description: 'A game topic representing a theme or category for actions. Also called "Action". Represents topics with score configurations, categories, and action template relationships. (action, step, task)',
    })
], Topic);
export { Topic };
//# sourceMappingURL=Topic.js.map