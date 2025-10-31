import React from "react";
import { Box, Grid, Paper, Typography } from "@mui/material";
import { motion } from "framer-motion";
import BatteryChargingFullIcon from "@mui/icons-material/BatteryChargingFull";
import BoltIcon from "@mui/icons-material/Bolt";
import PowerIcon from "@mui/icons-material/Power";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

export default function Solar() {
  // Dummy Values
  const battery = 40; // %
  const solarVoltage = 18.5; // V
  const solarCurrent = 2.3; // A
  const charging = true;
  const source = "Solar"; // Solar / Battery / Grid

  const batteryData = {
    labels: [],
    datasets: [
      {
        data: [battery, 100 - battery],
        backgroundColor: ["#3cfb8c", "#334"],
        borderWidth: 0,
        cutout: "70%",
      },
    ],
  };

  const cardBase = {
    background: "linear-gradient(180deg, rgba(8,10,14,0.78), rgba(4,6,10,0.68))",
    border: "1px solid rgba(24,150,255,0.12)",
    boxShadow: "0 8px 24px rgba(10,150,255,0.06)",
    color: "#e6f7ff",
    padding: 2.5,
    borderRadius: 0,
    minHeight: 150,
  };

  const container = { show: { transition: { staggerChildren: 0.08 } } };
  const item = {
    hidden: { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: { duration: 0.45 } },
  };

  return (
    <Box sx={{ px: { xs: 2, md: 4 }, py: 3, color: "white" }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 700 }}>
        Solar System
      </Typography>

      <motion.div variants={container} initial="hidden" animate="show">
        <Grid container spacing={3}>

          {/* Battery Card */}
          <Grid item xs={12} md={6}>
            <motion.div variants={item}>
              <Paper sx={cardBase}>
                <Typography variant="h6" sx={{ mb: 1, display:"flex", alignItems:"center", gap:1 }}>
                  <BatteryChargingFullIcon/> Battery
                </Typography>
                <Box sx={{ height:180, display:"flex", justifyContent:"center", alignItems:"center", position:"relative" }}>
                  <Doughnut data={batteryData}/>
                  <Typography variant="h4" sx={{ position:"absolute", fontWeight:700 }}>
                    {battery}%
                  </Typography>
                </Box>
                {battery < 20 && (
                  <Typography sx={{ color:"#ff5c5c", mt:1, display:"flex", gap:1, alignItems:"center" }}>
                    <WarningAmberIcon fontSize="small"/> Low Battery — Consider charging
                  </Typography>
                )}
              </Paper>
            </motion.div>
          </Grid>

          {/* Solar Data */}
          <Grid item xs={12} md={6}>
            <motion.div variants={item}>
              <Paper sx={cardBase}>
                <Typography variant="h6" sx={{ mb:2, display:"flex", alignItems:"center", gap:1 }}>
                  <BoltIcon/> Solar Input
                </Typography>
                <Typography variant="h5">Voltage: {solarVoltage} V</Typography>
                <Typography variant="h5" sx={{ mt:1 }}>Current: {solarCurrent} A</Typography>
                <Typography sx={{ mt:2, color: charging ? "#5cffa9" : "#ff7b7b" }}>
                  {charging ? "Charging: ON" : "Charging: OFF"}
                </Typography>
              </Paper>
            </motion.div>
          </Grid>

          {/* Power Source Card */}
          <Grid item xs={12}>
            <motion.div variants={item}>
              <Paper sx={cardBase}>
                <Typography variant="h6" sx={{ mb:1, display:"flex", alignItems:"center", gap:1 }}>
                  <PowerIcon/> Power Source
                </Typography>
                <Typography variant="h4" sx={{ fontWeight:700 }}>{source}</Typography>
              </Paper>
            </motion.div>
          </Grid>

        </Grid>
      </motion.div>
    </Box>
  );
}
