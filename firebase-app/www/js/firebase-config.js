/* ================================================================
   js/firebase-config.js
   ─────────────────────────────────────────────────────────────────
   HOW TO FILL THIS IN:
   1. Go to https://console.firebase.google.com
   2. Open your project → Project Settings (gear icon)
   3. Scroll down to "Your apps" → Web app
   4. Copy the firebaseConfig object values into the fields below
   ================================================================ */

// ── PASTE YOUR FIREBASE CONFIG VALUES HERE ──────────────────────
const firebaseConfig = {
  apiKey:            "YOUR_API_KEY",
  authDomain:        "YOUR_PROJECT_ID.firebaseapp.com",
  projectId:         "YOUR_PROJECT_ID",
  storageBucket:     "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId:             "YOUR_APP_ID"
};

// ── INITIALIZE FIREBASE ─────────────────────────────────────────
// Import Firebase modules from the CDN (ES module format)
// These <script type="module"> imports are handled in each HTML file.
// This config file just exports the config object for other scripts
// to import. Since Cordova does not support ES modules natively in
// older setups, we attach everything to the window object instead.

// We use the Firebase "compat" SDK so scripts can use
// firebase.auth(), firebase.firestore() etc. — no bundler needed.
// The compat SDK is loaded via <script> tags in each HTML file.

// Make config globally accessible
window.FIREBASE_CONFIG = firebaseConfig;
