import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme';

type AvatarProps = {
  name: string;
  uri?: string | null;
  size?: number;
};

export function initialsFor(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? '') : '';
  return (first + last).toUpperCase() || '?';
}

export function Avatar({ name, uri, size = 48 }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const dimensions = { width: size, height: size, borderRadius: size / 2 };

  if (uri && !failed) {
    return (
      <Image
        accessibilityLabel={`${name}'s avatar`}
        source={{ uri }}
        style={[styles.base, dimensions]}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <View
      accessibilityLabel={`${name}'s avatar`}
      accessibilityRole="image"
      style={[styles.base, styles.fallback, dimensions]}
    >
      <Text style={[styles.initials, { fontSize: size * 0.38 }]}>
        {initialsFor(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { backgroundColor: colors.surface },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  initials: { color: colors.primary, fontWeight: '800' },
});
