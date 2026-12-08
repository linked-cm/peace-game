import React from 'react';
import { UserAccountData } from '@_linked/auth/types/auth';
interface SubmitAsSubPlayerProps {
    selectedSubPlayer: UserAccountData;
    onSubPlayerSelected: (playerData: UserAccountData) => void;
    teamId?: string;
}
export declare const SubmitAsSubPlayer: ({ selectedSubPlayer, onSubPlayerSelected, teamId, }: SubmitAsSubPlayerProps) => React.JSX.Element;
export {};
