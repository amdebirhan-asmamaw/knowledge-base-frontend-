"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { ChevronRight, FileText, Folder } from "lucide-react";
import type { CategoryNode } from "@/lib/api/documents.api";

interface SectionCardProps {
  category: CategoryNode;
  fullWidth?: boolean;
  searchQuery?: string;
  expandedLayout?: boolean;
}

export function SectionCard({
  category,
  fullWidth = false,
  searchQuery = "",
  expandedLayout = false,
}: SectionCardProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Filter sections/docs when a search query is active
  const visibleSections = useMemo(() => {
    if (!normalizedQuery) return category.sections;
    const categoryMatches = category.name.toLowerCase().includes(normalizedQuery);
    if (categoryMatches) return category.sections;

    return category.sections
      .map((sec) => {
        const secMatches = sec.name.toLowerCase().includes(normalizedQuery);
        if (secMatches) return sec;
        const matchingDocs = sec.documents.filter((doc) =>
          doc.title.toLowerCase().includes(normalizedQuery)
        );
        if (matchingDocs.length === 0) return null;
        return { ...sec, documents: matchingDocs };
      })
      .filter((s): s is NonNullable<typeof s> => s !== null);
  }, [category, normalizedQuery]);

  const [openSections, setOpenSections] = useState<Set<string>>(() =>
    expandedLayout
      ? new Set(category.sections.map((s) => s.id))
      : new Set<string>()
  );

  // Sync open state when switching into expandedLayout or active search
  useEffect(() => {
    if (normalizedQuery) {
      setOpenSections(new Set(visibleSections.map((s) => s.id)));
    } else if (expandedLayout) {
      setOpenSections(new Set(category.sections.map((s) => s.id)));
    } else {
      setOpenSections(new Set());
    }
  }, [normalizedQuery, expandedLayout, category.id, category.sections, visibleSections]);

  const toggle = (id: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => {
    setOpenSections(new Set(visibleSections.map((s) => s.id)));
  };

  const collapseAll = () => {
    setOpenSections(new Set());
  };

  const sectionsWithDocs = visibleSections.filter((s) => s.documents.length > 0);
  const allOpen =
    sectionsWithDocs.length > 0 &&
    sectionsWithDocs.every((s) => openSections.has(s.id));

  const visibleDocCount = visibleSections.reduce(
    (sum, s) => sum + s.documents.length,
    0
  );

  return (
    <div
      className={`group/card h-full flex flex-col bg-card border border-border/90 rounded-xl shadow-xs hover:shadow-md hover:border-brand-400/60 transition-all duration-200 overflow-hidden ${
        fullWidth ? "w-full" : ""
      }`}
    >
      {/* Top Brand Accent Bar */}
      <div className="h-0.5 w-full bg-brand-600/80 group-hover/card:bg-brand-600 transition-colors shrink-0" />

      {/* Header */}
      <div className="p-5 pb-4 border-b border-border/70 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-brand-50 dark:bg-brand-900/50 text-brand-700 dark:text-brand-300 border border-brand-200/70 dark:border-brand-800 flex items-center justify-center shrink-0">
            <Folder className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-foreground tracking-tight truncate group-hover/card:text-brand-700 dark:group-hover/card:text-brand-200 transition-colors">
              {category.name}
            </h3>
            <p className="text-[11px] font-mono text-muted-foreground tabular-nums mt-0.5">
              {visibleSections.length} section{visibleSections.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center justify-center h-6 px-2.5 rounded-full text-[11px] font-mono font-semibold bg-brand-50 dark:bg-brand-900/60 text-brand-700 dark:text-brand-200 border border-brand-200/70 dark:border-brand-800 tabular-nums shrink-0">
          {normalizedQuery ? visibleDocCount : category.count}
        </span>
      </div>

      {/* Body */}
      <div className="p-4 flex-1">
        {visibleSections.length === 0 ? (
          <p className="text-xs text-muted-foreground py-4 text-center">
            No sections created yet.
          </p>
        ) : (
          <div
            className={
              expandedLayout
                ? "grid grid-cols-1 md:grid-cols-2 gap-2.5"
                : "space-y-1"
            }
          >
            {visibleSections.map((section) => {
              const isOpen = openSections.has(section.id);
              const hasDocs = section.documents.length > 0;

              return (
                <div
                  key={section.id}
                  className="rounded-lg overflow-hidden border border-transparent hover:border-border/60 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => hasDocs && toggle(section.id)}
                    aria-expanded={isOpen}
                    disabled={!hasDocs}
                    className={`w-full flex items-center gap-2 text-left px-3 py-2 rounded-lg transition-colors ${
                      hasDocs
                        ? "hover:bg-brand-50/70 dark:hover:bg-brand-900/40 cursor-pointer"
                        : "cursor-default opacity-60"
                    } ${
                      isOpen
                        ? "bg-brand-50/80 dark:bg-brand-900/50 text-brand-900 dark:text-brand-100"
                        : "text-foreground"
                    }`}
                  >
                    <ChevronRight
                      className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                        isOpen
                          ? "rotate-90 text-brand-600 dark:text-brand-300"
                          : "text-muted-foreground"
                      }`}
                    />
                    <span
                      className={`truncate text-xs ${
                        isOpen ? "font-semibold" : "font-medium"
                      }`}
                    >
                      {section.name}
                    </span>
                    <span className="ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-medium tabular-nums shrink-0">
                      {section.documents.length}
                    </span>
                  </button>

                  {isOpen && hasDocs && (
                    <div className="ml-5 pl-3 border-l border-brand-300/60 dark:border-brand-700 my-1 space-y-0.5 py-0.5">
                      {section.documents.map((doc) => (
                        <Link
                          key={doc._id}
                          href={`/documents/${category.slug}/${section.slug}/${doc.slug}`}
                          className="flex items-center gap-2 text-xs py-1.5 px-2.5 rounded-md text-muted-foreground hover:text-brand-700 dark:hover:text-brand-200 hover:bg-brand-50/80 dark:hover:bg-brand-900/40 transition-colors group/item"
                        >
                          <FileText className="h-3.5 w-3.5 shrink-0 text-brand-600 dark:text-brand-400" />
                          <span className="truncate group-hover/item:underline underline-offset-2 font-medium">
                            {doc.title}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Consistent Card Footer */}
      <div className="px-5 py-3 mt-auto border-t border-border/70 bg-muted/30 flex items-center justify-between text-xs">
        {sectionsWithDocs.length > 0 ? (
          <button
            type="button"
            onClick={allOpen ? collapseAll : expandAll}
            className="text-brand-700 dark:text-brand-300 hover:text-brand-800 dark:hover:text-brand-200 font-medium hover:underline cursor-pointer"
          >
            {allOpen ? "Collapse all" : "Expand all"}
          </button>
        ) : (
          <span className="text-muted-foreground">No documents</span>
        )}
        <span className="font-mono tabular-nums text-muted-foreground">
          {category.count} doc{category.count !== 1 ? "s" : ""}
        </span>
      </div>
    </div>
  );
}
