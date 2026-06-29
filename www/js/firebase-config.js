import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAFtmPK2DUxEcDmxi1uUcWifW-n1nrZk9s",
  authDomain: "login-firebase-dd24e.firebaseapp.com",
  projectId: "login-firebase-dd24e",
  storageBucket: "login-firebase-dd24e.firebasestorage.app",
  messagingSenderId: "1014557514461",
  appId: "1:1014557514461:web:e71a63626e5d67a2c55934",
  measurementId: "G-6ZEZNB511Q",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize and export the structural Authentication Reference context
export const auth = getAuth(app);

// Initialize and export Firestore database
export const db = getFirestore(app);
