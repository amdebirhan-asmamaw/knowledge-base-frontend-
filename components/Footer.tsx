import Link from "next/link";
import {
  FileText,
  MessageCircle,
  ShieldCheck,
  BarChart2,
  ClipboardList,
  Lightbulb,
  BookOpen,
  Phone,
  MapPin,
  Clock,
} from "lucide-react";
import { AppLogo } from "@/components/AppLogo";
import { appConfig } from "@/config/app.config";

const ICON_MAP: Record<string, React.ElementType> = {
  BarChart2,
  ClipboardList,
  FileText,
  Lightbulb,
  MessageCircle,
  ShieldCheck,
  BookOpen,
};

export function Footer() {
  return (
    <footer className="print:hidden border-t border-brand-800/80 bg-brand-950 text-brand-100/75">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand & Contact */}
          <div className="md:col-span-6">
            <div className="mb-4">
              <AppLogo variant="footer" />
            </div>
            <p className="text-sm leading-relaxed max-w-md mb-5 text-brand-200/70">
              {appConfig.company.footerDescription}
            </p>

            <div className="space-y-2 text-xs text-brand-200/75">
              <div className="flex items-center gap-2.5">
                <Phone className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                <span>{appConfig.company.phone}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-3.5 h-3.5 text-brand-accent shrink-0 mt-0.5" />
                <span className="leading-snug">{appConfig.company.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                <span>{appConfig.company.workingHours}</span>
              </div>
            </div>
          </div>

          {/* Knowledge links */}
          <div className="md:col-span-3">
            <h3 className="text-[11px] font-semibold text-brand-50 mb-4 uppercase tracking-[0.08em]">
              Knowledge
            </h3>
            <ul className="space-y-3">
              {appConfig.navLinks.footerKnowledge.map(({ label, href, icon }) => {
                const Icon = ICON_MAP[icon] || FileText;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-flex items-center gap-2.5 text-sm transition-colors text-brand-200/75 hover:text-brand-accent group"
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0 transition-colors text-brand-400 group-hover:text-brand-accent" />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Help links */}
          <div className="md:col-span-3">
            <h3 className="text-[11px] font-semibold text-brand-50 mb-4 uppercase tracking-[0.08em]">
              Help &amp; Support
            </h3>
            <ul className="space-y-3">
              {appConfig.navLinks.footerSupport.map(({ label, href, icon }) => {
                const Icon = ICON_MAP[icon] || MessageCircle;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-flex items-center gap-2.5 text-sm transition-colors text-brand-200/75 hover:text-brand-accent group"
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0 transition-colors text-brand-400 group-hover:text-brand-accent" />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-6 pt-4 border-t border-brand-800/70 text-xs flex items-center gap-2 text-brand-200/60">
              <BookOpen className="w-3.5 h-3.5 shrink-0 text-brand-accent" />
              Keep information accurate and up to date.
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-brand-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-brand-200/65">
          <span>
            &copy; {new Date().getFullYear()} {appConfig.company.name}.{" "}
            {appConfig.company.copyrightText}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-accent animate-pulse" />
            <span className="text-brand-accent font-medium">All systems operational</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
