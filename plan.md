# Personal OS — Master Plan v2

> Unified Second Brain for study, software development, and business workflows.
> **Current status:** Phase 2 complete — FastAPI + SQLite backend live, Tasks + Notes fully wired.
> **Last updated:** August 2026

---

## What's Done

| Area | Delivered |
|------|-----------|
| **Shell** | Collapsible sidebar, topbar, dark Linear-style theme |
| **Navigation** | Dashboard, Tasks, Notes, AI, Study / Developer / Business hubs |
| **Command palette** | `Cmd/Ctrl+K` — pages, hubs, quick actions |
| **Tasks UI** | Kanban board (drag-and-drop via @dnd-kit) + list view, fully persisted |
| **Notes UI** | Sidebar list + markdown textarea, debounced 500ms auto-save |
| **Backend** | FastAPI + SQLAlchemy + SQLite, full CRUD for tasks + notes |
| **Frontend data** | TanStack Query, typed API client, `use-tasks` / `use-notes` hooks |
| **Stack** | Next.js 16, React 19, TypeScript, Tailwind v4, Shadcn UI, Framer Motion |

---

## Phase 3 — Local AI (Ollama Streaming Chat)

**Goal:** Real streaming chat powered by a local LLM (Llama 3.1 / Gemma 3), fully context-aware per hub.

### 3.1 Backend — Chat proxy + history

**New backend files:**
```
backend/app/
├── models/
│   ├── conversation.py   # Conversation (id, hub, title, created_at)
│   └── message.py        # Message (id, conversation_id, role, content, created_at)
├── schemas/
│   ├── conversation.py
│   └── message.py
└── routers/
    ├── chat.py           # POST /api/v1/chat (SSE stream from Ollama)
    └── conversations.py  # CRUD for conversation history
```

- `POST /api/v1/chat` — streams SSE tokens from `http://localhost:11434/api/chat`
- System prompts are injected per hub context:
  - **Study**: "You are a patient tutor helping a student understand concepts."
  - **Developer**: "You are an expert software engineer helping with code and architecture."
  - **Business**: "You are a sharp business advisor helping with strategy and growth."
- `GET /api/v1/conversations` — list all conversations
- `GET /api/v1/conversations/{id}/messages` — message history
- Optional: attach active note content or selected task as extra context via `context` field in request body

### 3.2 Frontend — AI Chat Page overhaul

**Rewrite `src/app/(app)/ai/page.tsx`:**
- Replace fake `setTimeout` replies with a real SSE consumer using `EventSource` or `fetch` with `ReadableStream`
- Streaming token display — append characters as they arrive, "thinking" animation while waiting
- Stop button to abort the in-flight stream (`AbortController`)
- Model selector dropdown: `llama3.1:8b`, `gemma3:12b`, `mistral:7b`, `deepseek-r1:7b`
- Connection status indicator — poll `GET /api/v1/health` for Ollama availability
- Hub context selector (Study / Developer / Business) to switch system prompt
- "Attach context" button — paste active note or selected task into the next message

**New files:**
```
src/
├── hooks/
│   ├── use-chat.ts           # SSE streaming + message state + history
│   └── use-ollama-status.ts  # Polls /api/v1/health, returns { available, models }
├── components/
│   └── chat/
│       ├── chat-message.tsx  # Individual message bubble with markdown rendering
│       ├── chat-input.tsx    # Rich input with attach + model select
│       └── model-picker.tsx  # Combobox for model selection
```

**Exit criteria:** User sends a message → tokens stream in real time; conversation history persists across sessions.

---

## Phase 4 — Dashboard Live Data + Task Quick-Create

**Goal:** Remove ALL remaining static mock data. The dashboard becomes a real-time overview.

### 4.1 Dashboard live stats

**Rewrite `src/app/(app)/page.tsx` as a Client Component:**
- Pull task counts by status from `useTasks()` (already available)
- Pull note count from `useNotes()`
- "Recent tasks" section shows actual last-modified tasks from backend
- "AI sessions" shows conversation count from backend
- Hub cards show real task counts filtered by hub
- Greeting changes by time of day: Morning / Afternoon / Evening / Night

