import { Auth } from '@_linked/auth/utils/auth';
import { isAdminEmail } from './admin.js';

/**
 * True when the account is an admin for the team side (starting more than one team, event teams,
 * managing any team): its stored email is `ADMIN_EMAIL` or a built-in admin address. The account
 * is read with `Auth.accountType`, the class every account is stored as, so email registrations
 * are found too.
 */
export async function isAdminAccount(account: { id: string } | null | undefined): Promise<boolean> {
  if (!account?.id) return false;
  const stored = await Auth.accountType.select((a) => [a.email])
    .where((a) => a.equals({ id: account.id }))
    .one();
  return isAdminEmail(stored?.email, { builtIn: true });
}
