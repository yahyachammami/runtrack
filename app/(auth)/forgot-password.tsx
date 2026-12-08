import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import * as Linking from 'expo-linking';
import { Link } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { Button } from '../../src/components/ui/Button';
import { TextField } from '../../src/components/ui/TextField';
import { AuthNotice } from '../../src/features/auth/components/AuthNotice';
import { AuthScreen } from '../../src/features/auth/components/AuthScreen';
import { authRepository } from '../../src/features/auth/repositories/authRepository';
import { authErrorMessage } from '../../src/features/auth/utils/authErrorMessage';
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from '../../src/features/auth/schemas/authSchemas';
import { colors } from '../../src/theme';
import { isSupabaseConfigured } from '../../src/services/supabase/config';

export default function ForgotPasswordScreen() {
  const [message, setMessage] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting, errors },
  } = useForm<ForgotPasswordValues>({ defaultValues: { email: '' } });

  const onSubmit = async (values: ForgotPasswordValues) => {
    setMessage(null);
    setSuccess(false);
    const parsed = forgotPasswordSchema.safeParse(values);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      if (issue) {
        setError('email', { type: 'validation', message: issue.message });
      }
      return;
    }

    try {
      const { error } = await authRepository.sendPasswordReset(
        parsed.data.email,
        Linking.createURL('reset-password'),
      );
      if (error) {
        setMessage(authErrorMessage(error));
      } else {
        setSuccess(true);
        setMessage('If that email is registered, a reset link is on its way.');
      }
    } catch (error) {
      setMessage(authErrorMessage(error));
    }
  };

  return (
    <AuthScreen
      title="Reset your password"
      description="We’ll send a secure link to the email address on your account."
      footer={
        <Text style={styles.footer}>
          Remembered it?{' '}
          <Link href="/(auth)/sign-in" style={styles.link}>
            Back to sign in
          </Link>
        </Text>
      }
    >
      {!isSupabaseConfigured ? (
        <AuthNotice
          variant="info"
          message="Authentication is not connected yet. Add your Supabase URL and publishable key to the local environment file."
        />
      ) : null}
      {message ? (
        <AuthNotice message={message} variant={success ? 'success' : 'error'} />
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
      <Button
        label="Send reset link"
        loading={isSubmitting}
        disabled={!isSupabaseConfigured}
        onPress={() => void handleSubmit(onSubmit)()}
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  footer: { color: colors.muted, fontSize: 15 },
  link: { color: colors.primary, fontWeight: '700' },
});
