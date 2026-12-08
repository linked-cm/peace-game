import { Shape } from '@_linked/core/shapes/Shape';
import { Action as SchemaAction } from '@_linked/schema/shapes/Action';
import { JoinAction } from '@_linked/schema/shapes/JoinAction';
import * as irlcg from '../ontologies/irlcg.js';
import { linkedShape } from '../package.js';

export { Action } from './Action.js';
export { ActionPlan } from './ActionPlan.js';
export { Event } from './Event.js';
export { Team } from './Team.js';

@linkedShape({
  description:
    'Portable base profile for a goal or commitment evaluated from linked participation facts.',
})
export class Mission extends Shape {
  static targetClass = irlcg.Mission;
}

@linkedShape({
  description:
    'Portable base profile for a public call for participation. Ranking and matching policy are not part of this Shape.',
})
export class Opportunity extends Shape {
  static targetClass = irlcg.Opportunity;
}

@linkedShape({
  description:
    'Portable base profile for a response or commitment to participate in an Event or Mission.',
})
export class RSVP extends JoinAction {
  static targetClass = irlcg.RSVP;
}

@linkedShape({
  description:
    'Portable raw arrival observation. It never creates credited time or impact by itself.',
})
export class CheckIn extends SchemaAction {
  static targetClass = irlcg.CheckIn;
}

@linkedShape({
  description:
    'Portable raw departure observation. It never creates credited time or impact by itself.',
})
export class CheckOut extends SchemaAction {
  static targetClass = irlcg.CheckOut;
}

@linkedShape({
  description:
    'Portable invitation fact. Recognition and downstream attribution remain application policy.',
})
export class Invite extends SchemaAction {
  static targetClass = irlcg.Invite;
}

@linkedShape({
  description:
    'Portable base profile for a consensual reified alliance between participants.',
})
export class Alliance extends Shape {
  static targetClass = irlcg.Alliance;
}

@linkedShape({
  description:
    'Portable base profile for a consensual directional mentorship relationship.',
})
export class Mentorship extends Shape {
  static targetClass = irlcg.Mentorship;
}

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
