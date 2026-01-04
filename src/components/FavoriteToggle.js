import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFavorites } from '../context/FavoritesContext';
import { palette } from '../theme';

export default function FavoriteToggle({ movie, size = 20, onToggle }) {
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const [working, setWorking] = useState(false);
  const active = isFavorite(movie.id);

  const handleToggle = async () => {
    if (working) return;
    try {
      setWorking(true);
      if (active) {
        await removeFavorite(movie.id);
      } else {
        await addFavorite(movie);
      }
      onToggle?.(!active);
    } catch (error) {
      console.warn('Failed to toggle favorite', error);
    } finally {
      setWorking(false);
    }
  };

  return (
    <Pressable style={styles.button} onPress={handleToggle} hitSlop={12} disabled={working}>
      {working ? (
        <ActivityIndicator size="small" color={palette.accent} />
      ) : (
        <Ionicons
          name={active ? 'heart' : 'heart-outline'}
          size={size}
          color={active ? palette.accent : palette.textSecondary}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    padding: 4,
  },
});
