import { supabase } from '../../../services/supabase/client';
import type { SignInValues, SignUpValues } from '../schemas/authSchemas';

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
