"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/components/auth/AuthProvider";

interface UsePermissionReturn {
  hasPermission: (permissionId: string) => boolean;
  hasAnyPermission: (permissionIds: string[]) => boolean;
  hasAllPermissions: (permissionIds: string[]) => boolean;
  hasRole: (roleId: string) => boolean;
  isLoading: boolean;
  refresh: () => Promise<void>;
}

interface PermissionData {
  userId: string;
  username: string;
  roles: string[];
  permissions: string[];
}

export interface PermissionCheckResult {
  hasPermission: boolean;
  status: "granted" | "denied" | "pending" | "expired" | "rejected";
  request?: {
    id: string;
    status: string;
    expiresAt: string;
    reason: string;
    createdAt: string;
  };
}

export const DURATION_OPTIONS = [
  { value: "1_week", label: "1周" },
  { value: "1_month", label: "1个月" },
  { value: "3_months", label: "3个月" },
  { value: "6_months", label: "6个月" },
  { value: "1_year", label: "1年" },
  { value: "permanent", label: "永久" },
] as const;

export function getDurationLabel(value: string): string {
  const option = DURATION_OPTIONS.find((opt) => opt.value === value);
  return option?.label || value;
}

let cachedPermissions: PermissionData | null = null;
let fetchPromise: Promise<PermissionData | null> | null = null;

export function usePermission(): UsePermissionReturn {
  const { user } = useAuth();
  const [permissionData, setPermissionData] = useState<PermissionData | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);

  const fetchPermissions = useCallback(async () => {
    if (fetchPromise) {
      return fetchPromise;
    }

    fetchPromise = fetch("/api/auth/permissions", {
      credentials: "include",
    })
      .then((res) => {
        // 检查响应状态
        if (!res.ok) {
          // 未登录或其他错误，清空缓存
          cachedPermissions = null;
          return null;
        }
        // 尝试解析 JSON
        return res.json().catch(() => {
          // JSON 解析失败，清空缓存
          cachedPermissions = null;
          return null;
        });
      })
      .then((result) => {
        if (result && result.success && result.data) {
          cachedPermissions = result.data;
          return result.data;
        }
        // 未登录或获取失败时，清空缓存
        cachedPermissions = null;
        return null;
      })
      .finally(() => {
        fetchPromise = null;
      });

    return fetchPromise;
  }, []);

  useEffect(() => {
    setIsLoading(true);
    // 先清空权限数据，确保未登录时显示灰色按钮
    setPermissionData(null);
    fetchPermissions().then((data) => {
      setPermissionData(data);
      setIsLoading(false);
    });
  }, [fetchPermissions, user]);

  const hasPermission = useCallback(
    (permissionId: string): boolean => {
      if (!permissionData) return false;
      if (permissionData.roles.includes("super_admin")) return true;
      return permissionData.permissions.includes(permissionId);
    },
    [permissionData],
  );

  const hasAnyPermission = useCallback(
    (permissionIds: string[]): boolean => {
      if (!permissionData) return false;
      if (permissionData.roles.includes("super_admin")) return true;
      return permissionIds.some((id) =>
        permissionData.permissions.includes(id),
      );
    },
    [permissionData],
  );

  const hasAllPermissions = useCallback(
    (permissionIds: string[]): boolean => {
      if (!permissionData) return false;
      if (permissionData.roles.includes("super_admin")) return true;
      return permissionIds.every((id) =>
        permissionData.permissions.includes(id),
      );
    },
    [permissionData],
  );

  const hasRole = useCallback(
    (roleId: string): boolean => {
      if (!permissionData) return false;
      return permissionData.roles.includes(roleId);
    },
    [permissionData],
  );

  const refresh = useCallback(async () => {
    setIsLoading(true);
    cachedPermissions = null;
    const data = await fetchPermissions();
    setPermissionData(data);
    setIsLoading(false);
  }, [fetchPermissions]);

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasRole,
    isLoading,
    refresh,
  };
}

