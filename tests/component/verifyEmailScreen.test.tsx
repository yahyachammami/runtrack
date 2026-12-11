import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen, userEvent } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import VerifyEmailScreen from '../../app/(auth)/verify-email';
import { authRepository } from '../../src/features/auth/repositories/authRepository';

jest.mock('expo-router', () => ({
  Link: ({ children }: { children: ReactNode }) => children,
  useLocalSearchParams: () => ({ email: 'alice@example.test' }),
}));
jest.mock('expo-linking', () => ({
  createURL: (path: string) => `runtrack-dev://${path}`,
}));
jest.mock('../../src/services/supabase/config', () => ({
  isSupabaseConfigured: true,
}));
jest.mock('../../src/services/supabase/client', () => ({ supabase: null }));
jest.mock('../../src/features/auth/repositories/authRepository', () => ({
  authRepository: {
    verifyEmailCode: jest.fn(),
    resendConfirmation: jest.fn(),
  },
}));

const repository = jest.mocked(authRepository);
type VerifyResult = Awaited<ReturnType<typeof authRepository.verifyEmailCode>>;
type ResendResult = Awaited<
  ReturnType<typeof authRepository.resendConfirmation>
>;

describe('VerifyEmailScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('confirms the email with the code, ignoring spaces', async () => {
    repository.verifyEmailCode.mockResolvedValue({
      data: { user: null, session: null },
      error: null,
    } as VerifyResult);
    await render(<VerifyEmailScreen />);
    const user = userEvent.setup();

    expect(screen.getByLabelText('Email')).toHaveDisplayValue(
      'alice@example.test',
    );
    await user.type(screen.getByLabelText('Confirmation code'), '1234 5678');
    await user.press(screen.getByRole('button', { name: 'Confirm email' }));

    expect(repository.verifyEmailCode).toHaveBeenCalledWith({
      email: 'alice@example.test',
      code: '12345678',
    });
  });

  it('rejects a malformed code without calling Supabase', async () => {
    await render(<VerifyEmailScreen />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Confirmation code'), '12ab');
    await user.press(screen.getByRole('button', { name: 'Confirm email' }));

    expect(
      await screen.findByText('Enter the code from the email'),
    ).toBeOnTheScreen();
    expect(repository.verifyEmailCode).not.toHaveBeenCalled();
  });

  it('explains an expired or already used code', async () => {
    repository.verifyEmailCode.mockResolvedValue({
      data: { user: null, session: null },
      error: {
        code: 'otp_expired',
        message: 'Token has expired or is invalid',
      },
    } as unknown as VerifyResult);
    await render(<VerifyEmailScreen />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Confirmation code'), '12345678');
    await user.press(screen.getByRole('button', { name: 'Confirm email' }));

    expect(
      await screen.findByText(/expired or was already used/),
    ).toBeOnTheScreen();
  });

  it('sends a new code to the entered email', async () => {
    repository.resendConfirmation.mockResolvedValue({
      data: { user: null, session: null },
      error: null,
    } as ResendResult);
    await render(<VerifyEmailScreen />);

    await userEvent
      .setup()
      .press(screen.getByRole('button', { name: 'Send a new code' }));

    expect(
      await screen.findByText(/A new code is on its way/),
    ).toBeOnTheScreen();
    expect(repository.resendConfirmation).toHaveBeenCalledWith(
      'alice@example.test',
      'runtrack-dev://auth-callback',
    );
  });
});
