// src/pages/Farmers.js
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Table,
  TableBody,
  TableHead,
  TableCell,
  TableRow,
  Button,
  Divider,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Modal,
  Fade,
  Backdrop,
  Fab,
  List,
  ListItem,
  ListItemText,
  Badge,
} from "@mui/material";
import MailIcon from "@mui/icons-material/Mail";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import { motion } from "framer-motion";

// ========== Extended dummy farmers ==========
const FARMERS = [
  { id: "f001", name: "Ravi Kumar", location: "Coimbatore", contact: "+91 98765 43210", product: "Grapes", days: 4 },
  { id: "f002", name: "Suresh Patil", location: "chennai", contact: "+91 87654 32109", product: "Mango", days: 7 },
  { id: "f003", name: "Mahesh Gowda", location: "Bangalore", contact: "+91 99887 66554", product: "Flowers", days: 2 },
  { id: "f004", name: "Arun Prakash", location: "Coimbatore", contact: "+91 99001 22334", product: "Tomatoes", days: 5 },
  { id: "f005", name: "Latha Reddy", location: "Hyderabad", contact: "+91 91234 56789", product: "Mango", days: 3 },
  { id: "f006", name: "Sanjay Sharma", location: "Delhi", contact: "+91 90123 45678", product: "Apples", days: 6 },
  { id: "f007", name: "Nita Singh", location: "Lucknow", contact: "+91 99876 54321", product: "Flowers", days: 1 },
  { id: "f008", name: "Pankaj Verma", location: "Agra", contact: "+91 98700 11223", product: "Potatoes", days: 2 },
  { id: "f009", name: "Ramesh Das", location: "Kolkata", contact: "+91 93300 44556", product: "Banana", days: 9 },
  { id: "f010", name: "Meena K", location: "Chennai", contact: "+91 94400 77889", product: "Flowers", days: 2 },
  { id: "f011", name: "Vikram Rao", location: "Vijayawada", contact: "+91 94444 11223", product: "Chillies", days: 4 },
  { id: "f012", name: "Gopal Yadav", location: "Varanasi", contact: "+91 90011 22334", product: "Mango", days: 8 },
  { id: "f013", name: "Anita Joseph", location: "Kochi", contact: "+91 98222 33445", product: "Coconut", days: 5 },
  { id: "f014", name: "Suresh Nair", location: "Trivandrum", contact: "+91 98987 77665", product: "Fish", days: 1 },
  { id: "f015", name: "Deepak Kumar", location: "Gurgaon", contact: "+91 99112 33445", product: "Mango", days: 10 },
  { id: "f016", name: "Jyoti Sharma", location: "Jodhpur", contact: "+91 90111 22334", product: "Onion", days: 2 },
  { id: "f017", name: "Rahul Mehta", location: "Surat", contact: "+91 90222 33445", product: "Grapes", days: 6 },
  { id: "f018", name: "Pooja Patel", location: "Ahmedabad", contact: "+91 90333 44556", product: "Mango", days: 4 },
  { id: "f019", name: "Karan Singh", location: "Jalandhar", contact: "+91 90444 55667", product: "Potatoes", days: 3 },
  { id: "f020", name: "Manish Gupta", location: "Indore", contact: "+91 90555 66778", product: "Spices", days: 7 },
];

// ========== Storage key ==========
const STORAGE_KEY = "sentrypod_chats_v2";

// ========== Styles (kept same look) ==========
const cardBase = {
  background: "linear-gradient(180deg, rgba(8,10,14,0.78), rgba(4,6,10,0.68))",
  border: "1px solid rgba(24,150,255,0.12)",
  boxShadow: "0 8px 24px rgba(10,150,255,0.06)",
  color: "#e6f7ff",
  padding: 2,
  borderRadius: 0,
};

