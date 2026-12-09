import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../../theme';

type BadgeVariant = 'neutral' | 'success' | 'danger' | 'warning' | 'accent';

const variantColors: Record<BadgeVariant, string> = {
  neutral: colors.muted,
  success: colors.success,
  danger: colors.danger,
  warning: colors.warning,
  accent: colors.primary,
};

type BadgeProps = { label: string; variant?: BadgeVariant };

export function Badge({ label, variant = 'neutral' }: BadgeProps) {
  const color = variantColors[variant];
  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  label: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
});
