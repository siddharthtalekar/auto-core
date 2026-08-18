# Personal OS 🧠

> A unified second brain for study, software development, and business workflows — powered by a local AI (Ollama), FastAPI backend, and a Next.js 16 frontend.

![Stack](https://img.shields.io/badge/Next.js-16-black?logo=next.js) ![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi) ![Ollama](https://img.shields.io/badge/Ollama-local_AI-white) ![SQLite](https://img.shields.io/badge/SQLite-FTS5-blue)

---

## Features

| Area | What's inside |
|------|--------------|
| **Tasks** | Kanban board + list view, drag-and-drop (`@dnd-kit`), hub filtering |
| **Notes** | Markdown editor with live **Preview** mode, inline rename, type tagging, word count |
| **AI Chat** | Real SSE streaming from Ollama — Study / Developer / Business system prompts, stop button, context attachment |
| **Dashboard** | 100% live data — task counts, hub stats, recent activity, greeting by time of day |
| **Search** | `Ctrl+K` command palette with debounced full-text search across all tasks & notes |
| **Keyboard shortcuts** | `N` new task, `M` new note, `?` shortcut overlay, `1-4` navigate, `Ctrl+K` palette |
| **Settings** | Accent colour, Ollama URL, default model, JSON data export |
| **Hubs** | Study · Developer · Business — each shows filtered tasks, notes, and "Ask AI" shortcut |

---

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16 (App Router) · React 19 · TypeScript |
| Styling | Tailwind CSS v4 · Shadcn UI · Framer Motion |
| State | TanStack Query v5 |
| Backend | FastAPI · SQLAlchemy (async) · SQLite |
| AI | Ollama (local LLM — Llama 3.1 / Gemma 3 / Mistral / DeepSeek) |
| Drag & Drop | @dnd-kit |
| Markdown | react-markdown + remark-gfm |

---

## Getting Started

### Prerequisites

- [Node.js 20+](https://nodejs.org/)
- [Python 3.11+](https://www.python.org/)
- [Ollama](https://ollama.com/) *(optional — for AI chat)*

### 1. Frontend

```bash
npm install
npm run dev
# → http://localhost:3000
```

### 2. Backend

```bash
cd backend
python -m venv venv
# Windows:
.\venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
# → http://localhost:8000
# → API docs: http://localhost:8000/docs
```

### 3. AI (optional)

```bash
ollama serve
ollama pull llama3.1:8b   # or gemma3:12b, mistral:7b, deepseek-r1:7b
```

---

## Project Structure

```
personalOs/
├── src/
│   ├── app/(app)/          # All pages (dashboard, tasks, notes, ai, hubs, settings)
│   ├── components/
│   │   ├── layout/         # Sidebar, topbar, command palette, app shell
│   │   ├── chat/           # Chat message bubble
│   │   ├── tasks/          # Create task modal
│   │   └── shortcuts-overlay.tsx
│   ├── hooks/              # use-tasks, use-notes, use-chat, use-settings, use-keyboard-shortcut
│   └── lib/
│       ├── api/            # API client + TypeScript types
│       ├── navigation.ts
│       ├── settings.ts
│       └── shortcuts.ts
├── backend/
│   ├── app/
│   │   ├── models/         # SQLAlchemy models
│   │   ├── schemas/        # Pydantic schemas
│   │   ├── routers/        # FastAPI routers (tasks, notes, chat, search, conversations)
│   │   ├── database.py
│   │   └── main.py
│   └── requirements.txt
├── data/                   # SQLite DB (gitignored)
└── plan.md                 # Full roadmap
```

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+K` | Open command palette |
| `?` | Keyboard shortcuts overlay |
| `N` | New task (from anywhere) |
| `M` | New note |
| `1` – `4` | Navigate Dashboard / Tasks / Notes / AI |
| `Ctrl+Enter` | Send AI message |
| `Esc` | Close any modal |

---

## Roadmap

See [`plan.md`](./plan.md) for the full roadmap.

- [x] Phase 1 — App shell, navigation, command palette
- [x] Phase 2 — Tasks (Kanban + list), Notes (markdown), FastAPI backend
- [x] Phase 3 — Real Ollama SSE streaming AI chat
- [x] Phase 4 — Dashboard live data + task quick-create modal
- [x] Phase 5 — Markdown preview + notes upgrade
- [x] Phase 6 — Keyboard shortcuts system
- [x] Phase 7 — Full-text search in command palette
- [x] Phase 8 — Settings page
- [ ] Phase 9 — Tauri v2 desktop build (optional)
