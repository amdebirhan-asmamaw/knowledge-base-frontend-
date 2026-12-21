"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { SearchBar } from "@/components/SearchBar";
import { SectionCard } from "@/components/SectionCard";
import { openAiAssistant } from "@/components/FloatingAiAssistant";
import type { CategoryNode } from "@/lib/api/documents.api";
import type { Faq } from "@/lib/api/faq.api";
import {
  FileText,
  Layers,
  FolderOpen,
  HelpCircle,
  Sparkles,
  BarChart2,
  CalendarCheck,
  ClipboardList,
  Lightbulb,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  Search,
  X,
} from "lucide-react";
import { appConfig } from "@/config/app.config";

interface SearchWrapperProps {
  categories: CategoryNode[];
  initialQuery?: string;
  faqs: Faq[];
}

const WORKSPACE_MODULES = [
  {
    title: "Ask AI Assistant",
    description:
      "Query SOPs, policies, reports, and attached files using role-scoped AI search.",
    href: "/ask-ai",
    cta: "Launch Assistant",
    icon: Sparkles,
    opensAiModal: true,
  },
  {
    title: "Operational Reports",
    description:
      "Browse daily, weekly, monthly, and quarterly reports submitted across departments.",
    href: "/reports",
    cta: "View Reports",
    icon: BarChart2,
    opensAiModal: false,
  },
  {
    title: "Meeting Minutes",
    description:
      "Review published team decisions, agendas, attendees, and assigned action items.",
    href: "/minutes",
    cta: "Browse Minutes",
    icon: CalendarCheck,
    opensAiModal: false,
  },
  {
    title: "Employee Surveys",
    description:
      "Complete active feedback forms, satisfaction polls, and view your submissions.",
    href: "/surveys",
    cta: "Open Surveys",
    icon: ClipboardList,
    opensAiModal: false,
  },
  {
    title: "Team Initiatives",
    description:
      "Propose improvements, collaborate with colleagues, and track evaluated ideas.",
    href: "/initiatives",
    cta: "Explore Initiatives",
    icon: Lightbulb,
    opensAiModal: false,
  },
  {
    title: "Policy Compliance",
    description:
      "Review active company policies and record required employee acknowledgments.",
    href: "/policy-acceptance",
    cta: "Check Compliance",
    icon: ShieldCheck,
    opensAiModal: false,
  },
] as const;

