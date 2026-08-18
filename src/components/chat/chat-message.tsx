"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot } from "lucide-react";
import { cn } from "@/lib/utils";
import { ChatMessage as ChatMessageType } from "@/hooks/use-chat";

interface ChatMessageProps {
  message: ChatMessageType;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isAssistant = message.role === "assistant";

  return (
    <div className={cn("flex gap-3 group", !isAssistant && "flex-row-reverse")}>
      {/* Avatar */}
      <div
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-md ring-1",
          isAssistant
            ? "bg-primary/15 text-primary ring-primary/25"
            : "bg-white/[0.06] text-muted-foreground ring-white/[0.08]"
        )}
      >
        {isAssistant ? (
          <Bot className="size-3.5" />
        ) : (
          <span className="text-[10px] font-bold">You</span>
        )}
      </div>

      {/* Content bubble */}
      <div
        className={cn(
          "max-w-[80%] rounded-lg px-4 py-3 text-[13px] leading-relaxed",
          isAssistant
            ? "border border-white/[0.06] bg-white/[0.02] text-foreground"
            : "bg-primary/15 text-foreground ring-1 ring-primary/20"
        )}
      >
        {isAssistant ? (
          <div className="prose prose-invert prose-sm max-w-none
            prose-p:my-1 prose-p:leading-relaxed
            prose-headings:text-foreground prose-headings:font-semibold
            prose-code:bg-white/[0.08] prose-code:text-primary prose-code:rounded prose-code:px-1 prose-code:py-0.5 prose-code:text-[12px] prose-code:font-mono
            prose-pre:bg-white/[0.05] prose-pre:border prose-pre:border-white/[0.08] prose-pre:rounded-lg
            prose-a:text-primary prose-a:no-underline hover:prose-a:underline
            prose-li:my-0.5
            prose-blockquote:border-l-primary/40 prose-blockquote:text-muted-foreground
            prose-strong:text-foreground prose-strong:font-semibold
            prose-table:text-[12px] prose-th:text-foreground
          ">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content || " "}
            </ReactMarkdown>
            {message.isStreaming && message.content && (
              <span className="ml-0.5 inline-block h-3.5 w-0.5 animate-pulse bg-primary/70 align-middle" />
            )}
          </div>
        ) : (
          <p className="whitespace-pre-wrap">{message.content}</p>
        )}

        {/* Waiting animation (no content yet) */}
        {isAssistant && message.isStreaming && !message.content && (
          <div className="flex items-center gap-1 py-0.5">
            <span className="size-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:0ms]" />
            <span className="size-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:150ms]" />
            <span className="size-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:300ms]" />
          </div>
        )}
      </div>
    </div>
  );
}
