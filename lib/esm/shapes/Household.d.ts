import { Shape } from '@_linked/core/shapes/Shape';
import { ShapeSet } from '@_linked/core/collections/ShapeSet';
import { Accommodation } from '@_linked/schema/shapes/Accommodation';
export declare class Household extends Shape {
    /**
     * indicates that instances of this shape need to have this rdf.type
     */
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    static STATUS_OWNED: number;
    static STATUS_RENTED: number;
    /**
     * instances of this shape need to have exactly one value defined for the given property
     */
    get ownership(): number;
    get accommodations(): ShapeSet<Accommodation>;
}
