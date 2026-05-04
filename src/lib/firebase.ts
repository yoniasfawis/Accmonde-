import { initializeApp } from "firebase/app";
import { getAuth, onAuthStateChanged, User } from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";
// @ts-ignore
import firebaseConfig from "@/firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Helper for session enforcement
export const checkSingleSession = async (user: User, currentSessionId: string) => {
  const userDoc = await getDoc(doc(db, "users", user.uid));
  if (userDoc.exists()) {
    const data = userDoc.data();
    if (data.currentSessionId && data.currentSessionId !== currentSessionId) {
      // Force logout or alert
      await auth.signOut();
      return false;
    }
  }
  return true;
};
