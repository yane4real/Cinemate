import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { palette, radius, spacing, typography } from '../theme';
import { useFavorites } from '../context/FavoritesContext';
import MoviePosterCard from '../components/MoviePosterCard';
import { ensureMovieShape } from '../utils/movies';
import { useLibrary } from '../context/LibraryContext';

const COLUMNS = 3;
const TAB_CONFIG = [
  { key: 'favorites', label: 'Favorites' },
  { key: 'watchlist', label: 'Watchlist' },
  { key: 'seen', label: 'Seen' },
];

export default function FavoritesScreen() {
  const navigation = useNavigation();
  const { favorites, favoritesLoading } = useFavorites();
  const { watchlist, watchlistLoading, seen, seenLoading } = useLibrary();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('favorites');

  const collections = useMemo(
    () => ({
      favorites: {
        items: favorites.map(ensureMovieShape),
        loading: favoritesLoading,
        emptyText: 'You have no favorites yet. Tap the heart on any movie to save it.',
      },
      watchlist: {
        items: watchlist.map(ensureMovieShape),
        loading: watchlistLoading,
        emptyText: 'Your watchlist is empty. Add movies you plan to watch soon.',
      },
      seen: {
        items: seen.map(ensureMovieShape),
        loading: seenLoading,
        emptyText: "Mark movies as seen to keep track of what you've watched.",
      },
    }),
    [favorites, favoritesLoading, watchlist, watchlistLoading, seen, seenLoading]
  );

  const activeCollection = collections[activeTab];
  const data = activeCollection.items;
  const isLoading = activeCollection.loading;
  const emptyText = activeCollection.emptyText;

  const openMovie = useCallback(
    (movie) => {
      navigation.navigate('MovieDetail', { movieId: movie.id, initialMovie: movie });
    },
    [navigation]
  );

  useFocusEffect(
    useCallback(() => {
      setRefreshing(false);
    }, [])
  );

  const renderItem = useCallback(
    ({ item }) => <MoviePosterCard movie={item} onPress={() => openMovie(item)} style={styles.card} />,
    [openMovie]
  );

  const keyExtractor = useCallback((item) => String(item.id), []);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  }, []);

  const renderEmpty = () => {
    if (isLoading) {
      return <ActivityIndicator size="large" color={palette.accent} style={styles.emptyState} />;
    }
    return (
      <Text style={[styles.emptyText, styles.emptyState]}>{emptyText}</Text>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.heading}>Favorites</Text>
        <Text style={styles.subtitle}>Movies you love, plan to watch, or already enjoyed</Text>
      </View>
      <View style={styles.tabRow}>
        {TAB_CONFIG.map((tab) => {
          const active = tab.key === activeTab;
          return (
            <Pressable
              key={tab.key}
              style={[styles.tabChip, active && styles.tabChipActive]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <FlatList
        data={data}
        keyExtractor={keyExtractor}
        numColumns={COLUMNS}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={palette.accent} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  heading: {
    ...typography.heading,
    fontSize: 26,
  },
  subtitle: {
    ...typography.body,
    color: palette.textSecondary,
    marginTop: spacing.xs,
  },
  tabRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  tabChip: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 10, 15, 0.6)',
  },
  tabChipActive: {
    borderColor: palette.accent,
    backgroundColor: 'rgba(229, 9, 20, 0.18)',
  },
  tabLabel: {
    ...typography.body,
    fontSize: 13,
    color: palette.textSecondary,
  },
  tabLabelActive: {
    color: palette.accent,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  columnWrapper: {
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  card: {
    flex: 1,
  },
  emptyState: {
    marginTop: spacing.xl,
    textAlign: 'center',
  },
  emptyText: {
    ...typography.body,
    color: palette.textSecondary,
    fontSize: 14,
  },
});
