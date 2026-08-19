"use client";

import { useState } from "react";
import { Folder, File, FileText, FileCode2, Search, ChevronRight, HardDrive, Download, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNotes } from "@/hooks/use-notes";

const SIDEBAR_ITEMS = [
  { id: "recent", label: "Recents", icon: Search },
  { id: "personal", label: "Personal OS", icon: HardDrive },
  { id: "downloads", label: "Downloads", icon: Download },
];

export default function FilesPage() {
  const [selectedFolder, setSelectedFolder] = useState("personal");
  const { notes } = useNotes();

  const getFiles = () => {
    if (selectedFolder === "personal") {
      return [
        { id: "f1", type: "folder", name: "System Config", date: "Today" },
        { id: "f2", type: "folder", name: "Artifacts", date: "Yesterday" },
        ...notes.map(n => ({
          id: n.id,
          type: "note",
          name: n.title,
          date: new Date(n.updated_at).toLocaleDateString(),
        }))
      ];
    }
    return [];
  };

  const files = getFiles();

  return (
    <div className="flex h-full text-white select-none">
      {/* Sidebar */}
      <div className="w-48 bg-white/[0.02] border-r border-white/[0.05] flex flex-col p-3">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2 px-2 mt-2">Locations</p>
        <div className="space-y-0.5">
          {SIDEBAR_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => setSelectedFolder(item.id)}
              className={cn(
                "w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-[13px] transition-colors",
                selectedFolder === item.id ? "bg-primary/20 text-primary font-medium" : "text-muted-foreground hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon className="size-3.5" />
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col bg-[#1e1e1e]/50 backdrop-blur-md">
        {/* Toolbar */}
        <div className="h-12 border-b border-white/[0.05] flex items-center px-4 justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <button className="hover:text-white"><ChevronRight className="size-4 rotate-180" /></button>
            <button className="hover:text-white"><ChevronRight className="size-4" /></button>
            <span className="font-medium text-white capitalize ml-2">{selectedFolder}</span>
          </div>
          <div className="relative">
            <Search className="absolute left-2.5 top-2 size-3.5 text-muted-foreground" />
            <input 
              placeholder="Search..."
              className="h-7 w-48 rounded-md bg-white/[0.05] border border-white/10 pl-8 pr-3 text-[12px] focus:outline-none focus:border-primary/50"
            />
          </div>
        </div>

        {/* File Grid */}
        <div className="flex-1 overflow-auto p-4">
          <div className="grid grid-cols-5 gap-4">
            {files.map(file => (
              <div 
                key={file.id}
                className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/[0.05] cursor-default transition-all group"
              >
                <div className="size-12 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform duration-200">
                  {file.type === "folder" && <Folder className="size-10 fill-blue-500/20 stroke-[1.5]" />}
                  {file.type === "note" && <FileText className="size-10 text-emerald-400 fill-emerald-400/20 stroke-[1.5]" />}
                  {file.type === "code" && <FileCode2 className="size-10 text-amber-400 fill-amber-400/20 stroke-[1.5]" />}
                </div>
                <div className="text-center w-full">
                  <p className="text-[12px] font-medium truncate">{file.name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{file.date}</p>
                </div>
              </div>
            ))}
            
            {files.length === 0 && (
              <div className="col-span-5 py-20 text-center text-muted-foreground text-sm">
                This folder is empty
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
