import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics } from 'firebase/analytics';

// Check if Firebase variables are set
const isFirebaseConfigured = 
  import.meta.env.VITE_FIREBASE_API_KEY &&
  import.meta.env.VITE_FIREBASE_AUTH_DOMAIN &&
  import.meta.env.VITE_FIREBASE_PROJECT_ID;

let firebaseApp = null;
let authInstance = null;
let dbInstance = null;
let storageInstance = null;
let analyticsInstance = null;
let useMock = true;

if (isFirebaseConfigured) {
  try {
    const firebaseConfig = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
      measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
    };

    firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    authInstance = getAuth(firebaseApp);
    dbInstance = getFirestore(firebaseApp);
    storageInstance = getStorage(firebaseApp);
    
    // Analytics is only supported in browser environments
    if (typeof window !== 'undefined' && firebaseConfig.measurementId) {
      analyticsInstance = getAnalytics(firebaseApp);
    }
    
    useMock = false;
    console.log("🔥 Firebase initialized successfully.");
  } catch (error) {
    console.warn("⚠️ Failed to initialize Firebase SDK. Falling back to local storage.", error);
    useMock = true;
  }
} else {
  console.log("ℹ️ Firebase variables not fully configured. Running in Local Mock Mode.");
  useMock = true;
}

export {
  firebaseApp,
  authInstance as auth,
  dbInstance as db,
  storageInstance as storage,
  analyticsInstance as analytics,
  useMock
};
