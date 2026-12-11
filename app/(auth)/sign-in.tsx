import { Link } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text } from 'react-native';
import { Button } from '../../src/components/ui/Button';
import { TextField } from '../../src/components/ui/TextField';
import { AuthNotice } from '../../src/features/auth/components/AuthNotice';
import { AuthScreen } from '../../src/features/auth/components/AuthScreen';
import { authRepository } from '../../src/features/auth/repositories/authRepository';
import {
  signInSchema,
  type SignInValues,
} from '../../src/features/auth/schemas/authSchemas';
import { authErrorMessage } from '../../src/features/auth/utils/authErrorMessage';
import { isSupabaseConfigured } from '../../src/services/supabase/config';
import { colors } from '../../src/theme';

export default function SignInScreen() {
  const [message, setMessage] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting, errors },
  } = useForm<SignInValues>({
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: SignInValues) => {
    setMessage(null);
    const parsed = signInSchema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === 'email' || field === 'password') {
          setError(field, { type: 'validation', message: issue.message });
        }
      }
      return;
    }

    try {
      const { error } = await authRepository.signIn(parsed.data);
      if (error) {
        setMessage(authErrorMessage(error));
      }
    } catch (error) {
      setMessage(authErrorMessage(error));
    }
  };

  return (
    <AuthScreen
      title="Welcome back"
      description="Sign in to pick up where your next run begins."
      footer={
        <Text style={styles.footer}>
          New to RunTrack?{' '}
          <Link href="/(auth)/sign-up" style={styles.link}>
            Create an account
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
      {message ? <AuthNotice message={message} /> : null}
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
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            label="Password"
            autoCapitalize="none"
            autoComplete="current-password"
            secureTextEntry
            textContentType="password"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
          />
        )}
      />
      <Link href="/(auth)/forgot-password" style={styles.link}>
        Forgot password?
      </Link>
      <Link href="/(auth)/verify-email" style={styles.link}>
        Have a confirmation code?
      </Link>
      <Button
        label="Sign in"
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
