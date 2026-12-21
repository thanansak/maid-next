"use client";

import { useAuth } from "@/hooks/useAuth";

/**
 * Hook to check permissions of the currently authenticated user.
 *
 * @example
 * ```tsx
 * const { can, canAny } = usePermission();
 *
 * if (can("roles.create")) { ... }
 * if (canAny("roles.edit", "roles.delete")) { ... }
 * ```
 */
export function usePermission() {
  const { user } = useAuth();

  /** Check if user has a specific permission */
  const can = (permission: string): boolean =>
    user?.permissions?.includes(permission) ?? false;

  /** Check if user has any of the given permissions */
  const canAny = (...permissions: string[]): boolean => permissions.some(can);

  return { can, canAny };
}
