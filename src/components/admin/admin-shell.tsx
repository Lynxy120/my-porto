"use client";

import { useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AwardIcon,
  ArrowUpRightIcon,
  BriefcaseIcon,
  FolderIcon,
  LayoutDashboardIcon,
  Loader2Icon,
  LogOutIcon,
  MenuIcon,
  SettingsIcon,
  ShieldCheckIcon,
} from "lucide-react";
import { logoutAction } from "@/actions/auth.actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";

interface AdminShellProps {
  userEmail: string;
  mfaVerified: boolean;
  children: ReactNode;
}

const navigation = [
  {
    href: "/admin",
    label: "Security overview",
    icon: LayoutDashboardIcon,
  },
  {
    href: "/admin/projects",
    label: "Projects",
    icon: FolderIcon,
  },
  {
    href: "/admin/experiences",
    label: "Experiences",
    icon: BriefcaseIcon,
  },
  {
    href: "/admin/certificates",
    label: "Certificates",
    icon: AwardIcon,
  },
  {
    href: "/admin/settings",
    label: "Settings & backup",
    icon: SettingsIcon,
  },
  {
    href: "/admin/audit-logs",
    label: "Audit logs",
    icon: ShieldCheckIcon,
  },
];

function getInitials(email: string): string {
  return email.slice(0, 2).toUpperCase();
}

export function AdminShell({ userEmail, mfaVerified, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isSigningOut, startSignOut] = useTransition();

  function handleSignOut() {
    startSignOut(async () => {
      await logoutAction();
      router.replace("/login");
      router.refresh();
    });
  }

  function isActive(href: string): boolean {
    return href === "/admin" ? pathname === href : pathname.startsWith(href);
  }

  const navContent = (
    <div className="flex h-full flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-500 text-white shadow-lg shadow-sky-500/25">
          <ShieldCheckIcon className="size-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Portfolio CMS
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Admin console
          </p>
        </div>
      </div>

      <nav className="flex flex-col gap-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={
                active
                  ? "flex items-center gap-3 rounded-xl bg-sky-500/10 px-3 py-2 text-sm font-medium text-sky-700 ring-1 ring-sky-500/20 dark:bg-sky-500/15 dark:text-sky-200"
                  : "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100"
              }
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}

        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100"
        >
          <ArrowUpRightIcon className="size-4" />
          View public site
        </Link>
      </nav>

      <div className="mt-auto space-y-3 rounded-2xl border border-white/60 bg-white/60 p-3 backdrop-blur-md dark:border-sky-500/15 dark:bg-slate-900/50">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white dark:bg-sky-500 dark:text-slate-950">
            {getInitials(userEmail)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
              {userEmail}
            </p>
            <Badge
              variant={mfaVerified ? "secondary" : "destructive"}
              className="mt-1 gap-1 text-[10px]"
            >
              <ShieldCheckIcon className="size-3" />
              {mfaVerified ? "AAL2 verified" : "MFA required"}
            </Badge>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isSigningOut}
          onClick={handleSignOut}
          className="w-full justify-start text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
        >
          {isSigningOut ? (
            <Loader2Icon className="size-4 animate-spin" />
          ) : (
            <LogOutIcon className="size-4" />
          )}
          Sign out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 right-0 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl dark:bg-sky-500/10" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-indigo-400/15 blur-3xl dark:bg-indigo-500/10" />
      </div>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/60 bg-white/70 p-4 backdrop-blur-xl dark:border-sky-500/10 dark:bg-slate-950/70 lg:flex">
        {navContent}
      </aside>

      <div className="relative z-10 lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-white/60 bg-white/70 px-4 backdrop-blur-xl dark:border-sky-500/10 dark:bg-slate-950/70 sm:px-6">
          <div className="flex items-center gap-2">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Open navigation"
                    className="lg:hidden"
                  />
                }
              >
                <MenuIcon className="size-5" />
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-4">
                <SheetHeader className="sr-only">
                  <SheetTitle>Admin navigation</SheetTitle>
                </SheetHeader>
                {navContent}
              </SheetContent>
            </Sheet>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Admin
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Security & content console
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge
              variant="secondary"
              className="hidden gap-1 bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 sm:inline-flex"
            >
              <ShieldCheckIcon className="size-3" />
              MFA enabled
            </Badge>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
