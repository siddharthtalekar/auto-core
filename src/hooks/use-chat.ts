"use client";

import { useState, useCallback, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
}

export type ChatHub = "Study" | "Developer" | "Business";

interface UseChatOptions {
  hub?: ChatHub;
  model?: string;
}

export function useChat({ hub = "Study", model = "llama3.1:8b" }: UseChatOptions = {}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const queryClient = useQueryClient();

  const sendMessage = useCallback(
    async (userContent: string, attachedContext?: string) => {
      if (!userContent.trim() || isStreaming) return;

      const fullContent = attachedContext
        ? `${userContent}\n\n---\n**Context:**\n${attachedContext}`
        : userContent;

      const userMsg: ChatMessage = {
        id: Date.now().toString(),
        role: "user",
        content: fullContent,
      };

      const assistantMsgId = (Date.now() + 1).toString();
      const assistantMsg: ChatMessage = {
        id: assistantMsgId,
        role: "assistant",
        content: "",
        isStreaming: true,
      };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setIsStreaming(true);

      // Build the messages array for the API
      const allMessages = [
        ...messages.map((m) => ({ role: m.role, content: m.content })),
        { role: "user" as const, content: fullContent },
      ];

      abortControllerRef.current = new AbortController();

      try {
        const response = await fetch("/api/v1/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: allMessages,
            model,
            hub,
            conversation_id: conversationId,
          }),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) throw new Error(`API error: ${response.status}`);

        const reader = response.body?.getReader();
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
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMsgId
                      ? { ...m, content: m.content + data.content }
                      : m
                  )
                );
              }
              if (data.done && data.conversation_id) {
                setConversationId(data.conversation_id);
              }
              if (data.tool_event) {
                if (data.tool_event === "task_created") {
                  queryClient.invalidateQueries({ queryKey: ["tasks"] });
                } else if (data.tool_event === "note_created") {
                  queryClient.invalidateQueries({ queryKey: ["notes"] });
                }
              }
              if (data.error) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMsgId
                      ? { ...m, content: `⚠️ Error: ${data.error}`, isStreaming: false }
                      : m
                  )
                );
              }
            } catch {
              // skip malformed SSE lines
            }
          }
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") {
          // User stopped — mark complete
        } else {
          const errorMsg = err instanceof Error ? err.message : "Unknown error";
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    content: `⚠️ Could not reach the AI backend. Make sure Ollama is running and the backend server is started.\n\nError: ${errorMsg}`,
                  }
                : m
            )
          );
        }
      } finally {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId ? { ...m, isStreaming: false } : m
          )
        );
        setIsStreaming(false);
        abortControllerRef.current = null;
      }
    },
    [messages, isStreaming, hub, model, conversationId]
  );

  const stop = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setConversationId(null);
  }, []);

  return {
    messages,
    isStreaming,
    conversationId,
    sendMessage,
    stop,
    clearMessages,
  };
}
