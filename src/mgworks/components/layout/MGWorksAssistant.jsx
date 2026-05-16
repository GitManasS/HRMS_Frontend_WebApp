import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HiSparkles, HiPaperAirplane, HiXMark } from "react-icons/hi2";
import GlassCard from "../ui/GlassCard";

const starter = [
  { id: "1", role: "assistant", text: "Hi — I'm your MG Works copilot. Ask about headcount trends, approvals, or policy shortcuts." },
  { id: "2", role: "assistant", text: "Tip: Pending leave requests spike on Fridays across most teams." },
];

export default function MGWorksAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(starter);

  function send(e) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    const userMsg = { id: `u-${Date.now()}`, role: "user", text: trimmed };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    window.setTimeout(() => {
      setMessages((m) => [
        ...m,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text:
            "This is a workspace preview — wire your LLM backend here to answer live HR questions securely.",
        },
      ]);
    }, 500);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mg-focus-ring fixed bottom-6 right-6 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-glow hover:opacity-95"
        title="Open MG Works assistant"
        aria-label="Open assistant"
      >
        <HiSparkles className="h-7 w-7" />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-black/40 backdrop-blur-sm"
            aria-hidden={!open}
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ type: "spring", damping: 26, stiffness: 320 }}
              className="absolute bottom-6 right-6 w-[min(100vw-2rem,400px)]"
              onClick={(ev) => ev.stopPropagation()}
              role="dialog"
              aria-label="MG Works assistant"
            >
              <GlassCard className="flex max-h-[min(70vh,520px)] flex-col p-0">
                <div className="flex items-center justify-between border-b border-mg-border px-4 py-3">
                  <div className="flex items-center gap-2">
                    <HiSparkles className="h-5 w-5 text-cyan-600 dark:text-cyan-300" />
                    <span className="font-display text-sm font-semibold text-mg-text">Assistant</span>
                  </div>
                  <button
                    type="button"
                    className="mg-focus-ring rounded-lg p-1 text-mg-muted hover:bg-mg-subtle-hover hover:text-mg-text"
                    onClick={() => setOpen(false)}
                    aria-label="Close assistant"
                  >
                    <HiXMark className="h-5 w-5" />
                  </button>
                </div>
                <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={
                        msg.role === "user"
                          ? "ml-6 rounded-xl rounded-br-sm bg-violet-600/30 px-3 py-2 text-sm text-mg-text"
                          : "mr-6 rounded-xl rounded-bl-sm bg-mg-surface/80 px-3 py-2 text-sm text-mg-muted"
                      }
                    >
                      {msg.text}
                    </div>
                  ))}
                </div>
                <form className="border-t border-mg-border p-3" onSubmit={send}>
                  <div className="flex gap-2">
                    <input
                      className="mg-focus-ring flex-1 rounded-xl border border-mg-border bg-mg-surface-muted px-3 py-2 text-sm text-mg-text placeholder:text-mg-muted"
                      placeholder="Ask anything…"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      aria-label="Message assistant"
                    />
                    <button
                      type="submit"
                      className="mg-focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white"
                      aria-label="Send"
                    >
                      <HiPaperAirplane className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              </GlassCard>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
