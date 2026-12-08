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
      return 'Confirm your email address before signing in.';
    case 'user_already_exists':
      return 'An account with this email already exists.';
    default:
      return details.message ?? 'Something went wrong. Please try again.';
  }
}
