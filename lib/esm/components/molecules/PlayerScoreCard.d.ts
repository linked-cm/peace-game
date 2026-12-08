import React from 'react';
import { ActionTotal } from '../../shapes/ActionTotal.js';
export declare const PlayerScoreCard: import("@_linked/react/utils/LinkedComponent.js").LinkedComponent<{}, ActionTotal, {
    identifier: import("@_linked/core/queries/SelectQuery.js").QueryPrimitive<string, import("@_linked/core/queries/SelectQuery.js").QShape<import("../../index.js").Action, import("@_linked/core/queries/SelectQuery.js").QShape<ActionTotal, null, "">, "action">, "identifier"> & import("@_linked/core/expressions/ExpressionMethods.js").StringExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<string>;
    actionName: import("@_linked/core/queries/SelectQuery.js").QueryPrimitive<string, import("@_linked/core/queries/SelectQuery.js").QShape<import("../../index.js").Action, import("@_linked/core/queries/SelectQuery.js").QShape<ActionTotal, null, "">, "action">, "name"> & import("@_linked/core/expressions/ExpressionMethods.js").StringExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<string>;
    medal: import("@_linked/core/queries/SelectQuery.js").QueryPrimitive<number, import("@_linked/core/queries/SelectQuery.js").QShape<ActionTotal, null, "">, "medal"> & import("@_linked/core/expressions/ExpressionMethods.js").NumericExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<number>;
    points: import("@_linked/core/queries/SelectQuery.js").QueryPrimitive<number, import("@_linked/core/queries/SelectQuery.js").QShape<ActionTotal, null, "">, "score"> & import("@_linked/core/expressions/ExpressionMethods.js").NumericExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<number>;
}>;
export declare const PlayerScore: ({ identifier, actionName, medal, points }: {
    identifier: any;
    actionName: any;
    medal: any;
    points: any;
}) => React.JSX.Element;
