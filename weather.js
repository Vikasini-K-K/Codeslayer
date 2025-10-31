// src/pages/Weather.js
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
  IconButton,
  Tooltip,
  CircularProgress,
  Divider,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import OpacityIcon from "@mui/icons-material/Opacity";
import VisibilityIcon from "@mui/icons-material/Visibility";
import AirIcon from "@mui/icons-material/Air";
import CompressIcon from "@mui/icons-material/Compress";
import { motion } from "framer-motion";

const API_KEY = "87284bc9dc6b7ccbc2e9c870107934a8";
const LAT = 28.8165;
const LON = 77.1330;

// styles
const cardBase = {
  background: "linear-gradient(180deg, rgba(6,8,12,0.78), rgba(4,6,10,0.62))",
  border: "1px solid rgba(10,150,255,0.12)",
  boxShadow: "0 10px 40px rgba(10,150,255,0.06), 0 0 36px rgba(10,150,255,0.04)",
  color: "#e6f7ff",
  padding: 2.5,
  borderRadius: 6,
  minHeight: 140,
  position: "relative",
  overflow: "hidden",
};
const iconGlow = { filter: "drop-shadow(0 6px 20px rgba(10,150,255,0.22))" };
const iconUrl = (icon) => `https://openweathermap.org/img/wn/${icon}@2x.png`;

