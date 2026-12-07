# Country Tracker

A React Native (Expo) app that keeps track of the countries you visit. Once a day a background task reads your location, works out which country you are in and saves the visit to a REST API. Your visited countries show up on an interactive map, with a progress bar towards "all the flags".

> I built this project to learn the native side of React Native: background tasks, location permissions on iOS and Android, maps and secure storage. It is a learning project, not a production app; see [Next steps](#next-steps) for what I would change before shipping it.

## Features

- **Daily background check-in**: an `expo-background-fetch` task runs about once a day (it survives app restarts and starts on boot), reads the device location and records the visit for the signed-in user.
- **Country detection**: the coordinates are matched to the nearest country from a built-in table of country locations, names and flags.
- **Manual check-in**: the home screen shows your current location and its flag, and lets you add today's visit by hand.
- **Interactive map**: `react-native-maps` with markers and flags for visited countries, zoom controls and a spring-animated map container (`react-native-reanimated`).
- **Accounts**: register and log in against the API. Passwords are hashed with bcrypt on the server, and the session is kept in Expo SecureStore.
- **Settings**: map shape (circle or rounded square), show or hide flags, and turn background tracking on or off. Settings persist on the device.

## Tech stack

| Layer | Tools |
|---|---|
| App | React Native 0.81, Expo SDK 54, Expo Router 6 (auth and tabs route groups), React 19 |
| Styling | NativeWind (Tailwind CSS for React Native) |
| Device APIs | expo-location (foreground and background permissions), expo-background-fetch, expo-task-manager, expo-secure-store |
| Map | react-native-maps, react-native-reanimated |
| State | React Context for auth, visits and settings |
| API | Node.js, Express 5, bcryptjs, Turso (libSQL), deployed on Vercel. The API lives in a separate private repository |
| Build | EAS Build, ESLint, Prettier |

## How it works

```
app/_layout.jsx          Providers (Auth, Settings, Visits) and the TaskRegistrar,
                         which turns the daily task on or off from auth state and settings
constants/background.js  Background task: permissions, location, country, POST /countries
constants/location.js    Permission handling with a last-known-position fallback
constants/countrys.js    Country table: name, coordinates, flag
components/*Context.jsx  Auth (SecureStore), visits (API), settings (persisted)
app/(auth)/              Login and register screens
app/(tabs)/              Home, map and settings
```

API endpoints used by the app:

| Method | Path | Purpose |
|---|---|---|
| POST | `/register` | Create a user (password hashed with bcrypt) |
| POST | `/login` | Check credentials |
| POST | `/countries` | Save a visit: user, date, country, latitude, longitude |
| GET | `/countries/:userId` | List a user's visits |

## Run it locally

```bash
npm install
npx expo prebuild
npx expo run:ios      # or: npx expo run:android
```

Background location needs a development or EAS build. Expo Go only supports foreground location, so the app skips the background task there.

## Next steps

- Issue a signed token at login and require it on the visits endpoints, instead of trusting the user id sent by the client.
- Replace nearest-point country matching with reverse geocoding or country boundary polygons, which is more accurate near borders.
- Move the code to TypeScript and add tests for the country matching and the background task.
