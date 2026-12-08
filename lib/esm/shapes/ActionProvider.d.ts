import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { Action, type ActionResult } from './Action.js';
export declare class ActionProvider extends ShapeProvider {
    shape: typeof Action;
    getAction(identifier: string): Promise<ActionResult | {
        error: string;
    }>;
    /**
     * Get main actions (action1-7) with caching
     * Excludes event and other special actions
     */
    getActions(): Promise<any>;
}
