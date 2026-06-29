/* ================================================================
   js/auth.js  —  Shared helpers for every page
   ================================================================ */

/* ── UI HELPERS ────────────────────────────────────────────────── */
function showAlert(elementId, message, type) {
  type = type || 'error';
  var el = document.getElementById(elementId);
  if (!el) return;
  var icons = {
    error:   'fa fa-exclamation-circle',
    success: 'fa fa-check-circle',
    info:    'fa fa-info-circle'
  };
  el.className = 'alert alert-' + type + ' show';
  el.innerHTML = '<i class="' + (icons[type] || icons.info) + '"></i><span>' + message + '</span>';
}

function hideAlert(elementId) {
  var el = document.getElementById(elementId);
  if (el) el.className = 'alert';
}

function setBtnLoading(btn, text) {
  btn.disabled = true;
  btn._html = btn.innerHTML;
  btn.innerHTML =
    '<span class="spinner" style="width:18px;height:18px;border-width:2px;display:inline-block;vertical-align:middle"></span> ' +
    (text || 'Please wait…');
}

function clearBtnLoading(btn) {
  btn.disabled = false;
  if (btn._html) btn.innerHTML = btn._html;
}

function setInputError(input)   { if (input) input.classList.add('error'); }
function clearInputError(input) { if (input) input.classList.remove('error'); }
function bindClearError(input) {
  if (!input) return;
  input.addEventListener('input', function () { clearInputError(input); });
}

/* ── VALIDATION ────────────────────────────────────────────────── */
function isValidEmail(email)  { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()); }
function isValidPassword(p)   { return p.length >= 6; }
function isValidName(name)    { return name.trim().split(/\s+/).length >= 2; }
function isValidPhone(phone)  { return /^[\d\s\+\-\(\)]{7,}$/.test(phone.trim()); }

/* ── SAFE FIREBASE INIT ─────────────────────────────────────────
   Call this instead of firebase.initializeApp() directly.
   Prevents the "app already exists" crash when navigating between
   pages in Cordova while the SDK persists in memory.
────────────────────────────────────────────────────────────────── */
function initFirebase() {
  if (!firebase.apps.length) {
    firebase.initializeApp(window.FIREBASE_CONFIG);
  }
  return firebase.app();
}

/* ── AUTH GUARD (protected pages) ──────────────────────────────
   Waits for Firebase to confirm auth state, then either redirects
   to login (no user) or calls onSignedIn(user).
   8-second timeout shows a retry button if Firebase never responds.
────────────────────────────────────────────────────────────────── */
function requireAuth(onSignedIn) {
  var done    = false;
  var overlay = document.getElementById('loading-overlay');

  var timeout = setTimeout(function () {
    if (done) return;
    done = true;
    if (overlay) {
      overlay.innerHTML =
        '<div style="text-align:center;padding:2rem">' +
        '<i class="fa fa-wifi" style="font-size:2rem;color:#f85149;margin-bottom:1rem;display:block"></i>' +
        '<p style="color:#f85149;font-weight:600">Connection timeout</p>' +
        '<p style="color:#8b949e;font-size:0.85rem;margin-top:0.5rem">Check your internet and reload.</p>' +
        '<button onclick="location.reload()" class="btn btn-primary" style="max-width:200px;margin:1.5rem auto 0">' +
        '<i class="fa fa-refresh"></i> Retry</button></div>';
    }
  }, 8000);

  firebase.auth().onAuthStateChanged(function (user) {
    if (done) return;
    done = true;
    clearTimeout(timeout);
    if (!user) {
      window.location.href = 'index.html';
    } else {
      onSignedIn(user);
    }
  });
}

/* ── LOGOUT ────────────────────────────────────────────────────── */
function signOut() {
  firebase.auth().signOut()
    .then(function () { window.location.href = 'index.html'; })
    .catch(function (err) { console.error('Sign out error:', err); });
}

/* ── FIRESTORE: READ ─────────────────────────────────────────────
   Returns the document data or null if it doesn't exist.
   Throws on real errors (permissions, network) so the caller
   can display the actual error message.
────────────────────────────────────────────────────────────────── */
function getUserDoc(uid) {
  var db = firebase.firestore();
  return db.collection('users').doc(uid).get()
    .then(function (snap) {
      return snap.exists ? snap.data() : null;
    });
}

/* ── FIRESTORE: WRITE (create OR update) ─────────────────────────
   Uses set() with merge:true so it works whether the document
   exists already or not.
   This is the FIX for: "No document to update: users/..."
────────────────────────────────────────────────────────────────── */
function updateUserDoc(uid, fields) {
  var db = firebase.firestore();
  fields.updatedAt = firebase.firestore.FieldValue.serverTimestamp();
  // merge:true  →  creates the doc if missing, updates fields if present
  return db.collection('users').doc(uid).set(fields, { merge: true });
}

/* ── FIRESTORE: CREATE (registration + Google first login) ────── */
function createUserDoc(uid, data) {
  var db = firebase.firestore();
  return db.collection('users').doc(uid).set({
    uid:         uid,
    fullName:    data.fullName    || '',
    email:       data.email       || '',
    phoneNumber: data.phoneNumber || '',
    bio:         data.bio         || '',
    photoURL:    data.photoURL    || '',
    createdAt:   firebase.firestore.FieldValue.serverTimestamp(),
    updatedAt:   firebase.firestore.FieldValue.serverTimestamp()
  });
  // NOTE: plain set() with no merge option — creates a clean new document.
}

/* ── CORDOVA DEVICE READY SHIM ──────────────────────────────────
   Fires a synthetic "deviceready" event in a plain browser so
   the app works during development without a physical device.
────────────────────────────────────────────────────────────────── */
(function () {
  if (typeof cordova === 'undefined') {
    window.addEventListener('DOMContentLoaded', function () {
      document.dispatchEvent(new Event('deviceready'));
    });
  }
})();
