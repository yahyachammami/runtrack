import { supabase } from '../../../services/supabase/client';
import type {
  SignInValues,
  SignUpValues,
  VerifyEmailValues,
} from '../schemas/authSchemas';

function requireSupabase() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY.',
    );
  }
  return supabase;
}

export const authRepository = {
  async signIn(values: SignInValues) {
    const client = requireSupabase();
    return client.auth.signInWithPassword(values);
  },
  /** Advisory check only; the database unique index is the final authority. */
  async isUsernameAvailable(username: string) {
    const client = requireSupabase();
    const { data, error } = await client.rpc('is_username_available', {
      candidate: username,
    });
    if (error) {
      throw error;
    }
    if (typeof data !== 'boolean') {
      throw new Error('Unexpected response while checking the username.');
    }
    return data;
  },
  async signUp(values: SignUpValues, emailRedirectTo: string) {
    const client = requireSupabase();
    return client.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        emailRedirectTo,
        data: {
          display_name: values.displayName,
          username: values.username,
        },
      },
    });
  },
  /**
   * Confirms a new account with the code from the confirmation email. Unlike
   * the link, this does not depend on the email app opening RunTrack, and a
   * link already opened by a mail scanner does not affect it.
   */
  async verifyEmailCode(values: VerifyEmailValues) {
    const client = requireSupabase();
    return client.auth.verifyOtp({
      email: values.email,
      token: values.code,
      type: 'email',
    });
  },
  async resendConfirmation(email: string, emailRedirectTo: string) {
    const client = requireSupabase();
    return client.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo },
    });
  },
  async sendPasswordReset(email: string, redirectTo: string) {
    const client = requireSupabase();
    return client.auth.resetPasswordForEmail(email, {
      redirectTo,
    });
  },
  async updatePassword(password: string) {
    const client = requireSupabase();
    return client.auth.updateUser({ password });
  },
  async signOut() {
    const client = requireSupabase();
    return client.auth.signOut();
  },
};
