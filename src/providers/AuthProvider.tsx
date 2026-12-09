import type { Session, User } from '@supabase/supabase-js';
import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { AppState, Platform } from 'react-native';
import { authErrorMessage } from '../features/auth/utils/authErrorMessage';
import { supabase } from '../services/supabase/client';

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  initializationError: string | null;
  retrySessionLoad: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(supabase));
  const [initializationError, setInitializationError] = useState<string | null>(
    null,
  );
  const isMounted = useRef(false);

  const retrySessionLoad = useCallback(async () => {
    if (!supabase) {
      setSession(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setInitializationError(null);
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        throw error;
      }
      if (isMounted.current) {
        setSession(data.session);
      }
    } catch (error) {
      if (isMounted.current) {
        setInitializationError(authErrorMessage(error));
      }
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  }, []);

  // On native, Supabase cannot detect focus itself: refresh tokens only while
  // the app is in the foreground, and resume immediately when it returns.
  useEffect(() => {
    const client = supabase;
    if (!client || Platform.OS === 'web') {
      return;
    }

    const syncAutoRefresh = (state: string | null | undefined) => {
      const action =
        state === 'active'
          ? client.auth.startAutoRefresh()
          : client.auth.stopAutoRefresh();
      action.catch((error: unknown) => {
        console.error(
          'Unable to update Supabase token refresh:',
          authErrorMessage(error),
        );
      });
    };

    syncAutoRefresh(AppState.currentState);
    const subscription = AppState.addEventListener('change', syncAutoRefresh);
    return () => {
      subscription.remove();
      void client.auth.stopAutoRefresh();
    };
  }, []);

  useEffect(() => {
    isMounted.current = true;
    if (!supabase) {
      return () => {
        isMounted.current = false;
      };
    }
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setInitializationError(null);
      setIsLoading(false);
    });

    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!isMounted.current) {
          return;
        }
        if (error) {
          setInitializationError(authErrorMessage(error));
          return;
        }
        setSession(data.session);
      })
      .catch((error: unknown) => {
        if (isMounted.current) {
          setInitializationError(authErrorMessage(error));
        }
      })
      .finally(() => {
        if (isMounted.current) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted.current = false;
      subscription.unsubscribe();
    };
  }, [retrySessionLoad]);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isLoading,
        initializationError,
        retrySessionLoad,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
