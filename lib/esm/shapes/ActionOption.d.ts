import { Thing } from '@_linked/schema/shapes/Thing';
import { XSDDate } from '@_linked/xsd/shapes/XSDDate';
import { ShapeSet } from '@_linked/core/collections/ShapeSet';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { Resource } from './Resource.js';
/**
 * This ActionOption copy from `ActionTemplate`
 */
export type ActionOptionResult = QResult<ActionOption, {
    identifier?: string;
    isBonus: boolean;
    isCustom: boolean;
    name: string;
    points: number;
    description: string;
}>;
export declare class ActionOption extends Thing {
    /**
     * indicates that instances of this shape need to have this rdf.type
     */
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    /**
     * instances of this shape need to have exactly one value defined for the given property
     */
    get estimatedTimeMin(): number;
    get estimatedTimeMax(): number;
    get priority(): boolean;
    get cycleDuration(): number;
    get cycleSetTime(): XSDDate;
    get timeDescription(): string;
    get estimatedCost(): number;
    get estimatedCo2Reduction(): number;
    get materials(): ShapeSet<Thing>;
    get resources(): ShapeSet<Resource>;
    get points(): number;
    get isBonus(): boolean;
    get isCustom(): boolean;
    get alternateName(): any;
    get disambiguatingDescription(): any;
    get url(): any;
    get additionalType(): any;
}
