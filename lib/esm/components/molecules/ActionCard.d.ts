import { Action } from '../../shapes/Action.js';
export declare const ActionCard: import("@_linked/react/utils/LinkedComponent.js").LinkedComponent<{
    cardTitle?: string;
    overlay?: boolean;
}, Action, {
    name: import("@_linked/core/queries/SelectQuery.js").QueryPrimitive<string, import("@_linked/core/queries/SelectQuery.js").QShape<Action, null, "">, "name"> & import("@_linked/core/expressions/ExpressionMethods.js").StringExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<string>;
    identifier: import("@_linked/core/queries/SelectQuery.js").QueryPrimitive<string, import("@_linked/core/queries/SelectQuery.js").QShape<Action, null, "">, "identifier"> & import("@_linked/core/expressions/ExpressionMethods.js").StringExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<string>;
    description: import("@_linked/core/queries/SelectQuery.js").QueryPrimitive<string, import("@_linked/core/queries/SelectQuery.js").QShape<Action, null, "">, "description"> & import("@_linked/core/expressions/ExpressionMethods.js").StringExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<string>;
    image: any;
}>;
