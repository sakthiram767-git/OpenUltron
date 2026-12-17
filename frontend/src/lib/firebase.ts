import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase web configuration is public client configuration, not an admin credential.
const firebaseConfig = {
  apiKey: 'AIzaSyAg-ePCc-PKfckErDTBFK8QqbcS-5CQ73o',
  authDomain: 'openultron-real-estate.firebaseapp.com',
  projectId: 'openultron-real-estate',
  storageBucket: 'openultron-real-estate.firebasestorage.app',
  messagingSenderId: '581682380805',
  appId: '1:581682380805:web:0bcdb7f10f7aa91e6edc6c',
};

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
