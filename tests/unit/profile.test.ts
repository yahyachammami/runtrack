import { describe, expect, it } from '@jest/globals';
import {
  toProfile,
  type ProfileRow,
} from '../../src/features/profiles/types/profile';

const row: ProfileRow = {
  id: '00000000-0000-0000-0000-00000000000a',
  email: 'alice@example.test',
  display_name: 'Alice Runner',
  username: 'alice_01',
  avatar_url: null,
  preferred_units: 'miles',
  running_preferences: {},
  visibility_settings: { profile: 'private' },
  created_at: '2026-12-08T00:00:00Z',
  updated_at: '2026-12-08T00:00:00Z',
};

describe('toProfile', () => {
  it('keeps valid rows and narrows preferred units', () => {
    expect(toProfile(row).preferred_units).toBe('miles');
  });

  it('rejects units the database constraint does not allow', () => {
    expect(() => toProfile({ ...row, preferred_units: 'furlongs' })).toThrow(
      'Unexpected preferred_units value "furlongs".',
    );
  });
});
