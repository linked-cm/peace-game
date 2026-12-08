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
import { FirstLevelAdministrativeArea } from './FirstLevelAdministrativeArea.js';
import { Place } from '@_linked/schema/shapes/Place';
import * as schema from '@_linked/schema/ontologies/schema';
let Neighbourhood = class Neighbourhood extends Place {
    get containedInPlace() {
        return undefined;
    }
};
/**
 * indicates that instances of this shape need to have this rdf.type
 */
Neighbourhood.targetClass = irlcg.Neighbourhood;
__decorate([
    objectProperty({
        path: schema.containedInPlace,
        shape: FirstLevelAdministrativeArea,
        description: 'Parent administrative area (state, province, region)',
    }),
    __metadata("design:type", FirstLevelAdministrativeArea),
    __metadata("design:paramtypes", [])
], Neighbourhood.prototype, "containedInPlace", null);
Neighbourhood = __decorate([
    linkedShape({
        description: 'A neighborhood or local community area. Represents residential districts with containment relationships to administrative areas and place properties. (neighborhood, community, district)',
    })
], Neighbourhood);
export { Neighbourhood };
//# sourceMappingURL=Neighbourhood.js.map