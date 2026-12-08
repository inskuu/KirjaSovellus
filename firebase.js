import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDQAM7JqNAlc3zL9qe8N7qSdajNXv3MGhE",
    authDomain: "kirjahylly-49a4f.firebaseapp.com",
    projectId: "kirjahylly-49a4f",
    storageBucket: "kirjahylly-49a4f.firebasestorage.app",
    messagingSenderId: "424669143595",
    appId: "1:424669143595:web:b7b37890ccd28dd279406e",
    measurementId: "G-CFDJ374RFV"
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

// Tehdään saataville script.js:lle
window.db = db;
window.collection = collection;
window.addDoc = addDoc;
window.getDocs = getDocs;
window.deleteDoc = deleteDoc;
window.doc = doc;

console.log("Firebase yhdistetty");