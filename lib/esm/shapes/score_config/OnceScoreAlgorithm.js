var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { objectProperty } from '@_linked/core/shapes/SHACL';
import * as irlcg from '../../ontologies/irlcg.js';
import { linkedShape } from '../../package.js';
import { ScoreConfiguration } from './ScoreConfiguration.js';
import { ActionOption } from '../ActionOption.js';
let OnceScoreAlgorithm = class OnceScoreAlgorithm extends ScoreConfiguration {
    get bronzeTemplate() {
        return undefined;
    }
    get silverTemplate() {
        return undefined;
    }
    get goldTemplate() {
        return undefined;
    }
    static calculateTotalScore(action, userActionSubmissions, totalScore, medalTemplateIds) {
        //check the submitted actions
        //convert the actions to a medal based on the configured gold/silver/bronze templates
        //return the highest medal
        let medal = Math.max(...userActionSubmissions.map((actionSubmission) => {
            const templateId = actionSubmission.option.id;
            if (templateId === medalTemplateIds.gold) {
                return 3;
            }
            if (templateId === medalTemplateIds.silver) {
                return 2;
            }
            if (templateId === medalTemplateIds.bronze) {
                return 1;
            }
            //for bonus actions or actions not marked with medals, return
            return 0;
        }));
        //if no medal was found, return 0
        return medal;
    }
};
OnceScoreAlgorithm.targetClass = irlcg.OnceScoreAlgorithm;
__decorate([
    objectProperty({
        path: irlcg.bronzeTemplate,
        shape: ActionOption,
        maxCount: 1,
    }),
    __metadata("design:type", ActionOption),
    __metadata("design:paramtypes", [])
], OnceScoreAlgorithm.prototype, "bronzeTemplate", null);
__decorate([
    objectProperty({
        path: irlcg.silverTemplate,
        shape: ActionOption,
        maxCount: 1,
    }),
    __metadata("design:type", ActionOption),
    __metadata("design:paramtypes", [])
], OnceScoreAlgorithm.prototype, "silverTemplate", null);
__decorate([
    objectProperty({
        path: irlcg.goldTemplate,
        shape: ActionOption,
        maxCount: 1,
    }),
    __metadata("design:type", ActionOption),
    __metadata("design:paramtypes", [])
], OnceScoreAlgorithm.prototype, "goldTemplate", null);
OnceScoreAlgorithm = __decorate([
    linkedShape({
        description: 'A scoring algorithm that awards the highest medal that the user has submitted points for at least once. Has ActionOption relationships for bronze, silver, and gold medals. (medal scoring, template-based, algorithm)',
    })
], OnceScoreAlgorithm);
export { OnceScoreAlgorithm };
//# sourceMappingURL=OnceScoreAlgorithm.js.map