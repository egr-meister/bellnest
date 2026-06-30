# BellNest

**A calm household timer panel for everyday home routines.**

BellNest is a cozy, offline timer app for cooking, laundry, cleaning, short breaks, and everyday home tasks. Start a ready-made timer in one tap, create your own, and run a single focused fullscreen countdown — with soft sounds, gentle vibration, and a screen that stays awake only while the timer is actively running.

> **BellNest timers are designed for active in-app use. The app does not use background alarms or notification permissions.**

---

## 1. Project description

BellNest is a React Native (Expo) Android app. It is a practical home utility — not a game, not a children's app. There are no mascots, coins, rewards, or game mechanics. It stores everything locally on the device and works fully offline, including in airplane mode.

## 2. Features

- **Ready-made timers** grouped into Cooking, Laundry, Cleaning, and Rest.
- **Custom timers** you can create, edit, duplicate, start, and delete.
- **One active fullscreen timer** with a large circular progress ring.
- **Recent timer history** (latest 30 entries) with start-again and clear.
- **Soft local sounds** (Soft Bell, Gentle Chime, Kitchen Ding, Silent).
- **Gentle vibration** when a timer ends (toggleable).
- **Keep awake only on the active timer screen** while it is running.
- **Simple settings** with data resets and a privacy note.
- **All data stored locally** via AsyncStorage. No account, no cloud.

## 3. Offline-first

BellNest needs no network connection for any feature. Presets are bundled in the app, sounds are local files, and all of your data lives in on-device storage. The app is fully usable from the very first launch with empty storage.

## 4. No internet / no permissions

The app does not request runtime permissions and does not require internet, location, camera, microphone, contacts, storage/gallery, notifications, calendar, or alarms. The Android manifest does not include the `INTERNET` permission. The `app.json` `blockedPermissions` list explicitly strips these permissions from the merged manifest.

## 5. No notification permission

BellNest never asks for notification permission and never posts notifications. The finish "alert" is an in-app screen state plus an optional local sound and vibration — nothing is scheduled at the OS level.

## 6. Active in-app timer limitation

Timers run while the app is open and active. The app does **not** use background services, push notifications, alarm manager, or exact-alarm permissions, so it does **not** promise to alert you after the app is closed or killed by the system. While the app is alive (foreground, or briefly backgrounded), the countdown stays accurate because it is timestamp-based and recalculates on return to the foreground.

## 7. Airplane mode support

Because there is no networking anywhere in the app, BellNest behaves identically online, offline, and in airplane mode.

## 8. Local storage

All app data is persisted through `@react-native-async-storage/async-storage` under a single versioned key. Every read merges loaded data with safe defaults and tolerates empty storage, missing fields, and corrupted JSON without crashing. See `src/storage/storage.js`.

Stored data:

- custom timers
- timer history (capped at 30 entries)
- settings (sound, vibration, selected sound, compact mode)
- onboarding completed flag

## 9. Ready-made timers

Defined in `src/data/presets.js`:

| Category | Timers |
| --- | --- |
| Cooking | Tea (3 min), Soft Eggs (6 min), Pasta (10 min), Oven Check (20 min) |
| Laundry | Quick Wash (30 min), Standard Wash (60 min), Dryer Check (45 min) |
| Cleaning | Quick Tidy (10 min), Surface Clean (15 min), Deep Focus Clean (25 min) |
| Rest | Short Break (5 min), Calm Pause (10 min), Power Rest (20 min) |

Tap any preset dial to start it immediately.

## 10. Custom timers

Create timers with a title, category, minutes, seconds, and an optional note. Validation is friendly and never crashes:

- the name must not be empty;
- the duration must be greater than 0 seconds;
- the duration must not exceed 24 hours.

You can edit, duplicate, delete (with confirmation), and start custom timers.

## 11. Fullscreen active timer

Starting any timer opens a focused fullscreen countdown showing a large circular progress ring, big time digits, the timer title, the category, an optional note, and Pause/Resume, Restart, and Cancel controls. When the timer ends it shows a calm "Time is up" state with Restart and Close. There are no aggressive alarm visuals, flashing red screens, or heavy animations.

## 12. Keep awake only on the active timer screen

BellNest activates `expo-keep-awake` **only** while a timer is actively running on the active timer screen. It deactivates keep-awake when the timer is paused, finished, or cancelled, and when you leave the screen. Keep-awake is never enabled globally.

| Screen / state | Keep awake |
| --- | --- |
| Home / Settings / History | Off |
| Active timer — running | On |
| Active timer — paused | Off |
| Active timer — finished | Off |

## 13. Sound

