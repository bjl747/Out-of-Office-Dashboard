import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInAnonymously, signOut } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyB3A4fv512c6LkIW24FGYrbFJmVUTtAdu4",
  authDomain: "out-of-office-b24a0.firebaseapp.com",
  projectId: "out-of-office-b24a0",
  storageBucket: "out-of-office-b24a0.firebasestorage.app",
  messagingSenderId: "757291658647",
  appId: "1:757291658647:web:83df3069b08f6f0cda28d2"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

export const signInWithGoogle = async () => {
  const provider = new GoogleAuthProvider();
  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    console.error("Error signing in with Google", error);
  }
};

export const signInGuest = async () => {
  try {
    await signInAnonymously(auth);
  } catch (error) {
    console.error("Error signing in anonymously", error);
  }
};

export const logOut = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error signing out", error);
  }
};
