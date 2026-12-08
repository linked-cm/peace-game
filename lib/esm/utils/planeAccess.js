/**
 * The read and write rules of the game's store on the generic query plane (the queries a client
 * builds and sends to `/call/@_linked/server/*Query` and `/api/{select,create,update,delete}`).
 * Queries providers run themselves never reach them. Raw SPARQL is off for the app
 * (`linked.config.js`, `server.rawQueries`).
 *
 * Reads (`planeReadRule`): refused when they touch an auth secret (credentials, passwords,
 * refresh and identity tokens, OAuth nonces, authentications) by shape or by property path, or
 * use a property or shape the app does not know; another person's telephone, birth date and
 * address, and another account's email, only for admins. Postal addresses are read only through
 * the caller's own `address` link: no query may scan or name them directly.
 *
 * Writes (`planeWriteRule`) are an allow-list of what the app's pages write; everything else is
 * refused, for every caller:
 * - create: a player's custom option exactly as the bonus action form makes it (custom, bonus,
 *   one point);
 * - update: the caller's own Person (name, attendance, language), and a plan or debrief the
 *   caller's account created (not its creator, team, action or event);
 * Addresses are set through `setMyAddress` / `clearMyAddress` on the server.
 * - no upserts, deletes or bulk writes, no node data nested in a write.
 *
 * What an updated node is, is read from the store (its types and creator), not taken from the
 * shape the client names.
 */
