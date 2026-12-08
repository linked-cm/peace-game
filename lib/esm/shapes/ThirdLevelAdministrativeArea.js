var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { linkedShape } from '../package.js';
import * as irlcg from '../ontologies/irlcg.js';
import { AdministrativeArea } from '@_linked/schema/shapes/AdministrativeArea';
let ThirdLevelAdministrativeArea = class ThirdLevelAdministrativeArea extends AdministrativeArea {
};
/**
 * indicates that instances of this shape need to have this rdf.type
 */
ThirdLevelAdministrativeArea.targetClass = irlcg.ThirdLevelAdministrativeArea;
ThirdLevelAdministrativeArea = __decorate([
    linkedShape({
        description: 'A third-level administrative division like a municipality or city. Represents local administrative areas with administrative area properties and governance relationships. (municipality, city, township)',
    })
], ThirdLevelAdministrativeArea);
export { ThirdLevelAdministrativeArea };
//# sourceMappingURL=ThirdLevelAdministrativeArea.js.map