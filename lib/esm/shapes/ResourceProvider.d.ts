import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { Resource } from './Resource.js';
export declare class ResourceProvider extends ShapeProvider {
    shape: typeof Resource;
    /**
     * Load a resource by its identifier.
     *
     * @param id - The identifier of the resource to load.
     * @returns The resource.
     */
    loadById(id: string): Promise<unknown>;
    /**
     * Get all resources
     *
     * @returns A list of resources.
     */
    getResources(): Promise<unknown[]>;
}
