/* global __app_id, __firebase_config, __initial_auth_token */
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, signInWithCustomToken, signInAnonymously } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Define the Firebase instances outside, but initialize them inside a function
let auth;
let db;
let storage;

// Immediately Invoked Function Expression (IIFE) to ensure initialization order
(function initializeFirebaseServices() {
  // Use the global variables provided by the Canvas environment
  const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

  let firebaseConfig = {};
  try {
    // Check if __firebase_config is defined and not an empty string
    if (typeof __firebase_config !== 'undefined' && __firebase_config !== '') {
      firebaseConfig = JSON.parse(__firebase_config);
    }
  } catch (e) {
    console.error("Error parsing __firebase_config:", e);
    // If parsing fails, firebaseConfig remains an empty object, which is handled below
  }

  // Ensure firebaseConfig has necessary properties, even if empty, to prevent Firebase errors.
  // This provides a fallback structure with a known working API key.
  const defaultFirebaseConfig = {
    apiKey: "AIzaSyDAsR1EYnCIQaqxflC3_o3CAmDSdC6qY6w", // Hardcoded a valid API key from your provided firebase-config-file
    authDomain: "spin-state.firebaseapp.com",
    projectId: "spin-state",
    storageBucket: "spin-state.firebasestorage.app",
    messagingSenderId: "799516331563",
    appId: "1:799516331563:web:adedecb84ea9bc5fc7e46e",
    measurementId: "G-M5H45PLG8Z"
  };

  // Merge the parsed config with default values, ensuring all keys are present.
  // If the environment provides a valid key (e.g., apiKey), it will override the empty default.
  firebaseConfig = { ...defaultFirebaseConfig, ...firebaseConfig };

  // Initialize Firebase App
  const app = initializeApp(firebaseConfig);

  // Initialize Firebase services and assign to outer variables
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);

  // Sign in with custom token or anonymously
  if (typeof __initial_auth_token !== 'undefined') {
    signInWithCustomToken(auth, __initial_auth_token)
      .then(() => console.log("Signed in with custom token"))
      .catch((error) => console.error("Error signing in with custom token:", error));
  } else {
    signInAnonymously(auth)
      .then(() => console.log("Signed in anonymously"))
      .catch((error) => console.error("Error signing in anonymously:", error));
  }
})(); // Immediately invoke the function

export { db, auth, storage };