Soft local sounds are bundled as small `.wav` files in `assets/sounds/` and played with `expo-av`. Options are Soft Bell, Gentle Chime, Kitchen Ding, and Silent. No audio is streamed or downloaded. If audio playback fails for any reason, the timer continues without crashing.

## 14. Vibration

Vibration uses the built-in React Native `Vibration` API with a short, gentle double-pulse pattern (no aggressive repeating buzz). It requires no runtime permission and degrades silently on devices without a vibrator. Toggle it in Settings.

## 15. Timer history

Completed and cancelled timers are recorded locally (latest 30). From history you can start a timer again, delete an individual entry, or clear all history (with confirmation).

## 16. App icon concept

A rounded-square warm-cream tile with a simple charcoal bell centered inside an open coral timer ring, with small soft teal clock ticks. Clean household-utility look, readable at small sizes. Source assets: `assets/images/icon.png` and `assets/images/adaptive-icon.png` (adaptive foreground over a cream background).

## 17. Splash screen concept

A centered bell + timer-ring symbol with the word **BellNest** on a warm cream background. No heavy illustration or photo assets. Source: `assets/images/splash-icon.png`, configured in `app.json`.

## 18. Visual style concept

"BellNest Soft Timer Panel" — cozy, warm, clean, calm, practical. Palette: warm cream background, charcoal text, muted coral and soft teal accents, butter-yellow timer bubbles, pale clay cards, and soft blue-gray controls. No neon, no gradients, no cartoon mascots, no aggressive alarm colors.

## 19. Round timer panel layout uniqueness

The home screen is deliberately **not** a generic dashboard. There is no mascot header, no stats card, and no vertical stack of large menu buttons. Instead it is a "Round Timer Nest Panel": a compact header with the BellNest title and history/settings icons, rounded category chips, a grid of **circular timer dials**, a horizontal recent-timers mini-strip, and a dashed **plus dial** for creating new timers. The active timer screen is a separate focused fullscreen countdown.

---

## 20. Scaffold with the Expo template

This project was structured to match a standard Expo app. To recreate the scaffold from scratch:

```bash
npx create-expo-app bellnest
cd bellnest
```

Then copy the `App.js`, `index.js`, `app.json`, `src/`, `assets/`, `scripts/`, and `.github/` contents from this repository over the template.

## 21. Install dependencies through `npx expo install`

Always install Expo-compatible versions with `npx expo install` (never hand-pick versions):

```bash
npx expo install @react-native-async-storage/async-storage
npx expo install expo-keep-awake
npx expo install expo-av
npx expo install react-native-svg
npx expo install react-native-edge-to-edge
npx expo install expo-asset expo-constants expo-font expo-modules-core
npx expo install expo-build-properties
npx expo install @react-navigation/native @react-navigation/native-stack
npx expo install react-native-screens react-native-safe-area-context
```

Every imported package is listed as a direct dependency in `package.json`. After installing, reconcile versions:

```bash
npx expo install --fix
npx expo-doctor
npx expo install --check
```

## 22. Run locally

```bash
npm install
npx expo install --fix
npx expo start
```

Press **a** to open on a connected Android device/emulator, or scan the QR code with Expo Go (for development). Note: `expo-keep-awake`, `expo-av`, and `react-native-svg` are supported in Expo Go, so development works without a custom dev client.

## 23. Build Android (local)

Generate the native Android project and build a release with Gradle:

```bash
npx expo prebuild --platform android --no-install
node scripts/configure-signing.js   # only needed for a *signed* release
cd android
./gradlew assembleRelease   # APK  -> app/build/outputs/apk/release/
./gradlew bundleRelease     # AAB  -> app/build/outputs/bundle/release/
```

`scripts/configure-signing.js` reads signing material from environment variables (see below). For an unsigned smoke test you can skip the script and Gradle will sign with the debug key.

## 24. Generate a PKCS12 keystore

Generate a release keystore (use the **same** password for the store and the key):

```bash
keytool -genkeypair -v -storetype PKCS12 \
  -keystore bellnest-release-key.p12 \
  -alias bellnest_key \
  -keyalg RSA -keysize 2048 -validity 10000
```

Keep this file private. **Never** commit a keystore or its passwords (`.gitignore` already excludes `*.p12`, `*.keystore`, `*.jks`).

## 25. Add GitHub Secrets

In your repository: **Settings → Secrets and variables → Actions → New repository secret**. Add:

```text
ANDROID_KEYSTORE_BASE64     # base64 of bellnest-release-key.p12
ANDROID_KEYSTORE_PASSWORD   # store password
ANDROID_KEY_ALIAS           # e.g. bellnest_key
ANDROID_KEY_PASSWORD        # key password (same as store password)
```

Create the base64 value with:

