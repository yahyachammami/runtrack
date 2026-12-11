import * as Linking from 'expo-linking';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text } from 'react-native';
import { Button } from '../../src/components/ui/Button';
import { TextField } from '../../src/components/ui/TextField';
import { AuthNotice } from '../../src/features/auth/components/AuthNotice';
import { AuthScreen } from '../../src/features/auth/components/AuthScreen';
import { authRepository } from '../../src/features/auth/repositories/authRepository';
import {
  signUpSchema,
  type SignUpValues,
} from '../../src/features/auth/schemas/authSchemas';
import { authErrorMessage } from '../../src/features/auth/utils/authErrorMessage';
import { isSupabaseConfigured } from '../../src/services/supabase/config';
import { colors } from '../../src/theme';

export default function SignUpScreen() {
  const [message, setMessage] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting, errors },
  } = useForm<SignUpValues>({
    defaultValues: {
      displayName: '',
      username: '',
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: SignUpValues) => {
    setMessage(null);
    const parsed = signUpSchema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (
          field === 'displayName' ||
          field === 'username' ||
          field === 'email' ||
          field === 'password'
        ) {
          setError(field, { type: 'validation', message: issue.message });
        }
      }
      return;
    }

    try {
      const available = await authRepository.isUsernameAvailable(
        parsed.data.username,
      );
      if (!available) {
        setError('username', {
          type: 'unavailable',
          message: 'That username is already in use. Choose another one.',
        });
        return;
      }

      const { data, error } = await authRepository.signUp(
        parsed.data,
        Linking.createURL('auth-callback'),
      );
      if (error) {
        setMessage(authErrorMessage(error));
      } else if (!data.session) {
        // Confirm with the emailed code: it works even when the email app
        // cannot open RunTrack or a mail scanner already used the link.
        router.replace({
          pathname: '/(auth)/verify-email',
          params: { email: parsed.data.email },
        });
      }
    } catch (error) {
      setMessage(authErrorMessage(error));
    }
  };

  return (
    <AuthScreen
      title="Join RunTrack"
      description="Create your account and bring your running crew together."
      footer={
        <Text style={styles.footer}>
          Already have an account?{' '}
          <Link href="/(auth)/sign-in" style={styles.link}>
            Sign in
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
      {message ? <AuthNotice message={message} variant="error" /> : null}
      <Controller
        control={control}
        name="displayName"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            label="Display name"
            autoComplete="name"
            textContentType="name"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.displayName?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="username"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            label="Username"
            autoCapitalize="none"
            autoComplete="username"
            textContentType="username"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.username?.message}
          />
        )}
      />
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
      <Button
        label="Create account"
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
