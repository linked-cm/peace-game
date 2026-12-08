import React from 'react';
import { Resource } from '../shapes/Resource.js';
interface ResourceContentProps {
    of?: Resource;
    content?: React.ReactNode;
}
export declare const ResourceContent: import("@_linked/react/utils/LinkedComponent.js").LinkedComponent<ResourceContentProps, Resource, {
    name: import("@_linked/core/queries/SelectQuery.js").QueryPrimitive<string, import("@_linked/core/queries/SelectQuery.js").QShape<Resource, null, "">, "name"> & import("@_linked/core/expressions/ExpressionMethods.js").StringExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<string>;
    image: any;
}>;
export {};
