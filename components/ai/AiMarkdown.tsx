"use client";

import React, { useMemo } from "react";
import type { Source } from "@/lib/api/ai.api";

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderSafeMarkdown(text: string, validSourceIds: Set<string>): string {
  if (!text) return "";
  const codeBlocks: string[] = [];

  // 1. Isolate fenced code blocks
  let processed = text.replace(/```(?:[a-zA-Z0-9_-]*\n)?([\s\S]*?)```/g, (_, code: string) => {
    const id = `___CODE_BLOCK_${codeBlocks.length}___`;
    codeBlocks.push(
      `<pre class="my-2.5 p-3 rounded-xl bg-zinc-900 text-zinc-100 font-mono text-[12px] leading-relaxed overflow-x-auto shadow-inner border border-zinc-800"><code>${escapeHtml(code.trimEnd())}</code></pre>`
    );
    return id;
  });

  // 2. Escape ALL HTML outside code blocks (XSS defense)
  processed = escapeHtml(processed);

  // 3. Inline code protection (so markdown/citations inside `code` aren't altered)
  const inlineCodes: string[] = [];
  processed = processed.replace(/`([^`]+)`/g, (_, code: string) => {
    const id = `___INLINE_CODE_${inlineCodes.length}___`;
    inlineCodes.push(
      `<code class="bg-brand-50 dark:bg-brand-950/80 text-brand-800 dark:text-brand-300 font-mono text-[12px] px-1.5 py-0.5 rounded-md border border-brand-200 dark:border-brand-800">${code}</code>`
    );
    return id;
  });

  // 4. Headings, bold, italic
  processed = processed
    .replace(
      /^### (.*)$/gim,
      '<h4 class="font-semibold text-foreground text-sm mt-3.5 mb-1.5">$1</h4>'
    )
    .replace(
      /^## (.*)$/gim,
      '<h3 class="font-bold text-foreground text-base mt-4 mb-2 pb-1 border-b border-border/40">$1</h3>'
    )
    .replace(
      /^# (.*)$/gim,
      '<h2 class="font-bold text-foreground text-lg mt-4 mb-2.5">$1</h2>'
    )
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-foreground">$1</strong>')
    .replace(/\*([^*\n]+)\*/g, '<em class="italic">$1</em>');

  // 5. Inline citation markers [S1], [S2], [S1, S2] -> clickable in-place buttons (NO navigation)
  processed = processed.replace(
    /\[((?:S\d+)(?:\s*,\s*S\d+)*)\]/gi,
    (_match, inner: string) => {
      const tokens = inner
        .split(",")
        .map((t) => t.trim().toUpperCase())
        .filter(Boolean);

      const pills = tokens
        .filter((token) => validSourceIds.has(token))
        .map(
          (token) =>
            `<button type="button" data-cite-id="${token}" class="inline-flex items-center justify-center align-baseline mx-0.5 px-1.5 py-0 rounded-md text-[10px] font-mono font-semibold bg-brand-500/12 text-brand-700 dark:text-brand-300 border border-brand-500/30 hover:bg-brand-500/25 hover:border-brand-500/60 transition-colors cursor-pointer leading-4" title="Preview source ${token}">${token}</button>`
        );

      return pills.join("");
    }
  );

  // 6. Group consecutive unordered and ordered list items cleanly without stray <br/>
  const lines = processed.split(/\r?\n/);
  const out: string[] = [];
  let inUl = false;
  let inOl = false;

  const closeLists = () => {
    if (inUl) {
      out.push("</ul>");
      inUl = false;
    }
    if (inOl) {
      out.push("</ol>");
      inOl = false;
    }
  };

  for (const line of lines) {
    const ulMatch = line.match(/^[-*•]\s+(.*)$/);
    const olMatch = line.match(/^\d+\.\s+(.*)$/);

    if (ulMatch) {
      if (inOl) {
        out.push("</ol>");
        inOl = false;
      }
      if (!inUl) {
        out.push('<ul class="my-1.5 space-y-0.5 pl-4 list-disc">');
        inUl = true;
      }
      out.push(`<li class="text-[13px] leading-relaxed">${ulMatch[1]}</li>`);
      continue;
    }

    if (olMatch) {
      if (inUl) {
        out.push("</ul>");
        inUl = false;
      }
      if (!inOl) {
        out.push('<ol class="my-1.5 space-y-0.5 pl-4 list-decimal">');
        inOl = true;
      }
      out.push(`<li class="text-[13px] leading-relaxed">${olMatch[1]}</li>`);
      continue;
    }

    closeLists();

    if (line.trim() === "") {
      out.push('<div class="h-1.5"></div>');
    } else if (
      line.startsWith("<h2") ||
      line.startsWith("<h3") ||
      line.startsWith("<h4") ||
      line.startsWith("___CODE_BLOCK_")
    ) {
      out.push(line);
    } else {
      out.push(`<p class="text-[13px] leading-relaxed">${line}</p>`);
    }
  }
  closeLists();

  processed = out.join("");

  // 7. Restore inline codes and fenced code blocks
  inlineCodes.forEach((code, i) => {
    processed = processed.replace(`___INLINE_CODE_${i}___`, code);
  });
  codeBlocks.forEach((block, i) => {
    processed = processed.replace(`___CODE_BLOCK_${i}___`, block);
  });

  return processed;
}

interface AiMarkdownProps {
  content: string;
  sources?: Source[];
  onSelectSource?: (source: Source) => void;
  className?: string;
}

export function AiMarkdown({
  content,
  sources,
  onSelectSource,
  className = "",
}: AiMarkdownProps) {
  const sourceMap = useMemo(() => {
    const map = new Map<string, Source>();
    for (const src of sources || []) {
      if (src?.id) {
        map.set(src.id.toUpperCase(), src);
      }
    }
    return map;
  }, [sources]);

  const html = useMemo(() => {
    const validIds = new Set<string>(sourceMap.keys());
    return renderSafeMarkdown(content, validIds);
  }, [content, sourceMap]);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!onSelectSource) return;
    const target = (e.target as HTMLElement).closest("[data-cite-id]");
    if (!target) return;
    const citeId = target.getAttribute("data-cite-id")?.toUpperCase();
    if (!citeId) return;
    const source = sourceMap.get(citeId);
    if (source) {
      e.preventDefault();
      e.stopPropagation();
      onSelectSource(source);
    }
  };

  return (
    <div
      className={`prose-chat space-y-1 [&_strong]:text-foreground ${className}`}
      onClick={handleClick}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
