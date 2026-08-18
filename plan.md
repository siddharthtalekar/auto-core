# Personal OS — macOS-Style Desktop UI Master Plan

## Vision

Transform the current sidebar-layout app into a full **desktop operating system UI** — macOS aesthetics, same dark purple color scheme, all existing features preserved and working. Every "app" (Tasks, Notes, AI, etc.) becomes a draggable, resizable floating window on a desktop.

---

## What Changes vs What Stays

| Component | Change |
|-----------|--------|
| **Sidebar** | ❌ Removed → replaced by **Dock** |
| **Topbar** | ❌ Removed → replaced by **Menu Bar** |
| **App Shell** | ❌ Removed → replaced by **Desktop** |
| **Command Palette** | 🔄 Replaced by **Spotlight** overlay |
| **Page routing** | 🔄 Windows open on desktop instead of navigating |
| **All app content** (tasks, notes, AI, etc.) | ✅ 100% preserved — just wrapped in windows |
| **Color scheme** | ✅ Identical — same dark purple OKLCH variables |
| **All keyboard shortcuts** | ✅ Preserved + new OS-level ones |

---

## New OS Components

### 1. Desktop (`src/components/os/desktop.tsx`)
- Full-viewport dark background with subtle animated mesh gradient
- Renders all open windows above background
- Click on desktop to deselect/unfocus windows
- Hosts the global window manager state

### 2. Menu Bar (`src/components/os/menu-bar.tsx`) — top, always visible
- Left: `🔷 Personal OS` logo + current focused app name + app menus (File, Edit, View…)
- Center: nothing (macOS style)
- Right: system tray icons — Ollama status, Wi-Fi icon, clock (live), battery-style indicator, notifications bell

### 3. Dock (`src/components/os/dock.tsx`) — bottom, always visible
- App icons with macOS-style **magnification on hover** (scale up neighboring icons too)
- Bounce animation when app launching
- Running indicator dot below open apps
- Divider + Trash/Settings shortcut on right
- Apps: Dashboard, Tasks, Notes, AI, Study, Developer, Business, Settings

### 4. Window (`src/components/os/window.tsx`) — draggable floating panel
- **Traffic light buttons**: 🔴 Close · 🟡 Minimize · 🟢 Maximize
- **Title bar**: drag to move window (via Framer Motion `drag`)
- **Resize handle**: drag corner/edge to resize
- **Glass morphism**: `backdrop-blur + bg-background/90`
- **Shadow**: deep shadow for depth
- **Focus**: clicking a window brings it to front (z-index management)
- **Snap to edges**: optional, when dragged to screen edges
- Minimize: window shrinks to dock with animation
- Maximize: window fills screen minus menu bar + dock

### 5. Window Manager Hook (`src/hooks/use-window-manager.ts`)
```
State per window:
  - id, appId, title, position {x, y}, size {w, h}
  - isOpen, isMinimized, isMaximized, isFocused
  - zIndex (increment on focus)

Actions:
  - openApp(appId) → opens window or restores minimized
  - closeWindow(id)
  - minimizeWindow(id) → animates to dock
  - maximizeWindow(id) → toggle full screen
  - focusWindow(id) → bring to front
  - moveWindow(id, pos)
  - resizeWindow(id, size)
```

### 6. Spotlight (`src/components/os/spotlight.tsx`)
- `Cmd+Space` → full-screen overlay with centered search bar
- Shows results: apps to open, tasks, notes
- Blur background behind it
- Replaces command palette (Ctrl+K still works too)

### 7. Desktop Background (`src/components/os/desktop-background.tsx`)
- Dark animated mesh gradient (CSS animation, same purple hues)
- Optional: subtle particle/grid effect

---

## App Registry

Each app gets an entry defining its window defaults:

```ts
{ id: "dashboard", title: "Dashboard", icon: LayoutDashboard,
  defaultSize: { w: 900, h: 640 }, defaultPos: "center" }
{ id: "tasks",     title: "Tasks",     icon: ListTodo,
  defaultSize: { w: 1100, h: 700 } }
{ id: "notes",     title: "Notes",     icon: FileText,
  defaultSize: { w: 960, h: 680 } }
{ id: "ai",        title: "AI Chat",   icon: Sparkles,
  defaultSize: { w: 780, h: 700 } }
{ id: "study",     title: "Study Hub", icon: BookOpen,
  defaultSize: { w: 860, h: 600 } }
{ id: "developer", title: "Developer", icon: Code2,
  defaultSize: { w: 860, h: 600 } }
{ id: "business",  title: "Business",  icon: Briefcase,
  defaultSize: { w: 860, h: 600 } }
{ id: "settings",  title: "Settings",  icon: Settings,
  defaultSize: { w: 700, h: 560 } }
```

