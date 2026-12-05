# willowPoint native

The Android-first Expo app is the primary willowPoint product. Home is the matchday snapshot; Matches opens live scores, fixtures, recent results, sourced news, and current series; Cue and You have dedicated tabs. It uses the same Firestore records and Cue proxy as the web companion, with no demo scores.

## Run locally

```bash
cd native
npm ci
npm start
```

The native assets and lockfile are committed. `assets/regen.sh` can regenerate the flag and app icon PNGs from their sources if the artwork changes. The app no longer downloads a font at startup.

To validate the Android JavaScript bundle:

```bash
npx expo export --platform android
```

The bundling check does not replace an install on a device. Verify onboarding, guest persistence, navigation, live/no-live/unavailable states, and accessible text scaling on an Android device before release.

## Configuration

- `EXPO_PUBLIC_FIREBASE_*` can override the built-in public Firebase client configuration.
- `EXPO_PUBLIC_CUE_PROXY_URL` can override the Cloudflare Cue proxy URL.
- Native Google sign-in remains hidden until `extra.googleClientId` in `app.json` or `EXPO_PUBLIC_GOOGLE_CLIENT_ID` is configured. Email/password and guest access remain available.

The Expo project is `@willowpoint/willowpoint`. `eas build --profile preview` produces an Android APK; `eas build --profile production` produces an AAB. iOS builds need owner-provided Apple credentials.

The web Hosting workflow does not release a native binary. Proposed native changes run an Android bundle check in GitHub Actions; a device review and an EAS build are separate release steps.
