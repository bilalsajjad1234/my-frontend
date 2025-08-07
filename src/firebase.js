// firebase.js (ye frontend ka config file hai)
import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";
import { getFirestore } from "firebase/firestore";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyC05nZBQtktBRRmsxA_CYhE8Fi0GvwsPSI",
  authDomain: "react-app-378417.firebaseapp.com",
  projectId: "react-app-378417",
  storageBucket: "react-app-378417.appspot.com",
  messagingSenderId: "128254364477",
  appId: "1:128254364477:web:3306f8f94aa8a9f0261354",
  measurementId: "G-FW7QR6889J"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with app
export const db = getFirestore(app);

// Initialize FCM
export const messaging = getMessaging(app);

// Get FCM token
export const requestFcmToken = async () => {
  return Notification.requestPermission()
    .then((permission) => {
      if (permission === "granted") {
        return getToken(messaging, {
          vapidKey: "BG5XB9Ju6KxDazaw66KXOP1aJcIuDadj3O-Mj5SFvqBjy4mAh7wl5heDRBLWcw_MFHlu93E9T1Mg1BmgaW5HmR8",
        });
      } else {
        throw new Error("Permission denied to receive notifications");
      }
    })
    .catch((err) => {
      console.error("Error getting FCM token:", err);
    });
};


export const onMessageListener = ()=>{
    return new Promise((resolve)=>{
      onMessage(messaging , (payload)=>{
        resolve(payload)
      })
    })
}