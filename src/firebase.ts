import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import api from './services/api';

const firebaseConfig = {
  apiKey: "AIzaSyAzQZiYR6UUYCZrkBAQF1L2msjHX48N4kM",
  authDomain: "todo-webapp-8ef36.firebaseapp.com",
  projectId: "todo-webapp-8ef36",
  storageBucket: "todo-webapp-8ef36.firebasestorage.app",
  messagingSenderId: "119212147618",
  appId: "1:119212147618:android:1ecdec0c5d86ae99dd68fb" // Provided in prompt
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

export const requestFirebaseNotificationPermission = async () => {
  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      // NOTE: For a real app, generate a VAPID key in Firebase Console and pass it here
      // For now, if no VAPID is passed, Firebase attempts to use default logic, 
      // though typically a vapidKey is required for web push (unless legacy).
      const token = await getToken(messaging, { 
        // vapidKey: 'YOUR_PUBLIC_VAPID_KEY_HERE' 
      });
      console.log('FCM Token Generated:', token);
      
      if (token) {
        // Send to backend
        await api.post('/notifications/subscribe', { fcmToken: token });
      }
      return token;
    } else {
      console.log('Permission not granted for Notification');
    }
  } catch (error) {
    console.error('An error occurred while retrieving token: ', error);
  }
  return null;
};

export const onMessageListener = () =>
  new Promise((resolve) => {
    onMessage(messaging, (payload) => {
      resolve(payload);
    });
  });

export { app, messaging };
