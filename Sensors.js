import React, { useState, useEffect, useMemo } from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
} from "@mui/material";
import ThermostatIcon from "@mui/icons-material/Thermostat";
import OpacityIcon from "@mui/icons-material/Opacity";
import AirIcon from "@mui/icons-material/Air";
import ScienceIcon from "@mui/icons-material/Science";
import { motion } from "framer-motion";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Title);

export default function Sensors() {
  // 🔹 State for live data
  const [temperature, setTemperature] = useState(0);
  const [humidity, setHumidity] = useState(0);
  const [co, setCO] = useState(0);
  const [nh3, setNH3] = useState(0);
  const [prediction, setPrediction] = useState("Waiting...");

  const [tempHistory, setTempHistory] = useState([]);
  const [humHistory, setHumHistory] = useState([]);

  // ⚙ Replace this IP with Laptop A (Flask server) IP
  const FLASK_URL = "http://192.168.154.168:5000/latest";

  // 🔹 Fetch from Flask every 2 s
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(FLASK_URL);
        if (!res.ok) throw new Error("No data yet");
        const data = await res.json();

        setTemperature(data.Temperature || 0);
        setHumidity(data.Humidity || 0);
        setCO(data["MQ135(CO)"] || 0);
        setNH3(data["MQ135(NH3)"] || 0);
        setPrediction(data.Prediction || "Waiting...");

        setTempHistory((prev) => [...prev.slice(-11), data.Temperature]);
        setHumHistory((prev) => [...prev.slice(-11), data.Humidity]);
      } catch (err) {
        console.error("Error fetching Flask data:", err);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, []);

 // 🔹 Chart labels
