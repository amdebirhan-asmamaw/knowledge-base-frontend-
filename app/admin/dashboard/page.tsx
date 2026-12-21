"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { useDocumentTree } from "@/hooks/use-document-tree";
import type { Permission } from "@/lib/permissions";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Folder,
  BookOpen,
  BarChart3,
  ArrowRight,
  ExternalLink,
  Plus,
  ScrollText,
  HelpCircle,
  CalendarCheck,
  ClipboardList,
  Lightbulb,
  UserCheck,
  Clock,
  TrendingUp,
} from "lucide-react";

interface QuickAction {
  href: string;
  label: string;
  description: string;
  icon: React.ElementType;
  permission?: Permission;
  scopePermission?: { domain: string; action: string };
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    href: "/admin/structure",
    label: "Structure",
    description: "Organize categories and sections",
    icon: Folder,
    permission: "structure:read",
  },
  {
    href: "/admin/content",
    label: "Documents",
    description: "Create, edit, and review knowledge docs",
    icon: FileText,
    scopePermission: { domain: "content", action: "read" },
  },
  {
    href: "/admin/policies",
    label: "Policies",
    description: "Manage compliance policies and versions",
    icon: ScrollText,
    permission: "policies:read",
  },
  {
    href: "/admin/faq",
    label: "FAQs",
    description: "Maintain quick answers for employees",
    icon: HelpCircle,
    permission: "faq:read",
  },
  {
    href: "/admin/reports",
    label: "Reports",
    description: "Review submitted department reports",
    icon: BarChart3,
    scopePermission: { domain: "reports", action: "read" },
  },
  {
    href: "/admin/meetings",
    label: "Meeting Minutes",
    description: "Record decisions and action items",
    icon: CalendarCheck,
    scopePermission: { domain: "meetings", action: "read" },
  },
  {
    href: "/admin/surveys",
    label: "Surveys",
    description: "Collect feedback and analyze responses",
    icon: ClipboardList,
    scopePermission: { domain: "surveys", action: "read" },
  },
  {
    href: "/admin/initiatives",
    label: "Initiatives",
    description: "Evaluate and track team proposals",
    icon: Lightbulb,
    scopePermission: { domain: "initiatives", action: "read" },
  },
  {
    href: "/admin/employees",
    label: "Employees",
    description: "Manage staff accounts and assignments",
    icon: UserCheck,
    scopePermission: { domain: "employees", action: "read" },
  },
];

function formatShortDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function DashboardContent() {
  const { user, roleName, hasPermission, hasScopePermission } = useAuth();
  const { categories, isLoading } = useDocumentTree();

  const firstName = user?.name?.trim().split(/\s+/)[0] || "";
  const formattedToday = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const { totalDocuments, totalSections, activeCategories, avgPerCategory, maxCategoryCount } =
    useMemo(() => {
      const docs = categories.reduce(
        (acc, cat) => acc + cat.sections.reduce((s, sec) => s + sec.documents.length, 0),
        0
      );
      const secs = categories.reduce((acc, cat) => acc + cat.sections.length, 0);
      const active = categories.filter((c) => c.isActive !== false).length;
      const avg = categories.length > 0 ? (docs / categories.length).toFixed(1) : "0.0";
      const maxCount = categories.reduce((m, c) => Math.max(m, c.count), 0);

      return {
        totalDocuments: docs,
        totalSections: secs,
        activeCategories: active,
        avgPerCategory: avg,
        maxCategoryCount: maxCount,
      };
    }, [categories]);

  const recentDocuments = useMemo(() => {
    const flat = categories.flatMap((cat) =>
      cat.sections.flatMap((sec) =>
        sec.documents.map((doc) => ({
          id: doc._id,
          title: doc.title,
          categoryName: cat.name,
          sectionName: sec.name,
          updatedAt: doc.updatedAt,
          order: doc.order,
        }))
      )
    );

    return flat
      .sort((a, b) => {
        const ta = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
        const tb = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
        if (ta !== tb) return tb - ta;
        return a.order - b.order;
      })
      .slice(0, 5);
  }, [categories]);

  const visibleQuickActions = useMemo(
    () =>
      QUICK_ACTIONS.filter((item) => {
        if (item.permission && !hasPermission(item.permission)) return false;
        if (
          item.scopePermission &&
          !hasScopePermission(item.scopePermission.domain, item.scopePermission.action, "own")
        ) {
          return false;
        }
        return true;
      }),
    [hasPermission, hasScopePermission]
  );

  const canCreateDoc = hasPermission("content:create");
  const canReadStructure = hasPermission("structure:read");

  const stats = [
    {
      label: "Categories",
      value: categories.length,
      helper: `${activeCategories} active`,
      icon: Folder,
      tileClass: "bg-brand-50 dark:bg-brand-900/50 border-brand-200/70 dark:border-brand-800 text-brand-700 dark:text-brand-300",
    },
    {
      label: "Sections",
      value: totalSections,
      helper: `Across ${categories.length} categor${categories.length === 1 ? "y" : "ies"}`,
      icon: BookOpen,
      tileClass: "bg-brand-100/70 dark:bg-brand-900/70 border-brand-200/70 dark:border-brand-700 text-brand-800 dark:text-brand-200",
    },
    {
      label: "Documents",
      value: totalDocuments,
      helper: "Published records",
      icon: FileText,
      tileClass: "bg-brand-accent/25 border-brand-accent/50 text-brand-950 dark:text-brand-accent",
    },
    {
      label: "Avg. / Category",
      value: avgPerCategory,
      helper: "Docs per category",
      icon: TrendingUp,
      tileClass: "bg-secondary border-border text-brand-700 dark:text-brand-300",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border/80">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
              {firstName ? `Welcome back, ${firstName}` : "Dashboard"}
            </h1>
            {roleName && (
              <Badge
                variant="outline"
                className="capitalize text-[11px] font-medium bg-brand-50 dark:bg-brand-900/50 text-brand-700 dark:text-brand-200 border-brand-200/80 dark:border-brand-700"
              >
                {roleName}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{formattedToday}</p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button asChild variant="outline" size="sm" className="gap-1.5">
            <Link href="/" target="_blank">
              <ExternalLink className="w-3.5 h-3.5" />
              View Site
            </Link>
          </Button>
          {canCreateDoc && (
            <Button asChild size="sm" className="gap-1.5 bg-brand-600 hover:bg-brand-700 text-white">
              <Link href="/admin/structure/new">
                <Plus className="w-4 h-4" />
                New Document
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* 4-Column Symmetric KPI Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-xl bg-muted skeleton-shimmer" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(({ label, value, helper, icon: Icon, tileClass }) => (
            <Card
              key={label}
              className="p-5 border border-border/90 shadow-xs hover:shadow-md hover:border-brand-300/70 transition-all bg-card rounded-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    {label}
                  </p>
                  <p className="text-3xl font-bold text-foreground tracking-tight tabular-nums mt-1">
                    {value}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{helper}</p>
                </div>
                <div
                  className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${tileClass}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* 12-Column Symmetric Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Category Coverage */}
        <Card className="lg:col-span-7 p-6 border border-border/90 bg-card rounded-xl shadow-xs flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-semibold text-foreground tracking-tight">
                Category Coverage
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Distribution of documents across knowledge base categories
              </p>
            </div>
            {canReadStructure && (
              <Link
                href="/admin/structure"
                className="text-xs font-semibold text-brand-700 dark:text-brand-300 hover:underline inline-flex items-center gap-1 shrink-0"
              >
                Manage
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-2">
                  <div className="h-3.5 w-1/3 rounded bg-muted skeleton-shimmer" />
                  <div className="h-2 w-full rounded-full bg-muted skeleton-shimmer" />
                </div>
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center rounded-lg border border-dashed border-border">
              <Folder className="w-8 h-8 text-muted-foreground/50 mb-2" />
              <p className="text-sm font-medium text-foreground">No categories yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                Create your first category to start organizing documents.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {categories.map((cat) => {
                const widthPct =
                  maxCategoryCount > 0
                    ? Math.max(4, Math.round((cat.count / maxCategoryCount) * 100))
                    : 0;
                return (
                  <div key={cat.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium text-foreground truncate">{cat.name}</span>
                      <span className="text-xs font-mono text-muted-foreground tabular-nums shrink-0">
                        {cat.sections.length} sec · {cat.count} doc{cat.count !== 1 ? "s" : ""}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-brand-100 dark:bg-brand-900/60 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-brand-600 transition-all duration-300"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Right: Recently Updated Documents / Getting Started */}
        <Card className="lg:col-span-5 p-6 border border-border/90 bg-card rounded-xl shadow-xs flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-semibold text-foreground tracking-tight">
                {recentDocuments.length > 0 ? "Recently Updated" : "Getting Started"}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {recentDocuments.length > 0
                  ? "Latest modified documents across all sections"
                  : "Set up your knowledge base in three steps"}
              </p>
            </div>
            <Clock className="w-4 h-4 text-muted-foreground shrink-0" />
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 rounded-lg bg-muted skeleton-shimmer" />
              ))}
            </div>
          ) : recentDocuments.length === 0 ? (
            <ol className="space-y-3 text-sm text-muted-foreground flex-1">
              <li className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 border border-border/60">
                <span className="w-6 h-6 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <span>
                  Create a <strong className="text-foreground">Category</strong> in Structure to group related manuals.
                </span>
              </li>
              <li className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 border border-border/60">
                <span className="w-6 h-6 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <span>
                  Add <strong className="text-foreground">Sections</strong> inside each category for clean navigation.
                </span>
              </li>
              <li className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 border border-border/60">
                <span className="w-6 h-6 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  3
                </span>
                <span>
                  Publish <strong className="text-foreground">Documents</strong> so employees can browse and search them.
                </span>
              </li>
            </ol>
          ) : (
            <div className="divide-y divide-border/70 -mx-2">
              {recentDocuments.map((doc) => (
                <Link
                  key={doc.id}
                  href={`/admin/structure/${doc.id}`}
                  className="flex items-center justify-between gap-3 px-2 py-3 rounded-lg hover:bg-brand-50/70 dark:hover:bg-brand-900/40 transition-colors group"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-brand-50 dark:bg-brand-900/60 text-brand-700 dark:text-brand-300 border border-brand-200/70 dark:border-brand-800 flex items-center justify-center shrink-0 mt-0.5">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate group-hover:text-brand-700 dark:group-hover:text-brand-200 transition-colors">
                        {doc.title}
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                        {doc.categoryName} › {doc.sectionName}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-muted-foreground tabular-nums shrink-0">
                    {formatShortDate(doc.updatedAt)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Permission-Gated Quick Actions Grid */}
      {visibleQuickActions.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground tracking-tight">
              Quick Actions
            </h2>
            <span className="text-xs font-mono text-muted-foreground tabular-nums">
              {visibleQuickActions.length} available
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleQuickActions.map(({ href, label, description, icon: Icon }) => (
              <Link key={href} href={href} className="group">
                <Card className="h-full p-5 border border-border/90 rounded-xl shadow-xs hover:shadow-md hover:border-brand-400/60 hover:-translate-y-0.5 transition-all bg-card flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-brand-50 dark:bg-brand-900/50 text-brand-700 dark:text-brand-300 border border-brand-200/70 dark:border-brand-800 flex items-center justify-center shrink-0 group-hover:bg-brand-600 group-hover:text-white group-hover:border-brand-600 transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground text-sm group-hover:text-brand-700 dark:group-hover:text-brand-200 transition-colors truncate">
                        {label}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        {description}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground/50 group-hover:text-brand-600 dark:group-hover:text-brand-300 group-hover:translate-x-0.5 transition-all shrink-0" />
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  return <DashboardContent />;
}
