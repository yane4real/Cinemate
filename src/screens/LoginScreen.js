import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AuthLayout from '../components/AuthLayout';
import AppTextInput from '../components/AppTextInput';
import AppButton from '../components/AppButton';
import { palette, spacing, typography } from '../theme';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen({ navigation }) {
  const { signIn } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (key, value) => {
    setError('');
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    if (loading) {
      return;
    }

    if (!form.email.trim() || !form.password) {
      setError('Email and password are required.');
      return;
    }

    try {
      setLoading(true);
      await signIn(form);
    } catch (err) {
      setError(err?.message ?? 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to continue exploring tailored cinema picks."
    >
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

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

      <AppButton
        title="Sign in"
        onPress={handleSubmit}
        loading={loading}
        iconRight={<Ionicons name="arrow-forward" size={18} color={palette.textPrimary} />}
      />
      <AppButton
        title="Create an account"
        variant="secondary"
        onPress={() => navigation.navigate('SignUp')}
        iconRight={<Ionicons name="log-in-outline" size={18} color={palette.accent} />}
      />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  icon: {
    marginRight: spacing.sm,
  },
  errorText: {
    ...typography.body,
    color: palette.danger,
    marginBottom: spacing.sm,
  },
});