export function usePermissionCheck(permissionId: string): {
  hasPermission: boolean;
  isLoading: boolean;
} {
  const { hasPermission, isLoading } = usePermission();
  return {
    hasPermission: hasPermission(permissionId),
    isLoading,
  };
}

export function useRoleCheck(roleId: string): {
  hasRole: boolean;
  isLoading: boolean;
} {
  const { hasRole, isLoading } = usePermission();
  return {
    hasRole: hasRole(roleId),
    isLoading,
  };
}

import { adminApi, clientApi } from "@/lib/api";

export async function checkPermission(
  permissionId: string,
): Promise<PermissionCheckResult> {
  try {
    // 使用API客户端发送请求，确保使用相同的token来源
    const api =
      typeof window !== "undefined" &&
      window.location.pathname.startsWith("/admin")
        ? adminApi
        : clientApi;
    const response = await api.post("/auth/check-permission", { permissionId });

    // 检查响应数据
    if (response.data && response.data.success) {
      return {
        hasPermission: response.data.hasPermission || false,
        status:
          response.data.status ||
          (response.data.hasPermission ? "granted" : "denied"),
        request: response.data.request,
      };
    }

    return {
      hasPermission: false,
      status: "denied",
    };
  } catch (error) {
    console.error("检查权限失败:", error);
    return {
      hasPermission: false,
      status: "denied",
    };
  }
}

export async function submitPermissionRequest(
  permissionId: string,
  reason: string,
  duration: string,
): Promise<{
  success: boolean;
  error?: string;
  message?: string;
  requestId?: string;
}> {
  try {
    const response = await fetch("/api/auth/permission-requests", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        permissionId,
        reason,
        duration,
      }),
    });

    const result = await response.json();

    return {
      success: result.success || false,
      error: result.error,
      message: result.message,
      requestId: result.data?.id,
    };
  } catch (error) {
    console.error("提交权限申请失败:", error);
    return {
      success: false,
      error: "提交申请失败，请稍后重试",
    };
  }
}

export async function submitBatchPermissionRequest(
  requests: Array<{ permissionId: string; reason: string; duration: string }>,
): Promise<{
  success: boolean;
  error?: string;
  message?: string;
  results?: Array<{ permissionId: string; success: boolean; error?: string }>;
}> {
  try {
    const response = await fetch("/api/auth/permission-requests/batch", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ requests }),
    });

    const result = await response.json();

    return {
      success: result.success || false,
      error: result.error,
      message: result.message,
      results: result.results,
    };
  } catch (error) {
    console.error("批量提交权限申请失败:", error);
    return {
      success: false,
      error: "批量提交申请失败，请稍后重试",
    };
  }
}

export async function cancelPermissionRequest(
  requestId: string,
): Promise<{ success: boolean; error?: string; message?: string }> {
  try {
    const response = await fetch(`/api/auth/permission-requests/${requestId}`, {
      method: "DELETE",
      credentials: "include",
    });

    const result = await response.json();

    return {
      success: result.success || false,
      error: result.error,
      message: result.message,
    };
  } catch (error) {
    console.error("取消权限申请失败:", error);
    return {
      success: false,
      error: "取消申请失败，请稍后重试",
    };
  }
}

export async function getPermissionRequests(): Promise<{
  success: boolean;
  error?: string;
  data?: Array<{
    id: string;
    permissionId: string;
    permissionName: string;
    moduleName: string;
    status:
      | "pending"
      | "approved"
      | "rejected"
      | "cancelled"
      | "expired"
      | "revoked";
    reason: string;
    duration: string;
    durationLabel?: string;
    createdAt: string;
    reviewedAt?: string;
    reviewedBy?: string;
    reviewNote?: string;
    expiresAt?: string;
  }>;
}> {
  try {
    const response = await fetch("/api/auth/permission-requests", {
      method: "GET",
      credentials: "include",
    });

    const result = await response.json();

    return {
      success: result.success || false,
      error: result.error,
      data: result.data,
    };
  } catch (error) {
    console.error("获取权限申请列表失败:", error);
    return {
      success: false,
      error: "获取权限申请列表失败，请稍后重试",
    };
  }
}
