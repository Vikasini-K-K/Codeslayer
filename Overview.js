

import React from "react";
import { Box, Paper, Typography, Button, useTheme } from "@mui/material";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

// icons
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import HistoryIcon from "@mui/icons-material/History";
import StorageIcon from "@mui/icons-material/Storage";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import BatteryChargingFullIcon from "@mui/icons-material/BatteryChargingFull";
import SolarPowerIcon from "@mui/icons-material/SolarPower";
import CameraAltIcon from "@mui/icons-material/CameraAlt";

export default function Overview() {
  // Dummy values
  const daysRemaining = 12;
  const storageDays = 3;
  const capacityUsed = "60%";
  const systemHealth = "OK";
  const battery = "85%";
  const solar = "Charging";

  const theme = useTheme();

  // container animation (stagger)
  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, scale: 0.96, y: 10 },
    show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
  };

  // neon / cyber styles (sharp edges)
  const cardBaseSx = {
    display: "inline-block", // for masonry column layout
    width: "100%",
    boxSizing: "border-box",
    padding: 2,
    color: "#e6f7ff",
    background: "linear-gradient(180deg, rgba(10,12,20,0.70), rgba(6,8,12,0.65))",
    border: "1px solid rgba(24,150,255,0.18)",
    // strong neon halo:
    boxShadow: "0 8px 30px rgba(10,150,255,0.08), 0 0 18px rgba(10,150,255,0.18)",
    // sharp edges:
    borderRadius: 0,
    // create slightly varied heights for masonry feel:
    minHeight: 120,
    marginBottom: 16,
    overflow: "hidden",
  };

  const iconSx = {
    color: "#7fe0ff",
    fontSize: 30,
    mr: 1,
    verticalAlign: "middle",
  };

  const titleSx = {
    display: "flex",
    alignItems: "center",
    gap: 1,
    mb: 1,
    color: "#bfeeff",
    fontWeight: 600,
  };

  return (
    <Box sx={{ px: { xs: 2, md: 4 }, py: 3, color: "white" }}>
      <Typography variant="h4" sx={{ mb: 3, color: "#dff6ff", fontWeight: 700 }}>
        Overview
      </Typography>

      {/* Masonry-like container using CSS columns */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        key={Math.random()} // re-mount each visit to re-run animation (simple trick)
        style={{
          columnCount: 1, // default mobile
          columnGap: 20,
        }}
      >
        {/* responsive columnCount via inline style (fallback if you want JS-only) */}
        <Box
          component="div"
          sx={{
            // use CSS-in-JS responsive columnCount
            columnCount: { xs: 1, sm: 2 },
            columnGap: 3,
            // center the "masonry" area and constrain width
            maxWidth: 1100,
            mx: "auto",
          }}
        >
          {/* Card list */}
          {[
            {
              key: "days",
              icon: <AccessTimeIcon sx={iconSx} />,
              title: "Days Remaining",
              content: <Typography variant="h3">{daysRemaining}</Typography>,
            },
            {
              key: "storageDays",
              icon: <HistoryIcon sx={iconSx} />,
              title: "Storage Days Passed",
              content: <Typography variant="h3">{storageDays}</Typography>,
            },
            {
              key: "capacity",
              icon: <StorageIcon sx={iconSx} />,
              title: "Capacity Used",
              content: <Typography variant="h3">{capacityUsed}</Typography>,
            },
            {
              key: "health",
              icon: <HealthAndSafetyIcon sx={iconSx} />,
              title: "System Health",
              // color-coded status visual
              content: (
                <Typography variant="h3" sx={{ color: systemHealth === "OK" ? "#8ef5a3" : "#ffd28a" }}>
                  {systemHealth}
                </Typography>
              ),
            },
            {
              key: "power",
              icon: <BatteryChargingFullIcon sx={iconSx} />,
              title: "Battery / Solar",
              content: (
                <Box>
                  <Typography>Battery: {battery}</Typography>
                  <Typography>Solar: {solar}</Typography>
                </Box>
              ),
            },
            {
              key: "camera",
              icon: <CameraAltIcon sx={iconSx} />,
              title: "Live Camera",
              content: (
                <Button
                  variant="contained"
                  component={Link}
                  to="/camera"
                  sx={{
                    mt: 1,
                    textTransform: "none",
                    background:
                      "linear-gradient(90deg, rgba(10,150,255,1), rgba(80,200,255,0.9))",
                    boxShadow: "0 6px 18px rgba(10,150,255,0.16)",
                  }}
                >
                  Open Camera
                </Button>
              ),
            },
          ].map((card, idx) => (
            <motion.div variants={item} key={card.key} style={{ breakInside: "avoid-column" }}>
              <Paper elevation={0} sx={{ ...cardBaseSx }}>
                <Box sx={titleSx}>
                  {card.icon}
                  <Typography variant="subtitle1" component="span">
                    {card.title}
                  </Typography>
                </Box>

                <Box sx={{ mt: 0.5 }}>{card.content}</Box>
              </Paper>
            </motion.div>
          ))}
        </Box>
      </motion.div>
    </Box>
  );
}
