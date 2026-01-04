import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { useAuth } from './AuthContext';
import { db } from '../config/firebase';
import { fetchMovieDetails } from '../services/tmdb';
import { buildStorageMoviePayload } from '../utils/movies';

const LibraryContext = createContext();

const collectionRef = (uid, bucket) => collection(db, 'users', uid, bucket);
const itemRef = (uid, bucket, id) => doc(db, 'users', uid, bucket, String(id));

export const LibraryProvider = ({ children }) => {
  const { authUser } = useAuth();
  const [watchlist, setWatchlist] = useState([]);
  const [watchlistLoading, setWatchlistLoading] = useState(false);
  const [seen, setSeen] = useState([]);
  const [seenLoading, setSeenLoading] = useState(false);
  const hydratedIdsRef = useRef({ watchlist: new Set(), seen: new Set() });

  const hydrateCollection = async (bucket, items) => {
    if (!authUser) return;

    const missing = items.filter((item) => !item.posterPath && !item.poster_path);
    if (!missing.length) return;

    await Promise.all(
      missing.map(async (movie) => {
        if (!movie.id || hydratedIdsRef.current[bucket].has(movie.id)) {
          return;
        }

        hydratedIdsRef.current[bucket].add(movie.id);

        try {
          const details = await fetchMovieDetails(movie.id);
          if (!details) return;

          const payload = {
            ...buildStorageMoviePayload(details),
            updatedAt: serverTimestamp(),
          };

          await setDoc(itemRef(authUser.uid, bucket, movie.id), payload, { merge: true });
        } catch (error) {
          console.warn(`Failed to hydrate ${bucket} movie`, movie.id, error);
        }
      })
    );
  };

  useEffect(() => {
    if (!authUser) {
      setWatchlist([]);
      setSeen([]);
      return undefined;
    }

    hydratedIdsRef.current = { watchlist: new Set(), seen: new Set() };

    const watchlistCollection = collectionRef(authUser.uid, 'watchlist');
    const seenCollection = collectionRef(authUser.uid, 'seen');

    setWatchlistLoading(true);
    setSeenLoading(true);

    const unsubscribeWatchlist = onSnapshot(
      watchlistCollection,
      (snapshot) => {
        const items = snapshot.docs.map((document) => ({ id: document.id, ...document.data() }));
        setWatchlist(items);
        setWatchlistLoading(false);
        hydrateCollection('watchlist', items);
      },
      () => {
        setWatchlist([]);
        setWatchlistLoading(false);
      }
    );

    const unsubscribeSeen = onSnapshot(
      seenCollection,
      (snapshot) => {
        const items = snapshot.docs.map((document) => ({ id: document.id, ...document.data() }));
        setSeen(items);
        setSeenLoading(false);
        hydrateCollection('seen', items);
      },
      () => {
        setSeen([]);
        setSeenLoading(false);
      }
    );

    return () => {
      unsubscribeWatchlist();
      unsubscribeSeen();
    };
  }, [authUser]);

  const requireAuth = () => {
    if (!authUser) {
      throw new Error('You must be signed in to manage your library.');
    }
  };

  const saveMovieToBucket = async (bucket, movie) => {
    requireAuth();
    const payload = buildStorageMoviePayload(movie);
    await setDoc(
      itemRef(authUser.uid, bucket, payload.id),
      {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  };

  const removeMovieFromBucket = async (bucket, movieId) => {
    if (!authUser) {
      return;
    }
    await deleteDoc(itemRef(authUser.uid, bucket, movieId));
  };

  const addToWatchlist = (movie) => saveMovieToBucket('watchlist', movie);
  const removeFromWatchlist = (movieId) => removeMovieFromBucket('watchlist', movieId);
  const markAsSeen = (movie) => saveMovieToBucket('seen', movie);
  const unmarkSeen = (movieId) => removeMovieFromBucket('seen', movieId);

  const isInWatchlist = (movieId) => watchlist.some((item) => String(item.id) === String(movieId));
  const isSeen = (movieId) => seen.some((item) => String(item.id) === String(movieId));

  const toggleWatchlist = async (movie) => {
    if (!movie?.id) return;
    if (isInWatchlist(movie.id)) {
      await removeFromWatchlist(movie.id);
    } else {
      await addToWatchlist(movie);
    }
  };

  const toggleSeen = async (movie) => {
    if (!movie?.id) return;
    if (isSeen(movie.id)) {
      await unmarkSeen(movie.id);
    } else {
      await markAsSeen(movie);
    }
  };

  const value = useMemo(
    () => ({
      watchlist,
      watchlistLoading,
      seen,
      seenLoading,
      addToWatchlist,
      removeFromWatchlist,
      markAsSeen,
      unmarkSeen,
      toggleWatchlist,
      toggleSeen,
      isInWatchlist,
      isSeen,
    }),
    [watchlist, watchlistLoading, seen, seenLoading]
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
};

export const useLibrary = () => {
  const context = useContext(LibraryContext);
  if (!context) {
    throw new Error('useLibrary must be used within a LibraryProvider');
  }
  return context;
};
