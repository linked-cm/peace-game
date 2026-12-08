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
import * as xsd from '@_linked/xsd/ontologies/xsd';
import { Boolean } from '@_linked/xsd/shapes/Boolean';
import { XSDDate } from '@_linked/xsd/shapes/XSDDate';
import { ShapeSet } from '@_linked/core/collections/ShapeSet';
import { disallowProperty, literalProperty, objectProperty, } from '@_linked/core/shapes/SHACL';
import * as irlcg from '../ontologies/irlcg.js';
import { linkedShape } from '../package.js';
import { Resource } from './Resource.js';
let ActionTemplate = class ActionTemplate extends Thing {
    /**
     * instances of this shape need to have exactly one value defined for the given property
     */
    get estimatedTimeMin() {
        return 0;
    }
    get estimatedTimeMax() {
        return 0;
    }
    get priority() {
        return false;
    }
    get cycleDuration() {
        return 0;
    }
    get cycleSetTime() {
        return undefined;
    }
    get timeDescription() {
        return '';
    }
    get estimatedCost() {
        return 0;
    }
    get estimatedCo2Reduction() {
        return 0;
    }
    get materials() {
        return undefined;
    }
    get resources() {
        return undefined;
    }
    // @objectProperty({
    //   path: irlcg.steps,
    //   shape: StepSet,
    // })
    // get steps(): ShapeSet<StepSet> {
    //   return StepSet.getSetOf(this.getAll(irlcg.steps));
    // }
    get points() {
        return 0;
    }
    get isBonus() {
        return false;
    }
    get isCustom() {
        return false;
    }
    // ── Disallowed inherited properties from Thing ──────────────────────
    // Keep: name, description, identifier, image (used in UI and queries)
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
ActionTemplate.targetClass = irlcg.ActionTemplate;
__decorate([
    literalProperty({
        path: irlcg.estimatedTimeMin,
        datatype: xsd.duration,
        maxCount: 1,
        description: 'Estimated time to complete an action in minutes',
    }),
    __metadata("design:type", Number),
    __metadata("design:paramtypes", [])
], ActionTemplate.prototype, "estimatedTimeMin", null);
__decorate([
    literalProperty({
        path: irlcg.estimatedTimeMax,
        datatype: xsd.duration,
        maxCount: 1,
        description: 'Estimated maximum time to complete an action in minutes',
    }),
    __metadata("design:type", Number),
    __metadata("design:paramtypes", [])
], ActionTemplate.prototype, "estimatedTimeMax", null);
__decorate([
    literalProperty({
        path: irlcg.priority,
        datatype: Boolean.targetClass,
        maxCount: 1,
        description: 'High priority action flag',
    }),
    __metadata("design:type", Boolean),
    __metadata("design:paramtypes", [])
], ActionTemplate.prototype, "priority", null);
__decorate([
    literalProperty({
        path: irlcg.cycleDuration,
        datatype: xsd.duration,
        maxCount: 1,
        description: 'Recurring cycle length in days',
    }),
    __metadata("design:type", Number),
    __metadata("design:paramtypes", [])
], ActionTemplate.prototype, "cycleDuration", null);
__decorate([
    literalProperty({
        path: irlcg.cycleSetTime,
        description: 'When recurring cycle was established',
    }),
    __metadata("design:type", XSDDate),
    __metadata("design:paramtypes", [])
], ActionTemplate.prototype, "cycleSetTime", null);
__decorate([
    literalProperty({
        path: irlcg.timeDescription,
        datatype: xsd.string,
        description: 'Human-readable time requirements explanation',
    }),
    __metadata("design:type", String),
    __metadata("design:paramtypes", [])
], ActionTemplate.prototype, "timeDescription", null);
__decorate([
    literalProperty({
        path: irlcg.estimatedCost,
        datatype: xsd.integer,
        description: 'Expected monetary cost in dollars',
    }),
    __metadata("design:type", Number),
    __metadata("design:paramtypes", [])
], ActionTemplate.prototype, "estimatedCost", null);
__decorate([
    literalProperty({
        path: irlcg.estimatedCo2Reduction,
        datatype: xsd.integer,
        description: 'CO2 reduction in kg',
    }),
    __metadata("design:type", Number),
    __metadata("design:paramtypes", [])
], ActionTemplate.prototype, "estimatedCo2Reduction", null);
__decorate([
    objectProperty({
        path: irlcg.material,
        shape: Thing,
        description: 'Physical items required to compleate the action.',
    }),
    __metadata("design:type", ShapeSet),
    __metadata("design:paramtypes", [])
], ActionTemplate.prototype, "materials", null);
__decorate([
    objectProperty({
        path: irlcg.resource,
        shape: Resource,
        description: 'Information resources, guides, local businesses, purchaese links etc.',
    }),
    __metadata("design:type", ShapeSet),
    __metadata("design:paramtypes", [])
], ActionTemplate.prototype, "resources", null);
__decorate([
    literalProperty({
        path: irlcg.points,
        datatype: xsd.integer,
        description: 'Legacy: point value (system now counts actions instead)',
        maxCount: 1,
    }),
    __metadata("design:type", Number),
    __metadata("design:paramtypes", [])
], ActionTemplate.prototype, "points", null);
__decorate([
    literalProperty({
        path: irlcg.isBonus,
        datatype: Boolean.targetClass,
        maxCount: 1,
        description: 'Flag for an Optional extra action beyond required actions for topic.',
    }),
    __metadata("design:type", Boolean),
    __metadata("design:paramtypes", [])
], ActionTemplate.prototype, "isBonus", null);
__decorate([
    literalProperty({
        path: irlcg.isCustom,
        datatype: Boolean.targetClass,
        maxCount: 1,
        description: 'User-created vs system template for an action under a topic.',
    }),
    __metadata("design:type", Boolean),
    __metadata("design:paramtypes", [])
], ActionTemplate.prototype, "isCustom", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionTemplate.prototype, "alternateName", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionTemplate.prototype, "disambiguatingDescription", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionTemplate.prototype, "url", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], ActionTemplate.prototype, "additionalType", null);
ActionTemplate = __decorate([
    linkedShape({
        description: 'A template defining specific action options players can choose from. Represents action details with time estimates, costs, materials, resources, and action values. (template, option, choice)',
    })
], ActionTemplate);
export { ActionTemplate };
//# sourceMappingURL=ActionTemplate.js.map