### 4.2 Task quick-create modal (Command Palette action)

**Current:** "Add task" in the command palette navigates to `/tasks?action=new` but nothing happens.

**Fix:** Build a proper quick-create modal triggered via command palette or the `?` shortcut overlay:
- Modal with fields: Title, Hub (select), Priority (select), Status (defaults to Backlog)
- Instantly creates via `useTasks().createTask()` and refreshes the board
- Available from command palette from any page — not just `/tasks`

**New files:**
```
src/
├── components/
│   └── tasks/
│       ├── create-task-modal.tsx    # Dialog with form
│       └── task-form.tsx            # Reusable form fields
```

### 4.3 Hub pages — live filtered views

**Current:** Study / Developer / Business hub pages show hardcoded task lists.

**Fix:**
- Each hub page fetches tasks filtered by `hub` param using `useTasks()`
- Hub pages show: hub-filtered task mini-board, recent hub notes, "Ask AI about [Hub]" shortcut
- `GET /api/v1/tasks?hub=Developer` — add optional query param filter to backend

**Impacted files:**
- `src/app/(app)/study/page.tsx`
- `src/app/(app)/developer/page.tsx`
- `src/app/(app)/business/page.tsx`

---

## Phase 5 — Notes Upgrade (Markdown Preview + Note Modal)

**Goal:** Notes go from a raw textarea to a polished markdown editor with preview.

### 5.1 Split editor / preview mode

- Toggle button: `Edit` ↔ `Preview` in the notes topbar
- In **Preview** mode: render markdown using `react-markdown` + `remark-gfm` (GitHub Flavored Markdown — tables, checkboxes, code blocks)
- In **Edit** mode: keep the existing `<Textarea>` with syntax-aware font
- Syntax highlighting in code blocks using `rehype-highlight` or `shiki`

### 5.2 Note metadata

- Rename note inline (click on title, becomes an editable input)
- Note `type` picker (snippet / idea / study) in the sidebar with visual icon
- Display word count + last saved timestamp in the footer

### 5.3 Note search + filter

- Search bar in the notes sidebar (filter notes by title/content client-side)
- Filter by type: All / Snippets / Ideas / Study

**New dependencies:** `react-markdown`, `remark-gfm`, `rehype-highlight`

---

## Phase 6 — Keyboard Shortcuts System + "?" Help Overlay

**Goal:** Keyboard-first power user experience.

### 6.1 Global shortcuts registry

Create `src/lib/shortcuts.ts` — a central map of all shortcuts with label, keys, and handler:

| Shortcut | Action |
|----------|--------|
| `Ctrl+K` | Open command palette |
| `?` | Toggle shortcuts help overlay |
| `N` | New task (from anywhere) |
| `M` | New note (from anywhere) |
| `1`–`4` | Navigate to Dashboard / Tasks / Notes / AI |
| `Ctrl+Enter` | Send AI message |
| `Esc` | Close any modal / overlay |

### 6.2 Shortcuts help overlay

- Press `?` anywhere → a modal overlay listing all shortcuts grouped by category
- Animated entry with Framer Motion
- Rendered from `shortcuts.ts` — single source of truth

**New files:**
```
src/
├── lib/shortcuts.ts
├── hooks/use-keyboard-shortcut.ts     # Generic hook for shortcut binding
└── components/
    └── shortcuts-overlay.tsx
```

---

## Phase 7 — Full-Text Search (SQLite FTS5)

**Goal:** Instant search across all tasks and notes via `Ctrl+K`.

### 7.1 Backend FTS

- Add SQLite FTS5 virtual table mirroring `tasks` and `notes`
- `GET /api/v1/search?q=query` — returns unified results `{ tasks: [...], notes: [...] }`
- Trigram matching for partial word search

### 7.2 Frontend search in Command Palette

- Command palette calls the search endpoint when user types (debounced 200ms)
- Shows Tasks and Notes results inline in the command palette with their type badge
- Clicking a task result opens Task detail; clicking a note result opens Notes and selects it

