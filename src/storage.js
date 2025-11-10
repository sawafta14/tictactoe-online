// Simple storage adapter. Defaults to localStorage for quick testing.
// To enable Firebase, fill .env with VITE_FIREBASE_* values and set VITE_USE_FIREBASE=true

let useFirebase = import.meta.env.VITE_USE_FIREBASE === 'true';

let firebaseDb = null;

async function initFirebaseIfNeeded() {
  if (!useFirebase || firebaseDb) return;
  const {
    initializeApp
  } = await import('firebase/app');
  const {
    getDatabase
  } = await import('firebase/database');

  const config = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    databaseURL: import.meta.env.VITE_FIREBASE_DB_URL,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };

  // Basic guard to ensure values exist
  if (!config.apiKey || !config.databaseURL || !config.projectId) {
    console.warn('[storage] Missing Firebase env vars. Falling back to localStorage.');
    useFirebase = false;
    return;
  }

  const app = initializeApp(config);
  firebaseDb = getDatabase(app);
}

const localAdapter = {
  async get(key) {
    const value = localStorage.getItem(key);
    if (value == null) return null;
    return { value };
  },
  async set(key, value) {
    localStorage.setItem(key, value);
    return true;
  }
};

const firebaseAdapter = {
  async get(key) {
    await initFirebaseIfNeeded();
    if (!useFirebase || !firebaseDb) return localAdapter.get(key);
    const { ref, get, child } = await import('firebase/database');
    const snap = await get(child(ref(firebaseDb), key.replaceAll(':', '/')));
    if (!snap.exists()) return null;
    return { value: JSON.stringify(snap.val()) };
  },
  async set(key, value) {
    await initFirebaseIfNeeded();
    if (!useFirebase || !firebaseDb) return localAdapter.set(key, value);
    const { ref, set } = await import('firebase/database');
    const data = JSON.parse(value);
    await set(ref(firebaseDb, key.replaceAll(':', '/')), data);
    return true;
  }
};

const storage = {
  async get(key, _public = true) {
    return useFirebase ? firebaseAdapter.get(key) : localAdapter.get(key);
  },
  async set(key, value, _public = true) {
    return useFirebase ? firebaseAdapter.set(key, value) : localAdapter.set(key, value);
  }
};

export default storage;
