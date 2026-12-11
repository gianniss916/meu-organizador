import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc,
  onSnapshot,
  setDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDmKm0FRu6Fxqxx0J-Uco9cdgIDNcWgKRM",
  authDomain: "meu-organizador-190522.firebaseapp.com",
  projectId: "meu-organizador-190522",
  storageBucket: "meu-organizador-190522.firebasestorage.app",
  messagingSenderId: "314831646291",
  appId: "1:314831646291:web:45c4416e680ed9c5c0e0a6",
  measurementId: "G-84NWNH4WMC"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

let dbInstance;
try {
  dbInstance = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
  });
} catch (e) {
  dbInstance = getFirestore(app);
}
export const db = dbInstance;

export const loginEmail = (email, pass) => signInWithEmailAndPassword(auth, email, pass);
export const logout = () => signOut(auth);
export const watchAuth = (cb) => onAuthStateChanged(auth, cb);

export { doc, onSnapshot, setDoc };
