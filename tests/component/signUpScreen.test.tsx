import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import {
  render,
  screen,
  userEvent,
  waitFor,
} from '@testing-library/react-native';
import type { ReactNode } from 'react';
import SignUpScreen from '../../app/(auth)/sign-up';
import { authRepository } from '../../src/features/auth/repositories/authRepository';

const mockReplace = jest.fn();
jest.mock('expo-router', () => ({
  Link: ({ children }: { children: ReactNode }) => children,
  router: { replace: (...args: unknown[]) => mockReplace(...args) },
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
    isUsernameAvailable: jest.fn(),
    signUp: jest.fn(),
  },
}));

const repository = jest.mocked(authRepository);

async function fillAndSubmit(username: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Display name'), 'Alice Runner');
  await user.type(screen.getByLabelText('Username'), username);
  await user.type(screen.getByLabelText('Email'), 'alice@example.test');
  await user.type(screen.getByLabelText('Password'), 'RunTrack7');
  await user.press(screen.getByRole('button', { name: 'Create account' }));
}

describe('SignUpScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows validation errors without calling Supabase', async () => {
    await render(<SignUpScreen />);
    await userEvent
      .setup()
      .press(screen.getByRole('button', { name: 'Create account' }));

    expect(
      await screen.findByText('Display name must be at least 2 characters'),
    ).toBeOnTheScreen();
    expect(repository.isUsernameAvailable).not.toHaveBeenCalled();
    expect(repository.signUp).not.toHaveBeenCalled();
  });

  it('blocks sign-up when the username is taken', async () => {
    repository.isUsernameAvailable.mockResolvedValue(false);
    await render(<SignUpScreen />);

    await fillAndSubmit('Alice_01');

    expect(
      await screen.findByText(
        'That username is already in use. Choose another one.',
      ),
    ).toBeOnTheScreen();
    expect(repository.isUsernameAvailable).toHaveBeenCalledWith('alice_01');
    expect(repository.signUp).not.toHaveBeenCalled();
  });

  it('signs up and opens the confirmation code screen', async () => {
    repository.isUsernameAvailable.mockResolvedValue(true);
    repository.signUp.mockResolvedValue({
      data: { user: null, session: null },
      error: null,
    } as Awaited<ReturnType<typeof authRepository.signUp>>);
    await render(<SignUpScreen />);

    await fillAndSubmit('alice_01');

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith({
        pathname: '/(auth)/verify-email',
        params: { email: 'alice@example.test' },
      }),
    );
    expect(repository.signUp).toHaveBeenCalledWith(
      {
        displayName: 'Alice Runner',
        username: 'alice_01',
        email: 'alice@example.test',
        password: 'RunTrack7',
      },
      'runtrack-dev://auth-callback',
    );
  });
});
