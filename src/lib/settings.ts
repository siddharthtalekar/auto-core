// Central settings store — all user-configurable preferences
export type AccentColor = "purple" | "blue" | "green" | "amber";

export interface AppSettings {
  // Appearance
  accentColor: AccentColor;
  sidebarCollapsed: boolean;
  wallpaper: string;
  // AI
  ollamaBaseUrl: string;
  defaultModel: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  accentColor: "purple",
  sidebarCollapsed: false,
  wallpaper: "mesh",
  ollamaBaseUrl: "http://localhost:11434",
  defaultModel: "llama3.1:8b",
};

export const ACCENT_COLORS: { value: AccentColor; label: string; class: string }[] = [
  { value: "purple", label: "Purple", class: "bg-purple-500" },
  { value: "blue", label: "Blue", class: "bg-blue-500" },
  { value: "green", label: "Green", class: "bg-emerald-500" },
  { value: "amber", label: "Amber", class: "bg-amber-500" },
];

export const AVAILABLE_MODELS = [
  { value: "llama3.1:8b", label: "Llama 3.1 8B" },
  { value: "gemma3:12b", label: "Gemma 3 12B" },
  { value: "mistral:7b", label: "Mistral 7B" },
  { value: "deepseek-r1:7b", label: "DeepSeek R1 7B" },
];
