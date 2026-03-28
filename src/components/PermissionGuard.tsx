"use client";

import React from "react";
import { usePermission } from "@/hooks/usePermission";

interface PermissionGuardProps {
  permission?: string;
  permissions?: string[];
  requireAll?: boolean;
  role?: string;
  roles?: string[];
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function PermissionGuard({
  permission,
  permissions,
  requireAll = false,
  role,
  roles,
  fallback = null,
  children,
}: PermissionGuardProps) {
  const {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasRole,
    isLoading,
  } = usePermission();

  if (isLoading) {
    return <>{fallback}</>;
  }

  if (permission) {
    if (!hasPermission(permission)) {
      return <>{fallback}</>;
    }
  }

  if (permissions && permissions.length > 0) {
    if (requireAll) {
      if (!hasAllPermissions(permissions)) {
        return <>{fallback}</>;
      }
    } else {
      if (!hasAnyPermission(permissions)) {
        return <>{fallback}</>;
      }
    }
  }

  if (role) {
    if (!hasRole(role)) {
      return <>{fallback}</>;
    }
  }

  if (roles && roles.length > 0) {
    if (!roles.some((r) => hasRole(r))) {
      return <>{fallback}</>;
    }
  }

  return <>{children}</>;
}

interface AdminGuardProps {
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function AdminGuard({ fallback = null, children }: AdminGuardProps) {
  return (
    <PermissionGuard roles={["admin", "super_admin"]} fallback={fallback}>
      {children}
    </PermissionGuard>
  );
}

export function SuperAdminGuard({
  fallback = null,
  children,
}: AdminGuardProps) {
  return (
    <PermissionGuard role="super_admin" fallback={fallback}>
      {children}
    </PermissionGuard>
  );
}

export default PermissionGuard;
