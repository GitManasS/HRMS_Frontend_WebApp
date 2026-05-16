import React, { useEffect, useRef, useState } from "react";
import {
  Avatar, Badge, Box, Chip, CircularProgress, Drawer, Fab, IconButton, Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import RestartAltOutlinedIcon from "@mui/icons-material/RestartAltOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import OfflineBoltOutlinedIcon from "@mui/icons-material/OfflineBoltOutlined";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { useAuth } from "../../context/AuthContext";

const SUGGESTIONS = [
  "What's my leave balance?",
  "How many hours did I work this month?",
  "When is the next holiday?",
  "Am I checked in?",
  "How do I apply for leave?",
  "Explain my last payslip",
];

const STORAGE_KEY = "ai:chat:history";

export default function ChatAssistant() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [aiAvailable, setAiAvailable] = useState(null); // null = loading, bool once known
  const [messages, setMessages] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { return []; }
  });
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    api.get(endpoints.ai.status).then((res) => setAiAvailable(res.data?.configured)).catch(() => setAiAvailable(false));
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
  }, [messages]);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const send = async (text) => {
    const content = (text ?? input).trim();
    if (!content) return;
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    const userMsg = { role: "user", content, at: Date.now() };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setSending(true);
    try {
      const res = await api.post(endpoints.ai.chat, { message: content, history });
      const reply = res.data?.reply || "(no reply)";
      const source = res.data?.source;
      setMessages((m) => [...m, { role: "assistant", content: reply, at: Date.now(), source }]);
    } catch (err) {
      const msg = err.response?.data?.msg || err.response?.data?.reply || "Something went wrong.";
      setMessages((m) => [...m, { role: "assistant", content: msg, at: Date.now(), error: true }]);
    } finally { setSending(false); }
  };

  const reset = () => {
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  // Don't render for unauthenticated users
  if (!user) return null;

  return (
    <>
      {/* Floating launcher */}
      <Tooltip title="AI Assistant" placement="left">
        <Fab
          onClick={() => setOpen(true)}
          sx={{
            position: "fixed", right: 24, bottom: 24, zIndex: 1200,
            background: "linear-gradient(135deg, #6C50BF 0%, #A684E8 100%)",
            color: "#fff",
            width: 58, height: 58,
            boxShadow: "0 8px 24px rgba(108,80,191,0.45)",
            "&:hover": { background: "linear-gradient(135deg, #5a3fa8 0%, #9b74e0 100%)", transform: "translateY(-2px)" },
            transition: "all 0.2s",
          }}
        >
          <Badge
            variant="dot"
            overlap="circular"
            color="success"
            anchorOrigin={{ vertical: "top", horizontal: "right" }}
            sx={{ "& .MuiBadge-dot": { border: "2px solid #6C50BF" } }}
          >
            <AutoAwesomeOutlinedIcon sx={{ fontSize: 26 }} />
          </Badge>
        </Fab>
      </Tooltip>

      {/* Drawer */}
      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        PaperProps={{ sx: { width: { xs: "100%", sm: 440 } } }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
          {/* Header */}
          <Box
            sx={{
              p: 2, position: "relative",
              background: "linear-gradient(135deg, #6C50BF 0%, #8568D4 60%, #A684E8 100%)",
              color: "#fff",
            }}
          >
            <Box sx={{ position: "absolute", top: -60, right: -60, width: 160, height: 160, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.08)" }} />
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ position: "relative" }}>
              <Avatar sx={{ bgcolor: "rgba(255,255,255,0.2)", width: 36, height: 36 }}>
                <AutoAwesomeOutlinedIcon />
              </Avatar>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontSize: 15, fontWeight: 700, lineHeight: 1.2 }}>InfyU HR Assistant</Typography>
                <Typography sx={{ fontSize: 11, opacity: 0.9 }}>
                  {aiAvailable === null ? "…" : aiAvailable ? "Online · Powered by Claude Haiku" : "Offline (configure ANTHROPIC_API_KEY)"}
                </Typography>
              </Box>
              <Tooltip title="New chat">
                <IconButton onClick={reset} size="small" sx={{ color: "#fff" }}>
                  <RestartAltOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <IconButton onClick={() => setOpen(false)} size="small" sx={{ color: "#fff" }}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </Stack>
          </Box>

          {/* Body */}
          <Box
            ref={scrollRef}
            sx={{
              flex: 1, overflowY: "auto", p: 2,
              bgcolor: "background.default",
              display: "flex", flexDirection: "column", gap: 1.25,
            }}
          >
            {messages.length === 0 && (
              <Box sx={{ textAlign: "center", color: "text.secondary", pt: 4 }}>
                <AutoAwesomeOutlinedIcon sx={{ fontSize: 40, color: "primary.main", opacity: 0.5, mb: 1 }} />
                <Typography sx={{ fontSize: 14, fontWeight: 700, mb: 0.5 }}>Hi {user?.name?.split(" ")[0] || "there"} 👋</Typography>
                <Typography sx={{ fontSize: 12, mb: 2 }}>
                  Ask me anything about leave, attendance, payroll, or policies. I'll answer from your data where I can — and fall back to AI otherwise.
                </Typography>
                <Typography sx={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", color: "text.secondary", letterSpacing: 1, mb: 1 }}>
                  Try asking
                </Typography>
                <Stack spacing={0.75} alignItems="stretch">
                  {SUGGESTIONS.map((s) => (
                    <Box
                      key={s}
                      onClick={() => send(s)}
                      sx={{
                        px: 1.5, py: 1, borderRadius: 2, cursor: "pointer",
                        bgcolor: "background.paper", border: "1px solid", borderColor: "divider",
                        fontSize: 12, textAlign: "left",
                        transition: "all 0.15s",
                        "&:hover": { borderColor: "primary.main", bgcolor: "#F4EDFA" },
                      }}
                    >
                      {s}
                    </Box>
                  ))}
                </Stack>
              </Box>
            )}

            {messages.map((m, i) => (
              <MessageBubble key={i} message={m} />
            ))}

            {sending && (
              <Stack direction="row" spacing={1} alignItems="center" sx={{ alignSelf: "flex-start", ml: 4, mt: 0.5 }}>
                <CircularProgress size={14} />
                <Typography sx={{ fontSize: 11, color: "text.secondary" }}>Thinking…</Typography>
              </Stack>
            )}
          </Box>

          {/* Input */}
          <Box sx={{ p: 1.5, borderTop: "1px solid", borderColor: "divider", bgcolor: "background.paper" }}>
            <Stack direction="row" spacing={1}>
              <TextField
                fullWidth size="small" placeholder="Ask about leave, pay, attendance…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                disabled={sending || aiAvailable === false}
                multiline
                maxRows={4}
              />
              <IconButton
                color="primary" onClick={() => send()}
                disabled={sending || !input.trim() || aiAvailable === false}
                sx={{
                  bgcolor: "primary.main", color: "#fff",
                  "&:hover": { bgcolor: "primary.dark" },
                  "&.Mui-disabled": { bgcolor: "action.disabledBackground", color: "text.disabled" },
                }}
              >
                <SendIcon fontSize="small" />
              </IconButton>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 0.75 }}>
              <InfoOutlinedIcon sx={{ fontSize: 11, color: "text.secondary" }} />
              <Typography sx={{ fontSize: 10, color: "text.secondary" }}>
                Your chat is private. Simple questions answered from your data with no AI cost.
              </Typography>
            </Stack>
          </Box>
        </Box>
      </Drawer>
    </>
  );
}

