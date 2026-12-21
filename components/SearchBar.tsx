"use client";

import { Input } from "@/components/ui/input";
import { Search, FileText, FolderOpen, X, CornerDownLeft } from "lucide-react";
import { useState, useRef, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import type { CategoryNode } from "@/lib/api/documents.api";

interface SearchBarProps {
  onSearch?: (query: string) => void;
  value?: string;
  initialQuery?: string;
  large?: boolean;
  categories?: CategoryNode[];
  placeholder?: string;
}

interface SuggestionItem {
  type: "document" | "section" | "category";
  title: string;
  breadcrumb: string;
  slug: string;
  href: string;
}

export function SearchBar({
  onSearch,
  value,
  initialQuery = "",
  large = false,
  categories = [],
  placeholder,
}: SearchBarProps) {
  const [query, setQuery] = useState(value ?? initialQuery);
  const [isFocused, setIsFocused] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Keep controlled value in sync when parent clears or updates the query
  useEffect(() => {
    if (value !== undefined) {
      setQuery(value);
    }
  }, [value]);

  const allItems = useMemo<SuggestionItem[]>(() => {
    const items: SuggestionItem[] = [];
    for (const cat of categories) {
      items.push({
        type: "category",
        title: cat.name,
        breadcrumb: "Category",
        slug: cat.slug,
        href: `/?q=${encodeURIComponent(cat.name)}`,
      });
      for (const sec of cat.sections) {
        items.push({
          type: "section",
          title: sec.name,
          breadcrumb: cat.name,
          slug: `${cat.slug}/${sec.slug}`,
          href: `/?q=${encodeURIComponent(sec.name)}`,
        });
        for (const doc of sec.documents) {
          items.push({
            type: "document",
            title: doc.title,
            breadcrumb: `${cat.name} › ${sec.name}`,
            slug: doc.slug,
            href: `/documents/${cat.slug}/${sec.slug}/${doc.slug}`,
          });
        }
      }
    }
    return items;
  }, [categories]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || q.length < 2) return [];
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.breadcrumb.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [query, allItems]);

  const showDropdown = isFocused && suggestions.length > 0;

  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (
        activeTag === "input" ||
        activeTag === "textarea" ||
        (document.activeElement as HTMLElement | null)?.isContentEditable
      ) {
        return;
      }

      if (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    setSelectedIdx(-1);
  }, [suggestions]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = e.target.value;
    setQuery(nextValue);
    onSearch?.(nextValue);
  };

  const handleClear = () => {
    setQuery("");
    onSearch?.("");
    inputRef.current?.focus();
  };

  const handleSelect = (item: SuggestionItem) => {
    setIsFocused(false);
    if (item.type === "document") {
      router.push(item.href);
    } else {
      setQuery(item.title);
      onSearch?.(item.title);
      const el = document.getElementById("knowledge-domains");
      el?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown) {
      if (e.key === "Enter" && query.trim()) {
        const el = document.getElementById("knowledge-domains");
        el?.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIdx((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIdx((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === "Enter" && selectedIdx >= 0) {
      e.preventDefault();
      handleSelect(suggestions[selectedIdx]);
    } else if (e.key === "Escape") {
      setIsFocused(false);
    }
  };

  const iconForType = (type: SuggestionItem["type"]) => {
    switch (type) {
      case "document":
        return (
          <div className="w-7 h-7 rounded-lg bg-brand-50 dark:bg-brand-900/60 text-brand-700 dark:text-brand-300 border border-brand-200/70 dark:border-brand-800 flex items-center justify-center shrink-0">
            <FileText className="w-3.5 h-3.5" />
          </div>
        );
      case "section":
        return (
          <div className="w-7 h-7 rounded-lg bg-brand-100/70 dark:bg-brand-800/60 text-brand-800 dark:text-brand-200 border border-brand-200/70 dark:border-brand-700 flex items-center justify-center shrink-0">
            <FolderOpen className="w-3.5 h-3.5" />
          </div>
        );
      case "category":
        return (
          <div className="w-7 h-7 rounded-lg bg-brand-accent/25 text-brand-950 dark:text-brand-accent border border-brand-accent/40 flex items-center justify-center shrink-0">
            <FolderOpen className="w-3.5 h-3.5" />
          </div>
        );
    }
  };

  const highlightMatch = (text: string, q: string) => {
    if (!q.trim()) return text;
    const idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <span className="text-brand-700 dark:text-brand-accent font-semibold bg-brand-100/80 dark:bg-brand-900/70 px-0.5 rounded">
          {text.slice(idx, idx + q.length)}
        </span>
        {text.slice(idx + q.length)}
      </>
    );
  };

  if (large) {
    return (
      <div className="w-full max-w-2xl mx-auto" ref={wrapperRef}>
        <div className="relative group">
          <div className="relative flex items-center bg-white dark:bg-card rounded-xl border border-white/20 dark:border-brand-700/60 shadow-2xl shadow-brand-950/35 focus-within:border-brand-accent focus-within:ring-2 focus-within:ring-brand-accent/70 transition-all">
            <Search className="ml-4 h-5 w-5 text-brand-600 dark:text-brand-300 shrink-0" />

            <Input
              ref={inputRef}
              type="text"
              aria-label="Search knowledge base"
              placeholder={
                placeholder ||
                "Search policies, procedures, branches, or documents…"
              }
              value={query}
              onChange={handleChange}
              onFocus={() => setIsFocused(true)}
              onKeyDown={handleKeyDown}
              className="pl-3 pr-20 h-14 bg-transparent border-0 text-foreground placeholder:text-muted-foreground text-sm sm:text-base focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none"
            />

            <div className="absolute right-3 flex items-center gap-1.5">
              {query ? (
                <button
                  type="button"
                  onClick={handleClear}
                  className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : (
                <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-md bg-muted border border-border text-[11px] font-mono text-muted-foreground select-none">
                  <kbd className="font-semibold text-foreground">/</kbd>
                </div>
              )}
            </div>
          </div>

          {showDropdown && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-popover text-popover-foreground border border-border rounded-xl shadow-2xl shadow-brand-950/20 overflow-hidden z-50 text-left animate-in fade-in-50 slide-in-from-top-1 duration-150">
              <div className="px-3.5 py-2 border-b border-border/80 flex items-center justify-between bg-muted/40">
                <span className="text-[11px] font-mono uppercase tracking-wider font-semibold text-muted-foreground">
                  Quick Results ({suggestions.length})
                </span>
                <span className="text-[10px] text-muted-foreground font-mono flex items-center gap-1">
                  ↑↓ &nbsp;
                  <CornerDownLeft className="w-2.5 h-2.5 inline" />
                </span>
              </div>

              <div className="p-1.5 space-y-0.5">
                {suggestions.map((item, i) => (
                  <button
                    key={`${item.type}-${item.slug}`}
                    type="button"
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setSelectedIdx(i)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-left rounded-lg transition-colors ${
                      i === selectedIdx
                        ? "bg-brand-50 dark:bg-brand-900/60 text-foreground"
                        : "hover:bg-muted/70 text-foreground"
                    }`}
                  >
                    {iconForType(item.type)}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">
                        {highlightMatch(item.title, query)}
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                        {item.breadcrumb}
                      </p>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md uppercase bg-secondary text-muted-foreground font-medium shrink-0">
                      {item.type}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative" ref={wrapperRef}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-600 dark:text-brand-300 z-10 pointer-events-none" />
      <Input
        ref={inputRef}
        type="text"
        aria-label="Search knowledge base"
        placeholder={placeholder || "Search knowledge base…"}
        value={query}
        onChange={handleChange}
        onFocus={() => setIsFocused(true)}
        onKeyDown={handleKeyDown}
        className={`pl-9 bg-card border-border rounded-lg text-sm focus-visible:ring-ring/30 focus-visible:border-primary ${
          query ? "pr-8" : ""
        }`}
      />
      {query && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-secondary text-muted-foreground z-10"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}

      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-popover text-popover-foreground border border-border rounded-xl shadow-lg overflow-hidden z-50">
          <div className="p-1 space-y-0.5">
            {suggestions.map((item, i) => (
              <button
                key={`${item.type}-${item.slug}`}
                type="button"
                onClick={() => handleSelect(item)}
                onMouseEnter={() => setSelectedIdx(i)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-left rounded-lg transition-colors ${
                  i === selectedIdx ? "bg-brand-50 dark:bg-brand-900/60" : "hover:bg-muted/70"
                }`}
              >
                {iconForType(item.type)}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium truncate">
                    {highlightMatch(item.title, query)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
