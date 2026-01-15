'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

type Role = 'viewer' | 'reviewer' | 'admin';

export default function HomePage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>('reviewer');

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-xl bg-white rounded-lg shadow p-6 space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold text-black">
            Evidence Review Workbench
          </h1>
          <p className="text-sm text-gray-600">
            Demo workflow for prior authorization review.
            All data shown is synthetic and handled in-memory only.
          </p>
        </header>

        {/* Role Selector */}
        <section className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Select role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            className="w-full border rounded px-3 py-2 text-sm text-gray-700"
          >
            <option value="viewer">Viewer (read-only)</option>
            <option value="reviewer">Reviewer (edit & submit)</option>
            <option value="admin">Admin (audit access)</option>
          </select>

          <p className="text-xs text-gray-500">
            Role is simulated client-side for demo purposes.
          </p>
        </section>

        {/* CTA */}
        <section className="flex justify-end">
          <button
            onClick={() => {
              // role intentionally kept in memory (no storage)
              (window as any).__APP_ROLE__ = role;
              router.push('/cases');
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
          >
            Go to Case Queue →
          </button>
        </section>

        {/* Footer note */}
        <footer className="text-xs text-gray-400 border-t pt-4">
          Designed to demonstrate workflow correctness, performance,
          auditability, and PHI-conscious UI patterns.
        </footer>
      </div>
    </main>
  );
}