export default function Farmers() {
  // keep your existing search state & behavior
  const [search, setSearch] = useState("");
  // sorting state
  const [sortBy, setSortBy] = useState(""); // "", "product", "days", "location"
  // chat modal
  const [chatOpen, setChatOpen] = useState(false);
  const [activeFarmer, setActiveFarmer] = useState(null);
  // chat store: { farmerId: [ {from, text, ts, special?}, ... ] }
  const [chats, setChats] = useState({});
  const [input, setInput] = useState("");
  const chatScrollRef = useRef(null);

  // read/unread set: contains farmerIds with unread messages
  const [unreadSet, setUnreadSet] = useState(new Set());

  // inbox modal (floating top-right button opens this)
  const [inboxOpen, setInboxOpen] = useState(false);

  // load chats + unread from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setChats(parsed.chats || {});
        setUnreadSet(new Set(parsed.unread || []));
      } else {
        // seed a few mock incoming requests so inbox is not empty (you asked for mock)
        const seed = {};
        const seedUnread = new Set();
        // pick 2 random farmers to seed incoming requests
        const candidates = [FARMERS[1], FARMERS[3], FARMERS[7], FARMERS[12]];
        candidates.forEach((f, i) => {
          const id = f.id;
          seed[id] = [
            { from: "them", text: "Request: I would like to do business with you", ts: Date.now() - (1000 * 60 * (30 + i * 10)) },
          ];
          seedUnread.add(id);
        });
        setChats(seed);
        setUnreadSet(seedUnread);
        // persist seed
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ chats: seed, unread: Array.from(seedUnread) }));
      }
    } catch (e) {
      console.warn("failed read chats", e);
    }
  }, []);

  // persist chats & unread
  useEffect(() => {
    const payload = { chats, unread: Array.from(unreadSet) };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [chats, unreadSet]);

  // filtered + sorted list (keeps your filtering logic)
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let arr = FARMERS.filter((f) =>
      Object.values(f).some((v) => String(v).toLowerCase().includes(q))
    );
    if (sortBy === "product") arr = arr.slice().sort((a, b) => a.product.localeCompare(b.product));
    if (sortBy === "days") arr = arr.slice().sort((a, b) => a.days - b.days);
    if (sortBy === "location") arr = arr.slice().sort((a, b) => a.location.localeCompare(b.location));
    return arr;
  }, [search, sortBy]);

  // open chat modal
  function openChat(farmer) {
    setActiveFarmer(farmer);
    setChatOpen(true);

    // mark as read (remove unread)
    setUnreadSet((prev) => {
      const copy = new Set(prev);
      copy.delete(farmer.id);
      return copy;
    });

    // seed a starter message for that farmer if none exist
    setTimeout(() => {
      const id = farmer.id;
      setChats((prev) => {
        if (prev[id] && prev[id].length) return prev;
        const seed = [
          { from: "them", text: `Hi, I'm ${farmer.name}. Using SentryPod for ${farmer.product}.`, ts: Date.now() - 1000 * 60 * 60 },
        ];
        return { ...prev, [id]: seed };
      });
      // scroll after UI mounts
      setTimeout(() => {
        if (chatScrollRef.current) chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
      }, 220);
    }, 120);
  }

  // close chat
  function closeChat() {
    setChatOpen(false);
    setActiveFarmer(null);
    setInput("");
  }

  // helper to push message
  function pushMessage(farmerId, message) {
    setChats((prev) => {
      const existing = prev[farmerId] ? [...prev[farmerId]] : [];
      return { ...prev, [farmerId]: [...existing, message] };
    });
    // scroll after a bit
    setTimeout(() => {
      if (chatScrollRef.current) chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }, 200);
  }

  // send message (from me)
  function sendMessage() {
    if (!activeFarmer || !input.trim()) return;
    const id = activeFarmer.id;
    const message = { from: "me", text: input.trim(), ts: Date.now() };
    pushMessage(id, message);
    setInput("");
  }

  // send "Interested" (your chosen single button)
  // Behavior: send highlighted Request text, disable input, auto-accept after ~3s, then enable input.
  function sendInterested() {
    if (!activeFarmer) return;
    const id = activeFarmer.id;
    // send Request message (highlight handled in render)
    const req = { from: "me", text: "Request: I would like to do business with you", ts: Date.now(), special: "request" };
    pushMessage(id, req);
    // disable input for this chat until accepted
    // We'll track a per-farmer lock via chats state special system message 'waiting'
    pushMessage(id, { from: "system", text: "Waiting for farmer reply...", ts: Date.now(), special: "waiting" });
    // simulate farmer accepts after ~3s (only for outgoing requests)
    setTimeout(() => {
      pushMessage(id, { from: "system", text: "✅ Request Accepted", ts: Date.now(), special: "accepted" });
      // enable input by removing 'waiting' messages — we simply leave messages but input should be allowed now;
      // we'll mark accepted by adding a flag message (above). The input enabling logic checks for last 'accepted' presence.
      // also simulate a farmer "them" acknowledgement message
      pushMessage(id, { from: "them", text: `Yes — let's discuss ${activeFarmer.product}.`, ts: Date.now() + 200 });
    }, 3000);
  }

  // incoming fake request simulation (every 20-40 minutes)
  useEffect(() => {
    let mounted = true;
    // helper to schedule next
    function scheduleNext() {
      // random between 20–40 minutes in ms
      const min = 20 * 60 * 1000;
      const max = 40 * 60 * 1000;
      const delay = Math.floor(Math.random() * (max - min + 1)) + min;

      // For quicker local testing, uncomment the line below (sets delay to 10-20s)
      // const delay = Math.floor(Math.random() * (20000 - 10000 + 1)) + 10000;

      return setTimeout(() => {
        if (!mounted) return;
        // pick a random farmer
        const idx = Math.floor(Math.random() * FARMERS.length);
        const f = FARMERS[idx];
        // create the incoming request message
        const id = f.id;
        const incoming = { from: "them", text: "Request: I would like to do business with you", ts: Date.now(), special: "request" };
        // push into chats and mark unread and locked
        setChats((prev) => {
          const existing = prev[id] ? [...prev[id]] : [];
          return { ...prev, [id]: [...existing, incoming] };
        });
        setUnreadSet((prev) => new Set(prev).add(id));
        // schedule next
        timer = scheduleNext();
      }, delay);
    }

    let timer = scheduleNext();
    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, []);

  // open inbox (floating)
  function openInbox() {
    setInboxOpen(true);
  }
  function closeInbox() {
    setInboxOpen(false);
  }

  // build inbox items: one item per farmer, latest 'them' message preview, show unread flag
  const inboxItems = useMemo(() => {
    const items = [];
    Object.entries(chats).forEach(([farmerId, msgs]) => {
      // find latest 'them' or any latest
      const last = msgs.slice().reverse().find((m) => m.from === "them" || m.from === "me" || m.from === "system");
      if (!last) return;
      const farmer = FARMERS.find((f) => f.id === farmerId);
      items.push({
        farmerId,
        title: `${farmer?.name || farmerId} - ${farmer?.product || ""}`,
        preview: last.text,
        ts: last.ts,
        unread: unreadSet.has(farmerId),
      });
    });
    // sort by ts desc
    items.sort((a, b) => b.ts - a.ts);
    return items;
  }, [chats, unreadSet]);

  // open chat from inbox item
  function openChatFromInbox(item) {
    const farmer = FARMERS.find((f) => f.id === item.farmerId);
    if (farmer) {
      openChat(farmer);
      setInboxOpen(false);
    }
  }

  // Accept incoming request inside chat (placed near bottom)
  // Behavior: insert "✅ Request Accepted" and enable input; also mark read.
  function acceptRequest() {
    if (!activeFarmer) return;
    const id = activeFarmer.id;
    pushMessage(id, { from: "system", text: "✅ Request Accepted", ts: Date.now(), special: "accepted" });
    // remove unread flag for this farmer
    setUnreadSet((prev) => {
      const copy = new Set(prev);
      copy.delete(id);
      return copy;
    });
  }

  // helper to check if chat is locked (waiting for acceptance)
  function isChatLocked(farmerId) {
    const msgs = chats[farmerId] || [];
    // if there is a 'waiting' system message (or latest is a request without accepted) then locked
    const hasWaiting = msgs.some((m) => m.special === "waiting");
    // if there is accepted message later than waiting, it's unlocked
    const acceptedIndex = msgs.map(m => m.special).lastIndexOf("accepted");
    const waitingIndex = msgs.map(m => m.special).lastIndexOf("waiting");
    if (hasWaiting && (acceptedIndex === -1 || acceptedIndex < waitingIndex)) return true;
    // also check for incoming request (them) that hasn't been accepted yet
    const lastReqFromThemIdx = msgs.slice().reverse().findIndex(m => m.special === "request" && m.from === "them");
    const hasUnacceptedIncoming = lastReqFromThemIdx !== -1 && (acceptedIndex === -1 || acceptedIndex < msgs.length - 1 - lastReqFromThemIdx);
    if (hasUnacceptedIncoming) return true;
    return false;
  }

  // format time
  function fmtTime(ts) {
    const d = new Date(ts);
    return d.toLocaleString();
  }

  // unread badge count = number of farmerIds in unreadSet
  const unreadCount = unreadSet.size;

  return (
    <Box sx={{ px: { xs: 2, md: 4 }, py: 3, color: "white", position: "relative" }}>
      {/* Title + total count + sort control + inbox floating button */}
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Farmers ({FARMERS.length})
        </Typography>

        <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
          {/* sort select */}
          <FormControl variant="filled" size="small" sx={{ minWidth: 160, background: "rgba(0,0,0,0.28)", borderRadius: 0 }}>
            <InputLabel sx={{ color: "#bfeeff" }}>Sort by</InputLabel>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              sx={{ color: "white" }}
              label="Sort by"
            >
              <MenuItem value="">None</MenuItem>
              <MenuItem value="product">Product</MenuItem>
              <MenuItem value="days">Days Stored</MenuItem>
              <MenuItem value="location">Location</MenuItem>
            </Select>
          </FormControl>

          {/* Inbox floating button at top-right (but visually in header area) */}
          <Badge badgeContent={unreadCount} color="error">
            <Fab
              size="small"
              color="primary"
              onClick={openInbox}
              sx={{
                bgcolor: "#0a96ff",
                color: "white",
                "&:hover": { bgcolor: "#0c86e6" },
              }}
              aria-label="inbox"
            >
              <MailIcon />
            </Fab>
          </Badge>
        </Box>
      </Box>

      {/* ====== Keep search + table EXACTLY as before (no view changes) ====== */}
      <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.06 } } }}>
        <motion.div variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}>
          <Paper sx={{ ...cardBase, mb: 3 }}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Search by name / location / product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{ style: { color: "white", borderColor: "white" } }}
            />
          </Paper>
        </motion.div>

        <motion.div variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}>
          <Paper sx={cardBase}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ color: "#9fdcff" }}>Name</TableCell>
                  <TableCell sx={{ color: "#9fdcff" }}>Location</TableCell>
                  <TableCell sx={{ color: "#9fdcff" }}>Product</TableCell>
                  <TableCell sx={{ color: "#9fdcff" }}>Days Stored</TableCell>
                  <TableCell sx={{ color: "#9fdcff" }}>Contact</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((f, i) => (
                  <TableRow key={f.id}>
                    <TableCell sx={{ color: "white" }}>{f.name}</TableCell>
                    <TableCell sx={{ color: "white" }}>{f.location}</TableCell>
                    <TableCell sx={{ color: "white" }}>{f.product}</TableCell>
                    <TableCell sx={{ color: "white" }}>{f.days}</TableCell>
                    <TableCell>
                      <Button variant="outlined" size="small" sx={{ borderColor: "#38b6ff", color: "#38b6ff" }} onClick={() => openChat(f)}>
                        Contact
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </motion.div>
      </motion.div>

      {/* ================= Chat Modal (center popup) ================= */}
      <Modal
        open={chatOpen}
        onClose={closeChat}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{ timeout: 200, style: { background: "rgba(0,0,0,0.6)" } }}
      >
        <Fade in={chatOpen}>
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: { xs: "95%", sm: 680 },
              bgcolor: "rgba(6,8,12,0.96)",
              border: "1px solid rgba(24,150,255,0.08)",
              boxShadow: 24,
              color: "white",
              maxHeight: "90vh",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* header */}
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", p: 2, borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {activeFarmer ? `${activeFarmer.name} (ID: ${activeFarmer.id})` : "Chat"}
                </Typography>
                {activeFarmer && (
                  <Typography variant="body2" sx={{ color: "rgba(190,238,255,0.7)" }}>
                    Product: {activeFarmer.product} • {activeFarmer.location}
                  </Typography>
                )}
              </Box>
              <IconButton onClick={closeChat} sx={{ color: "white" }}>
                <CloseIcon />
              </IconButton>
            </Box>

            {/* messages area */}
            <Box ref={chatScrollRef} sx={{ p: 2, overflow: "auto", flex: 1 }}>
              {!activeFarmer ? (
                <Typography sx={{ color: "rgba(255,255,255,0.6)" }}>No farmer selected.</Typography>
              ) : (
                <List sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  {(chats[activeFarmer.id] || []).map((m, idx) => (
                    <ListItem
                      key={idx}
                      sx={{
                        display: "flex",
                        justifyContent: m.from === "me" ? "flex-end" : "flex-start",
                        py: 0.5,
                      }}
                    >
                      <Paper
                        sx={{
                          p: 1.25,
                          maxWidth: "78%",
                          background: m.from === "me" ? "linear-gradient(90deg, rgba(16,140,255,0.95), rgba(64,200,255,0.9))" : "rgba(255,255,255,0.04)",
                          color: m.from === "me" ? "#02121a" : "#e6f7ff",
                          boxShadow: m.from === "me" ? "0 6px 18px rgba(16,140,255,0.12)" : "none",
                        }}
                      >
                        {/* Highlight Request: prefix */}
                        {typeof m.text === "string" && m.text.startsWith("Request:") ? (
                          <Typography sx={{ fontSize: 14 }}>
                            <strong style={{ color: "#ffd28a" }}>Request:</strong> {m.text.replace(/^Request:\s*/, "")}
                          </Typography>
                        ) : (
                          <Typography sx={{ fontSize: 14 }}>{m.text}</Typography>
                        )}
                        <Typography sx={{ fontSize: 11, color: "rgba(255,255,255,0.45)", mt: 0.5 }}>{new Date(m.ts).toLocaleString()}</Typography>
                      </Paper>
                    </ListItem>
                  ))}
                </List>
              )}
            </Box>

            {/* bottom controls: Interested button + input or ACCEPT depending on lock */}
            <Box sx={{ p: 2, borderTop: "1px solid rgba(255,255,255,0.03)" }}>
              <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
                {/* Only Interested button remains */}
                <Button variant="contained" onClick={sendInterested} sx={{ background: "#0a96ff" }}>
                  Interested
                </Button>
              </Box>

              {/* if chat is locked for this farmer (incoming request not accepted or outgoing waiting), show ACCEPT or show disabled input */}
              {activeFarmer && isChatLocked(activeFarmer.id) ? (
                <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexDirection: { xs: "column", sm: "row" } }}>
                  <Typography sx={{ color: "rgba(255,255,255,0.75)" }}>This chat is locked until the request is accepted.</Typography>
                  <Button variant="outlined" onClick={acceptRequest} sx={{ borderColor: "#7fffd4", color: "#7fffd4" }}>
                    ACCEPT
                  </Button>
                </Box>
              ) : (
                <Box sx={{ display: "flex", gap: 1 }}>
                  <TextField
                    placeholder="Type a message..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    fullWidth
                    InputProps={{ sx: { background: "rgba(0,0,0,0.32)", color: "white" } }}
                  />
                  <IconButton onClick={sendMessage} sx={{ color: input.trim() ? "#9fdcff" : "rgba(255,255,255,0.18)" }} disabled={!input.trim()}>
                    <SendIcon />
                  </IconButton>
                </Box>
              )}
            </Box>
          </Box>
        </Fade>
      </Modal>

      {/* ================= Inbox Modal (floating button opens) ================= */}
      <Modal
        open={inboxOpen}
        onClose={closeInbox}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{ timeout: 200, style: { background: "rgba(0,0,0,0.6)" } }}
      >
        <Fade in={inboxOpen}>
          <Box
            sx={{
              position: "absolute",
              top: "10%",
              right: "10%",
              width: { xs: "90%", sm: 420 },
              bgcolor: "rgba(6,8,12,0.96)",
              border: "1px solid rgba(24,150,255,0.08)",
              boxShadow: 24,
              color: "white",
              maxHeight: "80vh",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", p: 2, borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>Inbox</Typography>
              <IconButton onClick={closeInbox} sx={{ color: "white" }}><CloseIcon /></IconButton>
            </Box>

            <Box sx={{ overflow: "auto", flex: 1 }}>
              <List>
                {inboxItems.length === 0 && (
                  <Box sx={{ p: 2 }}>
                    <Typography sx={{ color: "rgba(255,255,255,0.6)" }}>No incoming messages</Typography>
                  </Box>
                )}

                {inboxItems.map((it) => (
                  <ListItem
                    key={it.farmerId}
                    button
                    onClick={() => openChatFromInbox(it)}
                    sx={{
                      background: it.unread ? "linear-gradient(90deg, rgba(10,150,255,0.06), rgba(10,150,255,0.02))" : "transparent",
                      borderLeft: it.unread ? "4px solid #0a96ff" : "4px solid transparent",
                    }}
                  >
                    <ListItemText
                      primary={<Typography sx={{ color: "white", fontWeight: it.unread ? 800 : 500 }}>{it.title}</Typography>}
                      secondary={<Typography sx={{ color: "rgba(255,255,255,0.6)" }}>{it.preview} · {new Date(it.ts).toLocaleString()}</Typography>}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          </Box>
        </Fade>
      </Modal>
    </Box>
  );
}
