'use client';

import { ReactNode } from 'react';
import { usePermissions, DisabledAction } from '@/app/lib/role';

interface ProtectedButtonProps {
  require: 'edit' | 'submit';
  onClick?: () => void;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  title?: string;
}

export function ProtectedButton({
  require,
  onClick,
  children,
  className = '',
  disabled = false,
  title,
}: ProtectedButtonProps) {
  const { canEdit, canSubmit, isViewer } = usePermissions();

  const hasPermission =
    (require === 'edit' && canEdit) || (require === 'submit' && canSubmit);

  const isDisabled = !hasPermission || disabled;
  const reason = isViewer
    ? 'Read-only mode'
    : !hasPermission
      ? 'Insufficient permissions'
      : undefined;

  if (!hasPermission) {
    return (
      <DisabledAction reason={reason || 'Action not available'}>
        <button
          disabled
          className={`${className} cursor-not-allowed`}
          title={title || reason}
        >
          {children}
        </button>
      </DisabledAction>
    );
  }

  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      className={className}
      title={title}
    >
      {children}
    </button>
  );
}
