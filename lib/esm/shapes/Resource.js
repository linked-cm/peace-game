var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { disallowProperty } from '@_linked/core/shapes/SHACL';
import { linkedShape } from '../package.js';
import * as irlcg from '../ontologies/irlcg.js';
import { Server } from '@_linked/server-utils/utils/Server';
import { Answer } from '@_linked/schema/shapes/Answer';
let Resource = class Resource extends Answer {
    static loadById(id) {
        return Server.call(this, 'loadById', id);
    }
    static getResources() {
        return Server.call(this, 'getResources');
    }
    // ── Disallowed inherited properties from Thing ──────────────────────
    // Keep: name, description, identifier, image (used in ResourceCard)
    // Keep from Comment: parentItem (tree structure; children are found by their parentItem)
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
Resource.targetClass = irlcg.Resource;
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Resource.prototype, "alternateName", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Resource.prototype, "disambiguatingDescription", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Resource.prototype, "url", null);
__decorate([
    disallowProperty,
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Resource.prototype, "additionalType", null);
Resource = __decorate([
    linkedShape({
        description: 'Educational content that players can read to learn about the game. Represents learning materials with answer properties and content relationships. (material, guide, content)',
    })
], Resource);
export { Resource };
//# sourceMappingURL=Resource.js.map