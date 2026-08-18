"use client";

import { useState } from "react";
import {
  Settings,
  Palette,
  Bot,
  Database,
  Info,
  Check,
  Download,
  Upload,
  RotateCcw,
  ExternalLink,
} from "lucide-react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSettings } from "@/hooks/use-settings";
import { useOllamaStatus } from "@/hooks/use-ollama-status";
import { useTasks } from "@/hooks/use-tasks";
import { useNotes } from "@/hooks/use-notes";
import { ACCENT_COLORS, AVAILABLE_MODELS, AccentColor } from "@/lib/settings";
import { cn } from "@/lib/utils";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

function Section({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <motion.section variants={item} className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="flex size-7 items-center justify-center rounded-md bg-primary/10 ring-1 ring-primary/20">
          <Icon className="size-3.5 text-primary" />
        </div>
        <h3 className="text-[14px] font-semibold">{title}</h3>
      </div>
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] divide-y divide-white/[0.06]">
        {children}
      </div>
    </motion.section>
  );
}

function Row({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4">
      <div>
        <p className="text-[13px] font-medium">{label}</p>
        {description && <p className="mt-0.5 text-[11px] text-muted-foreground">{description}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export default function SettingsPage() {
  const { settings, updateSettings, resetSettings } = useSettings();
  const { isAvailable, models } = useOllamaStatus();
  const { tasks } = useTasks();
  const { notes } = useNotes();
  const [ollamaUrl, setOllamaUrl] = useState(settings.ollamaBaseUrl);
  const [saved, setSaved] = useState(false);

  const handleSaveOllama = () => {
    updateSettings({ ollamaBaseUrl: ollamaUrl });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExportData = () => {
    const data = { tasks, notes, settings, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `personal-os-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8 p-6">
      {/* Header */}
      <motion.div variants={item} initial="hidden" animate="show" className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary/15 ring-1 ring-primary/25">
          <Settings className="size-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Settings</h2>
          <p className="text-[13px] text-muted-foreground">Manage your Personal OS preferences.</p>
        </div>
      </motion.div>

      <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
        {/* Appearance */}
        <Section title="Appearance" icon={Palette}>
          <Row label="Accent Color" description="Affects buttons, highlights, and active states">
            <div className="flex items-center gap-2">
              {ACCENT_COLORS.map((color) => (
                <button
                  key={color.value}
                  onClick={() => updateSettings({ accentColor: color.value })}
                  title={color.label}
                  className={cn(
                    "size-6 rounded-full transition-all ring-2 ring-offset-2 ring-offset-background",
                    color.class,
                    settings.accentColor === color.value
                      ? "ring-foreground/40 scale-110"
                      : "ring-transparent hover:ring-foreground/20"
                  )}
                />
              ))}
            </div>
          </Row>

          <Row label="Wallpaper" description="Desktop background style">
            <select
              value={settings.wallpaper}
              onChange={(e) => updateSettings({ wallpaper: e.target.value })}
              className="h-7 rounded-md border border-white/[0.06] bg-white/[0.02] px-2.5 text-[12px] text-foreground focus:outline-none w-32"
            >
              <option value="mesh" className="bg-background">Mesh Gradient</option>
              <option value="solid" className="bg-background">Solid Dark</option>
              <option value="ocean" className="bg-background">Deep Ocean</option>
              <option value="sunset" className="bg-background">Neon Sunset</option>
            </select>
          </Row>
        </Section>

        {/* AI */}
        <Section title="AI Configuration" icon={Bot}>
          <Row label="Ollama Base URL" description="URL where Ollama is running locally">
            <div className="flex items-center gap-2">
              <Input
                value={ollamaUrl}
                onChange={(e) => setOllamaUrl(e.target.value)}
                className="h-7 w-52 border-white/[0.06] bg-white/[0.02] text-[12px]"
              />
              <Button
                size="sm"
                variant={saved ? "outline" : "default"}
                className={cn("h-7 text-[12px]", saved && "border-emerald-500/40 text-emerald-400")}
                onClick={handleSaveOllama}
              >
                {saved ? <><Check className="mr-1 size-3" />Saved</> : "Save"}
              </Button>
            </div>
          </Row>

          <Row label="Default Model" description="Model pre-selected in the AI chat">
            <select
              value={settings.defaultModel}
              onChange={(e) => updateSettings({ defaultModel: e.target.value })}
              className="h-7 rounded-md border border-white/[0.06] bg-white/[0.02] px-2.5 text-[12px] text-foreground focus:outline-none"
            >
              {AVAILABLE_MODELS.map((m) => (
                <option key={m.value} value={m.value} className="bg-background">{m.label}</option>
              ))}
              {models.filter((m) => !AVAILABLE_MODELS.some((a) => a.value === m.name)).map((m) => (
                <option key={m.name} value={m.name} className="bg-background">{m.name}</option>
              ))}
            </select>
          </Row>

          <Row label="Ollama Status" description="Live connection status">
            <div className={cn("flex items-center gap-1.5 rounded-md border px-2.5 py-1",
              isAvailable ? "border-emerald-500/20 bg-emerald-500/10" : "border-amber-500/20 bg-amber-500/10"
            )}>
              <span className={cn("size-1.5 rounded-full", isAvailable ? "bg-emerald-400 animate-pulse" : "bg-amber-400")} />
              <span className={cn("text-[11px]", isAvailable ? "text-emerald-300" : "text-amber-300")}>
                {isAvailable ? `Connected (${models.length} model${models.length !== 1 ? "s" : ""})` : "Not connected"}
              </span>
            </div>
          </Row>
        </Section>

        {/* Data */}
        <Section title="Data & Backup" icon={Database}>
          <Row label="Export all data" description={`${tasks.length} tasks, ${notes.length} notes, settings`}>
            <Button variant="outline" size="sm" className="h-7 gap-1.5 text-[12px]" onClick={handleExportData}>
              <Download className="size-3.5" />
              Export JSON
            </Button>
          </Row>

          <Row label="Reset settings" description="Restore all settings to defaults">
            <Button
              variant="outline"
              size="sm"
              className="h-7 gap-1.5 border-red-500/20 text-[12px] text-red-400 hover:bg-red-500/10"
              onClick={() => { if (confirm("Reset all settings to defaults?")) resetSettings(); }}
            >
              <RotateCcw className="size-3.5" />
              Reset
            </Button>
          </Row>
        </Section>

        {/* About */}
        <Section title="About" icon={Info}>
          <Row label="App Version" description="Personal OS">
            <span className="rounded-md border border-white/[0.06] bg-white/[0.02] px-2 py-0.5 text-[11px] text-muted-foreground">
              v0.1.0
            </span>
          </Row>

          <Row label="Backend" description="FastAPI + SQLite">
            <div className="flex items-center gap-2">
              <span className="text-[12px] text-muted-foreground">http://localhost:8000</span>
              <a href="http://localhost:8000/docs" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline">
                API docs <ExternalLink className="size-3" />
              </a>
            </div>
          </Row>

          <Row label="Tech Stack" description="Current technologies">
            <div className="flex flex-wrap gap-1.5 max-w-xs justify-end">
              {["Next.js 16", "FastAPI", "SQLite", "Ollama", "Shadcn UI", "Framer Motion"].map((tech) => (
                <span key={tech} className="rounded border border-white/[0.06] bg-white/[0.02] px-1.5 py-0.5 text-[10px] text-muted-foreground">
                  {tech}
                </span>
              ))}
            </div>
          </Row>
        </Section>
      </motion.div>
    </div>
  );
}
