import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmationModal,
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../src/components/ui';
import { AuthNotice } from '../../src/features/auth/components/AuthNotice';
import { authRepository } from '../../src/features/auth/repositories/authRepository';
import { authErrorMessage } from '../../src/features/auth/utils/authErrorMessage';
import { useOwnProfile } from '../../src/features/profiles/hooks/useOwnProfile';
import { useAuth } from '../../src/providers/AuthProvider';
import { colors, spacing } from '../../src/theme';

export default function HomeScreen() {
  const { user } = useAuth();
  const { state, retry } = useOwnProfile(user?.id);
  const [confirmingSignOut, setConfirmingSignOut] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  const signOut = async () => {
    setSignOutError(null);
    setIsSigningOut(true);
    try {
      const { error } = await authRepository.signOut();
      if (error) {
        setSignOutError(authErrorMessage(error));
      }
    } catch (error) {
      setSignOutError(authErrorMessage(error));
    } finally {
      setIsSigningOut(false);
      setConfirmingSignOut(false);
    }
  };

  const renderProfile = () => {
    switch (state.status) {
      case 'loading':
        return <LoadingState message="Loading your profile…" />;
      case 'error':
        return (
          <ErrorState
            title="Could not load your profile"
            message={state.message}
            actionLabel="Try again"
            onAction={retry}
          />
        );
      case 'missing':
        return (
          <EmptyState
            title="Profile not found"
            message="Your account exists but has no RunTrack profile. Sign out and contact support if this keeps happening."
          />
        );
      case 'ready': {
        const { profile } = state;
        return (
          <Card style={styles.profileCard}>
            <Avatar name={profile.display_name} uri={profile.avatar_url} />
            <View style={styles.profileText}>
              <Text style={styles.name}>{profile.display_name}</Text>
              <Text style={styles.muted}>@{profile.username}</Text>
              <Badge
                label={
                  profile.preferred_units === 'miles' ? 'MILES' : 'KILOMETERS'
                }
              />
            </View>
          </Card>
        );
      }
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>RUNTRACK</Text>
        <Text style={styles.title}>You’re in.</Text>
        {renderProfile()}
        <Text style={styles.muted}>
          Groups, events and live tracking are the next build stages and are not
          available yet.
        </Text>
        {signOutError ? <AuthNotice message={signOutError} /> : null}
        <Button
          label="Sign out"
          variant="secondary"
          onPress={() => setConfirmingSignOut(true)}
        />
      </ScrollView>
      <ConfirmationModal
        visible={confirmingSignOut}
        title="Sign out?"
        message="You will need your email and password to sign in again."
        confirmLabel="Sign out"
        destructive
        loading={isSigningOut}
        onConfirm={() => void signOut()}
        onCancel={() => setConfirmingSignOut(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 2,
  },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  profileCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  profileText: { flex: 1, gap: spacing.xs },
  name: { color: colors.text, fontSize: 18, fontWeight: '700' },
  muted: { color: colors.muted, fontSize: 15, lineHeight: 22 },
});