import * as auth from '@_linked/auth/ontologies/auth';
import * as schema from '@_linked/schema/ontologies/schema';
import * as sioc from '@_linked/sioc/ontologies/sioc';
import { subClassesOf } from '@_linked/core/ontology/classHierarchy';
import { getAllNodeShapes, getRegistryVersion, getSuperShapes, getTargetClassId, } from '@_linked/core/utils/ShapeClass';
import * as irlcg from '../ontologies/irlcg.js';
import { isAdminAccount } from './teamAccess.js';
const GROUP_CLASSES = {
    secret: [
        auth.AuthCredential.id,
        auth.Password.id,
        auth.RefreshToken.id,
        auth.IdentityToken.id,
        auth.UsedOAuthNonce.id,
        auth.Authentication.id,
    ],
    person: [schema.Person.id],
    owned: [irlcg.ActionPlan.id, irlcg.ActionDebrief.id, irlcg.PeaceGameDebrief.id],
    option: [irlcg.ActionOption.id],
};
const GROUP_ORDER = ['secret', 'person', 'owned', 'option'];
/** The fields a player writes on their own Person, by property label. */
const PERSON_WRITABLE_LABELS = ['givenName', 'familyName', 'attendance', 'languagePreference'];
/** The links of a plan or debrief that only providers set. */
const OWNED_FIXED_PATHS = [sioc.has_creator.id, irlcg.team.id, irlcg.action.id, irlcg.event.id];
/** A custom option, by property label, exactly as the bonus action form creates it. */
const OPTION_LABELS = ['name', 'description', 'isCustom', 'isBonus', 'points'];
const OPTION_FIXED_VALUES = { isCustom: true, isBonus: true, points: 1 };
let index;
let indexVersion = -1;
function pathOfProperty(property) {
    const path = property === null || property === void 0 ? void 0 : property.path;
    return typeof path === 'string' ? path : path === null || path === void 0 ? void 0 : path.id;
}
function safeSuperShapes(shapeId) {
    var _a;
    try {
        return (_a = getSuperShapes(shapeId)) !== null && _a !== void 0 ? _a : [];
    }
    catch (_b) {
        return [];
    }
}
/** Groups by class (with subclasses) and by registered shape, and the property paths. */
function getIndex() {
    var _a, _b, _c;
    const version = getRegistryVersion();
    if (index && version === indexVersion)
        return index;
    const classGroup = new Map();
    for (const group of GROUP_ORDER) {
        for (const base of GROUP_CLASSES[group]) {
            for (const cls of subClassesOf(base))
                if (!classGroup.has(cls))
                    classGroup.set(cls, group);
        }
    }
    const shapeGroup = new Map();
    const pathOf = new Map();
    const secretCandidates = new Set();
    const publicPaths = new Set();
    const accountClasses = new Set(subClassesOf(sioc.UserAccount.id));
    const addressClasses = new Set(subClassesOf(schema.PostalAddress.id));
    const privatePaths = new Set([schema.telephone.id, schema.birthDate.id, schema.address.id]);
    const addressCandidates = new Set();
    const nonAddressPaths = new Set();
    const labelOf = new Map();
    const ownerOf = new Map();
    const personWritablePaths = new Set();
    for (const [shapeId, shape] of getAllNodeShapes()) {
        // A shape belongs to a group by its own class or a super shape's (EventTeam extends Team).
        const classes = [shape, ...safeSuperShapes(shapeId)].map((s) => getTargetClassId(s));
        const group = GROUP_ORDER.find((g) => classes.some((cls) => cls && classGroup.get(cls) === g));
        if (group) {
            shapeGroup.set(shapeId, group);
            const own = getTargetClassId(shape);
            if (own && !classGroup.has(own))
                classGroup.set(own, group);
        }
        const isAccount = classes.some((cls) => cls && accountClasses.has(cls));
        const isAddress = classes.some((cls) => cls && addressClasses.has(cls));
        for (const property of (_a = shape === null || shape === void 0 ? void 0 : shape.propertyShapes) !== null && _a !== void 0 ? _a : []) {
            const path = pathOfProperty(property);
            if (!(property === null || property === void 0 ? void 0 : property.id) || !path)
                continue;
            pathOf.set(property.id, path);
            const label = String(property.id).slice(String(property.id).lastIndexOf('/') + 1);
            labelOf.set(property.id, label);
            ownerOf.set(property.id, (_c = (_b = property.parentNodeShape) === null || _b === void 0 ? void 0 : _b.id) !== null && _c !== void 0 ? _c : shapeId);
            if (group === 'person' && PERSON_WRITABLE_LABELS.includes(label))
                personWritablePaths.add(path);
            (group === 'secret' ? secretCandidates : publicPaths).add(path);
            (isAddress ? addressCandidates : nonAddressPaths).add(path);
            if (isAccount && String(property.id).endsWith('/email'))
                privatePaths.add(path);
        }
    }
    const secretPaths = new Set([...secretCandidates].filter((path) => !publicPaths.has(path)));
    const addressPaths = new Set([...addressCandidates].filter((path) => !nonAddressPaths.has(path)));
    index = {
        classGroup,
        shapeGroup,
        pathOf,
        secretPaths,
        privatePaths,
        addressPaths,
        labelOf,
        ownerOf,
        personWritablePaths,
    };
    indexVersion = version;
    return index;
}
const SAFE_IRI = /^[a-z][a-z0-9+.-]*:[^\s<>"{}|\\^`]*$/i;
/** Reads the types and creators of `ids` from a SPARQL store (`rawQuery`). */
export const sparqlNodeLookup = async (store, ids) => {
    var _a, _b, _c, _d, _e, _f;
    const facts = new Map();
    if (!ids.length)
        return facts;
    const sparql = `SELECT ?s ?type ?creator WHERE { VALUES ?s { ${ids.map((id) => `<${id}>`).join(' ')} } ` +
        `{ ?s a ?type } UNION { ?s <${sioc.has_creator.id}> ?creator } }`;
    const result = await store.rawQuery(sparql);
    for (const row of (_b = (_a = result === null || result === void 0 ? void 0 : result.results) === null || _a === void 0 ? void 0 : _a.bindings) !== null && _b !== void 0 ? _b : []) {
        const id = (_c = row.s) === null || _c === void 0 ? void 0 : _c.value;
        if (!id)
            continue;
        const entry = (_d = facts.get(id)) !== null && _d !== void 0 ? _d : { types: [], creators: [] };
        if ((_e = row.type) === null || _e === void 0 ? void 0 : _e.value)
            entry.types.push(row.type.value);
        if ((_f = row.creator) === null || _f === void 0 ? void 0 : _f.value)
            entry.creators.push(row.creator.value);
        facts.set(id, entry);
    }
    return facts;
};
/** Every `{property, sourceAlias | from}` use in an IR, wherever it sits. */
function propertyUses(ir) {
    const uses = [];
    const seen = new Set();
    const walk = (node) => {
        var _a;
        if (!node || typeof node !== 'object' || seen.has(node))
            return;
        seen.add(node);
        if (Array.isArray(node))
            return node.forEach(walk);
        if (typeof node.property === 'string') {
            uses.push({ property: node.property, source: (_a = node.sourceAlias) !== null && _a !== void 0 ? _a : node.from });
        }
        Object.values(node).forEach(walk);
    };
    walk(ir);
    return uses;
}
/** Every `shape` string in an IR, wherever it sits. */
function shapeUses(ir) {
    const shapes = new Set();
    const seen = new Set();
    const walk = (node) => {
        if (!node || typeof node !== 'object' || seen.has(node))
            return;
        seen.add(node);
        if (Array.isArray(node))
            return node.forEach(walk);
        if (typeof node.shape === 'string')
            shapes.add(node.shape);
        Object.values(node).forEach(walk);
    };
    walk(ir);
    return shapes;
}
/**
 * Decide a read on the generic plane. Refused when it touches an auth secret. Another person's
 * telephone, birth date and address, and another account's email, are read only by admins: a read
 * that uses them must start at the caller's own person or account (`.for(<own id>)`) and read them
 * there (an address through the caller's own `address` link), or the caller must be an admin.
 */
export async function planeReadRule(ctx, isAdmin = isAdminAccount) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const { shapeGroup, pathOf, secretPaths, privatePaths, addressPaths } = getIndex();
    for (const shape of (_a = ctx.shapes) !== null && _a !== void 0 ? _a : [])
        if (shapeGroup.get(shape) === 'secret')
            return false;
    const ir = ctx.ir;
    // Fail closed: every shape the IR names (a minus pattern's scan included) must be a registered,
    // non-secret shape, and every property a registered property shape. A raw predicate IRI (a
    // nested order-by, a minus path) is not one, so it cannot probe private or secret data.
    const shapes = shapeUses(ir);
    const registered = getAllNodeShapes();
    let scansAddresses = false;
    for (const shape of shapes) {
        if (!registered.has(shape) || shapeGroup.get(shape) === 'secret')
            return false;
        const shapeClass = getTargetClassId(registered.get(shape));
        if (shapeClass && postalClasses().has(shapeClass))
            scansAddresses = true;
    }
    for (const property of ctx.propertyShapes) {
        const path = pathOf.get(property);
        if (!path || secretPaths.has(path))
            return false;
    }
    const allUses = propertyUses(ir).map((use) => ({ ...use, path: pathOf.get(use.property) }));
    if (allUses.some((use) => !use.path || secretPaths.has(use.path)))
        return false;
    const uses = allUses.filter((use) => privatePaths.has(use.path) || addressPaths.has(use.path));
    if (!uses.length && !scansAddresses)
        return true;
    const own = new Set([(_c = (_b = ctx.linkedAuth) === null || _b === void 0 ? void 0 : _b.user) === null || _c === void 0 ? void 0 : _c.id, (_e = (_d = ctx.linkedAuth) === null || _d === void 0 ? void 0 : _d.userAccount) === null || _e === void 0 ? void 0 : _e.id].filter((id) => typeof id === 'string' && !!id));
    if (!own.size)
        return false;
    const subjects = (_f = ir === null || ir === void 0 ? void 0 : ir.subjectIds) !== null && _f !== void 0 ? _f : ((ir === null || ir === void 0 ? void 0 : ir.subjectId) ? [ir.subjectId] : []);
    const rootIsOwn = (ir === null || ir === void 0 ? void 0 : ir.kind) === 'select' &&
        subjects.length > 0 &&
        subjects.every((id) => typeof id === 'string' && own.has(id));
    const ownAliases = new Set(rootIsOwn ? [(_g = ir.root) === null || _g === void 0 ? void 0 : _g.alias] : []);
    const ownAddressAliases = new Set();
    for (const pattern of Array.isArray(ir === null || ir === void 0 ? void 0 : ir.patterns) ? ir.patterns : []) {
        if ((pattern === null || pattern === void 0 ? void 0 : pattern.kind) === 'traverse' &&
            ownAliases.has(pattern.from) &&
            pathOf.get(pattern.property) === schema.address.id) {
            ownAddressAliases.add(pattern.to);
        }
    }
    const allOwn = uses.every((use) => addressPaths.has(use.path) ? ownAddressAliases.has(use.source) : ownAliases.has(use.source));
    if (allOwn && !scansAddresses)
        return true;
    return isAdmin((_h = ctx.linkedAuth) === null || _h === void 0 ? void 0 : _h.userAccount);
}
/** A field value a plane write may carry: a literal, nothing, or a reference to a node. */
function isPlainValue(value) {
    if (value === undefined || value === null)
        return true;
    if (typeof value !== 'object')
        return true;
    if (value instanceof Date)
        return true;
    const keys = Object.keys(value);
    return keys.length > 0 && keys.every((key) => key === 'id' || key === '@id');
}
let postalClassSet;
/** schema:PostalAddress and its subclasses. */
function postalClasses() {
    postalClassSet !== null && postalClassSet !== void 0 ? postalClassSet : (postalClassSet = new Set(subClassesOf(schema.PostalAddress.id)));
    return postalClassSet;
}
/** The groups a node is in, by its stored types. */
function groupsOf(types, classGroup) {
    const groups = new Set();
    for (const type of types) {
        const group = classGroup.get(type);
        if (group)
            groups.add(group);
    }
    return groups;
}
/**
 * Decide a write on the generic plane: `true` admits it, `false` refuses it (403, or 401 without
 * a session). Only the writes the module comment lists are admitted.
 */
