import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./Sidebar";
import Overview from "./pages/Overview";
import Sensors from "./pages/Sensors";
import Solar from "./pages/Solar";
import Capacity from "./pages/Capacity";
import Farmers from "./pages/Farmers";
import Weather from "./pages/weather";
import FirebaseTest from "./pages/FirebaseTest";
import { Box, CssBaseline, TextField, Button, Paper } from "@mui/material";

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");

  // 🧠 Live data from Flask (Laptop A)
  const [espData, setEspData] = useState(null);

  // ⚙ Change this to Laptop A’s IP (the one running Flask)
  const FLASK_URL = "http://192.168.154.168:5000/latest"; // 👈 Replace with your actual IP

  // 🛰 Fetch data every 2 s from Flask
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(FLASK_URL);
        if (!res.ok) throw new Error("No data yet");
        const json = await res.json();
        setEspData(json);
      } catch (err) {
        console.error("Flask fetch error:", err);
      }
    };

    fetchData(); // Initial fetch
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = () => {
    if (user.trim() !== "" && pass.trim() !== "") {
      setLoggedIn(true);
    }
  };

  if (!loggedIn) {
    return (
      <Box
        sx={{
          bgcolor: "#181818",
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Paper sx={{ p: 4, bgcolor: "#222", color: "#fff", width: 300 }}>
          <h2>Login</h2>
          <TextField
            label="User ID"
            variant="filled"
            fullWidth
            sx={{ mb: 2 }}
            value={user}
            onChange={(e) => setUser(e.target.value)}
          />
          <TextField
            label="Password"
            type="password"
            variant="filled"
            fullWidth
            sx={{ mb: 2 }}
            value={pass}
            onChange={(e) => setPass(e.target.value)}
          />
          <Button variant="contained" fullWidth onClick={handleLogin}>
            Enter
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <Router>
      <CssBaseline />
      <Sidebar />
      <Box sx={{ ml: "240px", p: 3, bgcolor: "#181818", minHeight: "100vh" }}>
        <Routes>
          <Route path="/" element={<Overview />} />
          {/* ✅ Pass Flask (ESP32) data into Sensors page */}
          <Route path="/sensors" element={<Sensors espData={espData} />} />
          <Route path="/solar" element={<Solar />} />
          <Route path="/capacity" element={<Capacity />} />
          <Route path="/farmers" element={<Farmers />} />
          <Route path="/weather" element={<Weather />} />
          <Route path="/firebase-test" element={<FirebaseTest />} />
        </Routes>
      </Box>
    </Router>
  );
}

export default App;