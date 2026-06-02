'use client';

import Link from 'next/link';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { usePathname } from 'next/navigation';
import { BookOpen, BrainCircuit, ClipboardList, FileText, History, LayoutDashboard, LogOut, Menu, PencilLine, Shield, Sparkles, Trophy, UserRound, X } from 'lucide-react';
import { useState } from 'react';
import type { UserProfile } from '@/types';
import { cx } from '@/lib/utils';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

interface SidebarProps {
  profile: UserProfile;
}

const baseNav = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/chat', label: 'Chat', icon: Sparkles },
  { href: '/quiz', label: 'Quiz & Tests', icon: ClipboardList },
  { href: '/practice', label: 'Practice', icon: PencilLine },
  { href: '/past-questions' as Route, label: 'Past Questions', icon: History },
  { href: '/leaderboard' as Route, label: 'Leaderboard', icon: Trophy },
  { href: '/analytics', label: 'Weak Areas', icon: BrainCircuit },
  { href: '/reports', label: 'Reports', icon: FileText },
  { href: '/progress', label: 'Progress', icon: BookOpen },
  { href: '/profile' as Route, label: 'Profile', icon: UserRound }
] as const satisfies ReadonlyArray<{ href: Route; label: string; icon: typeof LayoutDashboard }>;

export function DashboardSidebar({ profile }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const supabase = createSupabaseBrowserClient();
  const navItems = profile.role === 'admin' ? [...baseNav, { href: '/admin', label: 'Admin', icon: Shield }] : baseNav;

  return (
    <>
      <button
        type="button"
        className="fixed left-4 top-4 z-50 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm lg:hidden"
        onClick={() => setOpen((value) => !value)}
        aria-label="Open menu"
      >
        {open ? <X className="h-5 w-5 text-slate-700" /> : <Menu className="h-5 w-5 text-slate-700" />}
      </button>

      <aside
        className={cx(
          'fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-slate-50 p-5 transition-transform duration-200 lg:static lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <Link href="/dashboard" className="mb-10 flex items-center gap-2">
          <span className="text-2xl font-bold text-brand-500">Zyvora</span>
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-500">Tutor</span>
        </Link>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href as Route}
                onClick={() => setOpen(false)}
                className={cx(
                  'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors',
                  active ? 'bg-brand-500 text-white' : 'text-slate-600 hover:bg-white hover:text-slate-900'
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm font-semibold text-slate-900">{profile.full_name}</p>
          <p className="mt-1 text-xs text-slate-500">
            {profile.class}
            {profile.stream ? ` · ${profile.stream}` : ''}
          </p>
          <button
            type="button"
            onClick={async () => {
              await supabase.auth.signOut();
              router.push('/login');
              router.refresh();
            }}
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}