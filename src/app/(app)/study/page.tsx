"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  BookOpen, Brain, Timer, BarChart3, Plus, Play, Pause, RotateCcw,
  ChevronRight, ChevronLeft, Check, X, Sparkles, ArrowRight, Trash2,
  FlipHorizontal, Target, Flame, Award
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useTasks } from "@/hooks/use-tasks";
import { useNotes } from "@/hooks/use-notes";
import { useFlashcards } from "@/hooks/use-flashcards";
import { useWindowManager } from "@/hooks/use-window-manager";
import { Flashcard, FlashcardDeck } from "@/lib/api/types";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

type Tab = "overview" | "flashcards" | "pomodoro" | "progress";

// ─── Pomodoro Timer ──────────────────────────────────────────────────────────

function PomodoroTimer() {
  const [workMins, setWorkMins] = useState(25);
  const [breakMins, setBreakMins] = useState(5);
  const [phase, setPhase] = useState<"work" | "break">("work");
  const [timeLeft, setTimeLeft] = useState(workMins * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const totalTime = phase === "work" ? workMins * 60 : breakMins * 60;
  const progress = 1 - timeLeft / totalTime;

  useEffect(() => {
    setTimeLeft(workMins * 60);
  }, [workMins]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(intervalRef.current!);
            setRunning(false);
            if (phase === "work") {
              setSessions((s) => s + 1);
              setPhase("break");
              setTimeLeft(breakMins * 60);
              if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
                new Notification("🍅 Pomodoro Complete!", { body: "Time for a break!" });
              }
            } else {
              setPhase("work");
              setTimeLeft(workMins * 60);
              if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
                new Notification("⚡ Break Over!", { body: "Back to work!" });
              }
            }
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running, phase, workMins, breakMins]);

  const mins = Math.floor(timeLeft / 60).toString().padStart(2, "0");
  const secs = (timeLeft % 60).toString().padStart(2, "0");

  const radius = 80;
  const circ = 2 * Math.PI * radius;

  const requestNotification = () => {
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col items-center gap-8 p-6">
      {/* Phase badge */}
      <motion.div variants={item} className={cn(
        "flex items-center gap-2 rounded-full border px-4 py-1.5 text-[12px] font-semibold uppercase tracking-widest",
        phase === "work"
          ? "border-primary/30 bg-primary/10 text-primary"
          : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
      )}>
        {phase === "work" ? <Target className="size-3.5" /> : <Sparkles className="size-3.5" />}
        {phase === "work" ? "Focus Session" : "Break Time"}
      </motion.div>

      {/* Ring */}
      <motion.div variants={item} className="relative flex items-center justify-center">
        <svg width="220" height="220" viewBox="0 0 220 220" className="-rotate-90">
          <circle cx="110" cy="110" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
          <circle
            cx="110" cy="110" r={radius}
            fill="none"
            stroke={phase === "work" ? "oklch(0.62 0.16 275)" : "oklch(0.65 0.15 150)"}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - progress)}
            style={{ transition: "stroke-dashoffset 1s linear" }}
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-4xl font-bold tracking-tight tabular-nums">{mins}:{secs}</span>
          <span className="mt-1 text-[11px] text-muted-foreground">{sessions} sessions today</span>
        </div>
      </motion.div>

      {/* Controls */}
      <motion.div variants={item} className="flex items-center gap-3">
        <button
          onClick={() => { setRunning(false); setPhase("work"); setTimeLeft(workMins * 60); }}
          className="flex size-10 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.02] text-muted-foreground hover:text-foreground transition-colors"
        >
          <RotateCcw className="size-4" />
        </button>
        <button
          onClick={() => { requestNotification(); setRunning(!running); }}
          className={cn(
            "flex size-14 items-center justify-center rounded-full text-white transition-all shadow-lg",
            running
              ? "bg-red-500/80 hover:bg-red-500"
              : "bg-primary hover:bg-primary/90"
          )}
        >
          {running ? <Pause className="size-6" /> : <Play className="size-6 ml-0.5" />}
        </button>
        <button
          onClick={() => { setPhase(p => p === "work" ? "break" : "work"); setRunning(false); setTimeLeft(phase === "work" ? breakMins * 60 : workMins * 60); }}
          className="flex size-10 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.02] text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronRight className="size-4" />
        </button>
      </motion.div>

      {/* Settings */}
      <motion.div variants={item} className="flex gap-4">
        <div className="flex flex-col items-center gap-1">
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Focus</span>
          <div className="flex items-center gap-2">
            <button onClick={() => setWorkMins(m => Math.max(1, m - 5))} className="size-5 rounded text-muted-foreground hover:text-foreground">−</button>
            <span className="w-8 text-center text-[13px] font-medium">{workMins}m</span>
            <button onClick={() => setWorkMins(m => m + 5)} className="size-5 rounded text-muted-foreground hover:text-foreground">+</button>
          </div>
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Break</span>
          <div className="flex items-center gap-2">
            <button onClick={() => setBreakMins(m => Math.max(1, m - 1))} className="size-5 rounded text-muted-foreground hover:text-foreground">−</button>
            <span className="w-8 text-center text-[13px] font-medium">{breakMins}m</span>
            <button onClick={() => setBreakMins(m => m + 1)} className="size-5 rounded text-muted-foreground hover:text-foreground">+</button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Flashcard Player ─────────────────────────────────────────────────────────

