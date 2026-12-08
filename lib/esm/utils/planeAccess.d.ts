/**
 * How the write rule treats a node: never written (`locked`, `secret`), only the caller's own
 * (`person`), or only by its creator (`owned`).
 */
export type GuardedGroup = 'secret' | 'person' | 'owned' | 'option';
/** What the store holds about a node the write targets. */
export type NodeFacts = {
    types: string[];
    creators: string[];
};
/** Reads the types and creators of existing nodes; missing nodes are left out of the map. */
export type NodeLookup = (store: unknown, ids: string[]) => Promise<Map<string, NodeFacts>>;
/** The part of `QueryAccessContext` the rules read. */
export type PlaneAccessContext = {
    ir: unknown;
    shapes?: ReadonlySet<string>;
    propertyShapes: ReadonlySet<string>;
    store: unknown;
    linkedAuth: any;
};
/** Reads the types and creators of `ids` from a SPARQL store (`rawQuery`). */
export declare const sparqlNodeLookup: NodeLookup;
/** Whether the caller is an admin (C7); injectable for tests. */
export type AdminCheck = (account: {
    id: string;
} | undefined) => Promise<boolean>;
/**
 * Decide a read on the generic plane. Refused when it touches an auth secret. Another person's
 * telephone, birth date and address, and another account's email, are read only by admins: a read
 * that uses them must start at the caller's own person or account (`.for(<own id>)`) and read them
 * there (an address through the caller's own `address` link), or the caller must be an admin.
 */
export declare function planeReadRule(ctx: PlaneAccessContext, isAdmin?: AdminCheck): Promise<boolean>;
/**
 * Decide a write on the generic plane: `true` admits it, `false` refuses it (403, or 401 without
 * a session). Only the writes the module comment lists are admitted.
 */
export declare function planeWriteRule(ctx: PlaneAccessContext, lookup?: NodeLookup): Promise<boolean>;
