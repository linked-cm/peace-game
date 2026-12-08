/** The ontology data, relative to this module (Turtle, copied into `lib/` by the build). */
export declare const dataFiles: string[];
/** Reads the ontology data (server only). */
export declare const loadData: () => Promise<string[]>;
/** The namespace: `ns('Term')` is the `{id}` reference of any term, listed or not. */
export declare const ns: (term: string) => import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
/** The ontology itself (its namespace IRI). */
export declare const _ontologyResource: import("@_linked/core/utils/NodeReference.js").NodeReferenceValue;
