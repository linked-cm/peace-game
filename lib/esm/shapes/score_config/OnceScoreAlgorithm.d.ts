import { QResult } from '@_linked/core/queries/SelectQuery';
import { ScoreConfiguration } from './ScoreConfiguration.js';
import { ActionOption } from '../ActionOption.js';
import type { ActionSubmissionResult } from '../ActionSubmission.js';
import { Action } from '../Action.js';
export declare class OnceScoreAlgorithm extends ScoreConfiguration {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    get bronzeTemplate(): ActionOption;
    get silverTemplate(): ActionOption;
    get goldTemplate(): ActionOption;
    static calculateTotalScore(action: QResult<Action>, userActionSubmissions: ActionSubmissionResult[], totalScore: number, medalTemplateIds: {
        gold: string;
        silver: string;
        bronze: string;
    }): number;
}
