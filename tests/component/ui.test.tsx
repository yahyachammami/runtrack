import { describe, expect, it, jest } from '@jest/globals';
import { render, screen, userEvent } from '@testing-library/react-native';
import { Avatar, initialsFor } from '../../src/components/ui/Avatar';
import { Button } from '../../src/components/ui/Button';
import { ConfirmationModal } from '../../src/components/ui/ConfirmationModal';
import { ErrorState } from '../../src/components/ui/MessageState';

describe('Button', () => {
  it('calls onPress when enabled', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await render(<Button label="Start" onPress={onPress} />);

    await user.press(screen.getByRole('button', { name: 'Start' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('is disabled and busy while loading', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await render(<Button label="Save" loading onPress={onPress} />);

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toBeDisabled();
    expect(button).toBeBusy();
    await user.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('Avatar', () => {
  it('derives initials from the first and last name', () => {
    expect(initialsFor('Alice Runner')).toBe('AR');
    expect(initialsFor('  zoë  ')).toBe('Z');
    expect(initialsFor('Mary Ann Smith')).toBe('MS');
    expect(initialsFor('')).toBe('?');
  });

  it('shows initials when there is no image', async () => {
    await render(<Avatar name="Alice Runner" />);
    expect(screen.getByText('AR')).toBeOnTheScreen();
  });
});

describe('ErrorState', () => {
  it('renders as an alert with a retry action', async () => {
    const onAction = jest.fn();
    const user = userEvent.setup();
    await render(
      <ErrorState
        title="Could not load"
        message="Network unavailable"
        actionLabel="Try again"
        onAction={onAction}
      />,
    );

    expect(
      screen.getByRole('alert', { name: 'Could not load' }),
    ).toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: 'Try again' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});

describe('ConfirmationModal', () => {
  it('confirms and cancels through its buttons', async () => {
    const onConfirm = jest.fn();
    const onCancel = jest.fn();
    const user = userEvent.setup();
    await render(
      <ConfirmationModal
        visible
        title="Sign out?"
        message="You will need to sign in again."
        confirmLabel="Sign out"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    await user.press(screen.getByRole('button', { name: 'Sign out' }));
    await user.press(screen.getByRole('button', { name: 'Cancel' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
