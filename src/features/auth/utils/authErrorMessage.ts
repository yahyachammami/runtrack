type ErrorDetails = {
  code?: string;
  message?: string;
};

function getErrorDetails(error: unknown): ErrorDetails {
  if (error instanceof Error) {
    const code =
      'code' in error && typeof error.code === 'string'
        ? error.code
        : undefined;
    return { code, message: error.message };
  }

  if (typeof error === 'object' && error !== null) {
    return {
      code:
        'code' in error && typeof error.code === 'string'
          ? error.code
          : undefined,
      message:
        'message' in error && typeof error.message === 'string'
          ? error.message
          : undefined,
    };
  }

  return {};
}

export function authErrorMessage(error: unknown): string {
  const details = getErrorDetails(error);

  switch (details.code) {
    case '23505':
      return 'That username is already in use. Choose another one.';
    case 'invalid_credentials':
      return 'The email or password is incorrect.';
    case 'email_not_confirmed':
      return 'Confirm your email address before signing in. Tap "Have a confirmation code?" to enter the code from the email.';
    case 'otp_expired':
      return 'This code or link has expired or was already used. Send a new code, or sign in if you already confirmed your email.';
    case 'over_email_send_rate_limit':
      return 'Too many emails were sent. Wait a minute and try again.';
    case 'user_already_exists':
      return 'An account with this email already exists.';
    default:
      // Supabase Auth masks profile-trigger failures (for example a username
      // taken between the availability check and sign-up) as this message.
      if (details.message === 'Database error saving new user') {
        return 'We could not create your profile. The username may have just been taken. Choose another one and try again.';
      }
      return details.message ?? 'Something went wrong. Please try again.';
  }
}
