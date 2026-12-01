import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDY_soZQse8ith1FsnYiNacIw8-ZZR8d9M",
  authDomain: "emirhantokuslu-site.firebaseapp.com",
  projectId: "emirhantokuslu-site",
  storageBucket: "emirhantokuslu-site.firebasestorage.app",
  messagingSenderId: "299389885388",
  appId: "1:299389885388:web:a1bdeda87a9f013fd55b69"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
