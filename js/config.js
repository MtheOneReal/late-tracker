// Firebase settings for the Late Tracker project. Safe to be public:
// the rules in firestore.rules let everyone view, but only the owner change anything.
export const firebaseConfig = {
  apiKey: "AIzaSyBK7ZY_CLumm3J2wtpOjB1WHHHUkY1KBIY",
  authDomain: "late-tracker-f64f5.firebaseapp.com",
  projectId: "late-tracker-f64f5",
  storageBucket: "late-tracker-f64f5.firebasestorage.app",
  messagingSenderId: "989329029246",
  appId: "1:989329029246:web:3c46fe98ee7ed18fddc02f"
};
// The owner's User UID (Firebase > Authentication > Users). Must match firestore.rules.
export const OWNER_UID = "6Y2Eb7zOUBcEp0MAyk8iDy234rU2";
