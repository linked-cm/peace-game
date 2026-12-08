import { Shape } from '@_linked/core/shapes/Shape';
import { Action as SchemaAction } from '@_linked/schema/shapes/Action';
import { JoinAction } from '@_linked/schema/shapes/JoinAction';
export { Action } from './Action.js';
export { ActionPlan } from './ActionPlan.js';
export { Event } from './Event.js';
export { Team } from './Team.js';
export declare class Mission extends Shape {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
}
export declare class Opportunity extends Shape {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
}
export declare class RSVP extends JoinAction {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
}
export declare class CheckIn extends SchemaAction {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
}
export declare class CheckOut extends SchemaAction {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
}
export declare class Invite extends SchemaAction {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
}
export declare class Alliance extends Shape {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
}
export declare class Mentorship extends Shape {
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
}
/** The portable participation classes, each with a base profile in this module or its own shape. */
export declare const portableClasses: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue[];
