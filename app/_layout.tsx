import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Button, LoadingState } from '../src/components/ui';
import { AuthProvider, useAuth } from '../src/providers/AuthProvider';
import { colors, spacing } from '../src/theme';

function AppNavigator() {
  const { session, isLoading, initializationError, retrySessionLoad } =
    useAuth();

  useEffect(() => {
    if (!initializationError) {
      return;
    }
    console.error(
      'Unable to restore the Supabase session:',
      initializationError,
    );
  }, [initializationError]);

  if (isLoading) {
    return (
      <View style={styles.screen}>
        <LoadingState message="Restoring your session…" />
      </View>
    );
  }

  if (initializationError) {
    return (
      <View style={styles.centered}>
        <Text style={styles.title}>Could not restore your session</Text>
        <Text style={styles.muted}>{initializationError}</Text>
        <Button label="Try again" onPress={() => void retrySessionLoad()} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Protected guard={!session} redirectTo="/(app)/home">
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={Boolean(session)} redirectTo="/(auth)/welcome">
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Screen name="auth-callback" />
      <Stack.Screen name="reset-password" />
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="light" />
        <AppNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  title: { color: colors.text, fontSize: 22, fontWeight: '700' },
  muted: { color: colors.muted, fontSize: 15, textAlign: 'center' },
});
