import { useCallback, useEffect, useState } from 'react';
import { authErrorMessage } from '../../auth/utils/authErrorMessage';
import { profileRepository } from '../repositories/profileRepository';
import type { Profile } from '../types/profile';

export type ProfileState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'missing' }
  | { status: 'ready'; profile: Profile };

type Settled = Exclude<ProfileState, { status: 'loading' }>;

export function useOwnProfile(userId: string | undefined) {
  const [attempt, setAttempt] = useState(0);
  const requestKey = userId ? `${userId}:${attempt}` : null;
  // Results are tagged with the request that produced them, so a new user or
  // a retry shows "loading" without resetting state inside the effect.
  const [result, setResult] = useState<{
    key: string;
    state: Settled;
  } | null>(null);

  useEffect(() => {
    if (!userId || !requestKey) {
      return;
    }
    let active = true;
    profileRepository
      .getOwnProfile(userId)
      .then((profile) => {
        if (active) {
          setResult({
            key: requestKey,
            state: profile
              ? { status: 'ready', profile }
              : { status: 'missing' },
          });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setResult({
            key: requestKey,
            state: { status: 'error', message: authErrorMessage(error) },
          });
        }
      });
    return () => {
      active = false;
    };
  }, [userId, requestKey]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const state: ProfileState =
    result && result.key === requestKey ? result.state : { status: 'loading' };

  return { state, retry };
}
