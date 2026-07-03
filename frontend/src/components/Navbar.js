'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const links = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/contacts', label: 'Contacts' },
  { href: '/catalog', label: 'Catalog' },
  { href: '/quotes', label: 'Quotes' },
  { href: '/assistant', label: 'AI Assistant' },
  { href: '/users', label: 'Users', adminOnly: true },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  if (!user) return null;

  return (
    <nav className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="text-lg font-semibold tracking-tight text-white">
            Laptop<span className="text-accent-400">Sales</span>
          </Link>
          <div className="hidden gap-1 md:flex">
            {links
              .filter((l) => !l.adminOnly || user.role === 'ADMIN')
              .map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    pathname === l.href
                      ? 'bg-brand-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {l.label}
                </Link>
              ))}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-slate-400 sm:inline">
            {user.firstName} <span className="rounded bg-slate-800 px-1.5 py-0.5 text-xs uppercase text-accent-400">{user.role}</span>
          </span>
          <button
            onClick={logout}
            className="rounded-md border border-slate-700 px-3 py-1.5 text-sm text-slate-200 hover:bg-slate-800"
          >
            Sign out
          </button>
        </div>
      </div>
    </nav>
  );
}
