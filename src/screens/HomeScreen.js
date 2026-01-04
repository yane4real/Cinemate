import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { palette, spacing, typography } from '../theme';
import { useAuth } from '../context/AuthContext';
import { fetchMoviesByGenre, fetchPopularMovies } from '../services/tmdb';
import { getGenreIdsFromNames } from '../constants/genres';
import MoviePosterCard from '../components/MoviePosterCard';
import { mapTmdbMovie } from '../utils/movies';

const POPULAR_COLUMNS = 3;

export default function HomeScreen() {
  const navigation = useNavigation();
  const { profile } = useAuth();
  const preferredGenres = profile?.preferredGenres ?? [];
  const genresKey = useMemo(() => [...preferredGenres].sort().join(','), [preferredGenres]);
  const sortedPreferredGenres = useMemo(() => (genresKey ? genresKey.split(',') : []), [genresKey]);
  const recommendedGenreIds = useMemo(() => getGenreIdsFromNames(sortedPreferredGenres), [genresKey]);

  const [recommended, setRecommended] = useState([]);
  const [recommendedLoading, setRecommendedLoading] = useState(false);
  const [recommendedError, setRecommendedError] = useState('');

  const [popularMovies, setPopularMovies] = useState([]);
  const [popularPage, setPopularPage] = useState(1);
  const [popularHasMore, setPopularHasMore] = useState(true);
  const [popularLoading, setPopularLoading] = useState(false);
  const [popularError, setPopularError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const openMovie = useCallback(
    (movie) => {
      navigation.navigate('MovieDetail', { movieId: movie.id, initialMovie: movie });
    },
    [navigation]
  );

  const loadRecommended = useCallback(async () => {
    if (recommendedGenreIds.length === 0) {
      setRecommended([]);
      setRecommendedError('');
      return;
    }

    setRecommendedLoading(true);
    setRecommendedError('');
    try {
      const data = await fetchMoviesByGenre(recommendedGenreIds.slice(0, 3));
      setRecommended(data.results?.map(mapTmdbMovie) ?? []);
    } catch (error) {
      setRecommendedError(error?.message ?? 'Unable to load recommendations.');
    } finally {
      setRecommendedLoading(false);
    }
  }, [recommendedGenreIds]);

  const loadPopular = useCallback(
    async (page = 1) => {
      if (popularLoading) return;
      setPopularLoading(true);
      if (page === 1) {
        setPopularError('');
      }

      try {
        const data = await fetchPopularMovies(page);
        const mapped = data.results?.map(mapTmdbMovie) ?? [];

        setPopularMovies((prev) => (page === 1 ? mapped : [...prev, ...mapped]));
        setPopularPage(page);
        setPopularHasMore(page < (data.total_pages ?? page));
      } catch (error) {
        setPopularError(error?.message ?? 'Unable to load movies.');
      } finally {
        setPopularLoading(false);
      }
    },
    [popularLoading]
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([loadRecommended(), loadPopular(1)]);
    } finally {
      setRefreshing(false);
    }
  }, [loadPopular, loadRecommended]);

  useEffect(() => {
    loadRecommended();
  }, [loadRecommended]);

  useEffect(() => {
    loadPopular(1);
  }, [loadPopular]);

  const renderHeader = useCallback(() => {
    return (
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome{profile?.firstName ? `, ${profile.firstName}` : ''}</Text>
        <Text style={styles.greetingSubtitle}>What's playing tonight?</Text>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Tailored for you</Text>
            {recommendedLoading ? (
              <ActivityIndicator size="small" color={palette.accent} />
            ) : null}
          </View>
          {recommendedError ? (
            <Text style={styles.errorText}>{recommendedError}</Text>
          ) : recommendedGenreIds.length === 0 ? (
            <Text style={styles.hintText}>
              Pick a few preferred genres in your profile to unlock personal picks.
            </Text>
          ) : recommended.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carousel}>
              {recommended.map((movie) => (
                <MoviePosterCard
                  key={movie.id}
                  movie={movie}
                  onPress={() => openMovie(movie)}
                  style={styles.carouselCard}
                />
              ))}
            </ScrollView>
          ) : recommendedLoading ? null : (
            <Text style={styles.hintText}>We couldn't find matches. Try refreshing.</Text>
          )}
        </View>

        <Text style={styles.sectionTitle}>Popular now</Text>
        <Text style={styles.hintText}>Swipe through trending releases and classics.</Text>
      </View>
    );
  }, [profile, recommended, recommendedError, recommendedGenreIds.length, recommendedLoading, openMovie]);

  const renderPopularItem = useCallback(
    ({ item }) => (
      <MoviePosterCard movie={item} onPress={() => openMovie(item)} style={styles.gridCard} />
    ),
    [openMovie]
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={popularMovies}
        keyExtractor={(item) => String(item.id)}
        numColumns={POPULAR_COLUMNS}
        columnWrapperStyle={styles.columnWrapper}
        renderItem={renderPopularItem}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={
          popularLoading && popularMovies.length > 0 ? (
            <ActivityIndicator style={styles.footerLoader} color={palette.accent} />
          ) : null
        }
        ListEmptyComponent={
          popularLoading ? (
            <ActivityIndicator color={palette.accent} style={styles.emptyState} size="large" />
          ) : popularError ? (
            <Text style={[styles.errorText, styles.emptyState]}>{popularError}</Text>
          ) : (
            <Text style={[styles.hintText, styles.emptyState]}>No movies available right now.</Text>
          )
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={palette.accent} />}
        onEndReachedThreshold={0.6}
        onEndReached={() => {
          if (!popularLoading && popularHasMore) {
            loadPopular(popularPage + 1);
          }
        }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    paddingTop: spacing.lg,
  },
  header: {
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  greeting: {
    ...typography.heading,
    fontSize: 28,
  },
  greetingSubtitle: {
    ...typography.body,
    fontSize: 15,
    color: palette.textSecondary,
    marginBottom: spacing.md,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.subheading,
    fontSize: 20,
  },
  hintText: {
    ...typography.body,
    fontSize: 13,
    color: palette.textSecondary,
  },
  errorText: {
    ...typography.body,
    fontSize: 13,
    color: palette.danger,
  },
  carousel: {
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  carouselCard: {
    width: 128,
  },
  columnWrapper: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  gridCard: {
    flex: 1,
  },
  footerLoader: {
    marginVertical: spacing.md,
  },
  emptyState: {
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
