import * as Linking from 'expo-linking';
import { Link } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text } from 'react-native';
import { Button } from '../src/components/ui/Button';
import { TextField } from '../src/components/ui/TextField';
import { AuthNotice } from '../src/features/auth/components/AuthNotice';
import { AuthScreen } from '../src/features/auth/components/AuthScreen';
import { authRepository } from '../src/features/auth/repositories/authRepository';
import { passwordSchema } from '../src/features/auth/schemas/authSchemas';
import { authErrorMessage } from '../src/features/auth/utils/authErrorMessage';
import { parseAuthRedirect } from '../src/features/auth/utils/authRedirect';
import { supabase } from '../src/services/supabase/client';
import { colors } from '../src/theme';

type ResetPasswordValues = {
  password: string;
  confirmPassword: string;
};

export default function ResetPasswordScreen() {
  const url = Linking.useLinkingURL();
  const redirect = useMemo(
    () => (url ? parseAuthRedirect(url, 'reset-password', 'recovery') : null),
    [url],
  );
  const [linkResult, setLinkResult] = useState<{
    url: string;
    error?: string;
    ready: boolean;
  } | null>(null);
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    getValues,
    formState: { isSubmitting, errors },
  } = useForm<ResetPasswordValues>({
    defaultValues: { password: '', confirmPassword: '' },
  });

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
      .then(({ error }) => {
        if (!active) {
          return;
        }
        if (error) {
          setLinkResult({
            url,
            ready: false,
            error: authErrorMessage(error),
          });
          return;
        }
        setLinkResult({ url, ready: true });
      })
      .catch((error: unknown) => {
        if (active) {
          setLinkResult({
            url,
            ready: false,
            error: authErrorMessage(error),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [redirect, url]);

  const currentLinkResult = linkResult?.url === url ? linkResult : null;
  const linkReady = currentLinkResult?.ready ?? false;
  const isCheckingLink =
    Boolean(url && redirect && !('error' in redirect) && supabase) &&
    !currentLinkResult;
  const linkMessage = !url
    ? 'Open the password reset link from your email to continue.'
    : !redirect
      ? 'This password reset link is invalid or has expired.'
      : 'error' in redirect
        ? redirect.error
        : !supabase
          ? 'Supabase is not configured for this app.'
          : (currentLinkResult?.error ?? null);
  const message = formMessage ?? linkMessage;

  const onSubmit = async (values: ResetPasswordValues) => {
    setFormMessage(null);
    setIsSuccess(false);

    const parsed = passwordSchema.safeParse(values.password);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      if (issue) {
        setError('password', { type: 'validation', message: issue.message });
      }
      return;
    }
    if (values.password !== values.confirmPassword) {
      setError('confirmPassword', {
        type: 'validation',
        message: 'Passwords do not match',
      });
      return;
    }

    try {
      const { error } = await authRepository.updatePassword(parsed.data);
      if (error) {
        setFormMessage(authErrorMessage(error));
        return;
      }
      setIsSuccess(true);
      setFormMessage('Your password has been updated.');
    } catch (error) {
      setFormMessage(authErrorMessage(error));
    }
  };

  return (
    <AuthScreen
      title="Choose a new password"
      description="Use at least 8 characters, including lowercase and uppercase letters and a number."
      footer={
        isSuccess ? (
          <Link href="/(app)/home" style={styles.link}>
            Continue to RunTrack
          </Link>
        ) : (
          <Text style={styles.footer}>
            Need to start over?{' '}
            <Link href="/(auth)/forgot-password" style={styles.link}>
              Request another link
            </Link>
          </Text>
        )
      }
    >
      {message ? (
        <AuthNotice
          message={message}
          variant={
            isSuccess ? 'success' : linkReady && !formMessage ? 'info' : 'error'
          }
        />
      ) : null}
      {isCheckingLink ? (
        <AuthNotice variant="info" message="Checking your reset link…" />
      ) : null}
      {linkReady ? (
        <>
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                label="New password"
                autoCapitalize="none"
                autoComplete="new-password"
                secureTextEntry
                textContentType="newPassword"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                label="Confirm new password"
                autoCapitalize="none"
                autoComplete="new-password"
                secureTextEntry
                textContentType="newPassword"
                value={value}
                onChangeText={(nextValue) => {
                  onChange(nextValue);
                  if (nextValue === getValues('password')) {
                    clearErrors('confirmPassword');
                  }
                }}
                onBlur={onBlur}
                error={errors.confirmPassword?.message}
              />
            )}
          />
          <Button
            label="Update password"
            loading={isSubmitting}
            onPress={() => void handleSubmit(onSubmit)()}
          />
        </>
      ) : null}
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  footer: { color: colors.muted, fontSize: 15 },
  link: { color: colors.primary, fontWeight: '700' },
});
