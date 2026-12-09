export const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();

/**
 * Publishable (client-safe) key. EXPO_PUBLIC_SUPABASE_ANON_KEY is still read so
 * existing local .env files keep working; prefer the publishable key name.
 */
export const supabasePublishableKey = (
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
)?.trim();

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabasePublishableKey) &&
  !supabaseUrl?.includes('your-project') &&
  !supabasePublishableKey?.includes('your-publishable-key');
