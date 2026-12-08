import React from 'react';
import type { ActionOptionResult } from '../shapes/ActionOption.js';
import { type TeamWithEvents } from '../shapes/Team.js';
import type { ActionResult } from '../shapes/Action.js';
interface RadioActionInputProps {
    action: ActionResult;
    actionOptions: ActionOptionResult[];
    onScoreUpdated: (newScore: any) => void;
    teamChange: any;
    currentTeam: TeamWithEvents;
    isTeamLeader?: boolean;
}
export declare const RadioActionInput: ({ action, actionOptions, onScoreUpdated, teamChange, currentTeam, isTeamLeader: propIsTeamLeader, }: RadioActionInputProps) => React.JSX.Element;
export {};
