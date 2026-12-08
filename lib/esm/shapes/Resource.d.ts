import { Answer } from '@_linked/schema/shapes/Answer';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { ImageObject } from '@_linked/schema/shapes/ImageObject';
import { Comment } from '@_linked/schema/shapes/Comment';
export type ResourceResult = QResult<Resource, {
    identifier: string;
    name: string;
    description: string;
    image: QResult<ImageObject, {
        contentUrl: string;
    }>;
    parentItem: QResult<Comment>;
    childItems: QResult<Comment>[];
}>;
export declare class Resource extends Answer {
    /**
     * indicates that instances of this shape need to have this rdf.type
     */
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    static loadById(id: string): Promise<ResourceResult>;
    static getResources(): Promise<ResourceResult[]>;
    get alternateName(): any;
    get disambiguatingDescription(): any;
    get url(): any;
    get additionalType(): any;
}
