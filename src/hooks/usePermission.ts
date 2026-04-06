import { useState, useEffect } from "react";
import { PERMISSIONS } from "@/config/permissions";

export interface UsePermissionResult {
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
  hasRole: (role: string) => boolean;
  isAdmin: boolean;
  isLoading: boolean;
}

export interface PermissionCheckResult {
  authorized: boolean;
  user?: any;
  error?: string;
  status?: number;
}

export interface PermissionRequest {
  id: string;
  userId: string;
  permissionId: string;
  permissionName: string;
  moduleName: string;
  duration: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  expiresAt?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewComment?: string;
}

export const DURATION_OPTIONS = [
  { value: "1d", label: "1 天" },
  { value: "3d", label: "3 天" },
  { value: "1w", label: "1 周" },
  { value: "2w", label: "2 周" },
  { value: "1m", label: "1 个月" },
  { value: "3m", label: "3 个月" },
  { value: "6m", label: "6 个月" },
  { value: "1y", label: "1 年" },
  { value: "permanent", label: "永久" },
] as const;

export type DurationValue = (typeof DURATION_OPTIONS)[number]["value"];

/**
 * 获取时长标签
 */
export function getDurationLabel(duration: string): string {
  const option = DURATION_OPTIONS.find((opt) => opt.value === duration);
  return option?.label || duration;
}

/**
 * 权限检查 Hook
 */
export function usePermission(): UsePermissionResult {
  const [permissions, setPermissions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 模拟权限加载，实际应该从后端获取
    const loadPermissions = async () => {
      try {
        // TODO: 从后端 API 获取用户权限
        setPermissions([]);
      } catch (error) {
        console.error("Failed to load permissions:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadPermissions();
  }, []);

  const hasPermission = (permission: string): boolean => {
    return permissions.includes(permission);
  };

  const hasAnyPermission = (permissionsList: string[]): boolean => {
    return permissionsList.some((p) => permissions.includes(p));
  };

  const hasAllPermissions = (permissionsList: string[]): boolean => {
    return permissionsList.every((p) => permissions.includes(p));
  };

  const hasRole = (role: string): boolean => {
    // TODO: 从后端 API 获取用户角色
    return false;
  };

  const isAdmin = hasPermission(PERMISSIONS.ADMIN.ACCESS);

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasRole,
    isAdmin,
    isLoading,
  };
}

/**
 * 检查权限
 */
export async function checkPermission(
  permission: string,
): Promise<PermissionCheckResult> {
  try {
    const response = await fetch("/api/user/permissions/check", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ permission }),
    });

    if (!response.ok) {
      return {
        authorized: false,
        error: "权限检查失败",
        status: response.status,
      };
    }

    const data = await response.json();
    return {
      authorized: data.authorized,
      user: data.user,
    };
  } catch (error) {
    console.error("Permission check failed:", error);
    return {
      authorized: false,
      error: error instanceof Error ? error.message : "权限检查失败",
      status: 500,
    };
  }
}

/**
 * 提交权限申请
 */
export async function submitPermissionRequest(
  permissionId: string,
  permissionName: string,
  duration: DurationValue,
  reason: string,
): Promise<{ success: boolean; requestId?: string; error?: string }> {
  try {
    const response = await fetch("/api/permissions/requests", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        permissionId,
        permissionName,
        duration,
        reason,
      }),
    });

    if (!response.ok) {
      const data = await response.json();
      return {
        success: false,
        error: data.error || "提交失败",
      };
    }

    const data = await response.json();
    return {
      success: true,
      requestId: data.requestId,
    };
  } catch (error) {
    console.error("Failed to submit permission request:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "提交失败",
    };
  }
}

/**
 * 批量提交权限申请
 */
export async function submitBatchPermissionRequest(
  requests: Array<{
    permissionId: string;
    permissionName: string;
    duration: DurationValue;
    reason: string;
  }>,
): Promise<{ success: boolean; requestIds?: string[]; error?: string }> {
  try {
    const response = await fetch("/api/permissions/requests/batch", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ requests }),
    });

    if (!response.ok) {
      const data = await response.json();
      return {
        success: false,
        error: data.error || "批量提交失败",
      };
    }

    const data = await response.json();
    return {
      success: true,
      requestIds: data.requestIds,
    };
  } catch (error) {
    console.error("Failed to submit batch permission requests:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "批量提交失败",
    };
  }
}

/**
 * 取消权限申请
 */
export async function cancelPermissionRequest(
  requestId: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(`/api/permissions/requests/${requestId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const data = await response.json();
      return {
        success: false,
        error: data.error || "取消失败",
      };
    }

    return { success: true };
  } catch (error) {
    console.error("Failed to cancel permission request:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "取消失败",
    };
  }
}

/**
 * 获取权限申请列表
 */
export async function getPermissionRequests(filter?: {
  status?: string;
  userId?: string;
  page?: number;
  limit?: number;
}): Promise<{
  success: boolean;
  requests?: PermissionRequest[];
  total?: number;
  error?: string;
}> {
  try {
    const params = new URLSearchParams();
    if (filter?.status) params.append("status", filter.status);
    if (filter?.userId) params.append("userId", filter.userId);
    if (filter?.page) params.append("page", filter.page.toString());
    if (filter?.limit) params.append("limit", filter.limit.toString());

    const response = await fetch(
      `/api/permissions/requests?${params.toString()}`,
    );

    if (!response.ok) {
      const data = await response.json();
      return {
        success: false,
        error: data.error || "获取失败",
      };
    }

    const data = await response.json();
    return {
      success: true,
      requests: data.requests,
      total: data.total,
    };
  } catch (error) {
    console.error("Failed to get permission requests:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "获取失败",
    };
  }
}
