import { QResult } from '@_linked/core/queries/SelectQuery';
import { ScoreConfiguration } from './ScoreConfiguration.js';
import { Action } from '../Action.js';
import type { ActionSubmissionResult } from '../ActionSubmission.js';
export declare class ThresholdScoreAlgorithm extends ScoreConfiguration {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    get bronzeMinScore(): number;
    get silverMinScore(): number;
    get goldMinScore(): number;
    static calculateTotalScore(action: QResult<Action>, userActionSubmissions: ActionSubmissionResult[], totalScore: number, medalScore?: {
        gold: number;
        silver: number;
        bronze: number;
    }): 1 | 0 | 3 | 2;
}
