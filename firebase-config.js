const firebaseConfig = {
    apiKey: "AIzaSyBX3-3otVICpHiX8MBBzYksA5feVk2Vz2M",
    authDomain: "gurungbazaar-84ade.firebaseapp.com",
    projectId: "gurungbazaar-84ade",
    storageBucket: "gurungbazaar-84ade.firebasestorage.app", // CORRECTED
    messagingSenderId: "867904536471",
    appId: "1:867904536471:web:b7f83d8e10995b80358ed2",
    measurementId: "G-XYECY5GG4B",
    databaseURL: "https://gurungbazaar-84ade-default-rtdb.firebaseio.com/"
};
// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();
const storage = firebase.storage(); // This line is correct