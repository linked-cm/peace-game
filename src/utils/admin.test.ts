import { describe, expect, it } from 'vitest';
import { BUILT_IN_ADMIN_EMAILS, isAdminEmail, isReservedAdminEmail } from './admin';

describe('isAdminEmail', () => {
  const adminEmail = 'boss@example.org';

  it('accepts the configured admin email', () => {
    expect(isAdminEmail('boss@example.org', { adminEmail })).toBe(true);
    expect(isAdminEmail(' boss@example.org ', { adminEmail })).toBe(true);
  });

  it('refuses an empty or missing email, even when ADMIN_EMAIL is unset', () => {
    for (const email of [undefined, null, '', '   ', 42]) {
      expect(isAdminEmail(email, { adminEmail })).toBe(false);
      expect(isAdminEmail(email, { adminEmail: undefined, builtIn: true })).toBe(false);
      expect(isAdminEmail(email, { adminEmail: null, builtIn: true })).toBe(false);
      expect(isAdminEmail(email, { adminEmail: '', builtIn: true })).toBe(false);
    }
  });

  it('matches nothing configured when ADMIN_EMAIL is unset or empty', () => {
    expect(isAdminEmail('boss@example.org', { adminEmail: null })).toBe(false);
    expect(isAdminEmail('boss@example.org', { adminEmail: '' })).toBe(false);
    expect(isAdminEmail('boss@example.org', { adminEmail: '  ' })).toBe(false);
  });

  it('reads ADMIN_EMAIL from the environment by default', () => {
    const saved = process.env.ADMIN_EMAIL;
    try {
      delete process.env.ADMIN_EMAIL;
      expect(isAdminEmail('')).toBe(false);
      expect(isAdminEmail('someone@example.org')).toBe(false);
      process.env.ADMIN_EMAIL = 'env-admin@example.org';
      expect(isAdminEmail('env-admin@example.org')).toBe(true);
    } finally {
      if (saved === undefined) delete process.env.ADMIN_EMAIL;
      else process.env.ADMIN_EMAIL = saved;
    }
  });

  it('accepts the built-in addresses only with builtIn', () => {
    for (const email of BUILT_IN_ADMIN_EMAILS) {
      expect(isAdminEmail(email, { adminEmail })).toBe(false);
      expect(isAdminEmail(email, { adminEmail, builtIn: true })).toBe(true);
      expect(isAdminEmail(email, { adminEmail: null, builtIn: true })).toBe(true);
    }
  });

  it('ignores case on both sides; another address is not the admin', () => {
    expect(isAdminEmail('Boss@Example.org', { adminEmail })).toBe(true);
    expect(isAdminEmail('boss@example.org', { adminEmail: 'BOSS@example.org' })).toBe(true);
    expect(isAdminEmail('DEV@semantu.com', { adminEmail, builtIn: true })).toBe(true);
    expect(isAdminEmail('boss@example.org.evil', { adminEmail, builtIn: true })).toBe(false);
    expect(isAdminEmail('xboss@example.org', { adminEmail })).toBe(false);
  });
});

describe('isReservedAdminEmail', () => {
  it('covers the configured and built-in addresses in any case', () => {
    expect(isReservedAdminEmail('BOSS@example.org ', 'boss@example.org')).toBe(true);
    expect(isReservedAdminEmail('Info@Semantu.com', 'boss@example.org')).toBe(true);
    expect(isReservedAdminEmail('info@semantu.com', null)).toBe(true);
    expect(isReservedAdminEmail('Admin@PeaceGame.earth', null)).toBe(true);
  });

  it('is false for other or empty addresses, and an unset ADMIN_EMAIL reserves nothing extra', () => {
    expect(isReservedAdminEmail('player@example.org', 'boss@example.org')).toBe(false);
    expect(isReservedAdminEmail('', 'boss@example.org')).toBe(false);
    expect(isReservedAdminEmail('', null)).toBe(false);
    expect(isReservedAdminEmail('player@example.org', '')).toBe(false);
  });
});
