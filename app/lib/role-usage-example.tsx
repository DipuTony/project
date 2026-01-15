/**
 * Example usage of role-based UI components
 * 
 * This file demonstrates how to use the role-handling system.
 * Copy patterns from here into your components.
 */

'use client';

import {
  useRole,
  usePermissions,
  PermissionGate,
  ReadOnlyBadge,
  DisabledAction,
} from './role';
import { ProtectedButton } from '../components/ProtectedButton';
import { ProtectedInput, ProtectedTextarea } from '../components/ProtectedInput';
import { ReadOnlyOverlay } from '../components/ReadOnlyOverlay';
import { RoleIndicator } from '../components/RoleIndicator';

// Example 1: Using hooks to check permissions
export function ExampleWithHooks() {
  const { canEdit, canSubmit } = usePermissions();

  return (
    <div>
      {canEdit && <button>Edit Field</button>}
      {canSubmit && <button>Submit Decision</button>}
    </div>
  );
}

// Example 2: Using PermissionGate for conditional rendering
export function ExampleWithGate() {
  return (
    <div>
      <PermissionGate require="edit">
        <button>Edit Button</button>
      </PermissionGate>

      <PermissionGate
        require="submit"
        fallback={<p className="text-xs text-gray-500">Submit not available</p>}
      >
        <button>Submit Decision</button>
      </PermissionGate>
    </div>
  );
}

// Example 3: Using ProtectedButton
export function ExampleProtectedButton() {
  return (
    <div>
      <ProtectedButton require="edit" onClick={() => console.log('edit')}>
        Edit Field
      </ProtectedButton>

      <ProtectedButton require="submit" onClick={() => console.log('submit')}>
        Submit Decision
      </ProtectedButton>
    </div>
  );
}

// Example 4: Using ProtectedInput/Textarea
export function ExampleProtectedInputs() {
  return (
    <div>
      <ProtectedInput
        type="text"
        value="Some value"
        onChange={(e) => console.log(e.target.value)}
        className="border rounded px-2 py-1"
      />

      <ProtectedTextarea
        value="Some text"
        onChange={(e) => console.log(e.target.value)}
        className="border rounded px-2 py-1"
      />
    </div>
  );
}

// Example 5: Using ReadOnlyOverlay for entire sections
export function ExampleReadOnlySection() {
  return (
    <ReadOnlyOverlay message="This section is read-only">
      <div className="border rounded p-4">
        <input type="text" defaultValue="Cannot edit" />
        <button>Cannot click</button>
      </div>
    </ReadOnlyOverlay>
  );
}

// Example 6: Showing role indicator and badge
export function ExampleRoleDisplay() {
  return (
    <div className="flex items-center gap-2">
      <RoleIndicator />
      <ReadOnlyBadge />
    </div>
  );
}

// Example 7: Complete form example
export function ExampleForm() {
  const { canEdit, canSubmit } = usePermissions();

  return (
    <form>
      <div>
        <label>Field Name</label>
        <ProtectedInput
          type="text"
          defaultValue="Value"
          className="border rounded px-2 py-1"
        />
        {!canEdit && (
          <span className="text-xs text-gray-500 ml-2">Read-only</span>
        )}
      </div>

      <div className="mt-4">
        <PermissionGate require="submit">
          <ProtectedButton
            require="submit"
            onClick={(e) => {
              e.preventDefault();
              console.log('Submitted');
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            Submit
          </ProtectedButton>
        </PermissionGate>
      </div>
    </form>
  );
}
