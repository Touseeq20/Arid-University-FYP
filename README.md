# CampusCare> PMAS Arid Agriculture University

CampusCare is a mobile complaint management system for **PMAS Arid Agriculture University**. It helps students submit campus complaints and helps the administration review, respond, and resolve them in one place.

The app is built with **Expo + React Native** and supports **Android** and **iOS**.

---

## Screenshots

| Login | Admin Dashboard | New Complaint |
|---|---|---|
| ![Login](screenshots/login.jpeg) | ![Admin Dashboard](screenshots/admin-dashboard.jpeg) | ![New Complaint](screenshots/student-new-complaint.jpeg) |

| AI Improve Complaint | Admin Response | Complaint Resolved |
|---|---|---|
| ![AI Improve](screenshots/student-new-complaint-ai.jpeg) | ![Admin Response](screenshots/admin-response.jpeg) | ![Resolved](screenshots/complaint-resolved.jpeg) |

## Features

### Student
- Student registration and login
- Submit complaints with a simple message flow
- AI-assisted complaint writing (improve message, auto title/category/priority/summary)
- Voice input support (keyboard dictation / device speech input where available)
- Complaint progress tracking (New, Under Review, In Progress, Resolved, Rejected)
- Chat with administration inside each complaint
- Notifications for admin replies and status updates
- Profile management with photo upload

### Admin
- Admin login and dashboard overview
- View complaint details, student info, and AI summary
- Reply to students in complaint chat
- AI-assisted reply rewriting
- Resolve/Reject complaints with a required closing message
- Automatic status flow (New → Under Review on open, In Progress on reply)
- Student directory and complaint history

### System
- Local SQLite database (`expo-sqlite`) for persistent data
- Role-based access (Student/Admin)
- Demo seed data on first run
- Branded PMAS/green UI theme

---

## Tech Stack

- **Expo SDK:** 54
- **React Native:** 0.81
- **Navigation:** React Navigation (stack + bottom tabs)
- **Database:** Expo SQLite
- **Storage/Session:** AsyncStorage
- **AI:** OpenRouter + Gemini (with local fallback when AI is unavailable)
- **UI:** Custom themed components, Linear Gradient, Lucide icons

---

## Project Structure

```text
MyApp/
  App.js
  app.json
  eas.json
  index.js
  logo.png
  Dockerfile
  .dockerignore
  assets/
  src/
    components/
    context/
    db/
    navigation/
    screens/
      admin/
      auth/
      student/
    services/
    theme/
    utils/
```

---

## Setup

### 1. Install dependencies

```bash
cd MyApp
npm install
```

### 2. Create environment file

Create a `.env` file in `MyApp/`:

```env
EXPO_PUBLIC_OPENROUTER_API_KEY=your_openrouter_key_here
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_key_here
```

> AI keys are optional. If keys are missing or providers fail, the app uses local fallback logic and continues to work.

### 3. Start the app

```bash
npx expo start -c
```

---

## Test on Android / iOS

### Android (real device, easiest)
1. Install **Expo Go** from Google Play Store.
2. Run `npx expo start -c` in the `MyApp` folder.
3. Scan the QR code with Expo Go.
4. Make sure phone and laptop are on the same Wi-Fi network.
5. If LAN does not work, run:
   ```bash
   npx expo start --tunnel -c
   ```

### Android Emulator
1. Install Android Studio and create an emulator (AVD).
2. Start the emulator.
3. Run:
   ```bash
   npx expo start -c
   ```
4. Press `a` in the Expo terminal.

### iOS (real device)
1. Install **Expo Go** from the App Store.
2. Run `npx expo start -c`.
3. Scan the QR code with the iPhone Camera / Expo Go.
4. If LAN is blocked, use tunnel mode:
   ```bash
   npx expo start --tunnel -c
   ```

### iOS Simulator (macOS only)
1. Install Xcode and iOS Simulator.
2. Run:
   ```bash
   npx expo start -c
   ```
3. Press `i` in the Expo terminal.

---

## Demo Accounts

### Admin
- **Email:** `admin@uni.edu`
- **Password:** `password123`

### Student
- **Email:** `student@uni.edu`
- **Password:** `password123`

You can also create a new student account from the Register screen.

---

## Build (APK / AAB / IPA)

### Prerequisites
- Install EAS CLI: `npm install -g eas-cli`
- Login: `eas login`
- Configure (first time): `eas build:configure`

### Android APK (installable/testing)

```bash
eas build -p android --profile preview
```

### Android AAB (Play Store)

```bash
eas build -p android --profile production
```

### iOS (IPA via EAS cloud)

> iOS builds require an Apple Developer account. On Windows, use EAS cloud build.

```bash
eas build -p ios --profile preview
```

---

## Docker (Dev / CI)

A Dockerfile is included for running the Expo project in a container.

### Build image

```bash
docker build -t campuscare-app .
```

### Run

```bash
docker run --rm -it -p 8081:8081 -p 19000:19000 -p 19001:19001 -p 19002:19002 campuscare-app
```

> For mobile device testing from Docker, tunnel mode is usually easier:

```bash
docker run --rm -it -p 8081:8081 campuscare-app npx expo start --tunnel --port 8081
```

---

## Important Notes

- The app uses a local SQLite database. Data persists on the device.
- First launch seeds demo users and sample complaints.
- For a clean demo reset, clear app data or reinstall the app.
- If you change native config/plugins, rebuild the development/native app.
- This is an Expo-managed project; Android and iOS distributable builds are best produced through EAS.

---

## Available Scripts

```bash
npm run start     # Start Expo
npm run android   # Open Android
npm run ios       # Open iOS (macOS)
npm run web       # Start web
```

---

## License

This project is developed for academic/FYP use.