const labels = useMemo(
  () => Array.from({ length: tempHistory.length }, (_, i) => 'T-${tempHistory.length - i - 1}'),
  [tempHistory]
);

  // 🔹 Chart data
  const tempData = useMemo(
    () => ({
      labels,
      datasets: [
        {
          label: "Temperature (°C)",
          data: tempHistory,
          fill: false,
          borderColor: "#38b6ff",
          backgroundColor: "#38b6ff",
          tension: 0.25,
          pointRadius: 2,
        },
      ],
    }),
    [tempHistory]
  );

  const humData = useMemo(
    () => ({
      labels,
      datasets: [
        {
          label: "Humidity (%)",
          data: humHistory,
          fill: false,
          borderColor: "#7fffd4",
          backgroundColor: "#7fffd4",
          tension: 0.25,
          pointRadius: 2,
        },
      ],
    }),
    [humHistory]
  );

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { mode: "index", intersect: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: "#9fdcff" } },
      y: { grid: { color: "rgba(255,255,255,0.03)" }, ticks: { color: "#9fdcff" } },
    },
  };

  const cardBase = {
    background: "linear-gradient(180deg, rgba(8,10,14,0.78), rgba(4,6,10,0.68))",
    border: "1px solid rgba(24,150,255,0.12)",
    boxShadow: "0 8px 24px rgba(10,150,255,0.06)",
    color: "#e6f7ff",
    padding: 2.5,
    borderRadius: 0,
    minHeight: 140,
  };

  const pulseSx = {
    display: "inline-flex",
    alignItems: "center",
    gap: 1,
    "& .dot": {
      width: 12,
      height: 12,
      borderRadius: "50%",
      background: "#39f",
      boxShadow: "0 0 10px rgba(10,150,255,0.8), 0 0 24px rgba(10,150,255,0.22)",
      animation: "pulse 1.8s infinite",
    },
    "@keyframes pulse": {
      "0%": { transform: "scale(0.85)", opacity: 0.9 },
      "70%": { transform: "scale(1.25)", opacity: 0.45 },
      "100%": { transform: "scale(0.85)", opacity: 0.9 },
    },
  };

  const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
  const item = {
    hidden: { opacity: 0, y: 8, scale: 0.985 },
    show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.45, ease: "easeOut" } },
  };

  return (
    <Box sx={{ px: { xs: 2, md: 4 }, py: 3, color: "white" }}>
      <Typography variant="h4" sx={{ mb: 3, color: "#dff6ff", fontWeight: 700 }}>
        Sensor Dashboard
      </Typography>

      <motion.div variants={container} initial="hidden" animate="show">
        <Grid container spacing={3} alignItems="stretch">
          {/* 🌡 Temperature */}
          <Grid item xs={12} md={6}>
            <motion.div variants={item}>
              <Paper elevation={0} sx={cardBase}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 2 }}>
                  <Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                      <ThermostatIcon sx={{ color: "#7fe0ff", fontSize: 32 }} />
                      <Typography variant="h6" sx={{ color: "#bfeeff", fontWeight: 700 }}>
                        Temperature
                      </Typography>
                    </Box>
                    <Typography variant="h3" sx={{ fontWeight: 700 }}>
                      {temperature.toFixed(1)}°C
                    </Typography>
                    <Typography sx={{ mt: 1, color: "rgba(190,238,255,0.85)" }}>
                      Min: {(Math.min(...tempHistory) || 0).toFixed(1)} °C • Max: {(Math.max(...tempHistory) || 0).toFixed(1)} °C
                    </Typography>
                  </Box>
                  <Box sx={pulseSx}>
                    <span className="dot" />
                    <Typography sx={{ color: "#9fdcff", fontWeight: 700 }}>
                      {temperature ? "ONLINE" : "OFFLINE"}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </motion.div>
          </Grid>

          {/* Temperature Chart */}
          <Grid item xs={12} md={6}>
            <motion.div variants={item}>
              <Paper elevation={0} sx={{ ...cardBase, minHeight: 240 }}>
                <Box sx={{ height: 220 }}>
                  <Line data={tempData} options={chartOptions} />
                </Box>
              </Paper>
            </motion.div>
          </Grid>

          {/* 💧 Humidity */}
          <Grid item xs={12} md={6}>
            <motion.div variants={item}>
              <Paper elevation={0} sx={cardBase}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 2 }}>
                  <Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                      <OpacityIcon sx={{ color: "#7fe0ff", fontSize: 32 }} />
                      <Typography variant="h6" sx={{ color: "#bfeeff", fontWeight: 700 }}>
                        Humidity
                      </Typography>
                    </Box>
                    <Typography variant="h3" sx={{ fontWeight: 700 }}>
                      {humidity.toFixed(1)}%
                    </Typography>
                    <Typography sx={{ mt: 1, color: "rgba(190,238,255,0.85)" }}>
                      Min: {(Math.min(...humHistory) || 0).toFixed(1)} % • Max: {(Math.max(...humHistory) || 0).toFixed(1)} %
                    </Typography>
                  </Box>
                  <Box sx={pulseSx}>
                    <span className="dot" />
                    <Typography sx={{ color: "#9fdcff", fontWeight: 700 }}>
                      {humidity ? "ONLINE" : "OFFLINE"}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </motion.div>
          </Grid>

          {/* Humidity Chart */}
          <Grid item xs={12} md={6}>
            <motion.div variants={item}>
              <Paper elevation={0} sx={{ ...cardBase, minHeight: 240 }}>
                <Box sx={{ height: 220 }}>
                  <Line data={humData} options={chartOptions} />
                </Box>
              </Paper>
            </motion.div>
          </Grid>

          {/* 💨 CO Gas */}
          <Grid item xs={12} md={6}>
            <motion.div variants={item}>
              <Paper elevation={0} sx={cardBase}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <AirIcon sx={{ color: "#ffad66", fontSize: 36 }} />
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: "#ffdca0" }}>
                      CO Concentration
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                      {co.toFixed(2)} ppm
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </motion.div>
          </Grid>

          {/* 🧪 NH3 Gas */}
          <Grid item xs={12} md={6}>
            <motion.div variants={item}>
              <Paper elevation={0} sx={cardBase}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <ScienceIcon sx={{ color: "#66ffb2", fontSize: 36 }} />
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: "#b3ffd9" }}>
                      NH₃ Concentration
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                      {nh3.toFixed(2)} ppm
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </motion.div>
          </Grid>

          {/* 🟢 Prediction */}
          <Grid item xs={12}>
            <motion.div variants={item}>
              <Paper
                elevation={0}
                sx={{
                  ...cardBase,
                  textAlign: "center",
                  border: prediction === "Fresh" ? "2px solid #00e676" : "2px solid #ff5252",
                }}
              >
                <Typography variant="h5" sx={{ mb: 1, fontWeight: 700 }}>
                  Prediction
                </Typography>
                <Typography
                  variant="h3"
                  sx={{
                    color: prediction === "Fresh" ? "#00e676" : "#ff5252",
                    fontWeight: 800,
                  }}
                >
                  {prediction}
                </Typography>
              </Paper>
            </motion.div>
          </Grid>
        </Grid>
      </motion.div>
    </Box>
  );
}