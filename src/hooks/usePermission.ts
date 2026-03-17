"use client";

import { useState, useEffect, useCallback } from "react";

export type PermissionStatus =
  | "granted" // 拥有权限
  | "denied" // 无权限，可申请
  | "pending" // 申请审核中
  | "rejected" // 申请被驳回
  | "expired"; // 权限已过期

export interface PermissionCheckResult {
  hasPermission: boolean;
  status: PermissionStatus;
  requestId?: string;
  expiresAt?: Date;
  rejectReason?: string;
}

export interface PermissionRequest {
  id: string;
  permissionId: string;
  permissionName: string;
  moduleName: string;
  reason: string;
  duration: string;
  status: "pending" | "approved" | "rejected" | "cancelled" | "expired";
  createdAt: Date;
  reviewedAt?: Date;
  reviewNote?: string;
  expiresAt?: Date;
}

// 时长选项
export const DURATION_OPTIONS = [
  { value: "1_month", label: "1个月", days: 30 },
  { value: "3_months", label: "3个月", days: 90 },
  { value: "6_months", label: "6个月", days: 180 },
  { value: "1_year", label: "1年", days: 365 },
  { value: "permanent", label: "永久", days: null },
] as const;

// 检查用户是否拥有指定权限
export async function checkPermission(
  permissionId: string,
): Promise<PermissionCheckResult> {
  try {
    const url = `/api/user/permissions/check?permissionId=${encodeURIComponent(permissionId)}`;

    const response = await fetch(url, {
      credentials: "include",
    });

    if (!response.ok) {
      console.error("权限检查失败:", response.status);
      return { hasPermission: false, status: "denied" };
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("检查权限失败:", error);
    return { hasPermission: false, status: "denied" };
  }
}

// 提交权限申请
export async function submitPermissionRequest(
  permissionId: string,
  reason: string,
  duration: string,
): Promise<{ success: boolean; message: string; requestId?: string }> {
  try {
    const response = await fetch("/api/user/permissions/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ permissionId, reason, duration }),
    });

    const data = await response.json();
    return {
      success: response.ok,
      message: data.message || (response.ok ? "申请提交成功" : "申请提交失败"),
      requestId: data.requestId,
    };
  } catch (error) {
    console.error("提交申请失败:", error);
    return { success: false, message: "网络错误，请重试" };
  }
}

// 批量提交权限申请
export async function submitBatchPermissionRequest(
  requests: { permissionId: string; reason: string; duration: string }[],
): Promise<{ success: boolean; message: string; results?: any[] }> {
  try {
    const response = await fetch("/api/user/permissions/request/batch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ requests }),
    });

    const data = await response.json();
    return {
      success: response.ok,
      message:
        data.message || (response.ok ? "批量申请提交成功" : "批量申请提交失败"),
      results: data.results,
    };
  } catch (error) {
    console.error("批量提交申请失败:", error);
    return { success: false, message: "网络错误，请重试" };
  }
}

// 撤销权限申请
export async function cancelPermissionRequest(
  requestId: string,
): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch(
      `/api/user/permissions/request/${requestId}/cancel`,
      {
        method: "POST",
        credentials: "include",
      },
    );

    const data = await response.json();
    return {
      success: response.ok,
      message: data.message || (response.ok ? "撤销成功" : "撤销失败"),
    };
  } catch (error) {
    console.error("撤销申请失败:", error);
    return { success: false, message: "网络错误，请重试" };
  }
}

// 获取用户的权限申请记录
export async function getPermissionRequests(): Promise<PermissionRequest[]> {
  try {
    const response = await fetch("/api/user/permissions/requests", {
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error("获取申请记录失败");
    }

    const data = await response.json();
    return data.requests || [];
  } catch (error) {
    console.error("获取申请记录失败:", error);
    return [];
  }
}

// 获取时长标签
export function getDurationLabel(duration: string): string {
  const option = DURATION_OPTIONS.find((opt) => opt.value === duration);
  return option?.label || duration;
}

// 计算到期时间
export function calculateExpiryDate(
  duration: string,
  startDate: Date = new Date(),
): Date | null {
  const option = DURATION_OPTIONS.find((opt) => opt.value === duration);
  if (!option || option.days === null) return null;

  const expiry = new Date(startDate);
  expiry.setDate(expiry.getDate() + option.days);
  return expiry;
}

// Hook: 使用权限检测
export function usePermission(permissionId: string) {
  const [result, setResult] = useState<PermissionCheckResult>({
    hasPermission: false,
    status: "denied",
  });
  const [loading, setLoading] = useState(true);

  const check = useCallback(async () => {
    setLoading(true);
    const checkResult = await checkPermission(permissionId);
    setResult(checkResult);
    setLoading(false);
  }, [permissionId]);

  useEffect(() => {
    check();
  }, [check]);

  return {
    ...result,
    loading,
    refresh: check,
  };
}

// Hook: 使用权限申请
export function usePermissionRequest() {
  const [submitting, setSubmitting] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const submit = useCallback(
    async (permissionId: string, reason: string, duration: string) => {
      setSubmitting(true);
      const result = await submitPermissionRequest(
        permissionId,
        reason,
        duration,
      );
      setSubmitting(false);
      return result;
    },
    [],
  );

  const submitBatch = useCallback(
    async (
      requests: { permissionId: string; reason: string; duration: string }[],
    ) => {
      setSubmitting(true);
      const result = await submitBatchPermissionRequest(requests);
      setSubmitting(false);
      return result;
    },
    [],
  );

  const cancel = useCallback(async (requestId: string) => {
    setCancelling(true);
    const result = await cancelPermissionRequest(requestId);
    setCancelling(false);
    return result;
  }, []);

  return {
    submit,
    submitBatch,
    cancel,
    submitting,
    cancelling,
  };
}
