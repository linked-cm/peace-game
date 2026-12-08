import { Action } from '../../shapes/Action.js';
import type { QResult } from '@_linked/core/queries/SelectQuery';
import type { ImageObject } from '@_linked/schema/shapes/ImageObject';
interface ActionThumbnailProps {
    name: string;
    category?: string;
    identifier?: string;
    image?: QResult<ImageObject, {
        contentUrl?: string;
    }>;
}
export declare const ActionThumbnail: import("@_linked/react/utils/LinkedComponent.js").LinkedComponent<ActionThumbnailProps, Action, {
    name: import("@_linked/core/queries/SelectQuery").QueryPrimitive<string, import("@_linked/core/queries/SelectQuery").QShape<Action, null, "">, "name"> & import("@_linked/core/expressions/ExpressionMethods.js").StringExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<string>;
    category: import("@_linked/core/queries/SelectQuery").QueryPrimitive<string, import("@_linked/core/queries/SelectQuery").QShape<Action, null, "">, "category"> & import("@_linked/core/expressions/ExpressionMethods.js").StringExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<string>;
    identifier: import("@_linked/core/queries/SelectQuery").QueryPrimitive<string, import("@_linked/core/queries/SelectQuery").QShape<Action, null, "">, "identifier"> & import("@_linked/core/expressions/ExpressionMethods.js").StringExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<string>;
    /**
     * Temporary workaround for a core nested-projection alias bug.
     *
     * The explicit key prevents `contentUrl` from being returned as `image.image`.
     * After core fixes nested array projections, restore `[image.contentUrl]` and
     * verify Team Progress images before removing this workaround.
     */
    image: any;
}>;
export {};
