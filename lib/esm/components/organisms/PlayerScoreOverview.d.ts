import { Person } from '@_linked/schema/shapes/Person';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { Team } from '../../shapes/Team.js';
interface PlayerScoreOverviewProps {
    currentTeam?: QResult<Team>;
    actionTotals?: any[];
}
export declare const PlayerScoreOverview: import("@_linked/react/utils/LinkedComponent.js").LinkedComponent<PlayerScoreOverviewProps, Person, {
    givenName: import("@_linked/core/queries/SelectQuery").QueryPrimitive<string, import("@_linked/core/queries/SelectQuery").QShape<Person, null, "">, "givenName"> & import("@_linked/core/expressions/ExpressionMethods.js").StringExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<string>;
    familyName: import("@_linked/core/queries/SelectQuery").QueryPrimitive<string, import("@_linked/core/queries/SelectQuery").QShape<Person, null, "">, "familyName"> & import("@_linked/core/expressions/ExpressionMethods.js").StringExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<string>;
}>;
export {};
