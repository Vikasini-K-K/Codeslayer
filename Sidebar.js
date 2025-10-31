import React from "react";
import { Drawer, List, ListItemButton, ListItemText } from "@mui/material";
import { Link } from "react-router-dom";

const menuItems = [
  { text: "Overview", path: "/" },
  { text: "Sensors", path: "/sensors" },
  { text: "Cooling System", path: "/coolingSystem" },
  { text: "Solar System", path: "/solar" },
  { text: "Capacity", path: "/capacity" },
  { text: "Farmers", path: "/farmers" },
  { text: "Weather", path: "/weather" },   // ✅ added
];

export default function Sidebar() {
  return (
    <Drawer
      variant="permanent"
      anchor="left"
      sx={{
        width: 240,
        "& .MuiDrawer-paper": {
          width: 240,
          bgcolor: "#111",
          color: "white",
        },
      }}
    >
      <List>
        {menuItems.map((item) => (
          <ListItemButton
            key={item.text}
            component={Link}
            to={item.path}
            sx={{ "&:hover": { bgcolor: "#222" } }}
          >
            <ListItemText primary={item.text} />
          </ListItemButton>
        ))}
      </List>
    </Drawer>
  );
}