function MessageBubble({ message }) {
  const isUser = message.role === "user";
  const isLocal = message.source === "local";
  return (
    <Box sx={{
      alignSelf: isUser ? "flex-end" : "flex-start",
      maxWidth: "85%",
    }}>
      <Box
        sx={{
          px: 1.75, py: 1.25, borderRadius: 2.5,
          bgcolor: isUser ? "primary.main" : message.error ? "#FEE2E2" : "background.paper",
          color: isUser ? "#fff" : message.error ? "#991B1B" : "text.primary",
          border: isUser ? "none" : "1px solid",
          borderColor: message.error ? "#FECACA" : "divider",
          boxShadow: isUser ? "0 2px 8px rgba(108,80,191,0.25)" : "0 1px 2px rgba(0,0,0,0.04)",
        }}
      >
        <Typography
          sx={{
            fontSize: 13, lineHeight: 1.55,
            whiteSpace: "pre-wrap", wordBreak: "break-word",
            "& strong": { fontWeight: 700 },
          }}
          dangerouslySetInnerHTML={{ __html: renderMarkdown(message.content) }}
        />
      </Box>
      {!isUser && isLocal && (
        <Stack direction="row" spacing={0.5} alignItems="center" mt={0.5} ml={1}>
          <OfflineBoltOutlinedIcon sx={{ fontSize: 11, color: "#39C645" }} />
          <Typography sx={{ fontSize: 9, color: "#39C645", fontWeight: 700 }}>
            Answered locally · No AI cost
          </Typography>
        </Stack>
      )}
    </Box>
  );
}

// Minimal safe-ish markdown renderer for bold + bullets (chatbot output).
// NOTE: only runs on AI-generated content that we control the output shape of.
function renderMarkdown(text) {
  if (!text) return "";
  const escaped = String(text)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return escaped
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|\n)•\s+(.+)/g, "$1&bull; $2");
}
