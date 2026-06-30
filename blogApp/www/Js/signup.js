import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import { auth, db } from "./firebase.js";
import {
  doc,
  setDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const nameINP = document.getElementById("signup-name");
const emailINP = document.getElementById("signup-email");
const passwordINP = document.getElementById("signup-password");
const signupBtn = document.getElementById("signup-btn");

function validatePasswordRequirements(password) {
  const missingErrors = [];

  // 1. Check length (e.g., standard minimum 8 characters)
  if (password.length < 8) {
    missingErrors.push("Password must be at least 8 characters long.");
  }
  // 2. Check for lowercase letter
  if (!/[a-z]/.test(password)) {
    missingErrors.push("Password must contain at least one lowercase letter.");
  }
  // 3. Check for uppercase letter
  if (!/[A-Z]/.test(password)) {
    missingErrors.push("Password must contain at least one uppercase letter.");
  }
  // 4. Check for a number
  if (!/[0-9]/.test(password)) {
    missingErrors.push("Password must contain at least one number.");
  }
  // 5. Check for a special character
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    missingErrors.push("Password must contain at least one special character.");
  }

  return {
    isValid: missingErrors.length === 0,
    errors: missingErrors,
  };
}

async function check() {
  const fullName = nameINP.value.trim();
  const email = emailINP.value.trim();
  const password = passwordINP.value.trim();

  const errorDisplayContainer = document.getElementById("error-box");
  errorDisplayContainer.innerHTML = "";

  const validation = validatePasswordRequirements(password);
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const ok1 = document.getElementById("ok1");

  if (fullName.length <= 5) {
    ok1.textContent = "Full name length cannot be less than 6 .";
    return;
  } else if (!emailRegex.test(email)) {
    ok1.textContent = "Please enter a syntactically valid email address.";
    return;
  } else if (!validation.isValid) {
    validation.errors.forEach((errorMessage) => {
      const errorItem = document.createElement("p");
      errorItem.innerText = errorMessage;
      errorDisplayContainer.appendChild(errorItem);
    });
    return;
  }
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );

    const user = userCredential.user;
    const uid = user.uid;
    console.log("Account created");
    await updateProfile(user, {
      displayName: fullName,
      // photoURL: "https://example.com/jane-q-user/profile.jpg",
    });
    console.log(user.displayName);
    await setDoc(doc(db, "users", uid), {
      uid,
      fullName: fullName || "",
      email: email,
      phone: "",
      photoURL: "",
      bio: "",
      createdAt: serverTimestamp(),
    });
    console.log("Firestore saved");

    await sendEmailVerification(user);
    console.log("Verification email sent");
    setTimeout(function () {
      window.location.href = "../index.html";
    }, 2000);
  } catch (error) {
    console.log(error.code);
    console.log(error.message);
    // ..
  }
}

signupBtn.addEventListener("click", check);
