import {
  Task, TaskCreate, TaskUpdate,
  Note, NoteCreate, NoteUpdate,
  FlashcardDeck, Flashcard, FlashcardCreate,
  Habit, HabitCreate, HabitLog
} from "./types";

const API_BASE = "/api/v1";

async function fetcher<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

export const apiClient = {
  tasks: {
    getAll: () => fetcher<Task[]>("/tasks"),
    create: (data: TaskCreate) => fetcher<Task>("/tasks", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: TaskUpdate) => fetcher<Task>(`/tasks/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    delete: (id: string) => fetcher<{ok: boolean}>(`/tasks/${id}`, { method: "DELETE" }),
  },
  notes: {
    getAll: () => fetcher<Note[]>("/notes"),
    create: (data: NoteCreate) => fetcher<Note>("/notes", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: NoteUpdate) => fetcher<Note>(`/notes/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    delete: (id: string) => fetcher<{ok: boolean}>(`/notes/${id}`, { method: "DELETE" }),
  },
  flashcards: {
    getDecks: () => fetcher<FlashcardDeck[]>("/flashcards/decks"),
    createDeck: (data: { name: string; description?: string }) =>
      fetcher<FlashcardDeck>("/flashcards/decks", { method: "POST", body: JSON.stringify(data) }),
    deleteDeck: (id: string) => fetcher<{ok: boolean}>(`/flashcards/decks/${id}`, { method: "DELETE" }),
    getCards: (deckId: string) => fetcher<Flashcard[]>(`/flashcards/decks/${deckId}/cards`),
    getDueCards: () => fetcher<Flashcard[]>("/flashcards/due"),
    createCard: (data: FlashcardCreate) =>
      fetcher<Flashcard>("/flashcards/cards", { method: "POST", body: JSON.stringify(data) }),
    reviewCard: (id: string, quality: number) =>
      fetcher<Flashcard>(`/flashcards/cards/${id}/review`, { method: "POST", body: JSON.stringify({ quality }) }),
    deleteCard: (id: string) => fetcher<{ok: boolean}>(`/flashcards/cards/${id}`, { method: "DELETE" }),
  },
  habits: {
    getAll: () => fetcher<Habit[]>("/habits"),
    create: (data: HabitCreate) => fetcher<Habit>("/habits", { method: "POST", body: JSON.stringify(data) }),
    delete: (id: string) => fetcher<{ok: boolean}>(`/habits/${id}`, { method: "DELETE" }),
    toggle: (id: string) => fetcher<{done: boolean; date: string}>(`/habits/${id}/check`, { method: "POST" }),
    getLogs: (id: string) => fetcher<HabitLog[]>(`/habits/${id}/logs`),
    getAllLogs: () => fetcher<HabitLog[]>("/habits/logs/all"),
  },
};
