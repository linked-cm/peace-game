import { AdministrativeArea } from '@_linked/schema/shapes/AdministrativeArea';
import { ThirdLevelAdministrativeArea } from './ThirdLevelAdministrativeArea.js';
export declare class SecondLevelAdministrativeArea extends AdministrativeArea {
    /**
     * indicates that instances of this shape need to have this rdf.type
     */
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    get containedInPlace(): ThirdLevelAdministrativeArea;
}
