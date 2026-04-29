import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDJ5rq9k5ouPpF-bzD7Hp9mRkuuuJ2qIpM",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "smartchem-c67fa.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "smartchem-c67fa",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "smartchem-c67fa.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "742410604678",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:742410604678:web:4b26747e47e3d19412c107"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

export { auth, db, googleProvider };
