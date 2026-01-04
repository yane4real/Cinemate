import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { palette, radius, typography } from '../theme';

export default function AppButton({
  title,
  onPress,
  disabled,
  variant = 'primary',
  loading,
  iconLeft,
  iconRight,
}) {
  const isPrimary = variant === 'primary';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        isPrimary ? styles.primary : styles.secondary,
        (disabled || loading) && styles.disabled,
        pressed && !disabled && !loading && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? palette.textPrimary : palette.accent} />
      ) : (
        <View style={styles.content}>
          {iconLeft ? <View style={[styles.iconSlot, styles.iconLeft]}>{iconLeft}</View> : null}
          <Text style={[styles.label, isPrimary ? styles.primaryLabel : styles.secondaryLabel]}>{title}</Text>
          {iconRight ? <View style={[styles.iconSlot, styles.iconRight]}>{iconRight}</View> : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 54,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  primary: {
    backgroundColor: palette.accent,
    shadowColor: palette.accent,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 6,
  },
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: palette.accent,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  label: {
    ...typography.subheading,
    fontSize: 16,
    letterSpacing: 0.4,
  },
  primaryLabel: {
    color: palette.textPrimary,
  },
  secondaryLabel: {
    color: palette.accent,
  },
  iconSlot: {
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconLeft: {
    marginRight: -2,
  },
  iconRight: {
    marginLeft: -2,
  },
});
