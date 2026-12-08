import { Thing } from '@_linked/schema/shapes/Thing';
import { QResult } from '@_linked/core/queries/SelectQuery';
import type { ActionSubmissionResult } from '../ActionSubmission.js';
import { Action } from '../Action.js';
export declare class ScoreConfiguration extends Thing {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    calculateTotalScore(action: QResult<Action>, userTopicActions: ActionSubmissionResult[], totalScore: number, medalTemplateIds?: {
        gold: string;
        silver: string;
        bronze: string;
    }, medalScore?: {
        gold: number;
        silver: number;
        bronze: number;
    }): number;
}
