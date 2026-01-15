'use client';

import { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { usePermissions } from '@/app/lib/role';

interface ProtectedInputProps extends InputHTMLAttributes<HTMLInputElement> {
  require?: 'edit';
}

export function ProtectedInput({
  require = 'edit',
  ...props
}: ProtectedInputProps) {
  const { canEdit, isViewer } = usePermissions();
  const isReadOnly = require === 'edit' && !canEdit;

  return (
    <input
      {...props}
      readOnly={isReadOnly}
      disabled={isReadOnly}
      className={`${props.className || ''} ${
        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : ''
      }`}
      title={isViewer ? 'Read-only mode' : props.title}
    />
  );
}

interface ProtectedTextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  require?: 'edit';
}

export function ProtectedTextarea({
  require = 'edit',
  ...props
}: ProtectedTextareaProps) {
  const { canEdit, isViewer } = usePermissions();
  const isReadOnly = require === 'edit' && !canEdit;

  return (
    <textarea
      {...props}
      readOnly={isReadOnly}
      disabled={isReadOnly}
      className={`${props.className || ''} ${
        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : ''
      }`}
      title={isViewer ? 'Read-only mode' : props.title}
    />
  );
}
