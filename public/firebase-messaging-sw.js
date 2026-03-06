importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyAzQZiYR6UUYCZrkBAQF1L2msjHX48N4kM",
  authDomain: "todo-webapp-8ef36.firebaseapp.com",
  projectId: "todo-webapp-8ef36",
  storageBucket: "todo-webapp-8ef36.firebasestorage.app",
  messagingSenderId: "119212147618",
  appId: "1:119212147618:android:1ecdec0c5d86ae99dd68fb"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/icon-192x192.png'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
