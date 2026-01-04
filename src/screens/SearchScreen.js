import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { palette, spacing, typography } from '../theme';
import AppTextInput from '../components/AppTextInput';
import MoviePosterCard from '../components/MoviePosterCard';
import { searchMovies } from '../services/tmdb';
import { mapTmdbMovie } from '../utils/movies';

const COLUMNS = 3;

export default function SearchScreen() {
  const navigation = useNavigation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);
  const debounceRef = useRef(null);

  const handleChange = (text) => {
    setQuery(text);
    setTouched(true);
  };

  const performSearch = useCallback(
    async (term) => {
      if (!term || term.length < 2) {
        setResults([]);
        setError('');
        return;
      }

      setLoading(true);
      setError('');
      try {
        const data = await searchMovies(term, 1);
        setResults(data.results?.map(mapTmdbMovie) ?? []);
      } catch (err) {
        setError(err?.message ?? 'Unable to search right now.');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!touched) return;

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      performSearch(query.trim());
    }, 400);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [performSearch, query, touched]);

  const handleSubmit = () => {
    Keyboard.dismiss();
    performSearch(query.trim());
  };

  const openMovie = useCallback(
    (movie) => {
      navigation.navigate('MovieDetail', { movieId: movie.id, initialMovie: movie });
    },
    [navigation]
  );

  const renderItem = useCallback(
    ({ item }) => <MoviePosterCard movie={item} onPress={() => openMovie(item)} style={styles.card} />,
    [openMovie]
  );

  const keyExtractor = useCallback((item) => String(item.id), []);

  const headerMessage = useMemo(() => {
    if (!touched || query.length === 0) {
      return 'Try searching for a movie title, actor, or keyword.';
    }
    if (query.length > 0 && query.length < 2) {
      return 'Keep typing—use at least 2 characters to search.';
    }
    if (!loading && touched && results.length === 0 && !error) {
      return `No matches for “${query}”. Try another keyword.`;
    }
    return null;
  }, [error, loading, query, results.length, touched]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.heading}>Search</Text>
        <Text style={styles.subtitle}>Discover new films instantly.</Text>
        <AppTextInput
          value={query}
          onChangeText={handleChange}
          placeholder="Search movies"
          returnKeyType="search"
          onSubmitEditing={handleSubmit}
          icon={<Ionicons name="search-outline" size={20} color={palette.textSecondary} style={styles.icon} />}
          style={styles.searchInput}
        />
        <TouchableOpacity
          style={styles.clearButton}
          onPress={() => {
            setQuery('');
            setResults([]);
            setError('');
            setTouched(false);
          }}
        >
          <Text style={styles.clearText}>Clear</Text>
        </TouchableOpacity>
        {headerMessage ? <Text style={styles.helperText}>{headerMessage}</Text> : null}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>
      <FlatList
        data={results}
        keyExtractor={keyExtractor}
        numColumns={COLUMNS}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={loading ? <ActivityIndicator color={palette.accent} style={styles.loader} /> : null}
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
  searchInput: {
    marginTop: spacing.md,
  },
  icon: {
    marginRight: spacing.sm,
  },
  clearButton: {
    alignSelf: 'flex-end',
    marginTop: spacing.xs,
  },
  clearText: {
    ...typography.body,
    fontSize: 13,
    color: palette.textSecondary,
  },
  helperText: {
    ...typography.body,
    fontSize: 13,
    color: palette.textSecondary,
    marginTop: spacing.xs,
  },
  errorText: {
    ...typography.body,
    fontSize: 13,
    color: palette.danger,
    marginTop: spacing.xs,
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
  loader: {
    marginVertical: spacing.md,
  },
});