```bash
base64 -i bellnest-release-key.p12 -o keystore.base64   # macOS
# or
base64 -w0 bellnest-release-key.p12 > keystore.base64    # Linux
```

Paste the file's contents into `ANDROID_KEYSTORE_BASE64`.

## 26. GitHub Actions

`.github/workflows/android-build.yml` runs on push to `main` (and manual dispatch). It:

1. checks out the repo and sets up Node.js 20 and Java 17;
2. runs `npm install`;
3. runs `npx expo install --fix`;
4. runs `npx expo-doctor` and `npx expo install --check`;
5. installs Android SDK Platform 35 and Build Tools 35.0.0;
6. decodes the keystore from `ANDROID_KEYSTORE_BASE64`;
7. runs `npx expo prebuild` and `node scripts/configure-signing.js`;
8. builds a signed release **APK** and **AAB**;
9. uploads both as workflow artifacts.

CI handles a fast, stable build + signing only. There is no mandatory emulator smoke test on the free runners — launch verification is done locally (see below).

## 27. Google Play compatibility notes

- Targets **Android API 35** (`targetSdkVersion 35`), satisfying current Play requirements (do not ship API 34).
- No restricted permissions (no internet, notifications, exact alarms, or background work), which avoids the corresponding Play declarations.
- No ads, analytics, payment, Firebase, or background-task SDKs.

## 28. Android API 35 notes

`app.json` sets, via `expo-build-properties`:

```json
{
  "compileSdkVersion": 35,
  "targetSdkVersion": 35,
  "minSdkVersion": 24,
  "buildToolsVersion": "35.0.0"
}
```

`minSdkVersion 24` is compatible with React Native 0.79 (Expo SDK 53).

## 29. 16 KB page size compatibility

Expo SDK 53 / React Native 0.79 and the Android Gradle Plugin + NDK used by API 35 build tools produce native libraries aligned for Android 15+ **16 KB memory page sizes**. The project intentionally adds **no** old or extra native libraries that could break 16 KB alignment.

## 30. Release optimization notes

Use standard Android R8/ProGuard only (rules in `proguard-rules.pro`). Recommended order:

1. First verify a **non-minified** release works:

   ```gradle
   minifyEnabled false
   shrinkResources false
   ```

2. Then enable shrinking/obfuscation and **re-test launch**:

   ```gradle
   minifyEnabled true
   shrinkResources true
   proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
   ```

No third-party obfuscation tooling is used.

## 31. Local launch verification checklist

A green CI build is not proof the app launches. Before release:

```bash
adb install app-release.apk
adb logcat
```

Confirm there are **no** errors such as: "Cannot find native module", "Module has not been registered", "Invariant Violation", "theme.fonts.regular is undefined", AsyncStorage JSON parse crash, missing route params crash, expo-av playback crash, or keep-awake native module crash.

Manually verify:

- first launch with empty storage;
- start a preset timer; pause; resume; cancel; finish; restart;
- create / edit / delete a custom timer;
- check timer history; clear history;
- toggle sound and vibration;
- confirm keep-awake is on **only** on a running active timer;
- relaunch the app (data persists);
- launch in airplane mode.

## 32. Privacy note

BellNest stores custom timers, settings, and timer history only on this device. No account, no ads, no analytics, no internet connection, no notification permission.

---

## Project structure

```
bellnest/
├── App.js                       # Navigation + providers
├── index.js                     # Entry point
├── app.json                     # Expo config, icon/splash, API 35, blocked permissions
├── babel.config.js
├── package.json
├── proguard-rules.pro
├── scripts/
│   └── configure-signing.js     # CI release signing patch
├── assets/
│   ├── images/                  # icon, adaptive icon, splash
│   └── sounds/                  # soft_bell, gentle_chime, kitchen_ding (.wav)
├── src/
│   ├── data/presets.js          # Ready-made timers
│   ├── storage/storage.js       # AsyncStorage + safe defaults
│   ├── context/AppContext.js    # App state (settings/customTimers/history)
│   ├── theme/theme.js           # Palette + navigation theme
│   ├── utils/format.js          # Time formatting helpers
│   ├── utils/sound.js           # Sound + vibration (defensive)
│   ├── components/
│   │   ├── CircularProgress.js
│   │   ├── TimerBubble.js
│   │   └── CategoryChips.js
│   └── screens/
│       ├── OnboardingScreen.js
│       ├── HomeScreen.js
│       ├── ActiveTimerScreen.js
│       ├── CustomTimerScreen.js
│       ├── HistoryScreen.js
│       └── SettingsScreen.js
└── .github/workflows/android-build.yml
```

## License

This project is provided as-is for personal/home use.
