var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { linkedShape } from '../package.js';
import { objectProperty } from '@_linked/core/shapes/SHACL';
import * as irlcg from '../ontologies/irlcg.js';
import { Neighbourhood } from './Neighbourhood.js';
import { Place } from '@_linked/schema/shapes/Place';
import * as schema from '@_linked/schema/ontologies/schema';
let Block = class Block extends Place {
    get containedInPlace() {
        return undefined;
    }
};
/**
 * indicates that instances of this shape need to have this rdf.type
 */
Block.targetClass = irlcg.Block;
__decorate([
    objectProperty({
        path: schema.containedInPlace,
        shape: Neighbourhood,
        description: 'The neighborhood this block is part of',
    }),
    __metadata("design:type", Neighbourhood),
    __metadata("design:paramtypes", [])
], Block.prototype, "containedInPlace", null);
Block = __decorate([
    linkedShape({
        description: 'A city block or neighborhood subdivision. Represents urban areas with containment relationships to neighborhoods and place properties. (block, district, area)',
    })
], Block);
export { Block };
//# sourceMappingURL=Block.js.map