---

## File Plan

### New OS layer — `src/components/os/`
```
src/components/os/
├── desktop.tsx           # Root desktop — replaces AppShell
├── menu-bar.tsx          # macOS menu bar (top)
├── dock.tsx              # Magnifying dock (bottom)
├── window.tsx            # Draggable/resizable window
├── spotlight.tsx         # Cmd+Space search overlay
├── desktop-background.tsx # Animated dark gradient
└── app-registry.ts       # App definitions + defaults
```

### New hook
```
src/hooks/use-window-manager.ts
```

### Modified files
- [`src/app/(app)/layout.tsx`](file:///d:/personalOs/src/app/(app)/layout.tsx) → use `Desktop` instead of `AppShell`
- [`src/app/globals.css`](file:///d:/personalOs/src/app/globals.css) → add OS-level CSS (desktop bg, glass panels, window shadows)
- [`src/components/layout/app-shell.tsx`](file:///d:/personalOs/src/components/layout/app-shell.tsx) → keep but keyboard shortcuts wired through Desktop
- All page `tsx` files → **no changes needed** (content unchanged, just rendered inside windows)

### Deleted/retired
- `src/components/layout/sidebar.tsx` → replaced by dock
- `src/components/layout/topbar.tsx` → replaced by menu-bar

---

## Visual Design Spec

### Desktop
- Background: `oklch(0.07 0.008 285)` — slightly darker than current bg
- Animated: slow radial gradient pulse in purple hues
- Font: same Inter + JetBrains Mono

### Menu Bar
- Height: `28px`
- Background: `oklch(0.10 0.006 285 / 85%)` + `backdrop-blur-xl`
- Border bottom: `1px solid rgba(255,255,255,0.06)`
- Text: `12px`, `font-medium`

### Dock
- Position: bottom center
- Background: `oklch(0.13 0.006 285 / 80%)` + `backdrop-blur-xl`
- Border: `1px solid rgba(255,255,255,0.08)`
- Border radius: `18px`
- Icon size: `52px` normal → `72px` hovered (neighboring icons scale too)
- Magnification curve: Gaussian-like falloff ±2 neighbors

### Windows
- Border radius: `12px`
- Border: `1px solid rgba(255,255,255,0.10)`
- Background: `oklch(0.13 0.006 285 / 92%)` + `backdrop-blur-2xl`
- Shadow: `0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)`
- Title bar: `32px` height, drag cursor
- Traffic lights: 12px circles, `gap-6px`
  - 🔴 `#FF5F57` · 🟡 `#FFBD2E` · 🟢 `#28C840`
  - Show icons on hover (×, −, ⤢)

---

## Keyboard Shortcuts (updated)

| Shortcut | Action |
|----------|--------|
| `Cmd+Space` | Spotlight search |
| `Ctrl+K` | Spotlight (same) |
| `Cmd+W` | Close focused window |
| `Cmd+M` | Minimize focused window |
| `Cmd+F` | Maximize/fullscreen focused window |
| `N` | New task |
| `M` | New note |
| `?` | Shortcuts overlay |
| `1`–`8` | Open apps by number |

---

## Implementation Order

1. `app-registry.ts` + `use-window-manager.ts`
2. `desktop-background.tsx`
3. `window.tsx` (core draggable window)
4. `menu-bar.tsx`
5. `dock.tsx` (with magnification)
6. `desktop.tsx` (assembles everything)
7. `spotlight.tsx`
8. Wire up layout → update `(app)/layout.tsx`
9. CSS polish + animations
10. Test all apps open/close/drag correctly

---

## Open Questions

> [!IMPORTANT]
> **Multiple windows open at once?**
> Should users be able to open Tasks AND Notes as separate windows simultaneously? Or only one app open at a time (single-window like iPad)?
> **My recommendation:** Multiple windows — full macOS behavior.

> [!NOTE]
> **Next.js routing strategy:**
> Windows will use client-side state (not URL routes) for open/close. The URL won't change as you open windows. This is intentional for the OS feel. Deep linking (e.g. `/tasks`) will still work by auto-opening that app's window.

> [!NOTE]
> **Mobile/responsive:**
> The desktop OS metaphor only makes sense on large screens (≥768px). On mobile, fall back to the current sidebar layout. Should I implement this fallback?

---

## Estimated files changed/created: ~15 files
## Build impact: Zero — all existing app content is preserved as-is
