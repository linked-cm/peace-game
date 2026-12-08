var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Shape } from '@_linked/core/shapes/Shape';
import { Action as SchemaAction } from '@_linked/schema/shapes/Action';
import { JoinAction } from '@_linked/schema/shapes/JoinAction';
import * as irlcg from '../ontologies/irlcg.js';
import { linkedShape } from '../package.js';
export { Action } from './Action.js';
export { ActionPlan } from './ActionPlan.js';
export { Event } from './Event.js';
export { Team } from './Team.js';
let Mission = class Mission extends Shape {
};
Mission.targetClass = irlcg.Mission;
Mission = __decorate([
    linkedShape({
        description: 'Portable base profile for a goal or commitment evaluated from linked participation facts.',
    })
], Mission);
export { Mission };
let Opportunity = class Opportunity extends Shape {
};
Opportunity.targetClass = irlcg.Opportunity;
Opportunity = __decorate([
    linkedShape({
        description: 'Portable base profile for a public call for participation. Ranking and matching policy are not part of this Shape.',
    })
], Opportunity);
export { Opportunity };
let RSVP = class RSVP extends JoinAction {
};
RSVP.targetClass = irlcg.RSVP;
RSVP = __decorate([
    linkedShape({
        description: 'Portable base profile for a response or commitment to participate in an Event or Mission.',
    })
], RSVP);
export { RSVP };
let CheckIn = class CheckIn extends SchemaAction {
};
CheckIn.targetClass = irlcg.CheckIn;
CheckIn = __decorate([
    linkedShape({
        description: 'Portable raw arrival observation. It never creates credited time or impact by itself.',
    })
], CheckIn);
export { CheckIn };
let CheckOut = class CheckOut extends SchemaAction {
};
CheckOut.targetClass = irlcg.CheckOut;
CheckOut = __decorate([
    linkedShape({
        description: 'Portable raw departure observation. It never creates credited time or impact by itself.',
    })
], CheckOut);
export { CheckOut };
let Invite = class Invite extends SchemaAction {
};
Invite.targetClass = irlcg.Invite;
Invite = __decorate([
    linkedShape({
        description: 'Portable invitation fact. Recognition and downstream attribution remain application policy.',
    })
], Invite);
export { Invite };
let Alliance = class Alliance extends Shape {
};
Alliance.targetClass = irlcg.Alliance;
Alliance = __decorate([
    linkedShape({
        description: 'Portable base profile for a consensual reified alliance between participants.',
    })
], Alliance);
export { Alliance };
let Mentorship = class Mentorship extends Shape {
};
Mentorship.targetClass = irlcg.Mentorship;
Mentorship = __decorate([
    linkedShape({
        description: 'Portable base profile for a consensual directional mentorship relationship.',
    })
], Mentorship);
export { Mentorship };
/** The portable participation classes, each with a base profile in this module or its own shape. */
export const portableClasses = [
    irlcg.Team,
    irlcg.Action,
    irlcg.ActionPlan,
    irlcg.Event,
    irlcg.Mission,
    irlcg.Opportunity,
    irlcg.RSVP,
    irlcg.CheckIn,
    irlcg.CheckOut,
    irlcg.Invite,
    irlcg.Alliance,
    irlcg.Mentorship,
];
//# sourceMappingURL=irlcgShapes.js.map