import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AuthLayout from '../components/AuthLayout';
import AppTextInput from '../components/AppTextInput';
import AppButton from '../components/AppButton';
import { palette, radius, spacing, typography } from '../theme';
import { useAuth } from '../context/AuthContext';
import { GENRE_OPTIONS } from '../constants/genres';

export default function SignUpScreen({ navigation }) {
  const { signUp } = useAuth();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    preferredGenres: [],
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const initials = useMemo(() => {
    const firstInitial = form.firstName.trim().charAt(0).toUpperCase();
    const lastInitial = form.lastName.trim().charAt(0).toUpperCase();
    return `${firstInitial}${lastInitial}` || '🎬';
  }, [form.firstName, form.lastName]);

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

  const validate = () => {
    if (!form.firstName.trim() || !form.lastName.trim()) {
      return 'Please provide your first and last name.';
    }
    if (!form.email.trim()) {
      return 'Please enter your email address.';
    }
    const emailRegex = /[^@\s]+@[^@\s]+\.[^@\s]+/;
    if (!emailRegex.test(form.email.trim())) {
      return 'Please provide a valid email address.';
    }
    if (form.password.length < 6) {
      return 'Password must be at least 6 characters.';
    }
    if (form.preferredGenres.length === 0) {
      return 'Select at least one preferred genre to personalize your feed.';
    }
    return '';
  };

  const handleSubmit = async () => {
    if (loading) {
      return;
    }

    const validationMessage = validate();
    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    try {
      setLoading(true);
      await signUp(form);
      setSuccess('Account created! Redirecting...');
      setError('');
    } catch (err) {
      setError(err?.message ?? 'Could not create your account. Please try again.');
      setSuccess('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Build a watchlist tailored to your taste."
    >
      <View style={styles.avatar}> 
        <Text style={styles.avatarText}>{initials}</Text>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      {success ? <Text style={styles.successText}>{success}</Text> : null}

      <AppTextInput
        placeholder="First name"
        value={form.firstName}
        onChangeText={(text) => handleChange('firstName', text)}
        autoCapitalize="words"
        icon={<Ionicons name="person-outline" size={20} color={palette.textSecondary} style={styles.icon} />}
      />
      <AppTextInput
        placeholder="Last name"
        value={form.lastName}
        onChangeText={(text) => handleChange('lastName', text)}
        autoCapitalize="words"
        icon={<Ionicons name="person" size={20} color={palette.textSecondary} style={styles.icon} />}
      />
      <AppTextInput
        placeholder="Email address"
        value={form.email}
        onChangeText={(text) => handleChange('email', text)}
        autoCapitalize="none"
        keyboardType="email-address"
        icon={<Ionicons name="mail-outline" size={20} color={palette.textSecondary} style={styles.icon} />}
      />
      <AppTextInput
        placeholder="Password"
        value={form.password}
        onChangeText={(text) => handleChange('password', text)}
        secureTextEntry
        icon={<Ionicons name="lock-closed-outline" size={20} color={palette.textSecondary} style={styles.icon} />}
      />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Preferred genres</Text>
        <Text style={styles.sectionHint}>Select a few to personalize recommendations.</Text>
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

      <AppButton title="Sign up" onPress={handleSubmit} loading={loading} />
      <AppButton
        title="I already have an account"
        variant="secondary"
        onPress={() => navigation.navigate('Login')}
      />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  icon: {
    marginRight: spacing.sm,
  },
  avatar: {
    alignSelf: 'center',
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    backgroundColor: palette.elevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: palette.border,
  },
  avatarText: {
    ...typography.subheading,
    fontSize: 22,
    letterSpacing: 1,
  },
  errorText: {
    ...typography.body,
    color: palette.danger,
    marginBottom: spacing.sm,
  },
  sectionHeader: {
    marginTop: spacing.md,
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
    marginBottom: spacing.md,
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
  successText: {
    ...typography.body,
    color: palette.success,
    marginBottom: spacing.sm,
  },
});
