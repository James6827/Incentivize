import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyA-pPTABIFtMyYjRERsLhrr-e0Qd_IICYE",
  authDomain: "incentivize-182f8.firebaseapp.com",
  projectId: "incentivize-182f8",
  storageBucket: "incentivize-182f8.firebasestorage.app",
  messagingSenderId: "25076120421",
  appId: "1:25076120421:web:c042a58d28a71e50d17f8c",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);