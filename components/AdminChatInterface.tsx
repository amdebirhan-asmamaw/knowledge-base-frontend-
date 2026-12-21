"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { ChatMessage, Source } from "@/lib/api/ai.api";
import { useAiChat } from "@/hooks/queries";
import { useAuth } from "@/hooks/use-auth";
import { AiMarkdown } from "@/components/ai/AiMarkdown";
import { SourcePills, CitationPreviewPanel } from "@/components/ai/CitationPreview";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  Send,
  Square,
  AlertCircle,
  RotateCcw,
  User,
  Bot,
  Users,
  BookOpen,
  Copy,
  Check,
  ScrollText,
  BarChart3,
} from "lucide-react";

// ─── Copy button ──────────────────────────────────────────────────────────────

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="opacity-0 group-hover/msg:opacity-100 transition-all duration-200 p-1.5 rounded-lg hover:bg-violet-50 text-muted-foreground hover:text-violet-600"
      title="Copy message"
    >
      {copied ? (
        <Check className="w-3 h-3 text-emerald-500" />
      ) : (
        <Copy className="w-3 h-3" />
      )}
    </button>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2.5">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-100 to-violet-50 flex items-center justify-center shrink-0 ring-1 ring-violet-200/60">
        <Bot className="w-4 h-4 text-violet-600" />
      </div>
      <div className="bg-white border border-border/60 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
        <div className="flex gap-1.5 items-center h-4">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-2 h-2 bg-violet-400/50 rounded-full animate-bounce"
              style={{ animationDelay: `${i * 150}ms`, animationDuration: "0.8s" }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function MessageBubble({
  msg,
  sources,
  onSelectSource,
}: {
  msg: ChatMessage;
  sources?: Source[];
  onSelectSource: (source: Source) => void;
}) {
  const isUser = msg.role === "user";
  return (
    <div
      className={`group/msg flex items-start gap-2.5 ${isUser ? "flex-row-reverse" : ""}`}
    >
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
          isUser
            ? "bg-gradient-to-br from-violet-600 to-violet-500 text-white shadow-sm shadow-violet-500/20"
            : "bg-gradient-to-br from-violet-100 to-violet-50 ring-1 ring-violet-200/60"
        }`}
      >
        {isUser ? (
          <User className="w-4 h-4" />
        ) : (
          <Bot className="w-4 h-4 text-violet-600" />
        )}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[78%] ${isUser ? "items-end" : "items-start"} flex flex-col`}
      >
        <div
          className={`px-4 py-3 text-[13px] leading-relaxed ${
            isUser
              ? "bg-gradient-to-br from-violet-600 to-violet-500 text-white rounded-2xl rounded-tr-sm shadow-sm shadow-violet-500/15"
              : "bg-white border border-border/60 text-foreground rounded-2xl rounded-tl-sm shadow-sm"
          }`}
        >
          {isUser ? (
            <span className="whitespace-pre-wrap">{msg.content}</span>
          ) : (
            <>
              <AiMarkdown
                content={msg.content}
                sources={sources}
                onSelectSource={onSelectSource}
              />
              <div className="flex justify-end mt-1 -mb-1 -mr-1">
                <CopyButton text={msg.content} />
              </div>
            </>
          )}
        </div>
        {!isUser && sources && sources.length > 0 && (
          <SourcePills sources={sources} onSelectSource={onSelectSource} />
        )}
      </div>
    </div>
  );
}

// ─── Suggestion categories ────────────────────────────────────────────────────

