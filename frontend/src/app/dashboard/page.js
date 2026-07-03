'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';

function StatCard({ label, value, href }) {
  return (
    <Link
      href={href}
      className="rounded-xl border border-slate-800 bg-slate-900 p-5 transition hover:border-brand-500"
    >
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-white">{value}</p>
    </Link>
  );
}

function DashboardContent() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ contacts: 0, catalog: 0, quotes: 0, users: 0 });

  useEffect(() => {
    async function load() {
      const requests = [
        api.get('/contacts?pageSize=1'),
        api.get('/catalog?pageSize=1'),
        api.get('/quotes?pageSize=1'),
      ];
      if (user.role === 'ADMIN') requests.push(api.get('/users?pageSize=1'));

      const results = await Promise.allSettled(requests);
      setStats({
        contacts: results[0].status === 'fulfilled' ? results[0].value.data.meta.total : 0,
        catalog: results[1].status === 'fulfilled' ? results[1].value.data.meta.total : 0,
        quotes: results[2].status === 'fulfilled' ? results[2].value.data.meta.total : 0,
        users: results[3]?.status === 'fulfilled' ? results[3].value.data.meta.total : 0,
      });
    }
    load();
  }, [user.role]);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-white">Welcome, {user.firstName} 👋</h1>
      <p className="mt-1 text-slate-400">Here&apos;s a snapshot of your sales operations.</p>

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Contacts" value={stats.contacts} href="/contacts" />
        <StatCard label="Catalog items" value={stats.catalog} href="/catalog" />
        <StatCard label="Quotes" value={stats.quotes} href="/quotes" />
        {user.role === 'ADMIN' && <StatCard label="Users" value={stats.users} href="/users" />}
      </div>

      <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="mb-2 text-lg font-semibold text-white">Need a laptop recommendation?</h2>
        <p className="mb-4 text-sm text-slate-400">
          Use the AI assistant to help customers pick the right laptop configuration based on budget and use case.
        </p>
        <Link
          href="/assistant"
          className="inline-block rounded-md bg-accent-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-accent-400"
        >
          Open AI Assistant →
        </Link>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
