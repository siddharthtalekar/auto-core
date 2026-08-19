export type TaskHub = "Study" | "Developer" | "Business";
export type TaskPriority = "Low" | "Medium" | "High" | "Critical";
export type TaskStatus = "Backlog" | "Todo" | "In Progress" | "Done";

export interface SubTask {
  id: string;
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  hub: TaskHub;
  priority: TaskPriority;
  status: TaskStatus;
  description?: string | null;
  due_date?: string | null;  // ISO date string "YYYY-MM-DD"
  sub_tasks?: string | null; // JSON string of SubTask[]
}

export interface TaskCreate {
  title: string;
  hub: TaskHub;
  priority: TaskPriority;
  status?: TaskStatus;
  description?: string;
  due_date?: string;
  sub_tasks?: string;
}

export interface TaskUpdate {
  title?: string;
  hub?: TaskHub;
  priority?: TaskPriority;
  status?: TaskStatus;
  description?: string;
  due_date?: string | null;
  sub_tasks?: string;
}

export type NoteType = "snippet" | "idea" | "study";
export type NoteHub = "Study" | "Developer" | "Business" | "Personal";

export interface Note {
  id: string;
  title: string;
  type: NoteType;
  content: string;
  updated_at: string;
  hub?: NoteHub | null;
  tags?: string | null; // JSON string of string[]
  is_pinned?: boolean;
}

export interface NoteCreate {
  title: string;
  type: NoteType;
  content?: string;
  hub?: NoteHub;
  tags?: string;
  is_pinned?: boolean;
}

export interface NoteUpdate {
  title?: string;
  type?: NoteType;
  content?: string;
  hub?: NoteHub | null;
  tags?: string;
  is_pinned?: boolean;
}

// ── Flashcards ────────────────────────────────────────────────────────────────

export interface FlashcardDeck {
  id: string;
  name: string;
  description?: string;
  created_at: string;
}

export interface Flashcard {
  id: string;
  deck_id: string;
  front: string;
  back: string;
  easiness: number;
  interval: number;
  repetitions: number;
  next_review?: string | null;
  created_at: string;
}

export interface FlashcardCreate {
  deck_id: string;
  front: string;
  back: string;
}

// ── Habits ────────────────────────────────────────────────────────────────────

export interface Habit {
  id: string;
  name: string;
  description?: string;
  frequency: "daily" | "weekly";
  hub?: string | null;
  color?: string;
  created_at: string;
}

export interface HabitCreate {
  name: string;
  description?: string;
  frequency?: "daily" | "weekly";
  hub?: string;
  color?: string;
}

export interface HabitLog {
  habit_id: string;
  date: string;
  done: boolean;
}
