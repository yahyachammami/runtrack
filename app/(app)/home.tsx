import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../src/components/ui/Button';
import { AuthNotice } from '../../src/features/auth/components/AuthNotice';
import { authRepository } from '../../src/features/auth/repositories/authRepository';
import { authErrorMessage } from '../../src/features/auth/utils/authErrorMessage';
import { useAuth } from '../../src/providers/AuthProvider';
import { colors, spacing } from '../../src/theme';

export default function HomeScreen() {
  const { user } = useAuth();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const signOut = async () => {
    setErrorMessage(null);
    setIsSigningOut(true);
    try {
      const { error } = await authRepository.signOut();
      if (error) {
        setErrorMessage(authErrorMessage(error));
      }
    } catch (error) {
      setErrorMessage(authErrorMessage(error));
    } finally {
      setIsSigningOut(false);
    }
  };

  const displayName =
    typeof user?.user_metadata.display_name === 'string'
      ? user.user_metadata.display_name
      : (user?.email ?? 'runner');

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>RUNTRACK</Text>
      <Text style={styles.title}>You’re in, {displayName}.</Text>
      <Text style={styles.description}>
        Your account is ready. Group runs, events, and live tracking are the
        next build stages.
      </Text>
      {errorMessage ? <AuthNotice message={errorMessage} /> : null}
      <Button
        label="Sign out"
        variant="secondary"
        loading={isSigningOut}
        onPress={() => void signOut()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 2,
  },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  description: { color: colors.muted, fontSize: 16, lineHeight: 24 },
});
