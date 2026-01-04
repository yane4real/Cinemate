import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { palette, radius, spacing, typography } from '../theme';

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#050505', '#0C0C12', '#15151F']}
        style={styles.gradient}
      />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoWrapper}>
          <Image source={require('../../assets/OIP.jpg')} style={styles.logo} />
          <Text style={styles.appName}>CINEMATE</Text>
        </View>
        <View style={styles.container}>
          <Text style={styles.title}>{title}</Text>
          {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          <View style={styles.form}>{children}</View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.background,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  logoWrapper: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
  },
  appName: {
    ...typography.subheading,
    fontSize: 20,
    letterSpacing: 6,
  },
  container: {
    borderRadius: radius.lg,
    backgroundColor: 'rgba(18, 24, 37, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(66, 88, 130, 0.25)',
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    ...typography.heading,
    fontSize: 28,
  },
  subtitle: {
    ...typography.body,
    fontSize: 15,
    color: palette.textSecondary,
  },
  form: {
    marginTop: spacing.md,
  },
});
