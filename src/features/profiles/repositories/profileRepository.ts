import { supabase } from '../../../services/supabase/client';
import { toProfile, type Profile } from '../types/profile';

export const profileRepository = {
  /**
   * Returns the signed-in user's profile, or null when none exists (for
   * example an Auth user created before the profile trigger was applied).
   * RLS restricts reads to the owner, so this cannot read other profiles.
   */
  async getOwnProfile(userId: string): Promise<Profile | null> {
    if (!supabase) {
      throw new Error('Supabase is not configured.');
    }
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (error) {
      throw error;
    }
    return data ? toProfile(data) : null;
  },
};
