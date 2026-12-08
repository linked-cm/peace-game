import { Meeting } from '../shapes/Meeting.js';
export declare const ShowMeeting: import("@_linked/react/utils/LinkedComponent.js").LinkedComponent<{}, Meeting, {
    name: import("@_linked/core/queries/SelectQuery.js").QueryPrimitive<string, import("@_linked/core/queries/SelectQuery.js").QShape<Meeting, null, "">, "name"> & import("@_linked/core/expressions/ExpressionMethods.js").StringExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<string>;
    startDate: import("@_linked/core/queries/SelectQuery.js").QueryPrimitive<Date, import("@_linked/core/queries/SelectQuery.js").QShape<Meeting, null, "">, "startDate"> & import("@_linked/core/expressions/ExpressionMethods.js").DateExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<Date>;
}>;
