import React from 'react';
import type { ActionOptionResult } from '../shapes/ActionOption.js';
import { type TeamWithEvents } from '../shapes/Team.js';
import type { ActionResult } from '../shapes/Action.js';
interface NumberActionInputProps {
    action: ActionResult;
    actionOptions: ActionOptionResult[];
    onScoreUpdated: (newScore: any) => void;
    teamChange: any;
    withImageUpload?: boolean;
    currentTeam: TeamWithEvents;
    isTeamLeader?: boolean;
}
export declare const NumberActionInput: ({ action, actionOptions, onScoreUpdated, teamChange, withImageUpload, currentTeam, isTeamLeader: propIsTeamLeader, }: NumberActionInputProps) => React.JSX.Element;
export {};
