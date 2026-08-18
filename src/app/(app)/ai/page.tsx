"use client";

import { useState, useRef, useEffect } from "react";
import {
  Bot,
  ChevronDown,
  Paperclip,
  Send,
  Square,
  Sparkles,
  Trash2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatMessage } from "@/components/chat/chat-message";
import { useChat, ChatHub } from "@/hooks/use-chat";
import { useOllamaStatus } from "@/hooks/use-ollama-status";
import { useNotes } from "@/hooks/use-notes";
import { useTasks } from "@/hooks/use-tasks";
import { cn } from "@/lib/utils";
import { AVAILABLE_MODELS } from "@/lib/settings";

const HUBS: { value: ChatHub; label: string; color: string }[] = [
  { value: "Study", label: "Study", color: "bg-blue-500/20 text-blue-300 border-blue-500/30" },
  { value: "Developer", label: "Developer", color: "bg-purple-500/20 text-purple-300 border-purple-500/30" },
  { value: "Business", label: "Business", color: "bg-amber-500/20 text-amber-300 border-amber-500/30" },
];

export default function AIPage() {
  const [hub, setHub] = useState<ChatHub>("Study");
  const [model, setModel] = useState(AVAILABLE_MODELS[0].value);
  const [input, setInput] = useState("");
  const [attachedContext, setAttachedContext] = useState<string | null>(null);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { isAvailable, models: availableModels } = useOllamaStatus();
  const { messages, isStreaming, sendMessage, stop, clearMessages } = useChat({ hub, model });
  const { notes } = useNotes();
  const { tasks } = useTasks();

  // Auto-scroll to bottom on new content
  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`;
  }, [input]);

  const handleSend = () => {
    if (!input.trim() || isStreaming) return;
    sendMessage(input.trim(), attachedContext ?? undefined);
    setInput("");
    setAttachedContext(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSend();
    }
  };

  const dynamicModels = availableModels.length > 0
    ? availableModels.map((m) => ({ value: m.name, label: m.name }))
    : AVAILABLE_MODELS;

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-white/[0.06] px-6 py-3">
        <div className="flex size-8 items-center justify-center rounded-md bg-primary/15 ring-1 ring-primary/25">
          <Sparkles className="size-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-[13px] font-medium">AI Assistant</h2>
          <p className="text-[11px] text-muted-foreground truncate">
            {hub} mode · {model}
          </p>
        </div>

        {/* Hub selector */}
        <div className="flex items-center gap-1 rounded-lg border border-white/[0.06] bg-white/[0.02] p-1">
          {HUBS.map((h) => (
            <button
              key={h.value}
              onClick={() => setHub(h.value)}
              className={cn(
                "rounded-md px-2.5 py-1 text-[11px] font-medium transition-all",
                hub === h.value
                  ? `border ${h.color}`
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {h.label}
            </button>
          ))}
        </div>

        {/* Model selector */}
        <div className="relative">
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="h-7 appearance-none rounded-md border border-white/[0.06] bg-white/[0.02] pl-2.5 pr-7 text-[11px] text-muted-foreground transition-colors hover:bg-white/[0.04] focus:outline-none cursor-pointer"
          >
            {dynamicModels.map((m) => (
              <option key={m.value} value={m.value} className="bg-background">
                {m.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 size-3 text-muted-foreground" />
        </div>

        {/* Ollama status */}
        <div
          className={cn(
            "flex items-center gap-1.5 rounded-md border px-2 py-1",
            isAvailable
              ? "border-emerald-500/20 bg-emerald-500/10"
              : "border-amber-500/20 bg-amber-500/10"
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              isAvailable ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
            )}
          />
          <span className={cn("text-[11px]", isAvailable ? "text-emerald-300" : "text-amber-300")}>
            {isAvailable ? "Ollama connected" : "Awaiting Ollama"}
          </span>
        </div>

        {/* Clear chat */}
        {messages.length > 0 && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={clearMessages}
            className="text-muted-foreground hover:text-foreground"
            title="Clear conversation"
          >
            <Trash2 className="size-3.5" />
          </Button>
        )}
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-6">
        <div className="mx-auto max-w-3xl space-y-6 py-6">
          {messages.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-4 py-16 text-center"
            >
              <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-primary/20">
                <Bot className="size-7 text-primary" />
              </div>
              <div>
                <h3 className="text-[15px] font-semibold">
                  {hub} AI Assistant
                </h3>
                <p className="mt-1.5 max-w-xs text-[13px] text-muted-foreground leading-relaxed">
                  {hub === "Study" && "Ask me to explain concepts, quiz you, or summarize notes."}
                  {hub === "Developer" && "Ask me for code reviews, architecture advice, or debugging help."}
                  {hub === "Business" && "Ask me about strategy, pitch decks, or growth experiments."}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 w-full max-w-sm mt-2">
                {getSuggestions(hub).map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setInput(suggestion)}
                    className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-left text-[12px] text-muted-foreground transition-colors hover:bg-white/[0.05] hover:text-foreground hover:border-white/[0.1]"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChatMessage message={message} />
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={scrollEndRef} />
        </div>
      </ScrollArea>

      {/* Input area */}
      <div className="border-t border-white/[0.06] p-4">
        <div className="mx-auto max-w-3xl space-y-2">
          {/* Attached context indicator */}
          <AnimatePresence>
            {attachedContext && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 rounded-md border border-primary/20 bg-primary/5 px-3 py-1.5"
              >
                <Paperclip className="size-3 text-primary" />
                <span className="flex-1 truncate text-[11px] text-primary">
                  Context attached: {attachedContext.slice(0, 60)}...
                </span>
                <button
                  onClick={() => setAttachedContext(null)}
                  className="text-[10px] text-muted-foreground hover:text-foreground"
                >
                  ✕
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-end gap-2">
            {/* Attach context button */}
            <div className="relative">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setShowAttachMenu((v) => !v)}
                className="mb-1 text-muted-foreground hover:text-foreground"
                title="Attach context"
              >
                <Paperclip className="size-4" />
              </Button>

              <AnimatePresence>
                {showAttachMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className="absolute bottom-10 left-0 z-50 w-64 rounded-lg border border-white/[0.08] bg-background shadow-xl"
                  >
                    <div className="border-b border-white/[0.06] px-3 py-2 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                      Attach context
                    </div>
                    {notes.slice(0, 5).map((note) => (
                      <button
                        key={note.id}
                        onClick={() => {
                          setAttachedContext(`Note: ${note.title}\n\n${note.content}`);
                          setShowAttachMenu(false);
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] hover:bg-white/[0.04]"
                      >
                        <span className="truncate text-muted-foreground">📄 {note.title}</span>
                      </button>
                    ))}
                    {tasks.slice(0, 5).map((task) => (
                      <button
                        key={task.id}
                        onClick={() => {
                          setAttachedContext(`Task: ${task.title} [${task.status}]`);
                          setShowAttachMenu(false);
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] hover:bg-white/[0.04]"
                      >
                        <span className="truncate text-muted-foreground">✅ {task.title}</span>
                      </button>
                    ))}
                    {notes.length === 0 && tasks.length === 0 && (
                      <div className="px-3 py-3 text-[12px] text-muted-foreground">
                        No notes or tasks yet.
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Textarea */}
            <div className="relative flex-1">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Ask the ${hub} assistant… (Ctrl+↵ to send)`}
                rows={1}
                className="w-full resize-none rounded-lg border border-white/[0.06] bg-white/[0.02] px-4 py-2.5 text-[13px] leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-primary/30 focus:outline-none focus:ring-1 focus:ring-primary/20 transition-colors"
              />
            </div>

            {/* Send / Stop button */}
            {isStreaming ? (
              <Button
                size="icon"
                variant="outline"
                className="mb-0.5 size-9 shrink-0 border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20"
                onClick={stop}
                title="Stop generation"
              >
                <Square className="size-4" />
              </Button>
            ) : (
              <Button
                size="icon"
                className="mb-0.5 size-9 shrink-0"
                onClick={handleSend}
                disabled={!input.trim()}
                title="Send (Ctrl+Enter)"
              >
                <Send className="size-4" />
              </Button>
            )}
          </div>
          <p className="text-center text-[11px] text-muted-foreground/50">
            AI responses may be inaccurate. All processing happens locally on your machine.
          </p>
        </div>
      </div>
    </div>
  );
}

function getSuggestions(hub: ChatHub): string[] {
  const suggestions: Record<ChatHub, string[]> = {
    Study: [
      "Explain this concept simply",
      "Quiz me on what I know",
      "Summarize my notes",
      "Create a study plan",
    ],
    Developer: [
      "Review my code architecture",
      "Debug this issue with me",
      "Suggest best practices",
      "Explain this algorithm",
    ],
    Business: [
      "Help me craft a pitch",
      "Analyze my pricing model",
      "Identify growth levers",
      "Critique my strategy",
    ],
  };
  return suggestions[hub];
}
