import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
    apiKey: "AIzaSyDSYzwke00GCk53D1cgS8bpgMHofgAPePo",
    authDomain: "regestaral7lm.firebaseapp.com",
    projectId: "regestaral7lm",
    storageBucket: "regestaral7lm.firebasestorage.app",
    messagingSenderId: "160866417188",
    appId: "1:160866417188:web:451b96c8d912337e6a76b1",
    measurementId: "G-CMDP1WDHTE"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Initialize Analytics safely (only on client side)
let analytics;
if (typeof window !== 'undefined') {
    isSupported().then((yes) => {
        if (yes) {
            analytics = getAnalytics(app);
        }
    }).catch(err => console.error("Firebase Analytics Error:", err));
}

export { auth, db, storage };
export default app;
