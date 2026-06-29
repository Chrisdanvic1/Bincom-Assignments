import { auth, db } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword,
  updateProfile,
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import {
  doc,
  setDoc,
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// DOM Cache Nodes
const registerForm = document.getElementById("register-form");
const fullnameInput = document.getElementById("reg-fullname");
const emailInput = document.getElementById("reg-email");
const phoneInput = document.getElementById("reg-phone");
const passwordInput = document.getElementById("reg-password");
const btnRegister = document.getElementById("btn-register");
const errorMessage = document.getElementById("error-message");
const successMessage = document.getElementById("success-message");

// Cordova Hooks - Check if running in Cordova or browser
if (window.cordova) {
  document.addEventListener(
    "deviceready",
    () => {
      console.log("Register View Initialized (Cordova)...");
      initRegisterListeners();
    },
    false,
  );
} else {
  console.log("Register View Initialized (Browser)...");
  initRegisterListeners();
}

function initRegisterListeners() {
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    hideAlerts();

    const fullname = fullnameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();
    const password = passwordInput.value;

    // UI Feedback
    btnRegister.disabled = true;
    btnRegister.textContent = "Provisioning Account...";

    // Firebase Sign Up Route
    console.log("Attempting registration...");
    createUserWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        const user = userCredential.user;
        console.log("Auth account created");
        console.log(userCredential.user);
        // Update user profile with display name
        return updateProfile(user, {
          displayName: fullname,
        }).then(() => {
          // Create user document in Firestore
          console.log("Saving to Firestore...");
          return setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            fullName: fullname,
            email: email,
            phoneNumber: phone,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
          console.log("Firestore save successful");
        });
      })
      .then(() => {
        successMessage.textContent =
          "Account successfully registered! Redirecting...";
        successMessage.style.display = "block";

        // Clear fields
        fullnameInput.value = "";
        emailInput.value = "";
        phoneInput.value = "";
        passwordInput.value = "";

        // Redirect to main login page after 2 seconds
        setTimeout(() => {
          window.location.href = "index.html";
        }, 2000);
      })
      .catch((error) => {
        btnRegister.disabled = false;
        btnRegister.textContent = "Register";

        // Native error translation
        switch (error.code) {
          case "auth/email-already-in-use":
            errorMessage.textContent =
              "This email path is already bound to another profile identity.";
            break;
          case "auth/weak-password":
            errorMessage.textContent =
              "Password requires a minimum threshold length of 6 characters.";
            break;
          case "auth/invalid-phone-number":
            errorMessage.textContent =
              "Invalid phone number format. Use international format (e.g., +1234567890).";
            break;
          default:
            errorMessage.textContent = error.message;
        }
        errorMessage.style.display = "block";
      });
  });
}

function hideAlerts() {
  errorMessage.style.display = "none";
  successMessage.style.display = "none";
}
