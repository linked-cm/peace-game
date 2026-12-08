/**
 * True when the account is an admin for the team side (starting more than one team, event teams,
 * managing any team): its stored email is `ADMIN_EMAIL` or a built-in admin address. The account
 * is read with `Auth.accountType`, the class every account is stored as, so email registrations
 * are found too.
 */
export declare function isAdminAccount(account: {
    id: string;
} | null | undefined): Promise<boolean>;
