import { auth, db } from './firebase-config.js';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Global App UI States
let isLoginMode = true;

// DOM Cache Nodes
const authForm = document.getElementById('auth-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const btnPrimary = document.getElementById('btn-primary');
const viewTitle = document.getElementById('view-title');
const toggleLink = document.getElementById('toggle-link');
const togglePrompt = document.getElementById('toggle-prompt');
const errorMessage = document.getElementById('error-message');
const successMessage = document.getElementById('success-message');

const authView = document.getElementById('auth-view');
const dashboardView = document.getElementById('dashboard-view');
const displayName = document.getElementById('displayName');
const userPhoneNumber = document.getElementById('user-phoneNumber');
const userBio = document.getElementById('user-bio');
const userDisplayEmail = document.getElementById('user-userEmail')
const btnLogout = document.getElementById('btn-logout');

// Cordova Initializer Hooks
if (window.cordova) {
    document.addEventListener('deviceready', () => {
        console.log("Cordova Environment Ready...");
        initAppListeners();
    }, false);
} else {
    console.log("Browser Environment Ready...");
    initAppListeners();
}

function initAppListeners() {
    
    // 1. Session Observer: Automatically intercepts token lifecycle status modifications
    onAuthStateChanged(auth, async (user) => {
        if (user) {
            try {
                const userDoc = await getDoc(doc(db, "users", user.uid));
                const email = userDoc.exists() ? userDoc.data().email : user.email || user.email;
                userDisplayEmail.textContent = email;

                const fullName = userDoc.exists() ? userDoc.data().fullName : user.fullName || user.fullName;
                displayName.textContent = fullName;

                const phoneNumber = userDoc.exists() ? userDoc.data().phoneNumber : user.phoneNumber || user.phoneNumber;
                userPhoneNumber.textContent = phoneNumber;

                const bio = userDoc.exists() ? userDoc.data().bio : user.bio;
                userBio.textContent = bio;
                
            } catch (error) {
                console.error("Error fetching user document:", error);
                userDisplayEmail.textContent = user.email || user.email;
            }
            
            authView.style.display = 'none';
            dashboardView.style.display = 'block';
            clearFormFields();
        } else {
            authView.style.display = 'block';
            dashboardView.style.display = 'none';
        }
    });

    // 2. View Mode Toggle Switch Handler
    toggleLink.addEventListener('click', (e) => {
        e.preventDefault();
        isLoginMode = !isLoginMode;
        hideAlerts();
        
        if (isLoginMode) {
            viewTitle.textContent = "Welcome Back";
            btnPrimary.textContent = "Sign In";
            togglePrompt.textContent = "Don't have an account?";
            toggleLink.textContent = "Create one";
        } else {
            viewTitle.textContent = "Create Account";
            btnPrimary.textContent = "Register";
            togglePrompt.textContent = "Already verified?";
            toggleLink.textContent = "Sign in instead";
        }
    });

    // 3. Form Submission Interceptor: Handles authentication logic execution routes
    authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        hideAlerts();
        
        const email = emailInput.value.trim();
        const password = passwordInput.value;

        btnPrimary.disabled = true;
        btnPrimary.textContent = isLoginMode ? "Verifying..." : "Provisioning Account...";

        if (isLoginMode) {
            signInWithEmailAndPassword(auth, email, password)
                .catch((error) => handleAuthFailure(error));
        } else {
            createUserWithEmailAndPassword(auth, email, password)
                .then(() => {
                    successMessage.textContent = "Account successfully registered!";
                    successMessage.style.display = 'block';
                })
                .catch((error) => handleAuthFailure(error));
        }
    });

    // 4. Terminate User Session Interceptor
    btnLogout.addEventListener('click', () => {
        signOut(auth).catch((error) => console.error("Sign-out drop:", error));
    });
}

// Global Diagnostics & Helper Modules
function handleAuthFailure(error) {
    btnPrimary.disabled = false;
    btnPrimary.textContent = isLoginMode ? "Sign In" : "Register";
    
    switch (error.code) {
        case 'auth/invalid-credential':
            errorMessage.textContent = "Invalid credential combinations verified.";
            break;
        case 'auth/email-already-in-use':
            errorMessage.textContent = "This email path is already bound to another profile identity.";
            break;
        case 'auth/weak-password':
            errorMessage.textContent = "Password profile requires a minimum threshold length of 6 characters.";
            break;
        default:
            errorMessage.textContent = error.message;
    }
    errorMessage.style.display = 'block';
}

function hideAlerts() {
    errorMessage.style.display = 'none';
    successMessage.style.display = 'none';
}

function clearFormFields() {
    emailInput.value = '';
    passwordInput.value = '';
    btnPrimary.disabled = false;
    btnPrimary.textContent = "Sign In";
    isLoginMode = true;
}
