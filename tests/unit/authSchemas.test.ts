import { describe, expect, it } from '@jest/globals';
import {
  forgotPasswordSchema,
  passwordSchema,
  signInSchema,
  signUpSchema,
} from '../../src/features/auth/schemas/authSchemas';

describe('authentication schemas', () => {
  it('normalizes signup identity fields and enforces password strength', () => {
    expect(
      signUpSchema.parse({
        displayName: '  Alex Runner ',
        username: '  Alex.Runner ',
        email: '  alex@example.com ',
        password: 'RunTrack7',
      }),
    ).toEqual({
      displayName: 'Alex Runner',
      username: 'alex.runner',
      email: 'alex@example.com',
      password: 'RunTrack7',
    });
    expect(
      signUpSchema.safeParse({
        displayName: 'Alex',
        username: 'alex',
        email: 'alex@example.com',
        password: 'weakpass',
      }).success,
    ).toBe(false);
    expect(passwordSchema.safeParse('StrongPass7').success).toBe(true);
    // Matches Supabase's lower_upper_letters_digits password requirement.
    expect(passwordSchema.safeParse('STRONGPASS7').success).toBe(false);
  });

  it('validates sign-in and password-recovery email input', () => {
    expect(
      signInSchema.safeParse({ email: 'invalid', password: '' }).success,
    ).toBe(false);
    expect(
      forgotPasswordSchema.safeParse({ email: 'runner@example.com' }).success,
    ).toBe(true);
  });
});
