import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Determine if real configuration values are defined
const isConfigValid = !!(
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY !== "your_api_key"
);

if (!isConfigValid) {
  console.warn(
    "⚠️ Firebase configuration keys are missing or invalid in environment variables. " +
    "Falling back to mock credentials for local preview and static prerendering build steps."
  );
}

// Fallback to formatted dummy values during build to prevent auth/invalid-api-key initialization crashes
const firebaseConfig = isConfigValid
  ? {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    }
  : {
      apiKey: "AIzaSyMockKeyForPrerenderingBuilds_12345",
      authDomain: "innovateai-mock.firebaseapp.com",
      projectId: "innovateai-mock",
      storageBucket: "innovateai-mock.appspot.com",
      messagingSenderId: "123456789012",
      appId: "1:123456789012:web:a1b2c3d4e5f6g7h8",
    };

// Initialize Firebase App (check singleton)
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage, isConfigValid };
