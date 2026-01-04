import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import AppTextInput from '../components/AppTextInput';
import { useAuth } from '../context/AuthContext';
import { palette, radius, spacing, typography } from '../theme';
import { GENRE_OPTIONS } from '../constants/genres';

export default function ProfileScreen() {
  const { profile, authUser, updateProfile, logout, initializing } = useAuth();
  const [form, setForm] = useState({
    firstName: profile?.firstName ?? '',
    lastName: profile?.lastName ?? '',
    email: profile?.email ?? authUser?.email ?? '',
    preferredGenres: profile?.preferredGenres ?? [],
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setForm({
      firstName: profile?.firstName ?? '',
      lastName: profile?.lastName ?? '',
      email: profile?.email ?? authUser?.email ?? '',
      preferredGenres: profile?.preferredGenres ?? [],
    });
  }, [profile, authUser]);

  const initials = useMemo(() => {
    if (!profile) return '🎬';
    const firstInitial = profile.firstName?.trim().charAt(0).toUpperCase() ?? '';
    const lastInitial = profile.lastName?.trim().charAt(0).toUpperCase() ?? '';
    return `${firstInitial}${lastInitial}` || '🎬';
  }, [profile]);

  const handleChange = (key, value) => {
    setError('');
    setSuccess('');
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleGenre = (genre) => {
    setForm((prev) => {
      const exists = prev.preferredGenres.includes(genre);
      return {
        ...prev,
        preferredGenres: exists
          ? prev.preferredGenres.filter((item) => item !== genre)
          : [...prev.preferredGenres, genre],
      };
    });
  };

  const handleSubmit = async () => {
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError('First and last name are required.');
      return;
    }

    try {
      setLoading(true);
      await updateProfile(form);
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  if (initializing) {
    return (
      <View style={[styles.container, styles.loading]}>
        <ActivityIndicator size="large" color={palette.accent} />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={[styles.container, styles.loading]}>
        <Text style={styles.emptyText}>We couldn’t load your profile. Try signing out and back in.</Text>
        <AppButton title="Log out" variant="secondary" onPress={handleLogout} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>
          {profile?.firstName} {profile?.lastName}
        </Text>
        <Text style={styles.email}>{profile?.email}</Text>

        {success ? <Text style={styles.successText}>{success}</Text> : null}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <AppTextInput
          placeholder="First name"
          value={form.firstName}
          onChangeText={(text) => handleChange('firstName', text)}
          autoCapitalize="words"
          icon={<Ionicons name="person-outline" size={20} color={palette.textSecondary} style={styles.icon} />}
          style={styles.input}
        />
        <AppTextInput
          placeholder="Last name"
          value={form.lastName}
          onChangeText={(text) => handleChange('lastName', text)}
          autoCapitalize="words"
          icon={<Ionicons name="person" size={20} color={palette.textSecondary} style={styles.icon} />}
          style={styles.input}
        />
        <AppTextInput
          placeholder="Email address"
          value={form.email}
          autoCapitalize="none"
          keyboardType="email-address"
          editable={false}
          icon={<Ionicons name="mail-outline" size={20} color={palette.textSecondary} style={styles.icon} />}
          style={styles.input}
        />
        <Text style={styles.lockedNotice}>Email can’t be changed for security reasons.</Text>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Preferred genres</Text>
          <Text style={styles.sectionHint}>Tap to toggle your favorites.</Text>
        </View>
        <View style={styles.genreGrid}>
          {GENRE_OPTIONS.map((genre) => {
            const active = form.preferredGenres.includes(genre);
            return (
              <Text
                key={genre}
                onPress={() => toggleGenre(genre)}
                style={[styles.genreChip, active && styles.genreChipActive]}
              >
                {genre}
              </Text>
            );
          })}
        </View>

        <AppButton title="Save changes" onPress={handleSubmit} loading={loading} />
        <AppButton
          title="Log out"
          variant="secondary"
          onPress={handleLogout}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  loading: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  content: {
    padding: spacing.lg,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(66, 88, 130, 0.25)',
  },
  avatar: {
    alignSelf: 'center',
    width: 96,
    height: 96,
    borderRadius: radius.pill,
    backgroundColor: palette.elevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: palette.border,
  },
  avatarText: {
    ...typography.heading,
    fontSize: 32,
  },
  name: {
    ...typography.heading,
    fontSize: 24,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  email: {
    ...typography.body,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  icon: {
    marginRight: spacing.sm,
  },
  input: {
    marginBottom: spacing.md,
  },
  sectionHeader: {
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.subheading,
    fontSize: 17,
  },
  sectionHint: {
    ...typography.body,
    fontSize: 13,
  },
  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  genreChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(27, 35, 51, 0.8)',
    color: palette.textSecondary,
    borderWidth: 1,
    borderColor: 'rgba(66, 88, 130, 0.35)',
    fontFamily: typography.body.fontFamily,
    fontSize: 14,
  },
  genreChipActive: {
    backgroundColor: 'rgba(255, 122, 69, 0.16)',
    borderColor: palette.accent,
    color: palette.accent,
  },
  lockedNotice: {
    ...typography.body,
    fontSize: 12,
    color: palette.textSecondary,
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
  },
  successText: {
    ...typography.body,
    color: palette.success,
    marginBottom: spacing.sm,
  },
  errorText: {
    ...typography.body,
    color: palette.danger,
    marginBottom: spacing.sm,
  },
  emptyText: {
    ...typography.body,
    color: palette.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
});
