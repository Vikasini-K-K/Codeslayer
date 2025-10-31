// src/FirebaseTest.js
import React, { useEffect, useState } from "react";
import { getDatabase, ref, onValue } from "firebase/database";
import { initializeApp } from "firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyCy_Y-KEKh2J12GoMH_RzZzqVJNWjmZgi8",
  authDomain: "dashboard-f64a7.firebaseapp.com",
  databaseURL: "https://dashboard-f64a7-default-rtdb.firebaseio.com",
  projectId: "dashboard-f64a7",
  storageBucket: "dashboard-f64a7.firebasestorage.app",
  messagingSenderId: "590484363825",
  appId: "1:590484363825:web:4f18feb7c768e23912d310",
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export default function FirebaseTest() {
  const [data, setData] = useState({});

  useEffect(() => {
    const dbRef = ref(db, "esp32data"); // whatever path your ESP32 writes to
    const unsubscribe = onValue(dbRef, (snapshot) => {
      setData(snapshot.val());
    });
    return () => unsubscribe();
  }, []);

  return (
    <div style={{ color: "white", padding: 20 }}>
      <h2>Firebase Test Data</h2>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}
