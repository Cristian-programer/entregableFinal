import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: "AIzaSyBqlTj0zGk1w_EqjD81UrkTM3kh_plODe8",
  authDomain: "basedatos-fa7b4.firebaseapp.com",
  projectId: "basedatos-fa7b4",
  storageBucket: "basedatos-fa7b4.firebasestorage.app",
  messagingSenderId: "504973960169",
  appId: "1:504973960169:web:16e09539613972ddb92178",
  measurementId: "G-T9NVJSWSQZ"
};


const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
export const auth = getAuth(app)
export const storage = getStorage(app)