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

  it('preserves useful error details and gives unknown errors a safe fallback', () => {
    expect(authErrorMessage(new Error('Network unavailable'))).toBe(
      'Network unavailable',
    );
    expect(authErrorMessage(null)).toBe(
      'Something went wrong. Please try again.',
    );
  });
});
