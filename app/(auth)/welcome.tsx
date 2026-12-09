import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../src/components/ui';
import { AuthScreen } from '../../src/features/auth/components/AuthScreen';
import { colors, spacing } from '../../src/theme';

const HIGHLIGHTS = [
  'Run with your crew and never lose track of each other.',
  'Share your live location only with the groups you choose.',
  'Follow your own pace, distance and progress.',
];

export default function WelcomeScreen() {
  return (
    <AuthScreen
      title="Run together, stay together"
      description="RunTrack keeps your running group connected during training runs and events."
    >
      <View style={styles.highlights}>
        {HIGHLIGHTS.map((item) => (
          <Text key={item} style={styles.highlight}>
            • {item}
          </Text>
        ))}
      </View>
      <Button
        label="Create account"
        onPress={() => router.push('/(auth)/sign-up')}
      />
      <Button
        label="Sign in"
        variant="secondary"
        onPress={() => router.push('/(auth)/sign-in')}
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  highlights: { gap: spacing.sm, marginBottom: spacing.md },
  highlight: { color: colors.text, fontSize: 16, lineHeight: 24 },
});
