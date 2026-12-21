"use client";

import React, { useEffect, useState } from "react";
import type { Source, SourceType } from "@/lib/api/ai.api";
import { Button } from "@/components/ui/button";
import {
  FileText,
  FileSpreadsheet,
  ShieldCheck,
  ClipboardList,
  CalendarCheck,
  Lightbulb,
  Building2,
  HelpCircle,
  Paperclip,
  ArrowLeft,
  X,
  Copy,
  Check,
  MessageSquarePlus,
  User,
  Calendar,
  Tag,
  Star,
  Award,
  BarChart2,
  FolderOpen,
} from "lucide-react";

interface SourceVisualMeta {
  icon: React.ElementType;
  label: string;
  chipColor: string;
  badgeColor: string;
}

export function getSourceVisualMeta(source: Source): SourceVisualMeta {
  const type: SourceType | undefined = source.type;

  switch (type) {
    case "report":
      return {
        icon: FileSpreadsheet,
        label: "Report",
        chipColor:
          "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100/80 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800",
        badgeColor:
          "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200",
      };
    case "policy":
      return {
        icon: ShieldCheck,
        label: "Policy",
        chipColor:
          "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
        badgeColor:
          "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
      };
    case "survey":
      return {
        icon: ClipboardList,
        label: "Survey",
        chipColor:
          "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800",
        badgeColor:
          "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200",
      };
    case "meeting":
      return {
        icon: CalendarCheck,
        label: "Minutes",
        chipColor:
          "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100/80 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800",
        badgeColor:
          "bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-200",
      };
    case "client":
      return {
        icon: Building2,
        label: "Client",
        chipColor:
          "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100/80 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800",
        badgeColor:
          "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-200",
      };
    case "initiative":
      return {
        icon: Lightbulb,
        label: "Initiative",
        chipColor:
          "bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100/80 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800",
        badgeColor:
          "bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-200",
      };
    case "faq":
      return {
        icon: HelpCircle,
        label: "FAQ",
        chipColor:
          "bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100/80 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800",
        badgeColor:
          "bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-200",
      };
    default:
      return {
        icon: FileText,
        label: "Document",
        chipColor:
          "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-900/50 dark:text-slate-300 dark:border-slate-700",
        badgeColor:
          "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
      };
  }
}

// ─── Source Pills (in-place preview triggers, ZERO navigation) ───────────────

