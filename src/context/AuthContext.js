import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile as updateFirebaseProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

const AuthContext = createContext();

const usersCollection = (uid) => doc(db, 'users', uid);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setProfile(null);
        setInitializing(false);
        return;
      }

      setUser(firebaseUser);

      try {
        const profileRef = usersCollection(firebaseUser.uid);
        const snapshot = await getDoc(profileRef);

        if (snapshot.exists()) {
          const data = snapshot.data();
          setProfile({ id: snapshot.id, preferredGenres: data.preferredGenres ?? [], ...data });
        } else {
          const fallbackProfile = {
            firstName: firebaseUser.displayName?.split(' ')[0] ?? '',
            lastName: firebaseUser.displayName?.split(' ').slice(1).join(' ') ?? '',
            email: firebaseUser.email ?? '',
            preferredGenres: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };

          await setDoc(profileRef, fallbackProfile, { merge: true });
          setProfile({ id: profileRef.id, ...fallbackProfile, preferredGenres: [] });
        }
      } catch (error) {
        console.error('Failed to load profile', error);
        setProfile(null);
      } finally {
        setInitializing(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const signUp = async ({ email, password, firstName, lastName, preferredGenres }) => {
    const normalisedEmail = email.trim().toLowerCase();
    const credentials = await createUserWithEmailAndPassword(auth, normalisedEmail, password);
    const { user: createdUser } = credentials;

    await updateFirebaseProfile(createdUser, {
      displayName: `${firstName.trim()} ${lastName.trim()}`.trim(),
    });

    const profileRef = usersCollection(createdUser.uid);
    const profileData = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalisedEmail,
      preferredGenres,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(profileRef, profileData, { merge: true });
    setProfile({ id: profileRef.id, ...profileData });
    setUser(createdUser);
  };

  const signIn = async ({ email, password }) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const updateProfile = async (updates) => {
    if (!user) {
      throw new Error('You must be signed in to update profile.');
    }

    const profileRef = usersCollection(user.uid);
    const { email: _ignoredEmail, ...restUpdates } = updates ?? {};
    const trimmedUpdates = {
      ...restUpdates,
      firstName: restUpdates.firstName?.trim(),
      lastName: restUpdates.lastName?.trim(),
      updatedAt: serverTimestamp(),
    };

    const cleanedUpdates = Object.fromEntries(
      Object.entries(trimmedUpdates).filter(([, value]) => value !== undefined)
    );

    await setDoc(profileRef, cleanedUpdates, { merge: true });
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            ...cleanedUpdates,
            preferredGenres: cleanedUpdates.preferredGenres ?? prev.preferredGenres ?? [],
          }
        : cleanedUpdates
    );

    if (trimmedUpdates.firstName || trimmedUpdates.lastName) {
      const displayName = `${trimmedUpdates.firstName || profile?.firstName || ''} ${trimmedUpdates.lastName || profile?.lastName || ''}`.trim();
      if (displayName) {
        await updateFirebaseProfile(user, { displayName });
      }
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const value = useMemo(
    () => ({
      authUser: user,
      profile,
      initializing,
      signUp,
      signIn,
      updateProfile,
      logout,
      isAuthenticated: Boolean(user),
    }),
    [user, profile, initializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};
