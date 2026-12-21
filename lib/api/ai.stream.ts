import { getSession } from "next-auth/react";
import type { ChatMessage, Source } from "./ai.api";
import { API_BASE_URL } from "@/config/app.config";

const API_BASE = API_BASE_URL;

export type StreamEvent =
  | { type: "meta"; meta?: unknown }
  | { type: "sources"; sources: Source[]; meta?: unknown }
  | { type: "delta"; text: string }
  | { type: "done"; reply: string; sources?: Source[] }
  | { type: "error"; message: string };

function parseFrame(frame: string): StreamEvent | null {
  const dataLines = frame
    .split("\n")
    .filter((l) => l.startsWith("data:"))
    .map((l) => l.slice(5).trim());
  if (dataLines.length === 0) return null;
  const payload = dataLines.join("\n");
  if (!payload) return null;
  try {
    return JSON.parse(payload) as StreamEvent;
  } catch {
    return null;
  }
}

/**
 * Stream an AI chat response via SSE.
 *
 * We use `fetch` rather than the native EventSource because EventSource cannot
 * attach the NextAuth bearer token. The backend writes `data: {json}\n\n` frames.
 */
export async function* streamChatMessage(
  message: string,
  history: ChatMessage[],
  signal?: AbortSignal
): AsyncGenerator<StreamEvent> {
  const session = await getSession();
  const res = await fetch(`${API_BASE}/ai/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(session?.accessToken
        ? { Authorization: `Bearer ${session.accessToken}` }
        : {}),
    },
    body: JSON.stringify({ message, history }),
    signal,
  });

  if (!res.ok || !res.body) {
    if (res.status === 401) {
      yield {
        type: "error",
        message: "Your session has expired. Please sign in again.",
      };
      return;
    }

    let msg = "AI service is unavailable. Please try again.";
    try {
      const json = await res.json();
      msg = json.message ?? msg;
    } catch {
      /* non-JSON error body — keep default */
    }
    yield { type: "error", message: msg };
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      buffer += decoder.decode();
      break;
    }
    buffer += decoder.decode(value, { stream: true });
    buffer = buffer.replace(/\r\n/g, "\n");

    // SSE frames are separated by a blank line.
    let sep: number;
    while ((sep = buffer.indexOf("\n\n")) !== -1) {
      const frame = buffer.slice(0, sep);
      buffer = buffer.slice(sep + 2);
      const parsed = parseFrame(frame);
      if (parsed) yield parsed;
    }
  }

  // Flush any trailing frame left in buffer when the stream closes without a blank line.
  const trailing = buffer.replace(/\r\n/g, "\n").trim();
  if (trailing) {
    const parsed = parseFrame(trailing);
    if (parsed) yield parsed;
  }
}
