import { auth } from "./firebase.js";
import {
  signInWithEmailAndPassword,
  reload,
  //   signOut,
  sendEmailVerification,
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
// import { email, password } from "../signup.html";

const loginBtn = document.getElementById("login-btn");
const resendBtn = document.getElementById("resend-btn");
async function authLogin() {
  // Inputs
  const emailINP = document.getElementById("login-email");
  const passwordINP = document.getElementById("login-password");

  // Inputs Value
  const email = emailINP.value.trim();
  const password = passwordINP.value.trim();
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password,
    );
    const user = userCredential.user;
    window.localStorage.setItem("emailForSignIn", email);
    await reload(user);
    console.log(user.emailVerified);

    if (!user.emailVerified) {
      //   await signOut(auth);
      resendBtn.style.display = "flex";
      console.log("Resend Tab shown");
    } else {
      setTimeout(function () {
        window.location.href = "../dashboard.html";
      }, 2000);
    }
  } catch (error) {
    console.log(error.code);
    console.log(error.message);
  }
}

async function checkEmail() {
  try {
    const user = auth.currentUser;
    await sendEmailVerification(user);
    console.log("Verification email resent!");
    resendBtn.disabled = true;
    resendBtn.textContent = "Resend available in 2 minutes...";
    setTimeout(() => {
      resendBtn.textContent = "Resend Verification Email";
      resendBtn.disabled = false;
    }, 120000); // 120000ms = 2 minutes
  } catch (error) {
    console.error("Error resending email:", error);
  }
}

loginBtn.addEventListener("click", authLogin);
resendBtn.addEventListener("click", checkEmail);
