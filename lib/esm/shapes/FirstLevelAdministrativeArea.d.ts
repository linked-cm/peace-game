import { AdministrativeArea } from '@_linked/schema/shapes/AdministrativeArea';
import { SecondLevelAdministrativeArea } from './SecondLevelAdministrativeArea.js';
export declare class FirstLevelAdministrativeArea extends AdministrativeArea {
    /**
     * indicates that instances of this shape need to have this rdf.type
     */
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    get containedInPlace(): SecondLevelAdministrativeArea;
}
