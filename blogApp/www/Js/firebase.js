import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import {
  getAuth,
  // signInWithPopup,
  // GoogleAuthProvider,
  // sendSignInLinkToEmail,
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBGOFkhZGHZrvXBJf4utcqHf6WgaBLlVZQ",
  authDomain: "fir-blog-5d0e8.firebaseapp.com",
  projectId: "fir-blog-5d0e8",
  storageBucket: "fir-blog-5d0e8.firebasestorage.app",
  messagingSenderId: "774397139113",
  appId: "1:774397139113:web:b36abd2dff188d0773b1b8",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);
export const auth = getAuth(app);
