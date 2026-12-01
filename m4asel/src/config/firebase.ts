// Firebase initialization (auth only) with AsyncStorage-backed session persistence.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp } from "firebase/app";
import { initializeAuth } from "firebase/auth";
// getReactNativePersistence exists at runtime but is not in firebase/auth's
// published type exports (RN-only API), so import it with a type suppression.
// @ts-expect-error - missing from firebase/auth type declarations
import { getReactNativePersistence } from "firebase/auth";

import { firebaseConfig } from './firebaseConfig';
const app = initializeApp(firebaseConfig);
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export { app, auth };

