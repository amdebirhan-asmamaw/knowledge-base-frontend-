"use client";

import { useCallback, useReducer, useRef } from "react";
import type { ChatMessage, Source } from "@/lib/api/ai.api";
import { streamChatMessage } from "@/lib/api/ai.stream";

interface AiChatState {
  messages: ChatMessage[];
  sourcesMap: Record<number, Source[]>;
  isStreaming: boolean;
  error: string | null;
  activeModel: string | null;
}

type Action =
  | { type: "send"; content: string }
  | { type: "meta"; model?: string }
  | { type: "delta"; text: string }
  | { type: "sources"; index: number; sources: Source[]; model?: string }
  | { type: "done"; index: number; reply?: string; sources?: Source[] }
  | { type: "cancel" }
  | { type: "error"; message: string }
  | { type: "reset" };

const initialState: AiChatState = {
  messages: [],
  sourcesMap: {},
  isStreaming: false,
  error: null,
  activeModel: null,
};

function sanitizeOutgoingHistory(messages: ChatMessage[]): ChatMessage[] {
  const cleaned: ChatMessage[] = [];

  for (const m of messages) {
    const content = (m.content || "").trim().slice(0, 4000);
    if (!content) continue;
    if (cleaned.length === 0 && m.role !== "user") continue;

    const prev = cleaned[cleaned.length - 1];
    if (prev && prev.role === m.role) {
      prev.content = `${prev.content}\n\n${content}`.slice(0, 4000);
    } else {
      cleaned.push({ role: m.role, content });
    }
  }

  while (cleaned.length > 0 && cleaned[cleaned.length - 1].role === "user") {
    cleaned.pop();
  }

  let sliced = cleaned.slice(-16);
  while (sliced.length > 0 && sliced[0].role !== "user") {
    sliced = sliced.slice(1);
  }
  while (sliced.length > 0 && sliced[sliced.length - 1].role !== "assistant") {
    sliced = sliced.slice(0, -1);
  }

  return sliced;
}

function reducer(state: AiChatState, action: Action): AiChatState {
  switch (action.type) {
    case "send":
      return {
        ...state,
        error: null,
        isStreaming: true,
        // Append the user message AND an empty assistant placeholder we'll stream into.
        messages: [
          ...state.messages,
          { role: "user", content: action.content },
          { role: "assistant", content: "" },
        ],
      };
    case "meta":
      return {
        ...state,
        activeModel: action.model ?? state.activeModel,
      };
    case "delta": {
      const messages = state.messages.slice();
      const last = messages[messages.length - 1];
      if (last && last.role === "assistant") {
        messages[messages.length - 1] = {
          ...last,
          content: last.content + action.text,
        };
      }
      return { ...state, messages };
    }
    case "sources":
      return {
        ...state,
        sourcesMap: { ...state.sourcesMap, [action.index]: action.sources },
        activeModel: action.model ?? state.activeModel,
      };
    case "done": {
      const messages = state.messages.slice();
      const target = messages[action.index];
      if (target && target.role === "assistant" && typeof action.reply === "string") {
        messages[action.index] = { ...target, content: action.reply };
      }
      return {
        ...state,
        messages,
        sourcesMap: action.sources
          ? { ...state.sourcesMap, [action.index]: action.sources }
          : state.sourcesMap,
        isStreaming: false,
      };
    }
    case "cancel": {
      // Remove empty trailing assistant placeholder if cancelled before first token.
      const messages = state.messages.slice();
      const last = messages[messages.length - 1];
      if (last && last.role === "assistant" && last.content.trim() === "") {
        messages.pop();
      }
      return { ...state, messages, isStreaming: false };
    }
    case "error": {
      const messages = state.messages.slice();
      const last = messages[messages.length - 1];
      if (last && last.role === "assistant" && last.content.trim() === "") {
        messages.pop();
      }
      return { ...state, messages, isStreaming: false, error: action.message };
    }
    case "reset":
      return { ...initialState };
    default:
      return state;
  }
}

export function useAiChat() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const abortRef = useRef<AbortController | null>(null);
  const isStreamingRef = useRef(false);
  const messagesRef = useRef<ChatMessage[]>([]);
  messagesRef.current = state.messages;

  const send = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isStreamingRef.current) return;

    const history = sanitizeOutgoingHistory(messagesRef.current);
    const assistantIndex = messagesRef.current.length + 1;

    isStreamingRef.current = true;
    dispatch({ type: "send", content: trimmed });

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      for await (const event of streamChatMessage(
        trimmed,
        history,
        controller.signal
      )) {
        if (event.type === "meta") {
          const model = (event.meta as { model?: string } | undefined)?.model;
          dispatch({ type: "meta", model });
        } else if (event.type === "sources") {
          const model = (event.meta as { model?: string } | undefined)?.model;
          dispatch({
            type: "sources",
            index: assistantIndex,
            sources: event.sources,
            model,
          });
        } else if (event.type === "delta") {
          dispatch({ type: "delta", text: event.text });
        } else if (event.type === "done") {
          dispatch({
            type: "done",
            index: assistantIndex,
            reply: event.reply,
            sources: event.sources,
          });
          return;
        } else if (event.type === "error") {
          dispatch({ type: "error", message: event.message });
          return;
        }
      }
      dispatch({ type: "done", index: assistantIndex });
    } catch (err) {
      if (controller.signal.aborted) {
        dispatch({ type: "cancel" });
      } else {
        dispatch({
          type: "error",
          message:
            err instanceof Error
              ? err.message
              : "AI service is unavailable. Please try again.",
        });
      }
    } finally {
      abortRef.current = null;
      isStreamingRef.current = false;
    }
  }, []);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    isStreamingRef.current = false;
    dispatch({ type: "reset" });
  }, []);

  return {
    messages: state.messages,
    sourcesMap: state.sourcesMap,
    isStreaming: state.isStreaming,
    error: state.error,
    activeModel: state.activeModel,
    send,
    cancel,
    reset,
  };
}
