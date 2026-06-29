/* =========================================================
   app.js
   Shared JavaScript logic for the onboarding flow.
   Handles: registration, login, OTP verification, welcome
   screen data, and logout. All data is stored in the
   browser's localStorage (no backend / no API calls).
   ========================================================= */


/* ---------------------------------------------------------
   LOCALSTORAGE KEYS
   Using constants avoids typos when reading/writing data.
   --------------------------------------------------------- */
const STORAGE_KEYS = {
  REGISTERED_USER: "registeredUser", // stores { fullName, email, password }
  CURRENT_USER: "currentUser",       // stores logged-in user's info
  GENERATED_OTP: "generatedOtp"      // stores the OTP generated at registration
};


/* =========================================================
   REGISTER SCREEN LOGIC
   ========================================================= */

/**
 * Handles the Register form submission.
 * Saves the new user's details to localStorage and
 * navigates to the OTP verification screen.
 */
function handleRegister(event) {
  event.preventDefault(); // stop the form from reloading the page

  // 1. Read values from the form fields
  const fullName = document.getElementById("regFullName").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPassword").value;

  const messageBox = document.getElementById("registerMessage");

  // 2. Basic validation - all fields are required
  if (!fullName || !email || !password) {
    showMessage(messageBox, "Please fill in all fields.", "error");
    return;
  }

  // 3. Build the user object and save it to localStorage
  const userData = {
    fullName: fullName,
    email: email,
    password: password
  };
  localStorage.setItem(STORAGE_KEYS.REGISTERED_USER, JSON.stringify(userData));

  // 4. Generate a new 6-digit OTP and save it for the OTP screen to use
  const otp = generateOtp();
  localStorage.setItem(STORAGE_KEYS.GENERATED_OTP, otp);

  // 5. Move on to the OTP verification screen
  window.location.href = "otp.html";
}


/* =========================================================
   LOGIN SCREEN LOGIC
   ========================================================= */

/**
 * Handles the Login form submission.
 * Checks the entered email/password against the user
 * saved during registration. If they match, the user
 * is marked as "currentUser" and sent to the Welcome screen.
 */
function handleLogin(event) {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  const messageBox = document.getElementById("loginMessage");

  if (!email || !password) {
    showMessage(messageBox, "Please enter both email and password.", "error");
    return;
  }

  // Retrieve the registered user from localStorage
  const savedUserRaw = localStorage.getItem(STORAGE_KEYS.REGISTERED_USER);

  if (!savedUserRaw) {
    showMessage(messageBox, "No account found. Please register first.", "error");
    return;
  }

  const savedUser = JSON.parse(savedUserRaw);

  // Check the entered credentials against the saved account
  if (savedUser.email === email && savedUser.password === password) {
    // Save the logged-in user's info for the Welcome screen
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(savedUser));

    showMessage(messageBox, "Login successful! Redirecting...", "success");

    // Short delay so the user can see the success message
    setTimeout(function () {
      window.location.href = "welcome.html";
    }, 800);
  } else {
    showMessage(messageBox, "Incorrect email or password.", "error");
  }
}


/* =========================================================
   OTP VERIFICATION SCREEN LOGIC
   ========================================================= */

/**
 * Generates a random 6-digit OTP as a string.
 * Example output: "048213"
 */
function generateOtp() {
  // Random number between 0 and 999999, padded to 6 digits
  const otp = Math.floor(Math.random() * 1000000);
  return otp.toString().padStart(6, "0");
}

/**
 * Runs when the OTP page loads.
 * Reads the OTP that was generated during registration
 * and displays it inside the (hidden) OTP box.
 */
function initOtpScreen() {
  const otp = localStorage.getItem(STORAGE_KEYS.GENERATED_OTP);
  const otpDisplay = document.getElementById("otpDisplay");

  if (otp && otpDisplay) {
    otpDisplay.textContent = otp;
  }
}

/**
 * Shows the OTP box (reveals the generated code).
 */
function showOtp() {
  const otpDisplay = document.getElementById("otpDisplay");
  otpDisplay.classList.add("visible");
}

/**
 * Hides the OTP box again.
 */
function hideOtp() {
  const otpDisplay = document.getElementById("otpDisplay");
  otpDisplay.classList.remove("visible");
}

/**
 * Handles the "Verify" button on the OTP screen.
 * Compares the user-entered OTP with the generated OTP.
 */
function handleOtpVerify(event) {
  event.preventDefault();

  const enteredOtp = document.getElementById("otpInput").value.trim();
  const correctOtp = localStorage.getItem(STORAGE_KEYS.GENERATED_OTP);
  const messageBox = document.getElementById("otpMessage");

  if (!enteredOtp) {
    showMessage(messageBox, "Please enter the OTP.", "error");
    return;
  }

  if (enteredOtp === correctOtp) {
    showMessage(messageBox, "OTP verified successfully!", "success");

    // After registration + OTP verification, treat the user as logged in
    const registeredUser = localStorage.getItem(STORAGE_KEYS.REGISTERED_USER);
    if (registeredUser) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, registeredUser);
    }

    // Move to the Welcome screen after a short delay
    setTimeout(function () {
      window.location.href = "welcome.html";
    }, 800);
  } else {
    showMessage(messageBox, "Incorrect OTP. Please try again.", "error");
  }
}


/* =========================================================
   WELCOME SCREEN LOGIC
   ========================================================= */

/**
 * Runs when the Welcome page loads.
 * Reads the current user's info from localStorage and
 * displays their name and email on the screen.
 */
function loadWelcomeData() {
  const currentUserRaw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);

  // If no user is logged in, send them back to the login screen
  if (!currentUserRaw) {
    window.location.href = "login.html";
    return;
  }

  const currentUser = JSON.parse(currentUserRaw);

  document.getElementById("welcomeName").textContent =
    "Welcome, " + currentUser.fullName + "!";
  document.getElementById("displayFullName").textContent = currentUser.fullName;
  document.getElementById("displayEmail").textContent = currentUser.email;
}

/**
 * Handles the Logout button.
 * Clears localStorage and returns the user to the Login screen.
 */
function handleLogout() {
  localStorage.clear();
  window.location.href = "login.html";
}


/* =========================================================
   SHARED HELPER FUNCTIONS
   ========================================================= */

/**
 * Displays a message box with either a "success" or "error" style.
 * @param {HTMLElement} element - the message container element
 * @param {string} text - the message to display
 * @param {string} type - "success" or "error"
 */
function showMessage(element, text, type) {
  if (!element) return;
  element.textContent = text;
  element.className = "message " + type; // resets classes and applies the style
}

/**
 * Toggles a password field between hidden (••••) and visible (text).
 * Used by the show/hide password eye icon on Login and Register screens.
 * @param {string} inputId - id of the password input
 * @param {string} iconId - id of the icon element to swap
 */
function togglePasswordVisibility(inputId, iconId) {
  const input = document.getElementById(inputId);
  const icon = document.getElementById(iconId);

  if (input.type === "password") {
    input.type = "text";
    icon.classList.remove("fa-eye");
    icon.classList.add("fa-eye-slash");
  } else {
    input.type = "password";
    icon.classList.remove("fa-eye-slash");
    icon.classList.add("fa-eye");
  }
}
