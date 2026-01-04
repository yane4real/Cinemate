# Cinemate

Cinemate is an Expo (React Native) project. Right now the focus is only on email/password login using Firebase. Movie data (TMDB) will be added later.

## Run the app

```bash
npm install
npm start
```

Keep the Expo dev server open and choose the platform you want to test (Android, iOS, or web).

## Firebase authentication – step by step

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com) and make a new project (for example `cinemate`).
2. Inside the project, open **Build → Authentication** and press **Get started**, then enable **Email/Password**.
3. Click the gear icon ▸ **Project settings** ▸ **General** tab.
4. Scroll to **Your apps**, click **Add app**, choose the **Web** icon (`</>`), and follow the prompts. Firebase will show you a code snippet containing something like:

   ```js
   const firebaseConfig = {
     apiKey: '...'
     // etc
   };
   ```

5. In this project, create a new file: `src/config/firebase.js` (this file is listed in `.gitignore` so it stays private). You can start from the included `src/config/firebase.example.js`. Paste the snippet like this:

   ```js
   import { initializeApp } from 'firebase/app';
   import { getAuth } from 'firebase/auth';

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
   ```

6. Later, when we hook up the real login logic, we will import `auth` from this file inside the authentication context or screens. For now the project still uses an in-memory mock so nothing will break while the setup is in progress.

### Keep your keys safe

- Never push `src/config/firebase.js` to GitHub.
- If you share the project, create a safe copy like `src/config/firebase.example.js` without real keys.

That’s all you need right now. Once Firebase auth is wired in, the signup and login screens will start using the real backend.

## TMDB API key setup

1. Create an account at [https://www.themoviedb.org](https://www.themoviedb.org) and verify your email.
2. Visit **Settings → API** and request an API key (choose the “Developer” key for personal projects). Fill in the required form; approval is usually instant.
3. Copy the v3 API key. (You do **not** need the v4 token for this app.)
4. Duplicate `src/config/tmdb.example.js` to `src/config/tmdb.js` and paste your key:

   ```js
   export const TMDB_API_KEY = 'YOUR_REAL_KEY';
   export const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';
   ```

5. Keep `tmdb.js` private—it is already listed in `.gitignore`.
6. Restart Expo after adding the key so the bundler picks up the change.
