import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { palette, radius, spacing, typography } from '../theme';
import { fetchMovieDetails, getImageUrl } from '../services/tmdb';
import FavoriteToggle from '../components/FavoriteToggle';
import { extractCast, formatRuntime, mapTmdbDetailedMovie, mergeMovieData } from '../utils/movies';
import { useLibrary } from '../context/LibraryContext';

export default function MovieDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { movieId, initialMovie } = route.params ?? {};

  const { toggleWatchlist, toggleSeen, isInWatchlist, isSeen } = useLibrary();

  const [movie, setMovie] = useState(initialMovie ? mapTmdbDetailedMovie(initialMovie) : null);
  const [cast, setCast] = useState([]);
  const [loading, setLoading] = useState(!initialMovie);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadDetails = async () => {
      if (!movieId) {
        setError('No movie selected.');
        setLoading(false);
        return;
      }

      if (initialMovie && !movie) {
        setMovie(mapTmdbDetailedMovie(initialMovie));
      }

      setLoading(true);
      setError('');

      try {
        const data = await fetchMovieDetails(movieId);
        if (!isMounted) return;
        const detailed = mapTmdbDetailedMovie(data);
        setMovie((current) => mergeMovieData(current ?? detailed, detailed));
        setCast(extractCast(data.credits, 10));
      } catch (err) {
        if (!isMounted) return;
        setError(err?.message ?? 'Unable to load this movie right now.');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadDetails();

    return () => {
      isMounted = false;
    };
  }, [movieId, initialMovie, reloadKey]);

  const backdropUrl = useMemo(
    () => getImageUrl(movie?.backdropPath || movie?.backdrop_path || movie?.posterPath, 'w780'),
    [movie]
  );

  const posterUrl = useMemo(
    () => getImageUrl(movie?.posterPath || movie?.poster_path, 'w500'),
    [movie]
  );

  const releaseYear = movie?.releaseDate ? new Date(movie.releaseDate).getFullYear() : null;
  const runtime = formatRuntime(movie?.runtime);
  const rating = movie?.voteAverage ? Math.round(movie.voteAverage * 10) / 10 : null;
  const inWatchlist = movie?.id ? isInWatchlist(movie.id) : false;
  const seen = movie?.id ? isSeen(movie.id) : false;

  const handleRetry = () => {
    setReloadKey((prev) => prev + 1);
  };

  const handleGoBack = () => {
    navigation.goBack();
  };

  const handleToggleWatchlist = () => {
    if (movie) {
      toggleWatchlist(movie);
    }
  };

  const handleToggleSeen = () => {
    if (movie) {
      toggleSeen(movie);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={palette.accent} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable style={styles.retryButton} onPress={handleRetry}>
          <Text style={styles.retryLabel}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  if (!movie) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Movie details unavailable.</Text>
        <Pressable style={styles.retryButton} onPress={handleGoBack}>
          <Text style={styles.retryLabel}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.hero}>
        {backdropUrl ? <Image source={{ uri: backdropUrl }} style={styles.backdrop} /> : <View style={styles.backdropFallback} />}
        <LinearGradient
          colors={['rgba(12, 17, 23, 0.1)', 'rgba(12, 17, 23, 0.95)', palette.background]}
          style={styles.heroGradient}
        />
        <View style={styles.heroOverlay}>
          <Pressable style={styles.backButton} onPress={handleGoBack}>
            <Ionicons name="chevron-back" size={24} color={palette.textPrimary} />
          </Pressable>
          <View style={styles.posterWrapper}>
            {posterUrl ? (
              <Image source={{ uri: posterUrl }} style={styles.poster} />
            ) : (
              <View style={[styles.poster, styles.posterPlaceholder]}>
                <Text style={styles.posterPlaceholderText}>🎬</Text>
              </View>
            )}
            <View style={styles.favoriteBadge}>
              <FavoriteToggle movie={movie} size={24} />
            </View>
          </View>
        </View>
      </View>

      <View style={styles.details}>
        <Text style={styles.title}>{movie.title}</Text>
        {movie.tagline ? <Text style={styles.tagline}>{movie.tagline}</Text> : null}

        <View style={styles.metaRow}>
          {releaseYear ? <Text style={styles.metaItem}>{releaseYear}</Text> : null}
          {runtime ? <Text style={styles.metaItem}>{runtime}</Text> : null}
          {rating ? (
            <View style={styles.ratingChip}>
              <Ionicons name="star" size={14} color={palette.accent} />
              <Text style={styles.ratingValue}>{rating}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.actionRow}>
          <Pressable
            onPress={handleToggleWatchlist}
            style={[styles.actionChip, inWatchlist && styles.actionChipActive]}
          >
            <Ionicons
              name={inWatchlist ? 'bookmark' : 'bookmark-outline'}
              size={16}
              color={inWatchlist ? palette.background : palette.textSecondary}
            />
            <Text style={[styles.actionLabel, inWatchlist && styles.actionLabelActive]}>
              {inWatchlist ? 'In watchlist' : 'Watchlist'}
            </Text>
          </Pressable>
          <Pressable onPress={handleToggleSeen} style={[styles.actionChip, seen && styles.actionChipActive]}>
            <Ionicons
              name={seen ? 'eye' : 'eye-outline'}
              size={16}
              color={seen ? palette.background : palette.textSecondary}
            />
            <Text style={[styles.actionLabel, seen && styles.actionLabelActive]}>
              {seen ? 'Seen it' : 'Mark as seen'}
            </Text>
          </Pressable>
        </View>

        {movie.genres?.length ? (
          <View style={styles.genrePills}>
            {movie.genres.map((genre) => (
              <View key={genre.id ?? genre.name} style={styles.genrePill}>
                <Text style={styles.genreLabel}>{genre.name}</Text>
              </View>
            ))}
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Synopsis</Text>
          <Text style={styles.overview}>{movie.overview || 'No description available yet.'}</Text>
        </View>

        {cast?.length ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cast</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.castList}>
              {cast.map((member) => {
                const profileUri = getImageUrl(member.profilePath, 'w185');
                return (
                  <View key={member.id} style={styles.castCard}>
                    {profileUri ? (
                      <Image source={{ uri: profileUri }} style={styles.castImage} />
                    ) : (
                      <View style={[styles.castImage, styles.castPlaceholder]}>
                        <Ionicons name="person" size={20} color={palette.textSecondary} />
                      </View>
                    )}
                    <Text style={styles.castName} numberOfLines={1}>
                      {member.name}
                    </Text>
                    <Text style={styles.castRole} numberOfLines={1}>
                      {member.character || '—'}
                    </Text>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  content: {
    paddingBottom: spacing.xl,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.background,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: palette.background,
    gap: spacing.md,
  },
  errorText: {
    ...typography.body,
    color: palette.danger,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.accent,
  },
  retryLabel: {
    ...typography.body,
    color: palette.accent,
  },
  hero: {
    height: 360,
    position: 'relative',
    backgroundColor: palette.surface,
  },
  backdrop: {
    width: '100%',
    height: '100%',
  },
  backdropFallback: {
    flex: 1,
    backgroundColor: palette.surface,
  },
  heroGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  heroOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  backButton: {
    position: 'absolute',
    top: spacing.lg,
    left: spacing.lg,
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(12, 17, 23, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterWrapper: {
    width: 140,
    height: 210,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  posterPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterPlaceholderText: {
    fontSize: 32,
  },
  favoriteBadge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: 'rgba(12, 17, 23, 0.75)',
    borderRadius: radius.pill,
    padding: 6,
  },
  details: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  title: {
    ...typography.heading,
    fontSize: 28,
    lineHeight: 32,
  },
  tagline: {
    ...typography.body,
    fontStyle: 'italic',
    color: palette.textSecondary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  metaItem: {
    ...typography.body,
    color: palette.textSecondary,
  },
  ratingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 122, 69, 0.12)',
  },
  ratingValue: {
    ...typography.body,
    color: palette.accent,
    fontWeight: '600',
  },
  genrePills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  genrePill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  genreLabel: {
    ...typography.body,
    fontSize: 12,
    color: palette.textSecondary,
  },
  section: {
    gap: spacing.xs,
  },
  sectionTitle: {
    ...typography.subheading,
    fontSize: 18,
  },
  overview: {
    ...typography.body,
    lineHeight: 22,
  },
  castList: {
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  castCard: {
    width: 96,
    alignItems: 'center',
    gap: spacing.xs,
  },
  castImage: {
    width: 84,
    height: 84,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  castPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  castName: {
    ...typography.body,
    color: palette.textPrimary,
    fontSize: 13,
  },
  castRole: {
    ...typography.body,
    color: palette.textSecondary,
    fontSize: 12,
  },
});
