'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type AppRole = 'viewer' | 'reviewer' | 'admin';

interface RoleContextType {
  role: AppRole;
  setRole: (role: AppRole) => void;
  canEdit: boolean;
  canSubmit: boolean;
  canViewAudit: boolean;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<AppRole>('viewer');

  // Initialize role from window storage (set by home page)
  useEffect(() => {
    const storedRole = (window as any).__APP_ROLE__ as AppRole | undefined;
    if (storedRole && ['viewer', 'reviewer', 'admin'].includes(storedRole)) {
      setRoleState(storedRole);
    }
  }, []);

  const setRole = (newRole: AppRole) => {
    setRoleState(newRole);
    (window as any).__APP_ROLE__ = newRole;
  };

  const canEdit = role === 'reviewer' || role === 'admin';
  const canSubmit = role === 'reviewer' || role === 'admin';
  const canViewAudit = role === 'admin';

  return (
    <RoleContext.Provider
      value={{ role, setRole, canEdit, canSubmit, canViewAudit }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) {
    // Fallback if provider not used
    const role = ((window as any).__APP_ROLE__ as AppRole) || 'viewer';
    return {
      role,
      setRole: () => {},
      canEdit: role === 'reviewer' || role === 'admin',
      canSubmit: role === 'reviewer' || role === 'admin',
      canViewAudit: role === 'admin',
    };
  }
  return context;
}

// Permission checking utilities
export function usePermissions() {
  const { canEdit, canSubmit, canViewAudit, role } = useRole();
  return {
    canEdit,
    canSubmit,
    canViewAudit,
    isViewer: role === 'viewer',
    isReviewer: role === 'reviewer',
    isAdmin: role === 'admin',
  };
}

// Component wrapper for conditional rendering based on permissions
interface PermissionGateProps {
  require: 'edit' | 'submit' | 'audit';
  fallback?: ReactNode;
  children: ReactNode;
}

export function PermissionGate({
  require,
  fallback,
  children,
}: PermissionGateProps) {
  const { canEdit, canSubmit, canViewAudit } = useRole();

  const hasPermission =
    (require === 'edit' && canEdit) ||
    (require === 'submit' && canSubmit) ||
    (require === 'audit' && canViewAudit);

  if (!hasPermission) {
    return fallback ? <>{fallback}</> : null;
  }

  return <>{children}</>;
}

// Visual indicator component for read-only state
export function ReadOnlyBadge() {
  const { isViewer } = usePermissions();
  if (!isViewer) return null;

  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-600">
      Read-only
    </span>
  );
}

// Disabled wrapper that shows tooltip explaining why action is disabled
interface DisabledActionProps {
  reason: string;
  children: ReactNode;
  className?: string;
}

export function DisabledAction({
  reason,
  children,
  className = '',
}: DisabledActionProps) {
  return (
    <div
      className={`relative ${className}`}
      title={reason}
    >
      <div className="pointer-events-none opacity-50">{children}</div>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[10px] text-gray-500 bg-white px-1 rounded border">
          {reason}
        </span>
      </div>
    </div>
  );
}
