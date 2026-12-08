import { Person } from '@linked.cm/profile/shapes/Person';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { Team } from '../../shapes/Team.js';
interface HouseholdCardProps {
    onClick?: () => void;
    className?: string;
    currentTeam?: QResult<Team>;
    medalTotals?: {
        [key: number]: number;
    };
    loading?: boolean;
}
export declare const PlayerMedalsCard: import("@_linked/react/utils/LinkedComponent.js").LinkedComponent<HouseholdCardProps, Person, {
    givenName: import("@_linked/core/queries/SelectQuery").QueryPrimitive<string, import("@_linked/core/queries/SelectQuery").QShape<Person, null, "">, "givenName"> & import("@_linked/core/expressions/ExpressionMethods.js").StringExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<string>;
    familyName: import("@_linked/core/queries/SelectQuery").QueryPrimitive<string, import("@_linked/core/queries/SelectQuery").QShape<Person, null, "">, "familyName"> & import("@_linked/core/expressions/ExpressionMethods.js").StringExpressionMethods & import("@_linked/core/expressions/ExpressionMethods.js").AggregateMethods<string>;
}>;
export {};
