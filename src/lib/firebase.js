import { getApp, getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth, GoogleAuthProvider } from "firebase/auth";
import { connectDatabaseEmulator, getDatabase } from "firebase/database";
const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
export function isFirebaseConfigured() {
    return Boolean(firebaseConfig.apiKey &&
        firebaseConfig.authDomain &&
        firebaseConfig.databaseURL &&
        firebaseConfig.projectId &&
        firebaseConfig.appId);
}
function createFirebaseApp() {
    if (getApps().length > 0) {
        return getApp();
    }
    if (!isFirebaseConfigured()) {
        throw new Error("Firebase environment variables are incomplete. Verify NEXT_PUBLIC_FIREBASE_* in .env.local.");
    }
    return initializeApp(firebaseConfig);
}
export const firebaseApp = createFirebaseApp();
export const firebaseAuth = getAuth(firebaseApp);
export const firebaseDb = getDatabase(firebaseApp);
const g = globalThis;
const isLocalOrigin = typeof window === "undefined" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname === "localhost";
if (process.env.NODE_ENV !== "production" &&
    process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === "true" &&
    isLocalOrigin &&
    !g.__campusmateEmulatorConnected) {
    connectAuthEmulator(firebaseAuth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectDatabaseEmulator(firebaseDb, "127.0.0.1", 9000);
    g.__campusmateEmulatorConnected = true;
}
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: "select_account" });
