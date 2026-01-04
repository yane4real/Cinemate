import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { palette, radius, typography } from '../theme';

export default function AppTextInput({ icon, style, editable = true, ...rest }) {
  return (
    <View style={[styles.container, !editable && styles.disabledContainer, style]}>
      {icon}
      <TextInput
        placeholderTextColor={palette.textSecondary}
        style={[styles.input, !editable && styles.disabledInput]}
        editable={editable}
        {...rest}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 56,
    borderRadius: radius.md,
    backgroundColor: palette.elevated,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: palette.border,
  },
  input: {
    flex: 1,
    ...typography.body,
    fontSize: 16,
    color: palette.textPrimary,
  },
  disabledContainer: {
    backgroundColor: '#11111888',
  },
  disabledInput: {
    color: palette.textSecondary,
  },
});
