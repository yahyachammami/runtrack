import { Link, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { EmptyState } from '../src/components/ui';
import { colors, spacing } from '../src/theme';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <View style={styles.container}>
        <EmptyState
          title="Page not found"
          message="This screen does not exist or has moved."
        />
        <Link href="/" style={styles.link}>
          Go to RunTrack
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  link: { color: colors.primary, fontSize: 16, fontWeight: '700' },
});