export function SourcePills({
  sources,
  onSelectSource,
}: {
  sources: Source[];
  onSelectSource: (source: Source) => void;
}) {
  if (!sources || sources.length === 0) return null;

  return (
    <div className="mt-3 pt-2.5 border-t border-border/40 w-full">
      <div className="text-[11px] font-medium text-muted-foreground mb-1.5 flex items-center gap-1.5">
        <Paperclip className="w-3 h-3 text-brand-500" />
        <span>Verified Citations (click to preview):</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {sources.map((src, i) => {
          const meta = getSourceVisualMeta(src);
          const Icon = meta.icon;
          const key = src.id || src.entityId || `${src.slug}-${i}`;

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectSource(src)}
              className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-lg border shadow-xs transition-all hover:scale-[1.02] hover:shadow-sm cursor-pointer ${meta.chipColor}`}
              title={`Preview ${meta.label}: ${src.title}`}
            >
              {src.id && (
                <span className="font-mono text-[10px] font-bold opacity-80">
                  [{src.id}]
                </span>
              )}
              <Icon className="w-3 h-3 shrink-0" />
              <span className="max-w-[175px] truncate">{src.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── In-Place Citation Preview Panel ─────────────────────────────────────────

interface CitationPreviewPanelProps {
  source: Source;
  onClose: () => void;
  onAskAbout: (prompt: string) => void;
}

export function CitationPreviewPanel({
  source,
  onClose,
  onAskAbout,
}: CitationPreviewPanelProps) {
  const [copied, setCopied] = useState(false);
  const visual = getSourceVisualMeta(source);
  const Icon = visual.icon;
  const meta = source.meta;

  // Trap Escape to close the preview panel before closing any parent dialog.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [onClose]);

  const handleCopy = () => {
    const text = `${source.title}\n\n${source.excerpt || ""}`.trim();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleAsk = () => {
    onClose();
    onAskAbout(`Tell me more details from "${source.title}" [${source.id}].`);
  };

  const locationLabel =
    meta?.category && meta?.section
      ? `${meta.category} › ${meta.section}`
      : meta?.category || meta?.section || null;

  return (
    <div
      className="absolute inset-0 z-30 flex flex-col bg-background animate-in fade-in slide-in-from-right-4 duration-200"
      role="region"
      aria-label={`Source preview: ${source.title}`}
    >
      {/* Header */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-border/70 bg-secondary/30 shrink-0 flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="w-8 h-8 shrink-0 -ml-1 rounded-lg hover:bg-secondary"
            title="Back to chat"
            aria-label="Back to chat"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>

          <div className="min-w-0">
            <div className="flex items-center flex-wrap gap-1.5 mb-1">
              {source.id && (
                <span className="inline-flex items-center px-1.5 py-0.5 rounded font-mono text-[10px] font-bold bg-brand-600 text-white">
                  {source.id}
                </span>
              )}
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${visual.badgeColor}`}
              >
                <Icon className="w-3 h-3" />
                {visual.label}
              </span>
              {source.docId && (
                <span className="inline-flex items-center px-2 py-0.5 rounded border border-border bg-background font-mono text-[10px] text-muted-foreground">
                  {source.docId}
                </span>
              )}
            </div>
            <h3 className="text-sm sm:text-base font-bold text-foreground leading-snug break-words">
              {source.title}
            </h3>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="w-8 h-8 shrink-0 rounded-lg text-muted-foreground hover:text-foreground"
          title="Close preview"
          aria-label="Close preview"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Metadata strip */}
      {meta && (
        <div className="px-4 sm:px-6 py-2.5 border-b border-border/50 bg-muted/20 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground shrink-0">
          {locationLabel && (
            <span className="inline-flex items-center gap-1">
              <FolderOpen className="w-3 h-3 text-brand-500" />
              {locationLabel}
            </span>
          )}
          {meta.author && (
            <span className="inline-flex items-center gap-1">
              <User className="w-3 h-3 text-brand-500" />
              {meta.author}
            </span>
          )}
          {meta.department && (
            <span className="inline-flex items-center gap-1">
              <Building2 className="w-3 h-3 text-brand-500" />
              {meta.department}
            </span>
          )}
          {meta.date && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3 h-3 text-brand-500" />
              {meta.date}
            </span>
          )}
          {meta.status && (
            <span className="inline-flex items-center gap-1 capitalize">
              <Tag className="w-3 h-3 text-brand-500" />
              {meta.status}
            </span>
          )}
          {meta.periodType && (
            <span className="inline-flex items-center gap-1 capitalize">
              <BarChart2 className="w-3 h-3 text-brand-500" />
              {meta.periodType} report
            </span>
          )}
          {meta.industry && (
            <span className="inline-flex items-center gap-1">
              <Building2 className="w-3 h-3 text-brand-500" />
              {meta.industry}
            </span>
          )}
          {meta.tier && (
            <span className="inline-flex items-center gap-1 capitalize">
              <Award className="w-3 h-3 text-brand-500" />
              Tier: {meta.tier}
            </span>
          )}
          {typeof meta.averageRating === "number" && (
            <span className="inline-flex items-center gap-1">
              <Star className="w-3 h-3 text-amber-500" />
              Avg rating: {meta.averageRating.toFixed(1)}/5
            </span>
          )}
          {typeof meta.responsesCount === "number" && (
            <span className="inline-flex items-center gap-1">
              <ClipboardList className="w-3 h-3 text-brand-500" />
              {meta.responsesCount} responses
            </span>
          )}
          {meta.evaluationTier && (
            <span className="inline-flex items-center gap-1">
              <Award className="w-3 h-3 text-brand-500" />
              {meta.evaluationTier}
              {typeof meta.evaluationScore === "number"
                ? ` (${meta.evaluationScore}/100)`
                : ""}
            </span>
          )}
        </div>
      )}

      {/* Body excerpt */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4">
        <div className="rounded-xl border border-border/70 bg-card p-4 shadow-xs">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-2">
            Verified Scoped Excerpt
          </div>
          <div className="text-[13px] leading-relaxed text-foreground whitespace-pre-wrap break-words">
            {source.excerpt || "No excerpt available for this source."}
          </div>
        </div>

        {meta?.attachmentNames && meta.attachmentNames.length > 0 && (
          <div className="rounded-xl border border-border/60 bg-secondary/20 p-3.5">
            <div className="text-[11px] font-semibold text-muted-foreground mb-2 flex items-center gap-1.5">
              <Paperclip className="w-3.5 h-3.5 text-brand-500" />
              <span>Attached Files ({meta.attachmentNames.length})</span>
            </div>
            <ul className="space-y-1">
              {meta.attachmentNames.map((name, idx) => (
                <li
                  key={`${name}-${idx}`}
                  className="text-xs text-foreground flex items-center gap-2"
                >
                  <FileText className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <span className="truncate">{name}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Footer actions — keeps user inside the assistant */}
      <div className="px-4 sm:px-6 py-3 border-t border-border/70 bg-secondary/20 shrink-0 flex items-center justify-between gap-2 flex-wrap">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCopy}
          className="gap-1.5 text-xs"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy Excerpt
            </>
          )}
        </Button>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-xs"
          >
            Back to Chat
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleAsk}
            className="gap-1.5 text-xs bg-brand-600 hover:bg-brand-700 text-white"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            Ask About This
          </Button>
        </div>
      </div>
    </div>
  );
}
