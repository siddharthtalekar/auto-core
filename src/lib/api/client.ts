import { Task, TaskCreate, TaskUpdate, Note, NoteCreate, NoteUpdate } from "./types";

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
  }
};
