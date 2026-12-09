import { describe, expect, it } from '@jest/globals';
import { authErrorMessage } from '../../src/features/auth/utils/authErrorMessage';

describe('authErrorMessage', () => {
  it('provides actionable messages for authentication conflicts', () => {
    expect(authErrorMessage({ code: '23505', message: 'duplicate key' })).toBe(
      'That username is already in use. Choose another one.',
    );
    expect(
      authErrorMessage({ code: 'invalid_credentials', message: 'denied' }),
    ).toBe('The email or password is incorrect.');
  });

  it('explains the masked error from a failed profile trigger', () => {
    expect(
      authErrorMessage({
        code: 'unexpected_failure',
        message: 'Database error saving new user',
      }),
    ).toMatch(/username may have just been taken/);
  });

  it('preserves useful error details and gives unknown errors a safe fallback', () => {
    expect(authErrorMessage(new Error('Network unavailable'))).toBe(
      'Network unavailable',
    );
    expect(authErrorMessage(null)).toBe(
      'Something went wrong. Please try again.',
    );
  });
});
