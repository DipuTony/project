'use client';

import { useRole } from '@/app/lib/role';

export function RoleIndicator() {
  const { role } = useRole();

  const roleLabels = {
    viewer: 'Viewer (Read-only)',
    reviewer: 'Reviewer',
    admin: 'Admin',
  };

  const roleColors = {
    viewer: 'bg-gray-100 text-gray-700',
    reviewer: 'bg-blue-100 text-blue-700',
    admin: 'bg-purple-100 text-purple-700',
  };

  return (
    <div
      className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${roleColors[role]}`}
    >
      {roleLabels[role]}
    </div>
  );
}
