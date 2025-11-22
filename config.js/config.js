// config.js

// استيراد الدوال اللازمة من مكتبات Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-database.js";

// تكوين Firebase (Configuration)
const firebaseConfig = {
    apiKey: "AIzaSyD-ARJIF1c3QNQRFNw2GGYva2gPOwFvB3Ek9K",
    authDomain: "smart-electricity-system-7f64c.firebaseapp.com",
    databaseURL: "https://smart-electricity-system-7f64c-default-rtdb.firebaseio.com",
    projectId: "smart-electricity-system-7f64c",
    storageBucket: "smart-electricity-system-7f64c.appspot.com",
    messagingSenderId: "900791057644",
    appId: "1:900791057644:web:652f553a907bcf49e139c9",
    measurementId: "G-9DBBN1BP63"
};

// تهيئة التطبيق
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
// تصدير الخدمات (Auth و Database) ليتم استخدامها في app.js
export const auth = getAuth(app);
export const database = getDatabase(app);