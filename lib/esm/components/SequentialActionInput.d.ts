import React from 'react';
import type { ActionOptionResult } from '../shapes/ActionOption.js';
import { type ActionSubmissionResult } from '../shapes/ActionSubmission.js';
import type { ActionTotalResult } from '../shapes/ActionTotal.js';
interface SequentialActionInputProps {
    actionTotal: ActionTotalResult;
    actionOptions: ActionOptionResult[];
    onSubmitted: (actionTotal: ActionTotalResult, actions: ActionSubmissionResult[], justFinishedGame: boolean) => void;
}
export declare const SequentialActionInput: ({ actionTotal, actionOptions, onSubmitted, }: SequentialActionInputProps) => React.JSX.Element;
export {};
