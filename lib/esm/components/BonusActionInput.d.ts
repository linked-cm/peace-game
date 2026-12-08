import React from 'react';
import { type ActionOptionResult } from '../shapes/ActionOption.js';
interface BonusActionInputProps {
    actionOptions: ActionOptionResult[];
    previousBonusActions?: ActionOptionResult[];
    onSelected?: (template: ActionOptionResult) => void;
    onQuantityChanged?: (quantity: number) => void;
    selected?: ActionOptionResult;
    quantity?: number;
}
export declare const BonusActionInput: ({ actionOptions, onSelected, selected, quantity, previousBonusActions, onQuantityChanged, }: BonusActionInputProps) => React.JSX.Element;
export {};
