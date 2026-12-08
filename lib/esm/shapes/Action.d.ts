import { ImageObject } from '@_linked/schema/shapes/ImageObject';
import { Thing } from '@_linked/schema/shapes/Thing';
import { ShapeSet } from '@_linked/core/collections/ShapeSet';
import { QResult } from '@_linked/core/queries/SelectQuery';
import { ScoreConfiguration } from './score_config/ScoreConfiguration.js';
import { ActionOption, type ActionOptionResult } from './ActionOption.js';
/**
 * Copy form `Topic.ts` because we plan to refactor `Topic` to `Action`
 */
export type ActionResult = QResult<Action, {
    id: string;
    identifier: string;
    name: string;
    description: string;
    route?: string;
    actionOptions: ActionOptionResult[];
    scoreConfiguration: QResult<ScoreConfiguration>;
    image: QResult<ImageObject, {
        contentUrl: string;
    }>;
}>;
export declare class Action extends Thing {
    /**
     * indicates that instances of this shape need to have this rdf.type
     */
    static targetClass: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
    get scoreConfiguration(): ScoreConfiguration;
    get actionInstances(): ShapeSet<Action>;
    get category(): string;
    get route(): string;
    get actionOptions(): ShapeSet<ActionOption>;
    /**
     * Get an action by its identifier.
     * @param identifier The identifier of the action.
     * @returns The topic result if found, or an error object.
     */
    static getAction(identifier: string): Promise<ActionResult | {
        error: string;
    }>;
    /**
     * Get main actions (action1-7) excluding event and special actions.
     * @returns A list of main actions.
     */
    static getActions(): Promise<ActionResult[]>;
    /**
     * Get action type from action id.
     * This action type is hardcoded and not stored in the database.
     * Handles both ID (e.g., "https://.../action1") and plain identifiers (e.g., "action1", "PW1").
     *
     * @param id - Action id (can be URI, path, or plain identifier)
     * Examples:
     * - /action1, /action2, /action3, /action4, /action5, /action6, /action7
     * - /actionPW1, /actionPW2, /actionPW3, /actionPW4, /actionPW5, /actionPW6, /actionPW7
     * - /actionE2, /actionE3, /actionE4, /actionE5, /actionE6
     * - /actionEC2, /actionEC3, /actionEC4, /actionEC5, /actionEC6
     * - /actionED2, /actionED3, /actionED4
     * - /actionPF2
     * - https://example.com/data/action1
     * - action1, PW1, E2, EC3, PF2
     * @returns Action type: 'regular', 'peacewalk', 'event', 'eventC', 'district' or 'peaceFlame'
     */
    static getActionType(id: string): 'regular' | 'event' | 'eventC' | 'peacewalk' | 'district' | 'peaceFlame';
    /**
     * Check if an action is event-based (not regular)
     *
     * @param id - Action id
     * @returns true if action is event, eventC, or peacewalk
     */
    static isEventAction(id: string): boolean;
}
