import { describe, expect, it } from '@jest/globals';
import { parseAuthRedirect } from '../../src/features/auth/utils/authRedirect';

describe('parseAuthRedirect', () => {
  it('reads recovery tokens from a native callback fragment', () => {
    expect(
      parseAuthRedirect(
        'runtrack://reset-password#access_token=access&refresh_token=refresh&type=recovery',
        'reset-password',
        'recovery',
      ),
    ).toEqual({ accessToken: 'access', refreshToken: 'refresh' });
  });

  it('accepts development and preview build schemes but not others', () => {
    const fragment = '#access_token=access&refresh_token=refresh&type=signup';
    for (const scheme of ['runtrack-dev', 'runtrack-preview']) {
      expect(
        parseAuthRedirect(
          `${scheme}://auth-callback${fragment}`,
          'auth-callback',
          'signup',
        ),
      ).toEqual({ accessToken: 'access', refreshToken: 'refresh' });
    }
    expect(
      parseAuthRedirect(
        `evil://auth-callback${fragment}`,
        'auth-callback',
        'signup',
      ),
    ).toBeNull();
  });

  it('supports Expo Go callback URLs', () => {
    expect(
      parseAuthRedirect(
        'exp://127.0.0.1:8081/--/auth-callback#access_token=access&refresh_token=refresh&type=signup',
        'auth-callback',
        'signup',
      ),
    ).toEqual({ accessToken: 'access', refreshToken: 'refresh' });
  });

  it('rejects a callback with the wrong route or token type', () => {
    expect(
      parseAuthRedirect(
        'runtrack://auth-callback#access_token=access&refresh_token=refresh&type=recovery',
        'auth-callback',
        'signup',
      ),
    ).toBeNull();
    expect(
      parseAuthRedirect(
        'runtrack://sign-in#access_token=access&refresh_token=refresh&type=signup',
        'auth-callback',
        'signup',
      ),
    ).toBeNull();
  });

  it('returns provider errors and rejects incomplete credentials', () => {
    expect(
      parseAuthRedirect(
        'runtrack://reset-password#error_description=Link%20expired',
        'reset-password',
        'recovery',
      ),
    ).toEqual({ error: 'Link expired' });
    expect(
      parseAuthRedirect(
        'runtrack://reset-password#access_token=access&type=recovery',
        'reset-password',
        'recovery',
      ),
    ).toEqual({
      error: 'The authentication link is incomplete or has expired.',
    });
  });
});
