import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDJtV5y3K4K9YEULiqRqpSnblTuSv-fXUI",
  authDomain: "anna-coinn.firebaseapp.com",
  projectId: "anna-coinn",
  storageBucket: "anna-coinn.firebasestorage.app",
  messagingSenderId: "1077387425197",
  appId: "1:1077387425197:web:48a7420daa3ab1ed889d24",
  measurementId: "G-54KG8FNQ2Y"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);    