import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { palette, radius, spacing, typography } from '../theme';
import { getImageUrl } from '../services/tmdb';
import FavoriteToggle from './FavoriteToggle';
import { useLibrary } from '../context/LibraryContext';

export default function MoviePosterCard({
  movie,
  onPress,
  showFavorite = true,
  onToggleFavorite,
  style,
}) {
  const posterUri = getImageUrl(movie.poster_path || movie.posterPath, 'w342');
  const { isInWatchlist, isSeen } = useLibrary();
  const watchlist = isInWatchlist(movie.id);
  const seen = isSeen(movie.id);

  return (
    <Pressable style={[styles.container, style]} onPress={onPress}>
      <View style={styles.posterWrapper}>
        {posterUri ? (
          <Image source={{ uri: posterUri }} style={styles.poster} resizeMode="cover" />
        ) : (
          <View style={[styles.poster, styles.posterPlaceholder]}>
            <Text style={styles.placeholderEmoji}>🎬</Text>
          </View>
        )}
        {showFavorite && (
          <View style={styles.favoriteWrapper}>
            <FavoriteToggle movie={movie} onToggle={onToggleFavorite} size={22} />
          </View>
        )}
        <View style={styles.badgeStack} pointerEvents="none">
          {watchlist ? (
            <View style={[styles.badge, styles.watchlistBadge]}>
              <Text style={styles.badgeLabel}>WL</Text>
            </View>
          ) : null}
          {seen ? (
            <View style={[styles.badge, styles.seenBadge]}>
              <Text style={styles.badgeLabel}>Seen</Text>
            </View>
          ) : null}
        </View>
      </View>
      <Text numberOfLines={2} style={styles.title}>
        {movie.title || movie.name || movie.originalTitle || 'Untitled'}
      </Text>
      {movie.release_date || movie.releaseDate ? (
        <Text style={styles.metaText}>{(movie.release_date || movie.releaseDate || '').slice(0, 4)}</Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 110,
    marginBottom: spacing.md,
  },
  posterWrapper: {
    borderRadius: radius.md,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: palette.surface,
  },
  poster: {
    width: '100%',
    aspectRatio: 2 / 3,
    borderRadius: radius.md,
  },
  posterPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  placeholderEmoji: {
    fontSize: 22,
  },
  favoriteWrapper: {
    position: 'absolute',
    top: 6,
    right: 6,
  },
  badgeStack: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    gap: 4,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  badgeLabel: {
    ...typography.body,
    fontSize: 10,
    color: palette.background,
    letterSpacing: 0.5,
  },
  watchlistBadge: {
    backgroundColor: palette.accent,
  },
  seenBadge: {
    backgroundColor: palette.success,
  },
  title: {
    ...typography.body,
    color: palette.textPrimary,
    fontSize: 13,
    marginTop: spacing.xs,
  },
  metaText: {
    ...typography.body,
    fontSize: 11,
    color: palette.textSecondary,
    marginTop: 2,
  },
});
