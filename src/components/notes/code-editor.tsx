"use client";

import { useState, useEffect } from "react";
import Editor from "@monaco-editor/react";
import { Play, Loader2, TerminalSquare, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CodeEditorProps {
  initialContent: string;
  title: string;
  onChange: (newContent: string) => void;
}

interface EditorState {
  language: string;
  code: string;
}


const COMMON_LANGUAGES = [
  { id: "python", label: "Python" },
  { id: "javascript", label: "JavaScript (Node)" },
  { id: "typescript", label: "TypeScript" },
  { id: "java", label: "Java" },
  { id: "cpp", label: "C++" },
  { id: "c", label: "C" },
  { id: "go", label: "Go" },
  { id: "rust", label: "Rust" },
];

function parseContent(rawContent: string, title: string): EditorState {
  try {
    const parsed = JSON.parse(rawContent);
    if (parsed.language && parsed.code !== undefined) {
      return parsed;
    }
  } catch (e) {
    // legacy or raw
  }

  // Guess language from title
  const t = title.toLowerCase();
  let lang = "javascript";
  if (t.endsWith(".py")) lang = "python";
  else if (t.endsWith(".ts")) lang = "typescript";
  else if (t.endsWith(".java")) lang = "java";
  else if (t.endsWith(".cpp")) lang = "cpp";
  else if (t.endsWith(".c")) lang = "c";
  else if (t.endsWith(".go")) lang = "go";
  else if (t.endsWith(".rs")) lang = "rust";

  return { language: lang, code: rawContent };
}

export function CodeEditor({ initialContent, title, onChange }: CodeEditorProps) {
  const [state, setState] = useState<EditorState>(() => parseContent(initialContent, title));
  const [output, setOutput] = useState<{ stdout: string; stderr: string; code?: number } | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  // Sync state changes upward
  const updateState = (updates: Partial<EditorState>) => {
    const newState = { ...state, ...updates };
    setState(newState);
    onChange(JSON.stringify(newState));
  };

  const handleRun = async () => {
    setIsRunning(true);
    setOutput({ stdout: "", stderr: "" });

    try {
      const res = await fetch("/api/v1/chat/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: state.language,
          code: state.code,
        }),
      });

      if (!res.ok) throw new Error("Failed to connect to simulation engine.");

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();
      let buffer = "";
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.content) {
              setOutput((prev) => ({
                stdout: (prev?.stdout || "") + data.content,
                stderr: prev?.stderr || "",
                code: 0,
              }));
            }
            if (data.error) {
              setOutput((prev) => ({
                stdout: prev?.stdout || "",
                stderr: (prev?.stderr || "") + data.error,
                code: 1,
              }));
            }
          } catch {
            // skip malformed
          }
        }
      }
    } catch (err: any) {
      setOutput({ stdout: "", stderr: `Network Error: ${err.message}`, code: 1 });
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="flex h-full flex-col font-sans">
      {/* Editor Toolbar */}
      <div className="flex items-center justify-between border-b border-white/[0.06] bg-black/20 px-4 py-2">
        <div className="flex items-center gap-3">
          <select
            value={state.language}
            onChange={(e) => updateState({ language: e.target.value })}
            className="h-7 rounded-md border border-white/[0.06] bg-white/[0.04] px-2 text-[12px] text-foreground outline-none transition-colors focus:border-primary/50"
          >
            {COMMON_LANGUAGES.map((l) => (
              <option key={l.id} value={l.id} className="bg-background text-foreground">
                {l.label}
              </option>
            ))}
          </select>
        </div>

        <Button
          size="sm"
          onClick={handleRun}
          disabled={isRunning || !state.code.trim()}
          className="h-7 gap-1.5 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30"
        >
          {isRunning ? <Loader2 className="size-3.5 animate-spin" /> : <Play className="size-3.5" />}
          {isRunning ? "Running" : "Run Code"}
        </Button>
      </div>

      {/* Monaco Editor Area */}
      <div className="flex-1 relative">
        <Editor
          height="100%"
          language={state.language}
          theme="vs-dark"
          value={state.code}
          onChange={(val) => updateState({ code: val || "" })}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
            lineHeight: 1.5,
            padding: { top: 16 },
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            cursorBlinking: "smooth",
          }}
          loading={
            <div className="flex h-full items-center justify-center text-[13px] text-muted-foreground gap-2">
              <Loader2 className="size-4 animate-spin" /> Loading editor...
            </div>
          }
        />
      </div>

      {/* Terminal Output */}
      {output && (
        <div className="flex h-64 shrink-0 flex-col border-t border-white/[0.06] bg-[#0A0A0A]">
          <div className="flex items-center gap-2 border-b border-white/[0.04] bg-white/[0.01] px-4 py-1.5">
            <TerminalSquare className="size-3.5 text-muted-foreground" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Terminal Output
            </span>
            <div className="flex-1" />
            {output.code !== undefined && (
              <span
                className={cn(
                  "text-[10px] font-medium px-2 py-0.5 rounded",
                  output.code === 0 ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                )}
              >
                Exit Code {output.code}
              </span>
            )}
            <button
              onClick={() => setOutput(null)}
              className="text-[10px] text-muted-foreground hover:text-foreground ml-2"
            >
              Clear
            </button>
          </div>
          <div className="flex-1 overflow-auto p-4 font-mono text-[12px] leading-relaxed">
            {output.stdout && (
              <pre className="text-gray-300 whitespace-pre-wrap mb-2">{output.stdout}</pre>
            )}
            {output.stderr && (
              <pre className="text-red-400 whitespace-pre-wrap flex gap-2">
                <AlertCircle className="size-4 shrink-0 mt-0.5" />
                {output.stderr}
              </pre>
            )}
            {!output.stdout && !output.stderr && (
              <span className="text-muted-foreground italic">No output</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
