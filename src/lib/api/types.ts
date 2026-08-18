export type TaskHub = "Study" | "Developer" | "Business";
export type TaskPriority = "Low" | "Medium" | "High";
export type TaskStatus = "Backlog" | "Todo" | "In Progress" | "Done";

export interface Task {
  id: string;
  title: string;
  hub: TaskHub;
  priority: TaskPriority;
  status: TaskStatus;
}

export interface TaskCreate {
  title: string;
  hub: TaskHub;
  priority: TaskPriority;
  status?: TaskStatus;
}

export interface TaskUpdate {
  title?: string;
  hub?: TaskHub;
  priority?: TaskPriority;
  status?: TaskStatus;
}

export type NoteType = "snippet" | "idea" | "study";

export interface Note {
  id: string;
  title: string;
  type: NoteType;
  content: string;
  updated_at: string;
}

export interface NoteCreate {
  title: string;
  type: NoteType;
  content?: string;
}

export interface NoteUpdate {
  title?: string;
  type?: NoteType;
  content?: string;
}
