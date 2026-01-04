# Cinemate

Cinemate is a modern movie discovery app built with **Expo (React Native)**, **Firebase**, and the **TMDB API**. It delivers a cinematic browsing experience with a deep black UI, personalized recommendations, and tools to organize what you love, want to watch, and have already seen.

## ✨ Features

- Email/password authentication backed by Firebase Auth
- Real-time favorites, watchlist, and “Seen it” collections stored in Firestore
- Detailed movie view with trailers, cast, and personalized actions
- Recently viewed carousel that keeps your history handy
- Polished dark theme, custom typography, and smooth navigation built on React Navigation

## 🧱 Project structure

```
src/
  components/     # Reusable UI components and layout primitives
  config/         # Example config files for Firebase and TMDB keys
  context/        # Auth, favorites, and library (watchlist/seen) providers
  navigation/     # Root navigators and screen registration
  screens/        # App screens: Home, Search, Favorites, Movie Detail, etc.
  services/       # API clients (TMDB)
  theme/          # Palette, spacing, typography helpers
  utils/          # Data normalization helpers
```

## 🚀 Getting started

### 1. Prerequisites

- [Node.js 18+](https://nodejs.org)
- [Expo CLI](https://docs.expo.dev/get-started/installation/) (`npm install -g expo-cli`)
- A Firebase project with Email/Password auth enabled
- A TMDB developer account and API key

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Firebase

1. Visit [Firebase Console](https://console.firebase.google.com/), create a project, and enable **Email/Password** authentication.
2. Register a Web app and copy the configuration snippet.
3. Duplicate `src/config/firebase.example.js` to `src/config/firebase.js` and paste your credentials:

   ```js
   import { initializeApp } from 'firebase/app';
   import { getAuth } from 'firebase/auth';
   import { getFirestore } from 'firebase/firestore';

   const firebaseConfig = {
     apiKey: 'YOUR_API_KEY',
     authDomain: 'YOUR_AUTH_DOMAIN',
     projectId: 'YOUR_PROJECT_ID',
     storageBucket: 'YOUR_STORAGE_BUCKET',
     messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
     appId: 'YOUR_APP_ID',
   };

   const app = initializeApp(firebaseConfig);

   export const auth = getAuth(app);
   export const db = getFirestore(app);
   ```

> 🚨 `firebase.js` is gitignored. Keep your keys out of version control.

### 4. Configure TMDB

1. Create or sign in to your TMDB account at [themoviedb.org](https://www.themoviedb.org).
2. Request a **Developer** API key from **Settings → API**.
3. Duplicate `src/config/tmdb.example.js` to `src/config/tmdb.js` and set your key:

   ```js
   export const TMDB_API_KEY = 'YOUR_API_KEY';
   export const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';
   ```

### 5. Run the app

```bash
npm start
```

Launch the Expo Dev Tools, then press **a** for Android, **i** for iOS, or scan the QR code to open on a physical device.

## 🗃️ Environment & secrets

- `src/config/firebase.js` and `src/config/tmdb.js` contain sensitive keys and are intentionally ignored by Git.
- Share sanitized examples (`*.example.js`) when distributing the project.
- Consider storing keys in secure environment variables for production builds.

## 🧪 Testing & quality

- ESLint and TypeScript configuration coming soon.
- Expo Fast Refresh keeps development feedback quick and iterative.

## 🗺️ Roadmap

- Social auth providers (Google, Apple, etc.)
- Deeper personalization and smart discovery feeds
- Offline caching and download support
- Expanded test coverage and CI pipeline

## 🤝 Contributing

Pull requests are welcome! Please open an issue first to discuss major changes.

1. Fork the project
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m "feat: add amazing feature"`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

## 🙌 Acknowledgements

- [The Movie Database (TMDB)](https://www.themoviedb.org)
- [Expo](https://expo.dev)
- [Firebase](https://firebase.google.com)

---

Built with ❤️ to make movie nights effortless.