export async function planeWriteRule(ctx, lookup = sparqlNodeLookup) {
    var _a, _b, _c, _d, _e, _f, _g;
    const userId = (_b = (_a = ctx.linkedAuth) === null || _a === void 0 ? void 0 : _a.user) === null || _b === void 0 ? void 0 : _b.id;
    const accountId = (_d = (_c = ctx.linkedAuth) === null || _c === void 0 ? void 0 : _c.userAccount) === null || _d === void 0 ? void 0 : _d.id;
    if (!userId || !accountId)
        return false;
    const ir = ctx.ir;
    const kind = ir === null || ir === void 0 ? void 0 : ir.kind;
    const root = typeof (ir === null || ir === void 0 ? void 0 : ir.shape) === 'string' ? ir.shape : undefined;
    if (!root || (kind !== 'create' && kind !== 'update'))
        return false;
    const { shapeGroup, classGroup, pathOf, labelOf, ownerOf, personWritablePaths } = getIndex();
    const fields = Array.isArray((_e = ir.data) === null || _e === void 0 ? void 0 : _e.fields) ? ir.data.fields : [];
    if (!fields.length)
        return false;
    const written = [];
    for (const field of fields) {
        const path = pathOf.get(field === null || field === void 0 ? void 0 : field.property);
        if (!path || !isPlainValue(field === null || field === void 0 ? void 0 : field.value))
            return false;
        written.push({ path, label: (_f = labelOf.get(field.property)) !== null && _f !== void 0 ? _f : '', value: field.value });
    }
    // Every property the query uses (a filter included) must be one the app knows.
    for (const property of ctx.propertyShapes)
        if (!pathOf.has(property))
            return false;
    if (kind === 'create') {
        // The server chooses the new node's id and its shape is the query's: a client id would write
        // fields and a type onto an existing node, another shape would type it as anything.
        const data = (_g = ir.data) !== null && _g !== void 0 ? _g : {};
        if (data.id !== undefined || data.__id !== undefined)
            return false;
        if (data.shape !== undefined && data.shape !== root)
            return false;
        // Every field must be the created shape's own (or inherited): not another shape's property
        // written onto it.
        const own = new Set([root, ...safeSuperShapes(root).map((shape) => shape === null || shape === void 0 ? void 0 : shape.id)]);
        if (fields.some((field) => { var _a; return !own.has((_a = ownerOf.get(field === null || field === void 0 ? void 0 : field.property)) !== null && _a !== void 0 ? _a : ''); }))
            return false;
        const group = shapeGroup.get(root);
        if (group === 'option') {
            return (written.every((field) => OPTION_LABELS.includes(field.label)) &&
                Object.entries(OPTION_FIXED_VALUES).every(([label, value]) => written.some((field) => field.label === label && field.value === value)));
        }
        return false;
    }
    // update of one existing node
    const id = ir.id;
    if (typeof id !== 'string' || !SAFE_IRI.test(id))
        return false;
    const node = (await lookup(ctx.store, [id])).get(id);
    if (!node || !node.types.length)
        return false;
    const groups = groupsOf(node.types, classGroup);
    if (groups.size !== 1)
        return false;
    if (groups.has('person')) {
        if (id !== userId || !written.every((field) => personWritablePaths.has(field.path))) {
            return false;
        }
        return true;
    }
    if (groups.has('owned')) {
        return (node.creators.includes(accountId) &&
            written.every((field) => !OWNED_FIXED_PATHS.includes(field.path)));
    }
    return false;
}
//# sourceMappingURL=planeAccess.js.map