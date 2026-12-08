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
import { AdministrativeArea } from '@_linked/schema/shapes/AdministrativeArea';
import { SecondLevelAdministrativeArea } from './SecondLevelAdministrativeArea.js';
import * as schema from '@_linked/schema/ontologies/schema';
let FirstLevelAdministrativeArea = class FirstLevelAdministrativeArea extends AdministrativeArea {
    get containedInPlace() {
        return undefined;
    }
};
/**
 * indicates that instances of this shape need to have this rdf.type
 */
FirstLevelAdministrativeArea.targetClass = irlcg.FirstLevelAdministrativeArea;
__decorate([
    objectProperty({
        path: schema.containedInPlace,
        shape: SecondLevelAdministrativeArea,
    }),
    __metadata("design:type", SecondLevelAdministrativeArea),
    __metadata("design:paramtypes", [])
], FirstLevelAdministrativeArea.prototype, "containedInPlace", null);
FirstLevelAdministrativeArea = __decorate([
    linkedShape({
        description: 'A first-level administrative division like a state or province. Represents major administrative areas with containment relationships to second-level areas. (state, province, region)',
    })
], FirstLevelAdministrativeArea);
export { FirstLevelAdministrativeArea };
//# sourceMappingURL=FirstLevelAdministrativeArea.js.map