const SUGGESTION_GROUPS = [
  {
    label: "Knowledge Base",
    icon: BookOpen,
    color: "text-blue-600 bg-blue-50",
    items: [
      "What are the company's core HR procedures?",
      "List all documents under the Procedures category",
    ],
  },
  {
    label: "Client Intelligence",
    icon: Users,
    color: "text-violet-600 bg-violet-50",
    items: [
      "Summarise all client profiles and their key preferences",
      "Which clients have negative observations?",
    ],
  },
  {
    label: "Reports & Policies",
    icon: BarChart3,
    color: "text-emerald-600 bg-emerald-50",
    items: [
      "Summarise the promotion and transfer policy",
      "Show me this week's report summaries",
    ],
  },
];

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4 pb-6">
      {/* Animated icon */}
      <div className="relative mb-5">
        <div className="absolute inset-0 w-16 h-16 rounded-2xl bg-violet-400/15 blur-xl animate-pulse" />
        <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-100 to-violet-50 border border-violet-200/60 flex items-center justify-center shadow-sm">
          <Sparkles className="w-7 h-7 text-violet-600" />
        </div>
      </div>

      <h2 className="text-base font-bold text-foreground mb-1 tracking-tight">
        Internal AI Assistant
      </h2>
      <p className="text-xs text-muted-foreground mb-1 max-w-[260px] leading-relaxed">
        Scoped access to documents, FAQs, client profiles, observations, and
        reports based on your permissions.
      </p>

      {/* Scope badges */}
      <div className="flex items-center gap-2 text-[10px] text-muted-foreground/70 mb-5">
        <span className="flex items-center gap-1 bg-secondary/80 px-2 py-0.5 rounded-full">
          <BookOpen className="w-2.5 h-2.5" /> Docs
        </span>
        <span className="flex items-center gap-1 bg-secondary/80 px-2 py-0.5 rounded-full">
          <Users className="w-2.5 h-2.5" /> Clients
        </span>
        <span className="flex items-center gap-1 bg-secondary/80 px-2 py-0.5 rounded-full">
          <ScrollText className="w-2.5 h-2.5" /> Policies
        </span>
        <span className="flex items-center gap-1 bg-secondary/80 px-2 py-0.5 rounded-full">
          <BarChart3 className="w-2.5 h-2.5" /> Reports
        </span>
      </div>

      {/* Suggestion groups */}
      <div className="w-full max-w-sm space-y-3">
        {SUGGESTION_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="flex items-center gap-1.5 mb-1.5 px-1">
              <div className={`p-1 rounded-md ${group.color}`}>
                <group.icon className="w-3 h-3" />
              </div>
              <span className="text-[11px] font-medium text-muted-foreground">
                {group.label}
              </span>
            </div>
            <div className="space-y-1">
              {group.items.map((s) => (
                <button
                  type="button"
                  key={s}
                  className="w-full text-left text-xs px-3 py-2 rounded-lg border border-border/80 bg-white hover:border-violet-300 hover:bg-violet-50/50 hover:text-violet-700 transition-all text-muted-foreground shadow-sm"
                  onClick={() => {
                    const event = new CustomEvent("admin-ai-suggestion", {
                      detail: s,
                    });
                    window.dispatchEvent(event);
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <p className="text-[10px] text-muted-foreground/40 mt-5">
        Scoped to your permissions • Verified in-place citations
      </p>
    </div>
  );
}

// ─── Main admin chat interface ────────────────────────────────────────────────

export function AdminChatInterface({
  initialMessage = "",
}: {
  initialMessage?: string;
}) {
  const { roleName } = useAuth();
  const {
    messages,
    sourcesMap,
    isStreaming,
    error,
    activeModel,
    send: sendMessage,
    cancel,
    reset: resetChat,
  } = useAiChat();
  const [input, setInput] = useState("");
  const [activeSource, setActiveSource] = useState<Source | null>(null);
  const sentInitial = useRef(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const send = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isStreaming) return;
      setActiveSource(null);
      setInput("");
      if (textareaRef.current) textareaRef.current.style.height = "auto";
      void sendMessage(trimmed);
    },
    [isStreaming, sendMessage]
  );

  // Auto-send the prefilled message once on mount
  useEffect(() => {
    if (initialMessage && !sentInitial.current) {
      sentInitial.current = true;
      send(initialMessage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMessage]);

  useEffect(() => {
    if (!activeSource) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isStreaming, activeSource]);

  useEffect(() => {
    const handler = (e: Event) => {
      setInput((e as CustomEvent<string>).detail);
      textareaRef.current?.focus();
    };
    window.addEventListener("admin-ai-suggestion", handler);
    return () => window.removeEventListener("admin-ai-suggestion", handler);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
  };

  const reset = () => {
    resetChat();
    setActiveSource(null);
    setInput("");
  };

  const messageCount = messages.filter((m) => m.role === "user").length;
  const lastMsg = messages[messages.length - 1];
  const awaitingFirstToken =
    isStreaming &&
    (!lastMsg || lastMsg.role !== "assistant" || lastMsg.content === "");

  return (
    <div className="relative flex flex-col h-full bg-background overflow-hidden">
      {/* In-Place Citation Preview Overlay */}
      {activeSource && (
        <CitationPreviewPanel
          source={activeSource}
          onClose={() => setActiveSource(null)}
          onAskAbout={(prompt) => send(prompt)}
        />
      )}

      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/60 shrink-0 bg-white/60 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-gradient-to-br from-violet-100 to-violet-50 ring-1 ring-violet-200/40">
            <Sparkles className="w-3.5 h-3.5 text-violet-600" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-foreground leading-tight flex items-center gap-2">
              AI Assistant
              {activeModel && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 border border-violet-200">
                  {activeModel}
                </span>
              )}
            </span>
            <span className="text-[10px] text-violet-600/80 font-medium leading-tight capitalize">
              {roleName || "Staff"} · Scoped by Permissions
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {messageCount > 0 && (
            <span className="text-[10px] text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
              {messageCount} {messageCount === 1 ? "msg" : "msgs"}
            </span>
          )}
          {messages.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={reset}
              className="gap-1 text-muted-foreground h-7 text-xs px-2"
            >
              <RotateCcw className="w-3 h-3" />
              New
            </Button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto min-h-0">
        <div className="max-w-lg mx-auto px-4 py-5 space-y-4">
          {messages.length === 0 ? (
            <EmptyState />
          ) : (
            messages.map((msg, idx) => {
              if (msg.role === "assistant" && msg.content === "") return null;
              return (
                <MessageBubble
                  key={idx}
                  msg={msg}
                  sources={
                    msg.role === "assistant" ? sourcesMap[idx] : undefined
                  }
                  onSelectSource={setActiveSource}
                />
              );
            })
          )}
          {awaitingFirstToken && <TypingIndicator />}
          {error && (
            <div className="flex items-start gap-2 text-sm text-red-600 bg-red-50/80 border border-red-200/60 rounded-xl px-4 py-3 shadow-sm">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-xs mb-0.5">
                  Something went wrong
                </p>
                <p className="text-xs text-red-500">{error}</p>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <div className="px-4 pb-3 pt-2 border-t border-border/60 shrink-0 bg-white/60 backdrop-blur-sm">
        <div className="max-w-lg mx-auto">
          <div className="flex gap-2 items-end bg-white rounded-xl border border-border shadow-sm px-3 py-2 focus-within:border-violet-400/50 focus-within:ring-2 focus-within:ring-violet-400/10 transition-all">
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder="Ask about clients, documents, policies…"
              disabled={isStreaming}
              className="flex-1 bg-transparent text-sm resize-none outline-none text-foreground placeholder:text-muted-foreground/60 disabled:opacity-50 min-h-[28px] max-h-[160px] py-1.5 leading-relaxed"
            />
            {isStreaming ? (
              <button
                type="button"
                onClick={cancel}
                className="w-8 h-8 shrink-0 rounded-lg bg-destructive hover:bg-destructive/90 flex items-center justify-center transition-all shadow-sm"
                title="Stop generating"
              >
                <Square className="w-3.5 h-3.5 text-white" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!input.trim()}
                onClick={() => send(input)}
                className="w-8 h-8 shrink-0 rounded-lg bg-gradient-to-br from-violet-600 to-violet-500 hover:from-violet-700 hover:to-violet-600 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-all shadow-sm shadow-violet-500/20 disabled:shadow-none"
              >
                <Send className="w-3.5 h-3.5 text-white" />
              </button>
            )}
          </div>
          <p className="text-[10px] text-muted-foreground/40 text-center mt-2">
            ↵ Send · ⇧↵ New line · Click any citation to preview in place
          </p>
        </div>
      </div>
    </div>
  );
}