---

## Phase 8 — Settings Page

**Goal:** User-configurable preferences stored in `localStorage` + backend.

### 8.1 Settings route

New page: `/settings`

**Settings sections:**

| Section | Options |
|---------|---------|
| **Appearance** | Accent colour (purple / blue / green / amber), sidebar default state |
| **AI** | Ollama base URL (default `http://localhost:11434`), default model |
| **Data** | Export all data as JSON, import JSON backup |
| **About** | App version, backend health status, tech stack info |

**New files:**
```
src/
├── app/(app)/settings/
│   └── page.tsx
├── hooks/use-settings.ts    # Read/write settings to localStorage
└── lib/settings.ts          # Default settings + TypeScript types
```

---

## Phase 9 — Tauri v2 Desktop Build (Optional, Post-MVP)

**Goal:** Installable native desktop app wrapping the full stack.

- Scaffold `src-tauri/` with Tauri v2
- Bundle Next.js as a static export or sidecar dev server
- Native window chrome + system tray icon
- Auto-launch backend `uvicorn` process on app start via Tauri sidecar
- File system access for exporting notes as `.md` files
- Auto-updater using Tauri's built-in updater

**Exit criteria:** Single `.exe` installer on Windows, `.dmg` on macOS.

---

## Recommended Build Order

```
Week 1     Phase 3          Ollama SSE chat + conversation history
Week 2     Phase 4          Dashboard live data + task quick-create modal
Week 3     Phase 5          Markdown preview + note metadata
Week 3     Phase 6          Keyboard shortcuts + "?" overlay
Week 4     Phase 7          FTS5 full-text search
Week 4     Phase 8          Settings page
Week 5+    Phase 9          Tauri v2 desktop build
```

---

## Architecture Diagram (Current + Target)

```
┌──────────────────────────────────────────────────────────────────────┐
│                       Personal OS (UI)                                │
│  Next.js App Router · Shadcn · Framer Motion · TanStack Query        │
│                                                                       │
│  Pages: Dashboard · Tasks · Notes · AI · Study · Developer · Business│
│  + Settings (Phase 8) · Search (Phase 7) · Shortcuts (Phase 6)       │
└───────────────────────────┬──────────────────────────────────────────┘
                            │ REST / SSE
┌───────────────────────────▼──────────────────────────────────────────┐
│                     FastAPI Backend                                   │
│  Tasks · Notes · Chat proxy · Conversations · Search · Health        │
└──────────────┬──────────────────────────────────┬────────────────────┘
               │                                  │
       ┌───────▼──────┐                    ┌──────▼──────┐
       │   SQLite     │                    │   Ollama    │
       │  (FTS5 idx)  │                    │ (local LLM) │
       └──────────────┘                    └─────────────┘
                  ↓ Phase 9
       ┌──────────────────┐
       │    Tauri v2      │
       │ (native wrapper) │
       └──────────────────┘
```

---

## Tech Decisions (Locked)

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Frontend | Next.js App Router | SSR-ready, Tauri-compatible static export |
| Backend | FastAPI | Python ecosystem, async, perfect for AI proxies + SSE |
| Database | SQLite + FTS5 | Zero setup, local-first, full-text search built-in |
| AI | Ollama | Local, private, no API keys, multi-model |
| Desktop | Tauri v2 | Lightweight vs Electron, Rust security model |
| State | TanStack Query | Cache, optimistic updates, devtools |
| Drag-and-drop | @dnd-kit | Accessible, composable, no legacy deps |
| Markdown | react-markdown + remark-gfm | Lightweight, extensible |

---

## Success Metrics (Full MVP)

- [ ] Real-time streaming AI responses from local Ollama
- [ ] Dashboard shows live data — zero hardcoded values
- [ ] Notes render GitHub-flavored markdown with syntax highlighting
- [ ] All CRUD operations persist across restarts
- [ ] Full-text search across tasks + notes works from command palette
- [ ] Keyboard shortcuts cover all primary actions
- [ ] Settings page allows AI/appearance configuration
- [ ] App builds as installable desktop binary (Tauri)
