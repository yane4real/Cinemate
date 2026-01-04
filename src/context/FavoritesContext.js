import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { useAuth } from './AuthContext';
import { db } from '../config/firebase';
import { fetchMovieDetails } from '../services/tmdb';

const FavoritesContext = createContext();

const normaliseMoviePayload = (movie) => {
  const posterPath = movie.posterPath ?? movie.poster_path ?? null;
  const backdropPath = movie.backdropPath ?? movie.backdrop_path ?? null;
  const releaseDate = movie.releaseDate ?? movie.release_date ?? movie.first_air_date ?? null;
  const voteAverage = movie.voteAverage ?? movie.vote_average ?? null;

  return {
    id: movie.id,
    title: movie.title ?? movie.name ?? 'Untitled',
    originalTitle: movie.original_title ?? movie.original_name ?? movie.title,
    posterPath,
    poster_path: posterPath,
    backdropPath,
    backdrop_path: backdropPath,
    releaseDate,
    release_date: releaseDate,
    voteAverage,
    vote_average: voteAverage,
    overview: movie.overview ?? '',
    mediaType: movie.media_type ?? movie.mediaType ?? 'movie',
  };
};

export const FavoritesProvider = ({ children }) => {
  const { authUser } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const hydratedIdsRef = useRef(new Set());

  const hydrateMissingPosters = async (movies) => {
    if (!authUser) return;

    const candidates = movies.filter((movie) => !movie.posterPath && !movie.poster_path);
    if (!candidates.length) return;

    await Promise.all(
      candidates.map(async (movie) => {
        if (!movie.id || hydratedIdsRef.current.has(movie.id)) {
          return;
        }

        hydratedIdsRef.current.add(movie.id);

        try {
          const details = await fetchMovieDetails(movie.id);
          if (!details) return;

          const payload = {
            ...normaliseMoviePayload(details),
            updatedAt: serverTimestamp(),
          };

          const favoriteDoc = doc(db, 'users', authUser.uid, 'favorites', String(movie.id));
          await setDoc(favoriteDoc, payload, { merge: true });
        } catch (error) {
          console.warn('Failed to hydrate favorite movie', movie.id, error);
        }
      })
    );
  };

  useEffect(() => {
    if (!authUser) {
      setItems([]);
      return undefined;
    }

    const favoritesRef = collection(db, 'users', authUser.uid, 'favorites');
    setLoading(true);
    const unsubscribe = onSnapshot(
      favoritesRef,
      (snapshot) => {
        const parsed = snapshot.docs.map((document) => ({ id: document.id, ...document.data() }));
        setItems(parsed);
        setLoading(false);
        hydrateMissingPosters(parsed);
      },
      () => {
        setItems([]);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [authUser]);

  const addFavorite = async (movie) => {
    if (!authUser) {
      throw new Error('You must be signed in to save favorites.');
    }

    const payload = normaliseMoviePayload(movie);
    const favoriteDoc = doc(db, 'users', authUser.uid, 'favorites', String(payload.id));

    await setDoc(
      favoriteDoc,
      {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  };

  const removeFavorite = async (movieId) => {
    if (!authUser) {
      return;
    }

    const favoriteDoc = doc(db, 'users', authUser.uid, 'favorites', String(movieId));
    await deleteDoc(favoriteDoc);
  };

  const isFavorite = (movieId) => items.some((item) => String(item.id) === String(movieId));

  const value = useMemo(
    () => ({
      favorites: items,
      favoritesLoading: loading,
      addFavorite,
      removeFavorite,
      isFavorite,
    }),
    [items, loading]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
