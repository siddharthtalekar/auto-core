"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot, Copy, Check, ThumbsUp, ThumbsDown, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import { ChatMessage as ChatMessageType } from "@/hooks/use-chat";

interface ChatMessageProps {
  message: ChatMessageType;
}

function CodeBlock({ node, inline, className, children, ...props }: any) {
  const match = /language-(\w+)/.exec(className || "");
  const language = match ? match[1] : "";
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(String(children).replace(/\n$/, ""));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (inline) {
    return (
      <code className={className} {...props}>
        {children}
      </code>
    );
  }

  return (
    <div className="relative my-4 overflow-hidden rounded-lg border border-white/[0.08] bg-[#121214] font-sans">
      <div className="flex items-center justify-between bg-black/40 px-3 py-1.5 border-b border-white/[0.04]">
        <div className="flex items-center gap-1.5">
          <Terminal className="size-3 text-muted-foreground" />
          <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
            {language || "code"}
          </span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded p-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
          title="Copy code"
        >
          {copied ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
          {copied ? "Copied" : "Copy code"}
        </button>
      </div>
      <div className="overflow-x-auto p-4 bg-[#121214]">
        <pre className="!m-0 !p-0 !bg-transparent !border-0 text-[12.5px] leading-relaxed font-mono">
          <code className={className} {...props}>
            {children}
          </code>
        </pre>
      </div>
    </div>
  );
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isAssistant = message.role === "assistant";
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!message.content) return;
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn("flex gap-3 group", !isAssistant && "flex-row-reverse")}>
      {/* Avatar */}
      <div
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-md ring-1 mt-1",
          isAssistant
            ? "bg-primary/15 text-primary ring-primary/25 shadow-sm"
            : "bg-white/[0.06] text-muted-foreground ring-white/[0.08] shadow-sm"
        )}
      >
        {isAssistant ? (
          <Bot className="size-3.5" />
        ) : (
          <span className="text-[10px] font-bold">You</span>
        )}
      </div>

      {/* Content wrapper */}
      <div className={cn("flex flex-col gap-1.5 min-w-0 max-w-[85%]", !isAssistant && "items-end")}>
        {/* Content bubble */}
        <div
          className={cn(
            "rounded-xl px-4 py-3 text-[13px] leading-relaxed overflow-hidden",
            isAssistant
              ? "border border-white/[0.06] bg-[#1C1C1E]/80 text-foreground shadow-sm backdrop-blur-md"
              : "bg-primary/20 text-foreground ring-1 ring-primary/30 shadow-sm backdrop-blur-md"
          )}
        >
          {isAssistant ? (
            <div className="prose prose-invert prose-sm max-w-none break-words
              prose-p:my-1.5 prose-p:leading-relaxed
              prose-headings:text-foreground prose-headings:font-semibold prose-headings:my-2
              prose-code:bg-white/[0.08] prose-code:text-primary prose-code:rounded prose-code:px-1.5 prose-code:py-0.5 prose-code:text-[12.5px] prose-code:font-mono prose-code:break-words
              prose-a:text-primary prose-a:no-underline hover:prose-a:underline
              prose-li:my-0.5
              prose-ul:my-2 prose-ol:my-2
              prose-blockquote:border-l-2 prose-blockquote:border-primary/40 prose-blockquote:text-muted-foreground prose-blockquote:my-2 prose-blockquote:bg-primary/5 prose-blockquote:py-0.5 prose-blockquote:pr-2
              prose-strong:text-foreground prose-strong:font-semibold
              prose-table:text-[12px] prose-th:text-foreground prose-th:bg-white/[0.04] prose-th:p-2 prose-td:p-2 prose-tr:border-white/[0.06]
            ">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  pre: ({ children }) => <>{children}</>,
                  code: CodeBlock,
                }}
              >
                {message.content || " "}
              </ReactMarkdown>
              {message.isStreaming && message.content && (
                <span className="ml-0.5 inline-block h-3.5 w-0.5 animate-pulse bg-primary/70 align-middle" />
              )}
            </div>
          ) : (
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          )}

          {/* Waiting animation (no content yet) */}
          {isAssistant && message.isStreaming && !message.content && (
            <div className="flex items-center gap-1 py-1">
              <span className="size-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:0ms]" />
              <span className="size-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:150ms]" />
              <span className="size-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:300ms]" />
            </div>
          )}
        </div>

        {/* Action buttons (only for assistant after streaming) */}
        {isAssistant && !message.isStreaming && message.content && (
          <div className="flex items-center gap-1 px-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
              title="Copy message"
            >
              {copied ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
              {copied ? "Copied" : "Copy"}
            </button>
            <div className="h-3 w-px bg-white/[0.06] mx-1" />
            <button
              className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-emerald-500/10 hover:text-emerald-400"
              title="Good response"
            >
              <ThumbsUp className="size-3" />
            </button>
            <button
              className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-400"
              title="Bad response"
            >
              <ThumbsDown className="size-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
