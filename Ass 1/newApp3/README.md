# MyApp - Cordova Onboarding Flow

A beginner-friendly Apache Cordova mobile app demonstrating a complete
onboarding flow: Splash → Login → Register → OTP Verification → Welcome.

Built using **only HTML, CSS, and JavaScript** (no frameworks, no backend,
no API calls). All user data is stored locally using `localStorage`.

## Project Structure

```
www/
├── index.html      # Splash screen (auto-redirects to login.html)
├── login.html      # Login screen
├── register.html   # Registration screen
├── otp.html        # OTP verification screen
├── welcome.html    # Welcome / dashboard screen
├── css/
│   └── style.css   # Shared dark theme styles (blue/purple gradient)
└── js/
    └── app.js      # Shared logic (storage, OTP, navigation)
config.xml           # Cordova project configuration
```

## How the Flow Works

1. **Splash Screen (`index.html`)**
   - Displays the app logo and name.
   - After 2.5 seconds (via `setTimeout`), redirects to `login.html`.

2. **Register Screen (`register.html`)**
   - Collects Full Name, Email, and Password.
   - Saves the data to `localStorage` under `registeredUser`.
   - Generates a random 6-digit OTP and stores it under `generatedOtp`.
   - Redirects to `otp.html`.

3. **OTP Screen (`otp.html`)**
   - On load, reads the generated OTP from `localStorage`.
   - "Show OTP" / "Hide OTP" buttons reveal or hide the code.
   - User manually types the OTP and presses "Verify".
   - If correct, the user is marked as logged in (`currentUser`) and
     redirected to `welcome.html`. If incorrect, an error message is shown.

4. **Login Screen (`login.html`)**
   - Collects Email and Password.
   - Compares the entered credentials against `registeredUser`.
   - On success, saves `currentUser` to `localStorage` and redirects to
     `welcome.html`.

5. **Welcome Screen (`welcome.html`)**
   - Reads `currentUser` from `localStorage`.
   - Displays "Welcome, [Full Name]!", along with the user's Full Name
     and Email.
   - "Logout" button clears `localStorage` and returns to `login.html`.

## Running the App

### Option 1: Run in a browser (quick preview)
Simply open `www/index.html` in a browser. All functionality (forms,
localStorage, OTP) works without Cordova or a server.

### Option 2: Run as a Cordova app
1. Install Cordova globally:
   ```
   npm install -g cordova
   ```
2. Create a new Cordova project and copy these files in:
   ```
   cordova create MyApp com.example.myapp MyApp
   ```
   - Replace the generated `www/` folder with the `www/` folder from this
     project.
   - Replace the generated `config.xml` with the `config.xml` from this
     project (or merge the relevant settings).
3. Add a platform (Android example):
   ```
   cd MyApp
   cordova platform add android
   ```
4. Build and run:
   ```
   cordova build android
   cordova run android
   ```

## Design Notes

- **Theme**: Dark background with a blue → purple gradient used for the
  splash screen background, header icons, primary buttons, and the
  welcome message text.
- **Icons**: [Font Awesome](https://fontawesome.com/) (loaded via CDN) is
  used for input field icons, header icons, and buttons.
- **Animation**: The only animation in the app is the loading spinner on
  the splash screen. All other screens are static for a clean,
  professional look.
- **Responsiveness**: Layouts use flexible widths (`max-width: 400px`
  cards centered on screen) so the UI adapts well to different mobile
  screen sizes.

## Notes for Beginners

- All "backend" behavior (storing users, checking logins, generating and
  verifying OTPs) is simulated using `localStorage`, which persists data
  on the device between app sessions.
- Because there is no real backend, registering a **new** account will
  overwrite the previously registered account (only one user is stored
  at a time). This keeps the assignment simple and focused on the
  onboarding UI flow.
