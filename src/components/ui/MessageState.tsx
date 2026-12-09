import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../theme';
import { Button } from './Button';

type MessageStateProps = {
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
};

function MessageState({
  title,
  message,
  actionLabel,
  onAction,
  tone,
}: MessageStateProps & { tone: 'error' | 'empty' }) {
  return (
    <View style={styles.container}>
      <Text
        accessibilityRole={tone === 'error' ? 'alert' : 'header'}
        style={[styles.title, tone === 'error' && styles.errorTitle]}
      >
        {title}
      </Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          variant={tone === 'error' ? 'primary' : 'secondary'}
          onPress={onAction}
        />
      ) : null}
    </View>
  );
}

export function ErrorState(props: MessageStateProps) {
  return <MessageState {...props} tone="error" />;
}

export function EmptyState(props: MessageStateProps) {
  return <MessageState {...props} tone="empty" />;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  errorTitle: { color: colors.danger },
  message: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
});