export function SearchWrapper({
  categories,
  initialQuery = "",
  faqs,
}: SearchWrapperProps) {
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>("all");
  const [faqSearchQuery, setFaqSearchQuery] = useState<string>("");

  const totalDocs = useMemo(
    () => categories.reduce((sum, cat) => sum + cat.count, 0),
    [categories]
  );

  const totalSections = useMemo(
    () => categories.reduce((sum, cat) => sum + cat.sections.length, 0),
    [categories]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Filter categories by pill selection AND active search query
  const filteredCategories = useMemo(() => {
    const byPill =
      activeCategoryFilter === "all"
        ? categories
        : categories.filter(
            (cat) => cat.slug === activeCategoryFilter || cat.id === activeCategoryFilter
          );

    if (!normalizedQuery) return byPill;

    return byPill.filter((cat) => {
      if (cat.name.toLowerCase().includes(normalizedQuery)) return true;
      return cat.sections.some(
        (sec) =>
          sec.name.toLowerCase().includes(normalizedQuery) ||
          sec.documents.some((doc) => doc.title.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [categories, activeCategoryFilter, normalizedQuery]);

  // Matched document count for the active filter status strip
  const matchedDocCount = useMemo(() => {
    if (!normalizedQuery) {
      return filteredCategories.reduce((sum, cat) => sum + cat.count, 0);
    }
    return filteredCategories.reduce((sum, cat) => {
      if (cat.name.toLowerCase().includes(normalizedQuery)) return sum + cat.count;
      return (
        sum +
        cat.sections.reduce((secSum, sec) => {
          if (sec.name.toLowerCase().includes(normalizedQuery)) {
            return secSum + sec.documents.length;
          }
          return (
            secSum +
            sec.documents.filter((doc) =>
              doc.title.toLowerCase().includes(normalizedQuery)
            ).length
          );
        }, 0)
      );
    }, 0);
  }, [filteredCategories, normalizedQuery]);

  // Filtered FAQs
  const filteredFaqs = useMemo(() => {
    if (!faqSearchQuery.trim()) return faqs;
    const q = faqSearchQuery.trim().toLowerCase();
    return faqs.filter(
      (f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
    );
  }, [faqs, faqSearchQuery]);

  const kpiItems = [
    { label: "Documents", value: totalDocs, icon: FileText },
    { label: "Categories", value: categories.length, icon: Layers },
    { label: "Sections", value: totalSections, icon: FolderOpen },
    { label: "FAQ Answers", value: faqs.length, icon: HelpCircle },
  ];

  const resetFilters = () => {
    setSearchQuery("");
    setActiveCategoryFilter("all");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ─── 1. Brand Hero Section ───────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-950 via-brand-900 to-brand-800 text-white pt-14 pb-24 sm:pt-16 sm:pb-28 border-b border-brand-800/60">
        <div className="absolute inset-0 bg-tech-grid-dark opacity-45 pointer-events-none" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[300px] bg-brand-500/20 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 text-center z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-brand-400/30 bg-brand-950/60 text-brand-100 text-xs font-medium mb-6 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-brand-accent shrink-0" />
            <span className="font-semibold text-white">{appConfig.name} Knowledge Portal</span>
            <span className="text-brand-400/80" aria-hidden="true">·</span>
            <span className="font-mono text-brand-200 tabular-nums">
              {totalDocs} document{totalDocs !== 1 ? "s" : ""} · {categories.length} categories
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12] text-white text-balance max-w-3xl mx-auto mb-4">
            {appConfig.tagline}
          </h1>

          <p className="text-sm sm:text-base max-w-2xl mx-auto leading-relaxed text-brand-100/80 mb-8 text-pretty">
            {appConfig.heroSubtitle}
          </p>

          <div className="max-w-2xl mx-auto mb-6">
            <SearchBar
              value={searchQuery}
              onSearch={setSearchQuery}
              categories={categories}
              large
            />
          </div>

          {categories.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 max-w-3xl mx-auto">
              <span className="text-[11px] font-mono uppercase tracking-wider text-brand-300/80 mr-1 select-none">
                Browse:
              </span>
              {categories.slice(0, 6).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategoryFilter(cat.slug);
                    const el = document.getElementById("knowledge-domains");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-brand-900/50 hover:bg-brand-700/70 border border-brand-400/25 hover:border-brand-accent/60 text-brand-100 hover:text-white transition-colors cursor-pointer"
                >
                  <span>{cat.name}</span>
                  <span className="text-[10px] font-mono tabular-nums px-1.5 py-0.5 bg-brand-950/60 text-brand-accent rounded">
                    {cat.count}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ─── 2. Symmetric 4-Card Live KPI Strip ──────────────────────────── */}
      <section
        aria-label="Knowledge base metrics"
        className="relative -mt-11 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 z-20"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpiItems.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="bg-card rounded-xl p-5 border border-border/90 shadow-lg shadow-brand-950/5 flex items-center gap-3.5"
            >
              <div className="w-10 h-10 rounded-lg bg-brand-50 dark:bg-brand-900/60 text-brand-700 dark:text-brand-300 border border-brand-200/70 dark:border-brand-800 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground truncate">
                  {label}
                </p>
                <p className="text-2xl font-bold text-foreground tracking-tight tabular-nums leading-tight mt-0.5">
                  {value}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── 3. Core Workspace Modules (Symmetric 3×2 Grid) ──────────────── */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-7">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
              Workspace Modules
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Jump directly to operational tools, reporting, and compliance workflows.
            </p>
          </div>
          <span className="text-xs font-mono text-muted-foreground tabular-nums">
            {WORKSPACE_MODULES.length} workspaces
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {WORKSPACE_MODULES.map(({ title, description, href, cta, icon: Icon, opensAiModal }) => (
            <Link
              key={href}
              href={href}
              onClick={(e) => {
                if (opensAiModal) {
                  e.preventDefault();
                  openAiAssistant();
                }
              }}
              className="group h-full flex flex-col justify-between p-5 rounded-xl bg-card border border-border/90 shadow-xs hover:shadow-md hover:border-brand-400/60 hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div>
                <div className="w-10 h-10 rounded-lg bg-brand-50 dark:bg-brand-900/50 text-brand-700 dark:text-brand-300 border border-brand-200/70 dark:border-brand-800 flex items-center justify-center mb-4 group-hover:bg-brand-600 group-hover:text-white group-hover:border-brand-600 transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-foreground tracking-tight group-hover:text-brand-700 dark:group-hover:text-brand-200 transition-colors">
                  {title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed mt-1.5">
                  {description}
                </p>
              </div>
              <div className="mt-5 pt-3.5 border-t border-border/70 flex items-center justify-between text-xs font-semibold text-brand-700 dark:text-brand-300">
                <span>{cta}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── 4. Knowledge Base Directory ─────────────────────────────────── */}
      <section
        id="knowledge-domains"
        className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 border-t border-border/80 scroll-mt-20"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
              Knowledge Base Directory
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Explore structured standard operating procedures, guides, and internal records.
            </p>
          </div>

          {categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveCategoryFilter("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  activeCategoryFilter === "all"
                    ? "bg-brand-600 text-white shadow-xs"
                    : "bg-card text-muted-foreground border border-border hover:text-foreground hover:bg-secondary/70"
                }`}
              >
                All ({categories.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategoryFilter(cat.slug)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeCategoryFilter === cat.slug
                      ? "bg-brand-600 text-white shadow-xs"
                      : "bg-card text-muted-foreground border border-border hover:text-foreground hover:bg-secondary/70"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Active Search Filter Strip */}
        {normalizedQuery && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-brand-50/80 dark:bg-brand-950/50 border border-brand-200/80 dark:border-brand-800 flex flex-wrap items-center justify-between gap-3 text-sm">
            <p className="text-brand-950 dark:text-brand-100">
              Showing results for{" "}
              <span className="font-semibold">&ldquo;{searchQuery.trim()}&rdquo;</span>
              <span className="text-muted-foreground ml-2 font-mono text-xs tabular-nums">
                {filteredCategories.length} categor{filteredCategories.length === 1 ? "y" : "ies"} ·{" "}
                {matchedDocCount} doc{matchedDocCount === 1 ? "" : "s"}
              </span>
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 dark:text-brand-300 hover:underline cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Clear search
            </button>
          </div>
        )}

        {/* Adaptive Symmetric Grid */}
        {filteredCategories.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-14 text-center bg-card">
            <FolderOpen className="w-10 h-10 text-muted-foreground/50 mx-auto mb-3" />
            <p className="text-sm font-semibold text-foreground">
              No matching categories or documents
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Try a different keyword or reset the active category filter.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : filteredCategories.length === 1 ? (
          <SectionCard
            category={filteredCategories[0]}
            expandedLayout
            fullWidth
            searchQuery={searchQuery}
          />
        ) : (
          <div
            className={`grid grid-cols-1 md:grid-cols-2 gap-5 ${
              filteredCategories.length >= 3 ? "lg:grid-cols-3" : ""
            }`}
          >
            {filteredCategories.map((cat) => (
              <SectionCard
                key={cat.id}
                category={cat}
                searchQuery={searchQuery}
              />
            ))}
          </div>
        )}
      </section>

      {/* ─── 5. FAQ & Support Split (12-Column Symmetric Layout) ─────────── */}
      {faqs.length > 0 && (
        <section className="border-t border-border/80 bg-muted/30">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Left Sticky Column */}
              <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                    Frequently Asked Questions
                  </h2>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                    Quick answers regarding operational procedures, shipping standards, and system access.
                  </p>
                </div>

                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <input
                    type="text"
                    aria-label="Filter frequently asked questions"
                    placeholder="Filter questions…"
                    value={faqSearchQuery}
                    onChange={(e) => setFaqSearchQuery(e.target.value)}
                    className="w-full h-10 pl-10 pr-9 text-sm rounded-lg bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary"
                  />
                  {faqSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setFaqSearchQuery("")}
                      aria-label="Clear FAQ filter"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="rounded-xl border border-brand-200/80 dark:border-brand-800 bg-brand-50/80 dark:bg-brand-950/40 p-5">
                  <h3 className="text-sm font-semibold text-brand-950 dark:text-brand-100">
                    Need something specific?
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    Ask {appConfig.ai.assistantName} to search live documents, policies, and report attachments.
                  </p>
                  <button
                    type="button"
                    onClick={() => openAiAssistant()}
                    className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-brand-accent" />
                    Ask AI Assistant
                  </button>
                </div>
              </div>

              {/* Right Accordion Column */}
              <div className="lg:col-span-8">
                {filteredFaqs.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
                    <p className="text-sm font-medium text-foreground">
                      No matching questions found
                    </p>
                    <button
                      type="button"
                      onClick={() => setFaqSearchQuery("")}
                      className="mt-2 text-xs font-semibold text-brand-700 dark:text-brand-300 hover:underline cursor-pointer"
                    >
                      Clear filter
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-border/90 bg-card divide-y divide-border/70 overflow-hidden shadow-xs">
                    {filteredFaqs.map((faq) => (
                      <details key={faq._id} className="group">
                        <summary className="flex items-center justify-between gap-4 px-6 py-4 cursor-pointer select-none list-none hover:bg-brand-50/50 dark:hover:bg-brand-900/30 transition-colors">
                          <span className="text-sm font-semibold text-foreground">
                            {faq.question}
                          </span>
                          <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200 group-open:rotate-180 group-open:text-brand-600 dark:group-open:text-brand-300" />
                        </summary>
                        <div className="px-6 pb-5 pt-2 text-sm text-muted-foreground leading-relaxed border-t border-border/60 bg-muted/20">
                          {faq.answer}
                        </div>
                      </details>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
