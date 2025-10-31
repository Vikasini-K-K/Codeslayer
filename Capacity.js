import React from "react";
import { Box, Grid, Paper, Typography, LinearProgress, Chip } from "@mui/material";
import { motion } from "framer-motion";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import CategoryIcon from "@mui/icons-material/Category";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AcUnitIcon from "@mui/icons-material/AcUnit";

export default function Capacity() {
  // ─── DUMMY DATA ─────────────────────────────
  const totalVolume = 120;       // litres or cubic meter (whichever you are using)
  const usedVolume = 65;         // measured by ultrasonic sensor calc
  const fillPercent = Math.round((usedVolume / totalVolume) * 100);

  const itemType = "Mango";      // could be dynamic dropdown later
  const aiDaysRemaining = 9;     // your AI estimate
  const tempProfile = "Fruit Mode"; // auto selected profile
  // ────────────────────────────────────────────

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
    <Box sx={{ px:{xs:2,md:4}, py:3, color:"white" }}>
      <Typography variant="h4" sx={{ mb:3, fontWeight:700 }}>Capacity</Typography>

      <motion.div variants={container} initial="hidden" animate="show">
        <Grid container spacing={3}>

          {/* Used + Free */}
          <Grid item xs={12}>
            <motion.div variants={item}>
              <Paper sx={cardBase}>
                <Typography variant="h6" sx={{ mb:1, display:"flex", gap:1, alignItems:"center" }}>
                  <Inventory2Icon/> Box Utilization
                </Typography>

                <Typography variant="body1" sx={{ mb:1 }}>
                  Used: {usedVolume} / {totalVolume} (units)
                </Typography>

                <LinearProgress
                  variant="determinate"
                  value={fillPercent}
                  sx={{ height:10, borderRadius:5 }}
                />
                <Typography sx={{ mt:1, fontWeight:600 }}>
                  {fillPercent}% Filled
                </Typography>
              </Paper>
            </motion.div>
          </Grid>

          {/* AI Remaining Days */}
          <Grid item xs={12} md={6}>
            <motion.div variants={item}>
              <Paper sx={cardBase}>
                <Typography variant="h6" sx={{ mb:1, display:"flex", gap:1, alignItems:"center" }}>
                  <CalendarMonthIcon/> AI Recommended Remaining Days
                </Typography>
                <Typography variant="h4" sx={{ fontWeight:700 }}>{aiDaysRemaining} Days</Typography>
              </Paper>
            </motion.div>
          </Grid>

          {/* Item type */}
          <Grid item xs={12} md={6}>
            <motion.div variants={item}>
              <Paper sx={cardBase}>
                <Typography variant="h6" sx={{ mb:1, display:"flex", gap:1, alignItems:"center" }}>
                  <CategoryIcon/> Product Type
                </Typography>
                <Chip label={itemType} sx={{ fontSize:"1rem" }}/>
              </Paper>
            </motion.div>
          </Grid>

          {/* Auto Temp Profile */}
          <Grid item xs={12}>
            <motion.div variants={item}>
              <Paper sx={cardBase}>
                <Typography variant="h6" sx={{ mb:1, display:"flex", gap:1, alignItems:"center" }}>
                  <AcUnitIcon/> Auto Temperature Profile
                </Typography>
                <Typography variant="h5" sx={{ fontWeight:700 }}>{tempProfile}</Typography>
              </Paper>
            </motion.div>
          </Grid>

        </Grid>
      </motion.div>
    </Box>
  );
}
