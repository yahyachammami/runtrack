import type { Tables } from '../../../services/supabase/database.types';

export type ProfileRow = Tables<'profiles'>;

/** Values allowed by the profiles_preferred_units CHECK constraint. */
export const PREFERRED_UNITS = ['kilometers', 'miles'] as const;
export type PreferredUnits = (typeof PREFERRED_UNITS)[number];

/**
 * Application profile. Same as the database row, but with preferred_units
 * narrowed: generated types show CHECK-constrained columns as plain strings.
 */
export type Profile = Omit<ProfileRow, 'preferred_units'> & {
  preferred_units: PreferredUnits;
};

export function toProfile(row: ProfileRow): Profile {
  const units = row.preferred_units;
  if (!PREFERRED_UNITS.includes(units as PreferredUnits)) {
    throw new Error(`Unexpected preferred_units value "${units}".`);
  }
  return { ...row, preferred_units: units as PreferredUnits };
}
