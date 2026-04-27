import type { ReactNode } from "react";
import Link from "next/link";

import { LogoutButton } from "@/components/auth/logout-button";
import { getRoleLabel } from "@/lib/auth/roles";
import type { AppUser } from "@/types/auth";

type NavigationItem = {
  href: string;
  label: string;
  description: string;
};

type AppShellProps = {
  title: string;
  user: AppUser;
  navigation: NavigationItem[];
  children: ReactNode;
};

export function AppShell({ title, user, navigation, children }: AppShellProps) {
  return (
    <div className="min-h-screen">
      <div className="mx-auto grid min-h-screen max-w-[1600px] gap-6 px-4 py-4 lg:grid-cols-[280px_minmax(0,1fr)] lg:px-6">
        <aside className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)] lg:overflow-y-auto">
          <div className="space-y-6">
            <div className="rounded-[1.5rem] bg-[linear-gradient(145deg,#1f5c3b_0%,#153826_100%)] p-5 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/70">Portal</p>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight">{title}</h1>
              <p className="mt-4 text-sm text-white/75">
                {getRoleLabel(user.role)} workflow and role boundaries are enforced from the authenticated session.
              </p>
            </div>

            <div className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-strong)] p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">Current user</p>
              <div className="mt-3 space-y-1">
                <p className="font-semibold text-[var(--foreground)]">{user.name}</p>
                <p className="text-sm text-[var(--muted)]">{user.email}</p>
                <p className="inline-flex rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
                  {getRoleLabel(user.role)}
                </p>
              </div>
            </div>

            <nav className="space-y-2">
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-[1.25rem] border border-transparent bg-[var(--surface-strong)] px-4 py-3 transition hover:border-[var(--border)] hover:bg-white"
                >
                  <p className="font-medium text-[var(--foreground)]">{item.label}</p>
                  <p className="mt-1 text-sm leading-5 text-[var(--muted)]">{item.description}</p>
                </Link>
              ))}
            </nav>

            <LogoutButton />
          </div>
        </aside>

        <main className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
