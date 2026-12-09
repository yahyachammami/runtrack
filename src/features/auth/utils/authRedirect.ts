export type AuthRedirectType = 'signup' | 'recovery';

export type AuthRedirectResult =
  { accessToken: string; refreshToken: string } | { error: string };

export function parseAuthRedirect(
  url: string,
  expectedRoute: 'auth-callback' | 'reset-password',
  expectedType: AuthRedirectType,
): AuthRedirectResult | null {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return null;
  }

  // runtrack, runtrack-dev and runtrack-preview are the build-variant schemes
  // from app.config.ts; exp is Expo Go; http(s) is web.
  if (!/^(runtrack(-dev|-preview)?|exp|https?):$/.test(parsedUrl.protocol)) {
    return null;
  }

  const pathSegments = [
    parsedUrl.hostname,
    ...parsedUrl.pathname.split('/').filter(Boolean),
  ].filter((segment) => segment && segment !== '--');

  if (pathSegments.at(-1) !== expectedRoute) {
    return null;
  }

  const params = new URLSearchParams(parsedUrl.search);
  const hashParams = new URLSearchParams(parsedUrl.hash.replace(/^#/, ''));
  hashParams.forEach((value, key) => {
    if (!params.has(key)) {
      params.set(key, value);
    }
  });

  const errorDescription =
    params.get('error_description') ?? params.get('error');
  if (errorDescription) {
    return { error: errorDescription };
  }

  if (params.get('type') !== expectedType) {
    return null;
  }

  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  if (!accessToken || !refreshToken) {
    return {
      error: 'The authentication link is incomplete or has expired.',
    };
  }

  return { accessToken, refreshToken };
}
