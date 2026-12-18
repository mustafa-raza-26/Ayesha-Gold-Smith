import { firebaseConfig } from './config.js'
import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const auth = firebaseConfig()
export const app = initializeApp(auth)
export const db = getFirestore(app)
