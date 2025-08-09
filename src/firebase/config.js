import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyConOLAgEeOZWp9a2z8ZI49IYqG-f8bSeU",
  authDomain: "rideshare-6470e.firebaseapp.com",
  projectId: "rideshare-6470e",
  storageBucket: "rideshare-6470e.firebasestorage.app",
  messagingSenderId: "665039371677",
  appId: "1:665039371677:web:61d80e353ab1b0c5c30374",
  measurementId: "G-J8XPLM248S"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
