'use client';

import { ReactNode } from 'react';
import { usePermissions } from '@/app/lib/role';

interface ReadOnlyOverlayProps {
  children: ReactNode;
  message?: string;
}

export function ReadOnlyOverlay({
  children,
  message = 'Read-only mode',
}: ReadOnlyOverlayProps) {
  const { isViewer } = usePermissions();

  if (!isViewer) {
    return <>{children}</>;
  }

  return (
    <div className="relative">
      <div className="opacity-60 pointer-events-none">{children}</div>
      <div className="absolute inset-0 flex items-center justify-center bg-gray-50/50 rounded">
        <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded border shadow-sm">
          {message}
        </span>
      </div>
    </div>
  );
}