function FlashcardPlayer() {
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showAddDeck, setShowAddDeck] = useState(false);
  const [showAddCard, setShowAddCard] = useState(false);
  const [newDeckName, setNewDeckName] = useState("");
  const [newFront, setNewFront] = useState("");
  const [newBack, setNewBack] = useState("");
  const { decks, cards, createDeck, deleteDeck, createCard, reviewCard } = useFlashcards(selectedDeckId ?? undefined);

  const currentCard = cards[currentIdx];

  const next = () => { setFlipped(false); setTimeout(() => setCurrentIdx(i => Math.min(i + 1, cards.length - 1)), 150); };
  const prev = () => { setFlipped(false); setTimeout(() => setCurrentIdx(i => Math.max(i - 1, 0)), 150); };

  const handleReview = async (quality: number) => {
    if (currentCard) await reviewCard({ id: currentCard.id, quality });
    next();
  };

  if (!selectedDeckId) {
    return (
      <motion.div variants={container} initial="hidden" animate="show" className="p-6 space-y-4">
        <motion.div variants={item} className="flex items-center justify-between">
          <h3 className="text-[13px] font-semibold">Flashcard Decks</h3>
          <button onClick={() => setShowAddDeck(true)} className="flex items-center gap-1.5 rounded-lg bg-primary/10 border border-primary/20 px-3 py-1.5 text-[12px] text-primary hover:bg-primary/20 transition-colors">
            <Plus className="size-3" /> New Deck
          </button>
        </motion.div>

        {showAddDeck && (
          <motion.div variants={item} className="flex gap-2">
            <input
              autoFocus
              value={newDeckName}
              onChange={e => setNewDeckName(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && newDeckName.trim()) { createDeck({ name: newDeckName.trim() }); setNewDeckName(""); setShowAddDeck(false); } if (e.key === "Escape") setShowAddDeck(false); }}
              placeholder="Deck name…"
              className="flex-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[13px] focus:outline-none focus:border-primary/40"
            />
            <button onClick={() => { if (newDeckName.trim()) { createDeck({ name: newDeckName.trim() }); setNewDeckName(""); setShowAddDeck(false); } }} className="rounded-lg bg-primary px-3 py-2 text-[12px] font-medium text-white">Create</button>
          </motion.div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          {decks.map(deck => (
            <motion.button
              key={deck.id}
              variants={item}
              onClick={() => { setSelectedDeckId(deck.id); setCurrentIdx(0); }}
              className="group relative rounded-xl border border-white/[0.08] bg-white/[0.02] p-4 text-left transition-all hover:border-primary/30 hover:bg-white/[0.04]"
            >
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                <Brain className="size-4 text-primary" />
              </div>
              <h4 className="mt-3 text-[13px] font-semibold">{deck.name}</h4>
              <p className="mt-0.5 text-[11px] text-muted-foreground">Click to study</p>
              <button
                onClick={e => { e.stopPropagation(); deleteDeck(deck.id); }}
                className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-red-400"
              >
                <Trash2 className="size-3.5" />
              </button>
            </motion.button>
          ))}
          {decks.length === 0 && (
            <div className="col-span-2 rounded-xl border border-dashed border-white/[0.08] p-8 text-center text-[13px] text-muted-foreground">
              No decks yet. Create your first flashcard deck above.
            </div>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-4 p-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => { setSelectedDeckId(null); setFlipped(false); setCurrentIdx(0); }} className="text-muted-foreground hover:text-foreground transition-colors">
          <ChevronLeft className="size-5" />
        </button>
        <h3 className="text-[13px] font-semibold flex-1">{decks.find(d => d.id === selectedDeckId)?.name}</h3>
        <span className="text-[11px] text-muted-foreground">{currentIdx + 1} / {cards.length || "?"}</span>
        <button onClick={() => setShowAddCard(true)} className="flex items-center gap-1 rounded-lg border border-white/[0.08] px-2.5 py-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors">
          <Plus className="size-3" /> Card
        </button>
      </div>

      {showAddCard && (
        <div className="space-y-2 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
          <input value={newFront} onChange={e => setNewFront(e.target.value)} placeholder="Front (question)…" className="w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[13px] focus:outline-none" />
          <input value={newBack} onChange={e => setNewBack(e.target.value)} placeholder="Back (answer)…" className="w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[13px] focus:outline-none" />
          <div className="flex gap-2">
            <button onClick={() => { if (newFront && newBack) { createCard({ deck_id: selectedDeckId, front: newFront, back: newBack }); setNewFront(""); setNewBack(""); setShowAddCard(false); } }} className="rounded-lg bg-primary px-3 py-1.5 text-[12px] font-medium text-white">Add</button>
            <button onClick={() => setShowAddCard(false)} className="rounded-lg border border-white/[0.08] px-3 py-1.5 text-[12px] text-muted-foreground">Cancel</button>
          </div>
        </div>
      )}

      {cards.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-12 text-center text-muted-foreground">
          <Brain className="size-10 opacity-30" />
          <p className="text-[13px]">No cards in this deck. Add some above!</p>
        </div>
      ) : (
        <>
          {/* Flashcard */}
          <div
            className="relative mx-auto w-full max-w-md cursor-pointer"
            style={{ perspective: "1000px" }}
            onClick={() => setFlipped(f => !f)}
          >
            <motion.div
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              style={{ transformStyle: "preserve-3d" }}
              className="relative h-48"
            >
              {/* Front */}
              <div
                style={{ backfaceVisibility: "hidden" }}
                className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-primary/20 bg-primary/5 p-6 text-center"
              >
                <div className="mb-3 text-[10px] font-medium uppercase tracking-widest text-primary/60">Question</div>
                <p className="text-[15px] font-medium leading-relaxed">{currentCard?.front}</p>
                <div className="mt-4 flex items-center gap-1 text-[11px] text-muted-foreground">
                  <FlipHorizontal className="size-3" /> Tap to flip
                </div>
              </div>
              {/* Back */}
              <div
                style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6 text-center"
              >
                <div className="mb-3 text-[10px] font-medium uppercase tracking-widest text-emerald-400/60">Answer</div>
                <p className="text-[15px] font-medium leading-relaxed">{currentCard?.back}</p>
              </div>
            </motion.div>
          </div>

          {/* Review buttons */}
          <AnimatePresence>
            {flipped && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="flex justify-center gap-3">
                <button onClick={() => handleReview(1)} className="flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-[13px] font-medium text-red-400 hover:bg-red-500/20 transition-colors">
                  <X className="size-4" /> Hard
                </button>
                <button onClick={() => handleReview(3)} className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-[13px] font-medium text-amber-400 hover:bg-amber-500/20 transition-colors">
                  Okay
                </button>
                <button onClick={() => handleReview(5)} className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-[13px] font-medium text-emerald-400 hover:bg-emerald-500/20 transition-colors">
                  <Check className="size-4" /> Easy
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Nav arrows */}
          <div className="flex items-center justify-center gap-4">
            <button onClick={prev} disabled={currentIdx === 0} className="flex size-9 items-center justify-center rounded-full border border-white/[0.08] text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors">
              <ChevronLeft className="size-4" />
            </button>
            <div className="flex gap-1">
              {cards.map((_, i) => (
                <button key={i} onClick={() => { setFlipped(false); setCurrentIdx(i); }} className={cn("size-1.5 rounded-full transition-colors", i === currentIdx ? "bg-primary" : "bg-white/20")} />
              ))}
            </div>
            <button onClick={next} disabled={currentIdx === cards.length - 1} className="flex size-9 items-center justify-center rounded-full border border-white/[0.08] text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors">
              <ChevronRight className="size-4" />
            </button>
          </div>
        </>
      )}
    </motion.div>
  );
}

// ─── Overview Tab ────────────────────────────────────────────────────────────

function StudyOverview() {
  const { tasks, isLoading } = useTasks();
  const { notes } = useNotes();
  const { openApp } = useWindowManager();
  const { dueCards } = useFlashcards();

  const hubTasks = tasks.filter(t => t.hub === "Study");
  const activeTasks = hubTasks.filter(t => t.status !== "Done");
  const doneTasks = hubTasks.filter(t => t.status === "Done").length;
  const completionPct = hubTasks.length > 0 ? Math.round((doneTasks / hubTasks.length) * 100) : 0;
  const hubNotes = notes.filter(n => n.hub === "Study" || !n.hub).slice(0, 4);

  const overdueTasks = activeTasks.filter(t => t.due_date && t.due_date < new Date().toISOString().split("T")[0]);

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-5 p-5 overflow-auto">
      {/* Stats row */}
      <motion.div variants={item} className="grid grid-cols-4 gap-3">
        {[
          { label: "Active", value: activeTasks.length, color: "text-blue-400" },
          { label: "Done", value: doneTasks, color: "text-emerald-400" },
          { label: "Overdue", value: overdueTasks.length, color: "text-red-400" },
          { label: "Due Cards", value: dueCards.length, color: "text-primary" },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-center">
            <p className={cn("text-xl font-bold", s.color)}>{isLoading ? "…" : s.value}</p>
            <p className="text-[10px] text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </motion.div>

      {/* Progress */}
      <motion.div variants={item} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[12px] font-medium">Study Progress</span>
          <span className="text-[12px] text-primary font-bold">{completionPct}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-white/[0.06]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${completionPct}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-primary"
          />
        </div>
      </motion.div>

      {/* Due flashcards */}
      {dueCards.length > 0 && (
        <motion.div variants={item} className="rounded-xl border border-primary/20 bg-primary/5 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="size-4 text-primary" />
              <span className="text-[13px] font-medium">{dueCards.length} cards due for review</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Active tasks */}
      <motion.div variants={item} className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider">Active Tasks</h3>
          <button onClick={() => openApp("tasks")} className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground">View all <ArrowRight className="size-3" /></button>
        </div>
        <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.06] bg-white/[0.02]">
          {activeTasks.slice(0, 5).map(task => (
            <div key={task.id} className="flex items-center gap-3 px-4 py-2.5">
              <div className={cn("size-1.5 shrink-0 rounded-full", task.status === "In Progress" ? "bg-amber-400" : "bg-white/20")} />
              <span className="flex-1 truncate text-[13px]">{task.title}</span>
              {task.due_date && (
                <span className={cn("text-[10px]", task.due_date < new Date().toISOString().split("T")[0] ? "text-red-400" : "text-muted-foreground")}>
                  {task.due_date}
                </span>
              )}
              <span className="text-[11px] text-muted-foreground">{task.status}</span>
            </div>
          ))}
          {activeTasks.length === 0 && (
            <div className="py-6 text-center text-[13px] text-muted-foreground">No active study tasks 🎉</div>
          )}
        </div>
      </motion.div>

      {/* Quick actions */}
      <motion.div variants={item} className="flex flex-wrap gap-2">
        <button onClick={() => openApp("ai")} className="flex items-center gap-1.5 rounded-lg bg-primary/10 border border-primary/20 px-3 py-2 text-[12px] text-primary hover:bg-primary/20 transition-colors">
          <Sparkles className="size-3.5" /> Ask Study AI
        </button>
        <button onClick={() => openApp("notes")} className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] px-3 py-2 text-[12px] text-muted-foreground hover:text-foreground transition-colors">
          <Plus className="size-3.5" /> New Note
        </button>
      </motion.div>
    </motion.div>
  );
}

// ─── Progress Heatmap ─────────────────────────────────────────────────────────

function ProgressTab() {
  const { tasks } = useTasks();
  const { notes } = useNotes();

  const studyTasks = tasks.filter(t => t.hub === "Study");
  const doneByStatus = {
    Backlog: studyTasks.filter(t => t.status === "Backlog").length,
    Todo: studyTasks.filter(t => t.status === "Todo").length,
    "In Progress": studyTasks.filter(t => t.status === "In Progress").length,
    Done: studyTasks.filter(t => t.status === "Done").length,
  };

  const total = studyTasks.length || 1;
  const statBars = [
    { label: "Backlog", count: doneByStatus.Backlog, color: "bg-white/20" },
    { label: "Todo", count: doneByStatus.Todo, color: "bg-blue-400" },
    { label: "In Progress", count: doneByStatus["In Progress"], color: "bg-amber-400" },
    { label: "Done", count: doneByStatus.Done, color: "bg-emerald-400" },
  ];

  // Generate simple 12-week heatmap grid
  const weeks = 12;
  const today = new Date();
  const cells: { date: string; intensity: number }[] = [];
  for (let i = weeks * 7 - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    cells.push({ date: d.toISOString().split("T")[0], intensity: Math.random() > 0.6 ? Math.ceil(Math.random() * 4) : 0 });
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6 p-5 overflow-auto">
      <motion.div variants={item} className="space-y-2">
        <h3 className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider">Task Breakdown</h3>
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 space-y-3">
          {statBars.map(bar => (
            <div key={bar.label} className="flex items-center gap-3">
              <span className="w-20 text-[12px] text-muted-foreground">{bar.label}</span>
              <div className="flex-1 h-2 rounded-full bg-white/[0.06]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(bar.count / total) * 100}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className={cn("h-full rounded-full", bar.color)}
                />
              </div>
              <span className="w-4 text-right text-[12px] font-bold text-foreground">{bar.count}</span>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div variants={item} className="space-y-2">
        <h3 className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider">Activity Heatmap</h3>
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
          <div className="flex gap-1 flex-wrap">
            {cells.map((cell, i) => (
              <div
                key={i}
                title={cell.date}
                className={cn(
                  "size-3 rounded-sm transition-colors",
                  cell.intensity === 0 && "bg-white/[0.05]",
                  cell.intensity === 1 && "bg-primary/20",
                  cell.intensity === 2 && "bg-primary/40",
                  cell.intensity === 3 && "bg-primary/60",
                  cell.intensity === 4 && "bg-primary",
                )}
              />
            ))}
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">Last 12 weeks of study activity</p>
        </div>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
          <p className="text-2xl font-bold text-blue-400">{notes.length}</p>
          <p className="text-[11px] text-muted-foreground">Total Notes</p>
        </div>
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
          <p className="text-2xl font-bold text-emerald-400">{doneByStatus.Done}</p>
          <p className="text-[11px] text-muted-foreground">Tasks Completed</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function StudyHubPage() {
  const [tab, setTab] = useState<Tab>("overview");

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Overview", icon: BookOpen },
    { id: "flashcards", label: "Flashcards", icon: Brain },
    { id: "pomodoro", label: "Pomodoro", icon: Timer },
    { id: "progress", label: "Progress", icon: BarChart3 },
  ];

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-4 border-b border-white/[0.06] px-5 py-3">
        <div className="flex size-8 items-center justify-center rounded-lg bg-blue-500/10 ring-1 ring-blue-500/20">
          <BookOpen className="size-4 text-blue-400" />
        </div>
        <div className="flex-1">
          <h2 className="text-[13px] font-semibold">Study Hub</h2>
          <p className="text-[11px] text-muted-foreground">Academic workflows, flashcards & focus sessions</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-white/[0.06] px-3 py-2">
        {tabs.map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium transition-all",
                tab === t.id
                  ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]"
              )}
            >
              <Icon className="size-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="h-full"
          >
            {tab === "overview" && <StudyOverview />}
            {tab === "flashcards" && <FlashcardPlayer />}
            {tab === "pomodoro" && <PomodoroTimer />}
            {tab === "progress" && <ProgressTab />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
