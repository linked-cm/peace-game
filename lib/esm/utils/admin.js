/**
 * Who is an admin, by account email. Every admin check in the app goes through `isAdminEmail`, so
 * an account without an email, or a server without `ADMIN_EMAIL`, is never an admin.
 */
/** The fixed admin addresses the app's admin pages accept besides `ADMIN_EMAIL`. */
export const BUILT_IN_ADMIN_EMAILS = [
    'info@semantu.com',
    'admin@semantu.com',
    'dev@semantu.com',
    'admin@peacegame.earth',
];
/** Trimmed and lowercased (stored emails are lowercased); '' for anything else. */
function clean(value) {
    return typeof value === 'string' ? value.trim().toLowerCase() : '';
}
/**
 * True when `email` is the configured admin email (`ADMIN_EMAIL`), or, with `builtIn`, one of the
 * built-in admin addresses. An empty email is never an admin, and an unset or empty `ADMIN_EMAIL`
 * matches nothing. Ignores case and surrounding spaces.
 */
export function isAdminEmail(email, options = {}) {
    const candidate = clean(email);
    if (!candidate)
        return false;
    const configured = clean(options.adminEmail === undefined ? process.env.ADMIN_EMAIL : options.adminEmail);
    if (configured && candidate === configured)
        return true;
    return Boolean(options.builtIn) && BUILT_IN_ADMIN_EMAILS.includes(candidate);
}
/**
 * True when `email` names an admin address of any kind, ignoring case: for refusing it as a new
 * email on someone's account.
 */
export function isReservedAdminEmail(email, adminEmail) {
    const candidate = clean(email);
    if (!candidate)
        return false;
    const configured = clean(adminEmail === undefined ? process.env.ADMIN_EMAIL : adminEmail);
    return ((Boolean(configured) && candidate === configured) ||
        BUILT_IN_ADMIN_EMAILS.includes(candidate));
}
//# sourceMappingURL=admin.js.map