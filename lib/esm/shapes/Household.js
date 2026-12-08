var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Shape } from '@_linked/core/shapes/Shape';
import { ShapeSet } from '@_linked/core/collections/ShapeSet';
import { linkedShape } from '../package.js';
import { literalProperty, objectProperty } from '@_linked/core/shapes/SHACL';
import * as irlcg from '../ontologies/irlcg.js';
import { Accommodation } from '@_linked/schema/shapes/Accommodation';
let Household = class Household extends Shape {
    /**
     * instances of this shape need to have exactly one value defined for the given property
     */
    get ownership() {
        return 0;
    }
    get accommodations() {
        return undefined;
    }
};
/**
 * indicates that instances of this shape need to have this rdf.type
 */
Household.targetClass = irlcg.Household;
Household.STATUS_OWNED = 0;
Household.STATUS_RENTED = 1;
__decorate([
    literalProperty({
        path: irlcg.ownership,
        required: true,
        maxCount: 1,
        in: [
            0, // Owned
            1, // Rented
        ],
        description: 'Housing tenure (0=owned, 1=rented)',
    }),
    __metadata("design:type", Number),
    __metadata("design:paramtypes", [])
], Household.prototype, "ownership", null);
__decorate([
    objectProperty({
        path: irlcg.accommodation,
        shape: Accommodation,
        description: 'Physical housing units associated with household',
    }),
    __metadata("design:type", ShapeSet),
    __metadata("design:paramtypes", [])
], Household.prototype, "accommodations", null);
Household = __decorate([
    linkedShape({
        description: 'Residential unit with ownership status and living arrangements (household, home, family, residence, dwelling)',
    })
], Household);
export { Household };
//# sourceMappingURL=Household.js.map