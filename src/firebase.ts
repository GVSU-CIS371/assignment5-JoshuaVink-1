import { doc, getFirestore, setDoc } from "firebase/firestore";
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDliJ8QEmaGKGEVYj4eXgDsMydyB64o_Bo",
  authDomain: "beverageshop-6cd62.firebaseapp.com",
  projectId: "beverageshop-6cd62",
  storageBucket: "beverageshop-6cd62.firebasestorage.app",
  messagingSenderId: "599285835172",
  appId: "1:599285835172:web:e71daf261791fbcb0d4d31"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
export const auth = getAuth(app);

const seedData = {
  bases: [
    { id: "b1", name: "Black Tea", color: "#8B4513" },
    { id: "b2", name: "Green Tea", color: "#C8E6C9" },
    { id: "b3", name: "Coffee", color: "#6F4E37" },
  ],
  creamers: [
    { id: "c1", name: "No Cream", color: "transparent" },
    { id: "c2", name: "Milk", color: "AliceBlue" },
    { id: "c3", name: "Cream", color: "#F5F5DC" },
    { id: "c4", name: "Half & Half", color: "#FFFACD" },
  ],
  syrups: [
    { id: "s1", name: "No Syrup", color: "transparent" },
    { id: "s2", name: "Vanilla", color: "#FFEFD5" },
    { id: "s3", name: "Caramel", color: "#DAA520" },
    { id: "s4", name: "Hazelnut", color: "#6B4423" },
  ],
};

export const seedFirestoreCollections = async (): Promise<void> => {
  const writes: Promise<void>[] = [];

  for (const item of seedData.bases) {
    writes.push(setDoc(doc(db, "bases", item.id), item, { merge: true }));
  }

  for (const item of seedData.creamers) {
    writes.push(setDoc(doc(db, "creamers", item.id), item, { merge: true }));
  }

  for (const item of seedData.syrups) {
    writes.push(setDoc(doc(db, "syrups", item.id), item, { merge: true }));
  }

  await Promise.all(writes);
};

export default db;
