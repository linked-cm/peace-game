var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Auth } from '@_linked/auth/utils/auth';
import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { callable } from '@_linked/server-utils/utils/callable';
import { ActionPlan } from './ActionPlan.js';
import { Player } from './Player.js';
export class ActionPlanProvider extends ShapeProvider {
    constructor() {
        super(...arguments);
        this.shape = ActionPlan;
    }
    async loadActionPlan(action) {
        var _a;
        if (!action) {
            return null;
        }
        const auth = this.request.linkedAuth;
        const userAccount = auth === null || auth === void 0 ? void 0 : auth.userAccount;
        if (!auth || !userAccount) {
            return Auth.enforceSignedIn();
        }
        const user = auth.user;
        const player = await Player.select((p) => {
            return [p.currentTeam.select((t) => [t.identifier, t.attendsEvents])];
        })
            .where((p) => {
            return p.equals({
                id: user.id,
            });
        })
            .one();
        const currentTeam = player === null || player === void 0 ? void 0 : player.currentTeam;
        const attendsEvents = currentTeam === null || currentTeam === void 0 ? void 0 : currentTeam.attendsEvents;
        if (!player || !currentTeam) {
            console.error('No current team found for user', player.id);
            return null;
        }
        // Get event ID if team is in event mode
        const eventId = attendsEvents && attendsEvents.length > 0
            ? (_a = attendsEvents[0]) === null || _a === void 0 ? void 0 : _a.id
            : undefined;
        const actionPlan = await ActionPlan.select((a) => {
            return [
                a.creator,
                a.team,
                a.action,
                a.intendedMedal,
                a.planGrowingEdge,
                a.planIntentionStatement,
                a.scheduledTime1,
                a.scheduledTime2,
                a.scheduledTime3,
                a.scheduledTime4,
                a.scheduledTime5,
                a.scheduledTime6,
                a.scheduledTime7,
                a.scheduledTimeEnd1,
                a.scheduledTimeEnd2,
                a.scheduledTimeEnd3,
                a.scheduledTimeEnd4,
                a.scheduledTimeEnd5,
                a.scheduledTimeEnd6,
                a.scheduledTimeEnd7,
                a.planTeamSupport,
                a.event,
            ];
        })
            .where((a) => {
            let condition = a.creator
                .equals(userAccount)
                .and(a.team.equals({
                id: player.currentTeam.id,
            }))
                .and(a.action.equals({ id: action.id }));
            // Filter by event if in event mode to ensure correct ActionPlan is found
            if (eventId) {
                condition = condition.and(a.event.equals({ id: eventId }));
            }
            return condition;
        })
            .one();
        if (!actionPlan) {
            // get the first event from attendsEvents (if available)
            const event = attendsEvents && attendsEvents.length > 0 ? attendsEvents[0] : null;
            const newActionPlanData = {
                creator: userAccount,
                team: {
                    id: player.currentTeam.id,
                },
                action: {
                    id: action.id,
                },
            };
            // only add event if attendsEvents exists and has at least one event
            if (event) {
                newActionPlanData.event = {
                    id: event.id,
                };
            }
            return await ActionPlan.create(newActionPlanData);
        }
        return actionPlan;
    }
    /**
     * get all ActionPlan by account
     *
     * @param create
     * @returns
     */
    async getAllOf(create) {
        const actionPlans = await ActionPlan.select((a) => {
            return [
                a.creator,
                a.team,
                a.action,
                a.intendedMedal,
                a.planGrowingEdge,
                a.planIntentionStatement,
                a.scheduledTime1,
                a.scheduledTime2,
                a.scheduledTime3,
                a.scheduledTime4,
                a.scheduledTime5,
                a.scheduledTime6,
                a.scheduledTime7,
                a.scheduledTimeEnd1,
                a.scheduledTimeEnd2,
                a.scheduledTimeEnd3,
                a.scheduledTimeEnd4,
                a.scheduledTimeEnd5,
                a.scheduledTimeEnd6,
                a.scheduledTimeEnd7,
                a.planTeamSupport,
                a.event,
            ];
        }).where((a) => {
            return a.creator.equals({ id: create.id });
        });
        return actionPlans;
    }
}
__decorate([
    callable('user'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ActionPlanProvider.prototype, "loadActionPlan", null);
__decorate([
    callable('user'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ActionPlanProvider.prototype, "getAllOf", null);
//# sourceMappingURL=ActionPlanProvider.js.map