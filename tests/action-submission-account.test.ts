import { afterEach, describe, expect, it, vi } from 'vitest';
import { Auth } from '@_linked/auth/utils/auth';
import { UserAccount } from '@_linked/sioc/shapes/UserAccount';
import { createSubmissionAccountQuery } from '../src/shapes/ActionSubmissionProvider.js';

describe('action submission account lookup', () => {
  const originalAccountType = Auth.accountType;

  afterEach(() => {
    Auth.accountType = originalAccountType;
  });

  it('uses the account shape configured by the host app', () => {
    class ConfiguredAccount extends UserAccount {}
    const select = vi
      .spyOn(ConfiguredAccount, 'select')
      .mockReturnValue({ configured: true } as never);
    Auth.accountType = ConfiguredAccount;

    expect(createSubmissionAccountQuery()).toEqual({ configured: true });
    expect(select).toHaveBeenCalledOnce();
  });
});
