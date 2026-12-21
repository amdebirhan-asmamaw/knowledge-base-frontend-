"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useAiChat } from "@/hooks/queries";
import type { ChatMessage, Source } from "@/lib/api/ai.api";
import { AiMarkdown } from "@/components/ai/AiMarkdown";
import { SourcePills, CitationPreviewPanel } from "@/components/ai/CitationPreview";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  Send,
  Square,
  RotateCcw,
  FileSpreadsheet,
  ShieldCheck,
  ClipboardList,
<<<<<<< Updated upstream
  Lightbulb,
=======
  CalendarCheck,
  Lightbulb,
  Building2,
>>>>>>> Stashed changes
  Copy,
  Check,
  Bot,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { appConfig } from "@/config/app.config";

// ─── Custom Global Event Helper ───────────────────────────────────────────────

/**
 * Dispatch event to open the AI Assistant from anywhere in the app
 * (e.g. Navigation bar, quick links, error screens).
 */
export function openAiAssistant(initialPrompt?: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("open-ai-assistant", {
        detail: { prompt: initialPrompt },
      })
    );
  }
}

// ─── Copy Button ──────────────────────────────────────────────────────────────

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
      className="p-1 rounded-md text-muted-foreground/60 hover:text-foreground hover:bg-muted/80 transition-colors"
      title="Copy response"
      aria-label="Copy response"
    >
      {copied ? (
        <Check className="w-3.5 h-3.5 text-brand-accent" />
      ) : (
        <Copy className="w-3.5 h-3.5" />
      )}
    </button>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function FloatingAiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [activeSource, setActiveSource] = useState<Source | null>(null);
  const { data: session } = useSession();

  const {
    messages,
    sourcesMap,
    isStreaming,
    error,
    activeModel,
    send,
    cancel,
    reset,
  } = useAiChat();

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new messages or streaming chunks
  useEffect(() => {
    if (isOpen && !activeSource) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isStreaming, isOpen, activeSource]);

  // Global Keyboard Shortcut: Ctrl+J / Cmd+J toggles modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Listen for open-ai-assistant custom event
  useEffect(() => {
    const handleOpenEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ prompt?: string }>;
      setIsOpen(true);
      setActiveSource(null);
      if (customEvent.detail?.prompt) {
        setInput(customEvent.detail.prompt);
        setTimeout(() => {
          textareaRef.current?.focus();
        }, 100);
      }
    };
    window.addEventListener("open-ai-assistant", handleOpenEvent);
    return () => window.removeEventListener("open-ai-assistant", handleOpenEvent);
  }, []);

  // Focus textarea when modal opens
  useEffect(() => {
    if (isOpen && !activeSource) {
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 150);
    }
  }, [isOpen, activeSource]);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      setActiveSource(null);
    }
  };

  const handleSend = useCallback(
    (textToSend?: string) => {
      const text = (textToSend ?? input).trim();
      if (!text || isStreaming) return;
      setActiveSource(null);
      setInput("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
      void send(text);
    },
    [input, isStreaming, send]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
  };

  const handleReset = () => {
    reset();
    setActiveSource(null);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.focus();
    }
  };

  const userRole = session?.user?.role?.name || "Staff";
  const userInitial = session?.user?.name?.[0]?.toUpperCase() || "U";

  const lastMsg = messages[messages.length - 1];
  const awaitingFirstToken =
    isStreaming &&
    (!lastMsg || lastMsg.role !== "assistant" || lastMsg.content === "");

  // Preset starter suggestions
  const starters = [
    {
      title: "Latest Reports & Files",
      prompt: "Summarize the key updates in recent reports, including any findings in the attached files.",
      icon: FileSpreadsheet,
    },
    {
      title: "Active Company Policies",
      prompt: "What policies are currently active and require employee review or compliance?",
      icon: ShieldCheck,
    },
    {
      title: "Survey Feedback & Ratings",
      prompt: "What surveys are currently open, and what are the average ratings and feedback trends?",
      icon: ClipboardList,
    },
    {
      title: "Team Initiatives & Ideas",
      prompt: "Summarize active team initiatives, proposals, and their current evaluation status.",
      icon: Lightbulb,
    },
  ];

  return (
    <>
      {/* ─── Floating Trigger Button (Bottom-Right) ───────────────────── */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open AI Assistant (Ctrl+J)"
          title="Open AI Assistant (Ctrl+J)"
          className="fixed bottom-6 right-6 z-40 group flex items-center gap-2.5 px-4 py-3 rounded-full shadow-xl bg-gradient-to-r from-brand-600 via-brand-700 to-brand-800 hover:from-brand-500 hover:to-brand-700 text-white shadow-brand-950/25 hover:shadow-brand-950/35 hover:scale-[1.03] active:scale-[0.98] transition-all duration-200 border border-brand-400/30"
        >
          <div className="relative">
            <Sparkles className="w-5 h-5 text-brand-accent transition-transform duration-200 group-hover:rotate-12" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-brand-accent rounded-full border-2 border-brand-950 animate-pulse" />
          </div>
          <span className="text-sm font-semibold tracking-wide">Ask AI</span>
          <kbd className="hidden sm:inline-flex items-center text-[10px] bg-black/25 text-white/90 px-1.5 py-0.5 rounded font-mono font-medium">
            Ctrl+J
          </kbd>
        </button>
      )}

      {/* ─── Modal Dialog (Explicitly Dialog, Not Drawer/Sheet) ────────── */}
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent
          showCloseButton={!activeSource}
          className="sm:max-w-3xl md:max-w-4xl w-[96vw] h-[680px] max-h-[88vh] p-0 flex flex-col gap-0 rounded-2xl overflow-hidden border border-border/80 shadow-2xl bg-background"
        >
          {/* ─── In-Place Citation Preview Overlay ─────────────────── */}
          {activeSource && (
            <CitationPreviewPanel
              source={activeSource}
              onClose={() => setActiveSource(null)}
              onAskAbout={(prompt) => handleSend(prompt)}
            />
          )}

          {/* ─── Header ────────────────────────────────────────────── */}
          <DialogHeader className="px-5 py-3.5 border-b border-border/70 bg-secondary/30 shrink-0 flex flex-row items-center justify-between text-left">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center text-white shadow-md shadow-brand-950/20">
                <Sparkles className="w-4.5 h-4.5 text-brand-accent" />
              </div>
              <div>
                <DialogTitle className="text-sm sm:text-base font-bold flex items-center gap-2 text-foreground">
                  <span>{appConfig.ai.assistantName}</span>
                  {activeModel && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-medium bg-brand-accent/15 text-brand-800 dark:text-brand-200 border border-brand-accent/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-pulse" />
                      {activeModel}
                    </span>
                  )}
                </DialogTitle>
                <DialogDescription className="text-[11px] text-muted-foreground mt-0.5">
                  Scoped intelligence • Role:{" "}
                  <strong className="text-foreground capitalize">{userRole}</strong> •
                  In-place verified citations
                </DialogDescription>
              </div>
            </div>

            <div className="flex items-center gap-1.5 pr-8">
              {messages.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleReset}
                  className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-secondary gap-1.5"
                  title="Start a new conversation"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">New Chat</span>
                </Button>
              )}
            </div>
          </DialogHeader>

          {/* ─── Scrollable Message Area ───────────────────────────── */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5 bg-background/50">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col justify-center items-center text-center max-w-xl mx-auto py-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500/15 to-brand-accent/10 border border-brand-500/20 flex items-center justify-center text-brand-600 dark:text-brand-300 mb-4 shadow-inner">
                  <Sparkles className="w-7 h-7 text-brand-600 dark:text-brand-300" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-foreground">
                  How can I assist your work today?
                </h3>
                <p className="text-xs text-muted-foreground mt-1.5 mb-6 max-w-md leading-relaxed">
                  I analyze live database records, parse full text within report
                  attachments (PDF, DOCX, CSV), check active policies, and summarize
                  survey results according to your verified permissions.
                </p>

                {/* Capability starter chips */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full text-left">
                  {starters.map((st, i) => {
                    const Icon = st.icon;
                    return (
                      <button
                        type="button"
                        key={i}
                        onClick={() => handleSend(st.prompt)}
                        className="group flex flex-col p-3 rounded-xl border border-border/70 bg-card hover:bg-secondary/50 hover:border-brand-500/40 transition-all text-left shadow-xs hover:shadow-sm"
                      >
                        <div className="flex items-center gap-2 text-xs font-semibold text-foreground group-hover:text-brand-600 dark:group-hover:text-brand-300">
                          <Icon className="w-3.5 h-3.5 text-brand-500" />
                          <span>{st.title}</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground line-clamp-2 mt-1 leading-snug">
                          {st.prompt}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              messages.map((msg: ChatMessage, idx: number) => {
                const isUser = msg.role === "user";
                const isAssistant = msg.role === "assistant";
                const sources = isAssistant ? sourcesMap[idx] : undefined;
                const isLatestStreaming =
                  isStreaming &&
                  isAssistant &&
                  idx === messages.length - 1;

                // Hide the empty assistant placeholder while awaiting first token
                if (isAssistant && !msg.content) {
                  return null;
                }

                return (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 ${
                      isUser ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    {/* Avatar */}
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold ${
                        isUser
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "bg-brand-600 text-white shadow-xs"
                      }`}
                    >
                      {isUser ? userInitial : <Bot className="w-4 h-4" />}
                    </div>

                    {/* Bubble */}
                    <div
                      className={`max-w-[85%] sm:max-w-[80%] flex flex-col ${
                        isUser ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`rounded-2xl px-4 py-3 text-[13px] leading-relaxed shadow-xs relative group ${
                          isUser
                            ? "bg-primary text-primary-foreground rounded-tr-xs"
                            : "bg-card border border-border/70 text-card-foreground rounded-tl-xs"
                        }`}
                      >
                        {isUser ? (
                          <div className="whitespace-pre-wrap">{msg.content}</div>
                        ) : (
                          <>
                            <AiMarkdown
                              content={msg.content}
                              sources={sources}
                              onSelectSource={setActiveSource}
                            />
                            {/* Blinking cursor while streaming token */}
                            {isLatestStreaming && (
                              <span className="inline-block w-1.5 h-3.5 ml-1 bg-brand-accent animate-pulse align-middle" />
                            )}
                            {/* Action row */}
                            {msg.content && !isLatestStreaming && (
                              <div className="flex justify-end mt-1.5 -mb-1 -mr-1">
                                <CopyButton text={msg.content} />
                              </div>
                            )}
                          </>
                        )}
                      </div>

                      {/* Verified Source Citations — In-place preview only */}
                      {isAssistant && sources && sources.length > 0 && (
                        <SourcePills
                          sources={sources}
                          onSelectSource={setActiveSource}
                        />
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {/* Awaiting initial stream token */}
            {awaitingFirstToken && (
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-brand-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-card border border-border/70 rounded-2xl rounded-tl-xs px-4 py-3 shadow-xs">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="inline-flex gap-1">
                      <span className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-bounce" />
                    </span>
                    <span>Retrieving scoped context & verifying citations…</span>
                  </div>
                </div>
              </div>
            )}

            {/* Error display */}
            {error && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold">Unable to process request</p>
                  <p className="mt-0.5 text-muted-foreground">{error}</p>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* ─── Footer / Input Bar ─────────────────────────────────── */}
          <div className="p-3 sm:p-4 border-t border-border/70 bg-secondary/20 shrink-0">
            <div className="flex gap-2 items-end bg-background rounded-xl border border-border/80 shadow-xs px-3 py-2 focus-within:border-brand-500/50 focus-within:ring-2 focus-within:ring-brand-500/10 transition-all">
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder={appConfig.ai.placeholder}
                disabled={isStreaming}
                className="flex-1 bg-transparent text-sm resize-none outline-none text-foreground placeholder:text-muted-foreground/60 disabled:opacity-50 min-h-[26px] max-h-[140px] py-1 leading-relaxed"
              />

              {isStreaming ? (
                <Button
                  type="button"
                  size="icon"
                  variant="destructive"
                  onClick={cancel}
                  className="w-8 h-8 shrink-0 rounded-lg shadow-xs"
                  title="Stop generating"
                >
                  <Square className="w-3.5 h-3.5" />
                </Button>
              ) : (
                <Button
                  type="button"
                  size="icon"
                  disabled={!input.trim()}
                  onClick={() => handleSend()}
                  className="w-8 h-8 shrink-0 rounded-lg bg-brand-600 hover:bg-brand-700 text-white shadow-xs disabled:opacity-40 transition-all"
                  title="Send message (Enter)"
                >
                  <Send className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>

            <div className="flex items-center justify-between mt-2 px-1 text-[10px] text-muted-foreground/70">
              <span className="hidden sm:inline">
                Press <kbd className="font-mono">Enter</kbd> to send,{" "}
                <kbd className="font-mono">Shift+Enter</kbd> for line break
              </span>
              <span className="ml-auto inline-flex items-center gap-1 text-brand-700 dark:text-brand-300">
                <CheckCircle2 className="w-3 h-3 text-brand-accent" />
                Zero data leakage • Verified in-place citations
              </span>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
