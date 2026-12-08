import { supabase } from '../../../services/supabase/client';
import type { SignInValues, SignUpValues } from '../schemas/authSchemas';

function requireSupabase() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.',
    );
  }
  return supabase;
}

export const authRepository = {
  async signIn(values: SignInValues) {
    const client = requireSupabase();
    return client.auth.signInWithPassword(values);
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
