import { Neighbourhood } from './Neighbourhood.js';
import { Place } from '@_linked/schema/shapes/Place';
export declare class Block extends Place {
    /**
     * indicates that instances of this shape need to have this rdf.type
     */
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    get containedInPlace(): Neighbourhood;
}
