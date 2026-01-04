import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, SafeAreaView, StyleSheet, View } from 'react-native';
import { useFonts, Urbanist_400Regular, Urbanist_500Medium, Urbanist_600SemiBold, Urbanist_700Bold, Urbanist_800ExtraBold } from '@expo-google-fonts/urbanist';
import { AuthProvider } from './src/context/AuthContext';
import { FavoritesProvider } from './src/context/FavoritesContext';
import { LibraryProvider } from './src/context/LibraryContext';
import AppNavigator from './src/navigation/AppNavigator';
import { palette } from './src/theme';

export default function App() {
  const [fontsLoaded] = useFonts({
    Urbanist_400Regular,
    Urbanist_500Medium,
    Urbanist_600SemiBold,
    Urbanist_700Bold,
    Urbanist_800ExtraBold,
  });

  if (!fontsLoaded) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <StatusBar style="light" backgroundColor={palette.background} />
        <ActivityIndicator size="large" color={palette.accent} />
      </View>
    );
  }

  return (
    <AuthProvider>
      <FavoritesProvider>
        <LibraryProvider>
          <SafeAreaView style={styles.container}>
            <StatusBar style="light" backgroundColor={palette.background} />
            <AppNavigator />
          </SafeAreaView>
        </LibraryProvider>
      </FavoritesProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
