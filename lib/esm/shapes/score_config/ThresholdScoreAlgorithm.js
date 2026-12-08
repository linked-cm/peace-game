var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import * as xsd from '@_linked/xsd/ontologies/xsd';
import { literalProperty } from '@_linked/core/shapes/SHACL';
import * as irlcg from '../../ontologies/irlcg.js';
import { linkedShape } from '../../package.js';
import { ScoreConfiguration } from './ScoreConfiguration.js';
let ThresholdScoreAlgorithm = class ThresholdScoreAlgorithm extends ScoreConfiguration {
    get bronzeMinScore() {
        return 0;
    }
    get silverMinScore() {
        return 0;
    }
    get goldMinScore() {
        return 0;
    }
    static calculateTotalScore(action, userActionSubmissions, totalScore, medalScore) {
        if (!medalScore)
            return 0;
        //use action.
        if (totalScore >= medalScore.gold) {
            return 3;
        }
        if (totalScore >= medalScore.silver) {
            return 2;
        }
        if (totalScore >= medalScore.bronze) {
            return 1;
        }
        return 0;
    }
};
ThresholdScoreAlgorithm.targetClass = irlcg.ThresholdScoreAlgorithm;
__decorate([
    literalProperty({
        path: irlcg.bronzeMinScore,
        datatype: xsd.integer,
        maxCount: 1,
    }),
    __metadata("design:type", Number),
    __metadata("design:paramtypes", [])
], ThresholdScoreAlgorithm.prototype, "bronzeMinScore", null);
__decorate([
    literalProperty({
        path: irlcg.silverMinScore,
        datatype: xsd.integer,
        maxCount: 1,
    }),
    __metadata("design:type", Number),
    __metadata("design:paramtypes", [])
], ThresholdScoreAlgorithm.prototype, "silverMinScore", null);
__decorate([
    literalProperty({
        path: irlcg.goldMinScore,
        datatype: xsd.integer,
        maxCount: 1,
    }),
    __metadata("design:type", Number),
    __metadata("design:paramtypes", [])
], ThresholdScoreAlgorithm.prototype, "goldMinScore", null);
ThresholdScoreAlgorithm = __decorate([
    linkedShape({
        description: 'A scoring algorithm that awards medals based on point thresholds. Represents threshold-based scoring with bronze, silver, and gold minimum score requirements. (threshold scoring, point-based, level)',
    })
], ThresholdScoreAlgorithm);
export { ThresholdScoreAlgorithm };
//# sourceMappingURL=ThresholdScoreAlgorithm.js.map