import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

export const app = initializeApp({
  apiKey: "AIzaSyAVJTwegQStQ7hkl5xubAkQ96XqBPKavK8",
  authDomain: "mahira-gold-smith.firebaseapp.com",
  projectId: "mahira-gold-smith",
  storageBucket: "mahira-gold-smith.firebasestorage.app",
  messagingSenderId: "168485931212",
  appId: "1:168485931212:web:10a828d1366f42b5a11a69"
})

// If the Firebase values are missing from .env, db is null and the site falls back to sample content
let firestore = null
try { firestore = getFirestore(app) } catch { firestore = null }
export const db = firestore
