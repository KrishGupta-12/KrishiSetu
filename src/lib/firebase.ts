// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";

const firebaseConfig = {
  "projectId": "studio-3387494416-96018",
  "appId": "1:469480783661:web:7e919f19d811fb6a605da4",
  "apiKey": "AIzaSyB5lEitGKDQsNLNW6qCpDDgJ9uFHrB15tY",
  "authDomain": "studio-3387494416-96018.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "469480783661"
};


// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export { app };
