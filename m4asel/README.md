# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

## Installable web app

From the m4asel folder run `npm ci`, `npm run build:pwa`, then `npm run start:pwa`. Open http://localhost:4174. The production build reuses the Expo screens, Firebase account authentication, and nearby-washer API. Location access requires browser permission. Offline launches show a reconnect screen.

For public hosting, run the PWA server behind an HTTPS reverse proxy on the chosen app domain. The server defaults to loopback port 4174; HOST and PORT can override this. Its /api routes forward to https://lam3i.tech on the server, so browser requests stay same-origin. Keep the server running for API access and direct links.

On iPhone use Safari's Share menu and Add to Home Screen. On Android use Chrome's Install app or Add to Home screen option.

Set EXPO_PUBLIC_MAPBOX_TOKEN to a public Mapbox token before building the PWA to enable Mapbox tiles and washer-to-client driving directions. The map outlines Nablus using [OpenStreetMap way 265619988](https://www.openstreetmap.org/way/265619988).
