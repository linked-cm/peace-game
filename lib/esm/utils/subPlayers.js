/**
 * Keeps one account per person. Prefer the active signed-in account when it is
 * available; otherwise use the account IRI as a deterministic fallback.
 */
export function selectUniqueSubPlayerAccounts(accounts, preferredAccountId) {
    const selectedByPerson = new Map();
    for (const account of accounts) {
        const selected = selectedByPerson.get(account.accountOf.id);
        if (!selected ||
            account.id === preferredAccountId ||
            (selected.id !== preferredAccountId &&
                account.id.localeCompare(selected.id) < 0)) {
            selectedByPerson.set(account.accountOf.id, account);
        }
    }
    return [...selectedByPerson.values()];
}
/**
 * Returns a stable selector order: the signed-in team leader first, followed
 * by the remaining team members alphabetically.
 */
export function sortSubPlayers(accounts, leaderId, locale) {
    const collator = new Intl.Collator(locale, { sensitivity: 'base' });
    return [...accounts].sort((a, b) => {
        var _a, _b, _c, _d;
        if (a.accountOf.id === leaderId)
            return -1;
        if (b.accountOf.id === leaderId)
            return 1;
        const aName = `${(_a = a.accountOf.givenName) !== null && _a !== void 0 ? _a : ''} ${(_b = a.accountOf.familyName) !== null && _b !== void 0 ? _b : ''}`.trim();
        const bName = `${(_c = b.accountOf.givenName) !== null && _c !== void 0 ? _c : ''} ${(_d = b.accountOf.familyName) !== null && _d !== void 0 ? _d : ''}`.trim();
        return collator.compare(aName, bName) || a.id.localeCompare(b.id);
    });
}
//# sourceMappingURL=subPlayers.js.map