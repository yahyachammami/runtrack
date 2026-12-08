import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../../theme';

type AuthNoticeProps = {
  message: string;
  variant?: 'error' | 'success' | 'info';
};

const noticeColors = {
  error: colors.danger,
  success: colors.success,
  info: colors.muted,
};

export function AuthNotice({ message, variant = 'error' }: AuthNoticeProps) {
  return (
    <View
      accessibilityRole={variant === 'error' ? 'alert' : 'text'}
      style={[styles.container, { borderColor: noticeColors[variant] }]}
    >
      <Text style={[styles.text, { color: noticeColors[variant] }]}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 10,
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  text: { fontSize: 14, lineHeight: 20 },
});
