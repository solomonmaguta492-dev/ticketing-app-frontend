import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyB6B6rm6sOn-YZYLLoHjKZfUSNLqbNusA4",
  authDomain: "tiketihub-7922d.firebaseapp.com",
  projectId: "tiketihub-7922d",
  storageBucket: "tiketihub-7922d.firebasestorage.app",
  messagingSenderId: "361044338132",
  appId: "1:361044338132:web:3986680e23527427946241"
};


const app = initializeApp(firebaseConfig);
export const db = getFirestore(app)
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()