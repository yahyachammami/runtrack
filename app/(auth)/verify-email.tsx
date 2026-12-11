import * as Linking from 'expo-linking';
import { Link, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text } from 'react-native';
import { Button } from '../../src/components/ui/Button';
import { TextField } from '../../src/components/ui/TextField';
import { AuthNotice } from '../../src/features/auth/components/AuthNotice';
import { AuthScreen } from '../../src/features/auth/components/AuthScreen';
import { authRepository } from '../../src/features/auth/repositories/authRepository';
import {
  verifyEmailSchema,
  type VerifyEmailValues,
} from '../../src/features/auth/schemas/authSchemas';
import { authErrorMessage } from '../../src/features/auth/utils/authErrorMessage';
import { isSupabaseConfigured } from '../../src/services/supabase/config';
import { colors } from '../../src/theme';

type Notice = { message: string; variant: 'error' | 'success' };

/**
 * Confirms a new account with the code from the confirmation email. On
 * success Supabase returns a session, and the root layout's protected routes
 * move the user to the app.
 */
export default function VerifyEmailScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [resending, setResending] = useState(false);
  const {
    control,
    getValues,
    handleSubmit,
    setError,
    formState: { isSubmitting, errors },
  } = useForm<VerifyEmailValues>({
    defaultValues: {
      email: typeof params.email === 'string' ? params.email : '',
      code: '',
    },
  });

  const onSubmit = async (values: VerifyEmailValues) => {
    setNotice(null);
    const parsed = verifyEmailSchema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === 'email' || field === 'code') {
          setError(field, { type: 'validation', message: issue.message });
        }
      }
      return;
    }

    try {
      const { error } = await authRepository.verifyEmailCode(parsed.data);
      if (error) {
        setNotice({ message: authErrorMessage(error), variant: 'error' });
      }
    } catch (error) {
      setNotice({ message: authErrorMessage(error), variant: 'error' });
    }
  };

  const onResend = async () => {
    setNotice(null);
    const email = verifyEmailSchema.shape.email.safeParse(getValues('email'));
    if (!email.success) {
      setError('email', {
        type: 'validation',
        message: 'Enter a valid email address',
      });
      return;
    }

    setResending(true);
    try {
      const { error } = await authRepository.resendConfirmation(
        email.data,
        Linking.createURL('auth-callback'),
      );
      setNotice(
        error
          ? { message: authErrorMessage(error), variant: 'error' }
          : {
              message: 'A new code is on its way. Check your inbox and spam.',
              variant: 'success',
            },
      );
    } catch (error) {
      setNotice({ message: authErrorMessage(error), variant: 'error' });
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthScreen
      title="Confirm your email"
      description="We sent a code to your email. Enter it here to finish creating your account."
      footer={
        <Text style={styles.footer}>
          Already confirmed?{' '}
          <Link href="/(auth)/sign-in" style={styles.link}>
            Sign in
          </Link>
        </Text>
      }
    >
      {notice ? (
        <AuthNotice message={notice.message} variant={notice.variant} />
      ) : null}
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            label="Email"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.email?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="code"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            label="Confirmation code"
            autoComplete="one-time-code"
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            maxLength={12}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.code?.message}
          />
        )}
      />
      <Button
        label="Confirm email"
        loading={isSubmitting}
        disabled={!isSupabaseConfigured || resending}
        onPress={() => void handleSubmit(onSubmit)()}
      />
      <Button
        label="Send a new code"
        variant="secondary"
        loading={resending}
        disabled={!isSupabaseConfigured || isSubmitting}
        onPress={() => void onResend()}
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  footer: { color: colors.muted, fontSize: 15 },
  link: { color: colors.primary, fontWeight: '700' },
});
