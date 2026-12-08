import React from 'react';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { Team } from '../../shapes/Team.js';
interface TeamMedalOverviewProps {
    members: any[];
    currentTeam?: QResult<Team>;
}
export declare const TeamMedalOverview: ({ members, currentTeam, }: TeamMedalOverviewProps) => React.JSX.Element;
export {};
