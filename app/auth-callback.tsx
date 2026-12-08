import { useEffect, useMemo, useState } from 'react';
import * as Linking from 'expo-linking';
import { Link } from 'expo-router';
import { StyleSheet } from 'react-native';
import { AuthNotice } from '../src/features/auth/components/AuthNotice';
import { AuthScreen } from '../src/features/auth/components/AuthScreen';
import { supabase } from '../src/services/supabase/client';
import { colors } from '../src/theme';
import { parseAuthRedirect } from '../src/features/auth/utils/authRedirect';

export default function AuthCallbackScreen() {
  const url = Linking.useLinkingURL();
  const redirect = useMemo(
    () => (url ? parseAuthRedirect(url, 'auth-callback', 'signup') : null),
    [url],
  );
  const [result, setResult] = useState<{
    url: string;
    message: string;
    error: boolean;
  } | null>(null);

  useEffect(() => {
    let active = true;
    if (!url || !redirect || 'error' in redirect || !supabase) {
      return () => {
        active = false;
      };
    }

    void supabase.auth
      .setSession({
        access_token: redirect.accessToken,
        refresh_token: redirect.refreshToken,
      })
      .then(({ error: sessionError }) => {
        if (!active) {
          return;
        }
        if (sessionError) {
          setResult({
            url,
            error: true,
            message: sessionError.message,
          });
          return;
        }
        setResult({
          url,
          error: false,
          message: 'Your email is confirmed. You can continue to RunTrack.',
        });
      })
      .catch((sessionError: unknown) => {
        if (active) {
          setResult({
            url,
            error: true,
            message:
              sessionError instanceof Error
                ? sessionError.message
                : 'Unable to confirm your email. Please try the link again.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [redirect, url]);

  const currentResult = result?.url === url ? result : null;
  const isError =
    !url ||
    !redirect ||
    'error' in redirect ||
    !supabase ||
    currentResult?.error;
  const message = !url
    ? 'Open the confirmation link from your email to continue.'
    : !redirect
      ? 'This confirmation link is invalid or has expired.'
      : 'error' in redirect
        ? redirect.error
        : !supabase
          ? 'Supabase is not configured for this app.'
          : (currentResult?.message ?? 'Confirming your email…');

  return (
    <AuthScreen
      title="Email confirmation"
      description="Finish setting up your RunTrack account."
      footer={
        !isError && currentResult?.message ? (
          <Link href="/(app)/home" style={styles.link}>
            Continue to RunTrack
          </Link>
        ) : null
      }
    >
      <AuthNotice
        message={message}
        variant={
          isError ? 'error' : currentResult?.message ? 'success' : 'info'
        }
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  link: { color: colors.primary, fontSize: 16, fontWeight: '700' },
});