export default function Weather() {
  const [current, setCurrent] = useState(null); // from /weather
  const [forecast, setForecast] = useState(null); // from /forecast
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // fetch current and forecast
  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // fetch current
      const curResp = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${LAT}&lon=${LON}&appid=${API_KEY}&units=metric`
      );
      if (!curResp.ok) throw new Error("Failed to fetch current weather");
      const curJson = await curResp.json();

      // fetch forecast (3-hourly)
      const foreResp = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${LAT}&lon=${LON}&appid=${API_KEY}&units=metric`
      );
      if (!foreResp.ok) throw new Error("Failed to fetch forecast");
      const foreJson = await foreResp.json();

      setCurrent(curJson);
      setForecast(foreJson);
    } catch (e) {
      setError(e.message || "Error fetching weather");
      setCurrent(null);
      setForecast(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // alert detection: prefer forecast severe codes or heavy pop
  const alert = useMemo(() => {
    if (!current || !forecast) return null;

    // current weather id
    const curId = current.weather?.[0]?.id ?? 0;
    if (curId >= 200 && curId < 300) return { type: "storm", title: "Thunderstorm nearby" };
    if (curId >= 500 && curId < 600 && current.rain) return { type: "rain", title: "Raining now" };

    // check forecast entries next 3 days for thunderstorm/heavy rain or high probability of precipitation
    const upcoming = forecast.list || [];
    const threeDay = upcoming.filter((p) => {
      // within ~72 hours
      const now = Date.now() / 1000;
      return p.dt >= now && p.dt <= now + 72 * 3600;
    });

    for (const p of threeDay) {
      const id = p.weather?.[0]?.id ?? 0;
      if (id >= 200 && id < 300) return { type: "storm", title: "Thunderstorm expected" };
      if (id >= 500 && id < 600 && (p.pop || 0) > 0.5) return { type: "rain", title: "Heavy rain expected" };
    }

    return null;
  }, [current, forecast]);

  // pick forecast entries for next 3 days: choose midday (12:00) if found, else nearest to midday
  const next3Days = useMemo(() => {
    if (!forecast) return [];
    const byDay = {};
    for (const entry of forecast.list) {
      const date = new Date(entry.dt * 1000);
      const dayKey = date.toISOString().slice(0, 10); // YYYY-MM-DD
      const hour = date.getHours();
      if (!byDay[dayKey]) byDay[dayKey] = [];
      byDay[dayKey].push({ entry, hour });
    }

    // today's date
    const keys = Object.keys(byDay).sort();
    // skip today (keys[0]) and take next 3 unique days if available
    const upcomingKeys = keys.slice(1, 4 + 1); // pick up to 4 then take first 3 later
    const chosen = [];
    for (const k of upcomingKeys) {
      const arr = byDay[k];
      if (!arr || arr.length === 0) continue;
      // prefer hour 12, else nearest to 12
      let best = arr.reduce((bestSoFar, cur) => {
        const distCur = Math.abs(cur.hour - 12);
        const distBest = Math.abs(bestSoFar.hour - 12);
        return distCur < distBest ? cur : bestSoFar;
      }, arr[0]);
      chosen.push(best.entry);
      if (chosen.length >= 3) break;
    }
    return chosen;
  }, [forecast]);

  return (
    <Box sx={{ px: { xs: 2, md: 4 }, py: 3, color: "#e6f7ff" }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="h4" sx={{ color: "#dff6ff", fontWeight: 700 }}>
          Outside Weather
        </Typography>

        <Box>
          <Tooltip title="Refresh">
            <span>
              <IconButton
                onClick={fetchAll}
                sx={{
                  color: "#9fdcff",
                  border: "1px solid rgba(10,150,255,0.12)",
                  background: "rgba(6,10,14,0.45)",
                  "&:hover": { background: "rgba(10,20,30,0.55)" },
                }}
                disabled={loading}
              >
                {loading ? <CircularProgress size={20} color="inherit" /> : <RefreshIcon />}
              </IconButton>
            </span>
          </Tooltip>
        </Box>
      </Box>

      {error && (
        <Paper sx={{ ...cardBase, mb: 2 }}>
          <Typography color="#ff9b9b">Error loading weather: {error}</Typography>
        </Paper>
      )}

      {alert && (
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
          <Paper
            sx={{
              ...cardBase,
              mb: 3,
              borderColor: alert.type === "storm" ? "rgba(255,90,90,0.9)" : "rgba(255,170,0,0.9)",
              boxShadow: alert.type === "storm" ? "0 10px 30px rgba(255,90,90,0.08)" : "0 10px 30px rgba(255,170,0,0.08)",
              background: alert.type === "storm"
                ? "linear-gradient(180deg, rgba(40,6,6,0.9), rgba(46,8,8,0.7))"
                : "linear-gradient(180deg, rgba(40,30,6,0.9), rgba(46,36,8,0.7))",
            }}
          >
            <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
              <WarningAmberIcon sx={{ color: "#ffd28a", fontSize: 36 }} />
              <Box>
                <Typography variant="h6" sx={{ color: "#ffd9a8", fontWeight: 800 }}>
                  {alert.title}
                </Typography>
                <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.85)" }}>
                  Please take precautions — check forecast & field conditions.
                </Typography>
              </Box>
            </Box>
          </Paper>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <Grid container spacing={3} alignItems="stretch">
          {/* Current weather card */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ ...cardBase }}>
              {loading && !current ? (
                <Box sx={{ display: "flex", justifyContent: "center", p: 6 }}>
                  <CircularProgress />
                </Box>
              ) : current ? (
                <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                  <Box sx={{ width: 120, textAlign: "center" }}>
                    <img
                      src={iconUrl(current.weather[0].icon)}
                      alt={current.weather[0].description}
                      style={{ width: 96, height: 96, ...iconGlow }}
                    />
                    <Typography sx={{ mt: 1, color: "#bfeeff", fontWeight: 700 }}>
                      {Math.round(current.main.temp)}°C
                    </Typography>
                    <Typography variant="caption" sx={{ color: "rgba(190,238,255,0.85)" }}>
                      Feels like {Math.round(current.main.feels_like)}°C
                    </Typography>
                  </Box>

                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" sx={{ color: "#dff6ff", fontWeight: 700 }}>
                      {current.name}
                    </Typography>
                    <Typography sx={{ mt: 1, color: "rgba(190,238,255,0.9)" }}>
                      {current.weather[0].main} — {current.weather[0].description}
                    </Typography>

                    <Box sx={{ display: "flex", gap: 2, mt: 2, flexWrap: "wrap" }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <OpacityIcon sx={{ color: "#7fe0ff" }} />
                        <Typography variant="body2">{current.main.humidity}%</Typography>
                        <Typography variant="caption" sx={{ color: "rgba(190,238,255,0.6)", ml: 0.5 }}>
                          humidity
                        </Typography>
                      </Box>

                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <VisibilityIcon sx={{ color: "#7fe0ff" }} />
                        <Typography variant="body2">{(current.visibility / 1000).toFixed(1)} km</Typography>
                        <Typography variant="caption" sx={{ color: "rgba(190,238,255,0.6)", ml: 0.5 }}>
                          visibility
                        </Typography>
                      </Box>

                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <AirIcon sx={{ color: "#7fe0ff" }} />
                        <Typography variant="body2">{current.wind.speed} m/s</Typography>
                        <Typography variant="caption" sx={{ color: "rgba(190,238,255,0.6)", ml: 0.5 }}>
                          wind
                        </Typography>
                      </Box>

                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <CompressIcon sx={{ color: "#7fe0ff" }} />
                        <Typography variant="body2">{current.main.pressure} hPa</Typography>
                        <Typography variant="caption" sx={{ color: "rgba(190,238,255,0.6)", ml: 0.5 }}>
                          pressure
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              ) : (
                <Typography color="white">No data</Typography>
              )}
            </Paper>
          </Grid>

          {/* Vertical stacked 3-day forecast */}
          <Grid item xs={12} md={6}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {next3Days.length === 0 && (
                <Paper sx={{ ...cardBase }}>
                  <Typography>No forecast data</Typography>
                </Paper>
              )}

              {next3Days.map((d, idx) => (
                <motion.div key={d.dt} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { delay: idx * 0.06 } }}>
                  <Paper sx={{ ...cardBase, display: "flex", alignItems: "center", gap: 2 }}>
                    <Box sx={{ width: 84, textAlign: "center" }}>
                      <Typography variant="subtitle2" sx={{ color: "#bfeeff" }}>
                        {formatDay(d.dt)}
                      </Typography>
                      <img src={iconUrl(d.weather[0].icon)} alt={d.weather[0].description} style={{ width: 56, height: 56, ...iconGlow }} />
                    </Box>

                    <Divider orientation="vertical" flexItem sx={{ borderColor: "rgba(255,255,255,0.04)" }} />

                    <Box sx={{ flex: 1 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        {d.weather[0].main} — {d.weather[0].description}
                      </Typography>
                      <Typography sx={{ mt: 0.5, color: "rgba(190,238,255,0.85)" }}>
                        Temp: {Math.round(d.main.temp)}°C (min {Math.round(d.main.temp_min)} — max {Math.round(d.main.temp_max)}°C)
                      </Typography>
                      <Typography sx={{ mt: 0.5, color: "rgba(190,238,255,0.7)" }}>
                        Chance of precip: {Math.round((d.pop || 0) * 100)}%
                      </Typography>
                    </Box>

                    <Box sx={{ textAlign: "right", minWidth: 84 }}>
                      <Typography variant="h6" sx={{ fontWeight: 800, color: "#fff" }}>
                        {Math.round(d.main.temp)}°C
                      </Typography>
                      <Typography variant="caption" sx={{ color: "rgba(190,238,255,0.6)" }}>
                        {d.wind.speed} m/s
                      </Typography>
                    </Box>
                  </Paper>
                </motion.div>
              ))}
            </Box>
          </Grid>
        </Grid>
      </motion.div>
    </Box>
  );
}

// helper function
function formatDay(dt) {
  const d = new Date(dt * 1000);
  return d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}
