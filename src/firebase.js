// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut 
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs 
} from "firebase/firestore";

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBCeU4yi0CIZNEO6x5IXu0zOS-q1rLr9vI",
  authDomain: "notes-app-4be98.firebaseapp.com",
  projectId: "notes-app-4be98",
  storageBucket: "notes-app-4be98.appspot.com",
  messagingSenderId: "338166764907",
  appId: "1:338166764907:web:bd1dc605e16c2ded2e282e",
  measurementId: "G-3E9T2DZ07X"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Initialize Firebase services
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
const db = getFirestore(app);

// Named exports for App.js
export { auth, provider, db };

// Helper functions
export const loginWithGoogle = () => signInWithPopup(auth, provider);
export const logout = () => signOut(auth);
