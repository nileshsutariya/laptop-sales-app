'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (adminOnly && user.role !== 'ADMIN') {
      router.replace('/dashboard');
    }
  }, [user, loading, adminOnly, router]);

  if (loading || !user || (adminOnly && user.role !== 'ADMIN')) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-slate-400">
        Loading...
      </div>
    );
  }

  return children;
}
