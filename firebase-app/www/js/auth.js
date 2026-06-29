/* ================================================================
   js/auth.js
   ─────────────────────────────────────────────────────────────────
   Shared authentication helpers used by every page.
   Handles:
     • Firebase auth state listener
     • Session guard (redirect to login if not signed in)
     • Shared UI helpers (alerts, button loading states)
     • Logout
   ================================================================ */

/* ── UI HELPERS ────────────────────────────────────────────────── */

/**
 * Show an alert banner.
 * @param {string} elementId  - id of the .alert element
 * @param {string} message    - text to display
 * @param {'error'|'success'|'info'} type
 */
function showAlert(elementId, message, type = 'error') {
  const el = document.getElementById(elementId);
  if (!el) return;

  // Icon per type
  const icons = {
    error:   'fa fa-exclamation-circle',
    success: 'fa fa-check-circle',
    info:    'fa fa-info-circle'
  };

  el.className = `alert alert-${type} show`;
  el.innerHTML = `<i class="${icons[type] || icons.info}"></i><span>${message}</span>`;
}

function hideAlert(elementId) {
  const el = document.getElementById(elementId);
  if (el) el.className = 'alert';
}

/**
 * Disable a button and show a spinner while async work runs.
 * @param {HTMLButtonElement} btn
 * @param {string} loadingText
 */
function setBtnLoading(btn, loadingText = 'Please wait…') {
  btn.disabled = true;
  btn._originalHTML = btn.innerHTML;
  btn.innerHTML = `<span class="spinner" style="width:18px;height:18px;border-width:2px"></span> ${loadingText}`;
}

function clearBtnLoading(btn) {
  btn.disabled = false;
  if (btn._originalHTML) btn.innerHTML = btn._originalHTML;
}

/** Mark an input as invalid */
function setInputError(input) {
  if (input) input.classList.add('error');
}

/** Clear error state from an input */
function clearInputError(input) {
  if (input) input.classList.remove('error');
}

/** Attach listener to clear error on typing */
function bindClearError(input) {
  if (!input) return;
  input.addEventListener('input', () => clearInputError(input));
}

/* ── VALIDATION ────────────────────────────────────────────────── */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
function isValidPassword(password) {
  return password.length >= 6;
}
function isValidName(name) {
  return name.trim().split(/\s+/).length >= 2;
}
function isValidPhone(phone) {
  // Accept digits, spaces, +, -, () — at least 7 chars
  return /^[\d\s\+\-\(\)]{7,}$/.test(phone.trim());
}

/* ── AUTH STATE GUARD ──────────────────────────────────────────── */
/**
 * Call this on protected pages (dashboard, profile).
 * If no user is signed in, redirects to index.html immediately.
 * If user IS signed in, calls the callback with the user object.
 *
 * @param {Function} onSignedIn  - receives (firebaseUser)
 */
function requireAuth(onSignedIn) {
  firebase.auth().onAuthStateChanged(function (user) {
    if (!user) {
      window.location.href = 'index.html';
    } else {
      onSignedIn(user);
    }
  });
}

/**
 * Call this on auth pages (login, register).
 * If user IS already signed in, skip to dashboard.
 */
function redirectIfSignedIn() {
  firebase.auth().onAuthStateChanged(function (user) {
    if (user) {
      window.location.href = 'dashboard.html';
    }
  });
}

/* ── LOGOUT ────────────────────────────────────────────────────── */
function signOut() {
  firebase.auth().signOut().then(function () {
    window.location.href = 'index.html';
  }).catch(function (err) {
    console.error('Sign out error:', err);
  });
}

/* ── FIRESTORE HELPERS ─────────────────────────────────────────── */
/**
 * Read the current user's Firestore document.
 * @returns {Promise<Object|null>}
 */
async function getUserDoc(uid) {
  try {
    const db = firebase.firestore();
    const snap = await db.collection('users').doc(uid).get();
    if (snap.exists) return snap.data();
    return null;
  } catch (err) {
    console.error('getUserDoc error:', err);
    return null;
  }
}

/**
 * Update fields in the current user's Firestore document.
 * @param {string} uid
 * @param {Object} fields
 */
async function updateUserDoc(uid, fields) {
  const db = firebase.firestore();
  await db.collection('users').doc(uid).update({
    ...fields,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  });
}

/* ── CORDOVA DEVICE READY GUARD ─────────────────────────────────── */
/*
  In Cordova, plugins are ready after the "deviceready" event.
  We fire a synthetic one if running in a plain browser so the
  app can be tested without a device.
*/
(function () {
  if (typeof cordova === 'undefined') {
    window.addEventListener('DOMContentLoaded', function () {
      document.dispatchEvent(new Event('deviceready'));
    });
  }
})();
