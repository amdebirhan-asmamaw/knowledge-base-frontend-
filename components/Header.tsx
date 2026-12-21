'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, LogOut, ChevronDown, User, Menu, X } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { AppLogo } from '@/components/AppLogo';
import { appConfig } from '@/config/app.config';
import { openAiAssistant } from '@/components/FloatingAiAssistant';

interface HeaderProps {
  showNav?: boolean;
}

function UserMenu({ name, role }: { name: string; role: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('keydown', keyHandler);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('keydown', keyHandler);
    };
  }, []);

  const initials = name.split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((s) => !s)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="User menu"
        className="flex items-center gap-2 h-9 pl-1.5 pr-2.5 rounded-full border border-border bg-secondary/70 hover:bg-secondary transition-colors text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="w-6 h-6 rounded-full bg-brand-600/15 text-brand-700 dark:bg-brand-500/25 dark:text-brand-200 text-xs font-semibold flex items-center justify-center shrink-0">
          {initials || <User className="w-3.5 h-3.5" />}
        </span>
        <span className="hidden sm:block max-w-[130px] truncate text-foreground">{name}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-border bg-popover text-popover-foreground shadow-lg shadow-brand-950/10 py-1.5 z-50 animate-in fade-in slide-in-from-top-1 duration-150"
        >
          <div className="px-3.5 py-2.5 border-b border-border/80 mb-1">
            <p className="text-xs font-semibold text-foreground truncate">{name}</p>
            <p className="text-[11px] text-muted-foreground capitalize mt-0.5">{role || 'Employee'}</p>
          </div>

          <Link
            href="/admin/dashboard"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 w-full px-3.5 py-2 text-sm text-foreground hover:bg-secondary transition-colors"
          >
            <LayoutDashboard className="w-4 h-4 text-primary shrink-0" />
            Admin Dashboard
          </Link>

          <button
            type="button"
            role="menuitem"
            onClick={() => signOut({ callbackUrl: '/auth/login' })}
            className="flex items-center gap-2.5 w-full px-3.5 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}

export function Header({ showNav = true }: HeaderProps) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 w-full bg-background/90 backdrop-blur-md border-b border-border/80">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] h-16 gap-4">
          {/* Left: Brand Logo */}
          <div className="flex items-center justify-start min-w-0">
            <AppLogo variant="header" />
          </div>

          {/* Center: Navigation Links */}
          {showNav ? (
            <nav aria-label="Primary navigation" className="hidden md:flex items-center justify-center gap-1">
              {appConfig.navLinks.header.map(({ label, href }) => {
                const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(e) => {
                      if (href === '/ask-ai') {
                        e.preventDefault();
                        openAiAssistant();
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-brand-50 text-brand-700 font-semibold border border-brand-200/70 dark:bg-brand-900/60 dark:text-brand-100 dark:border-brand-700/60'
                        : 'text-muted-foreground font-medium border border-transparent hover:text-foreground hover:bg-secondary/80'
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>
          ) : (
            <div className="hidden md:block" />
          )}

          {/* Right: Mobile Toggle + Auth Area */}
          <div className="flex items-center justify-end gap-2">
            {showNav && (
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label="Toggle navigation menu"
                aria-expanded={mobileOpen}
                className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-border bg-secondary/60 hover:bg-secondary text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            )}

            {status === 'loading' ? (
              <div className="w-24 h-9 rounded-full bg-secondary animate-pulse" />
            ) : session ? (
              <UserMenu
                name={session.user?.name ?? session.user?.email ?? 'User'}
                role={session.user?.role?.name ?? 'user'}
              />
            ) : (
              <Button asChild size="sm" className="shrink-0">
                <Link href="/auth/login">Login</Link>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {showNav && mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-border/80 bg-background/95 backdrop-blur-md shadow-lg shadow-brand-950/10"
        >
          <div className="mx-auto max-w-6xl px-4 py-3 grid grid-cols-2 gap-1.5">
            {appConfig.navLinks.header.map(({ label, href }) => {
              const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    setMobileOpen(false);
                    if (href === '/ask-ai') {
                      e.preventDefault();
                      openAiAssistant();
                    }
                  }}
                  className={`px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    isActive
                      ? 'bg-brand-50 text-brand-700 font-semibold border border-brand-200/70 dark:bg-brand-900/60 dark:text-brand-100 dark:border-brand-700/60'
                      : 'text-muted-foreground font-medium border border-transparent hover:text-foreground hover:bg-secondary/80'
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
