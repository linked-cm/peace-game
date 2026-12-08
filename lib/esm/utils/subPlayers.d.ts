export type SubPlayerAccount = {
    id: string;
    accountOf: {
        id: string;
        givenName?: string;
        familyName?: string;
    };
};
/**
 * Keeps one account per person. Prefer the active signed-in account when it is
 * available; otherwise use the account IRI as a deterministic fallback.
 */
export declare function selectUniqueSubPlayerAccounts<T extends SubPlayerAccount>(accounts: T[], preferredAccountId?: string): T[];
/**
 * Returns a stable selector order: the signed-in team leader first, followed
 * by the remaining team members alphabetically.
 */
export declare function sortSubPlayers<T extends SubPlayerAccount>(accounts: T[], leaderId: string, locale?: string): T[];
