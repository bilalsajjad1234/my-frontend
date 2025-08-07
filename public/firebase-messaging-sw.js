

// firebase-messaging-sw.js
importScripts("https://www.gstatic.com/firebasejs/8.2.0/firebase-app.js");
importScripts("https://www.gstatic.com/firebasejs/8.2.0/firebase-messaging.js");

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

firebase.initializeApp(firebaseConfig)

const messaging = firebase.messaging()

// Handle background messages
messaging.onBackgroundMessage(function (payload){


    console.log("recieve message",payload);
    
    
    
});
