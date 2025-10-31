// src/Login.js
import React, { useState } from "react";
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  InputAdornment,
} from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import LockIcon from "@mui/icons-material/Lock";

export default function Login({ onLogin }) {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");

  // simple submit: accept anything non-empty for both fields
  function submit(e) {
    e?.preventDefault();
    // allow even empty if you want, but we'll require at least one char
    if (userId.length >= 0 && password.length >= 0) {
      onLogin && onLogin({ userId });
    }
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#141414",
        p: 2,
      }}
    >
      <Paper
        elevation={6}
        sx={{
          width: { xs: "100%", sm: 520 },
          maxWidth: "96%",
          p: 4,
          bgcolor: "rgba(6,8,12,0.96)",
          border: "1px solid rgba(24,150,255,0.06)",
        }}
      >
        <Typography variant="h4" sx={{ mb: 1, color: "#eaf8ff", fontWeight: 700 }}>
          Sentry Pod — Login
        </Typography>

        <Typography variant="body2" sx={{ mb: 3, color: "rgba(255,255,255,0.6)" }}>
          Enter any user id and password to continue (demo mode).
        </Typography>

        <Box component="form" onSubmit={submit}>
          <TextField
            fullWidth
            autoFocus
            variant="filled"
            placeholder="User ID"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            sx={{ mb: 2 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PersonIcon sx={{ color: "rgba(255,255,255,0.6)" }} />
                </InputAdornment>
              ),
              sx: { background: "rgba(0,0,0,0.32)", color: "white" },
            }}
          />

          <TextField
            fullWidth
            variant="filled"
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            sx={{ mb: 3 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon sx={{ color: "rgba(255,255,255,0.6)" }} />
                </InputAdornment>
              ),
              sx: { background: "rgba(0,0,0,0.32)", color: "white" },
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") submit(e);
            }}
          />

          <Box sx={{ display: "flex", gap: 2, justifyContent: "flex-end" }}>
            <Button
              variant="contained"
              onClick={submit}
              sx={{ background: "#0a96ff", "&:hover": { background: "#0c86e6" } }}
            >
              Enter
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
