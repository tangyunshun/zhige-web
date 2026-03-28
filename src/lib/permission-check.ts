import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  getAuthUser,
  checkUserPermission,
  isAdmin,
  getUserRoleIds,
} from "@/lib/auth-utils";

export interface PermissionCheckResult {
  authorized: boolean;
  user?: any;
  error?: string;
  status?: number;
}

/**
 * 检查用户是否已登录
 */
export async function requireAuth(
  request?: any,
): Promise<PermissionCheckResult> {
  const user = await getAuthUser(request);
  if (!user) {
    return {
      authorized: false,
      error: "未登录",
      status: 401,
    };
  }
  return {
    authorized: true,
    user,
  };
}

/**
 * 检查用户是否拥有管理员权限（super_admin 或 admin 角色）
 */
export async function requireAdmin(): Promise<PermissionCheckResult> {
  const authResult = await requireAuth();
  if (!authResult.authorized) return authResult;

  const hasAdmin = await isAdmin();
  if (!hasAdmin) {
    return {
      authorized: false,
      user: authResult.user,
      error: "权限不足",
      status: 403,
    };
  }

  return {
    authorized: true,
    user: authResult.user,
  };
}

/**
 * 检查用户是否拥有超级管理员权限
 */
export async function requireSuperAdmin(): Promise<PermissionCheckResult> {
  const authResult = await requireAuth();
  if (!authResult.authorized) return authResult;

  const roleIds = await getUserRoleIds();
  if (!roleIds.includes("super_admin")) {
    return {
      authorized: false,
      user: authResult.user,
      error: "权限不足，需要超级管理员权限",
      status: 403,
    };
  }

  return {
    authorized: true,
    user: authResult.user,
  };
}

/**
 * 检查用户是否拥有指定权限
 * @param permissionId 权限ID，如 "admin_user_view"
 */
export async function requirePermission(
  permissionId: string,
): Promise<PermissionCheckResult> {
  const authResult = await requireAuth();
  if (!authResult.authorized) return authResult;

  const roleIds = await getUserRoleIds();

  if (roleIds.includes("super_admin")) {
    return {
      authorized: true,
      user: authResult.user,
    };
  }

  const hasPermission = await checkUserPermission(permissionId);
  if (!hasPermission) {
    return {
      authorized: false,
      user: authResult.user,
      error: "权限不足",
      status: 403,
    };
  }

  return {
    authorized: true,
    user: authResult.user,
  };
}

/**
 * 检查用户是否拥有任意一个指定权限
 * @param permissionIds 权限ID数组
 */
export async function requireAnyPermission(
  permissionIds: string[],
  request?: any,
): Promise<PermissionCheckResult> {
  const authResult = await requireAuth(request);
  if (!authResult.authorized) return authResult;

  const roleIds = await getUserRoleIds(request);

  if (roleIds.includes("super_admin")) {
    return {
      authorized: true,
      user: authResult.user,
    };
  }

  // 优化：只检查一次用户权限，而不是遍历每个权限ID
  const user = await getAuthUser(request);
  if (!user) {
    return {
      authorized: false,
      error: "未登录",
      status: 401,
    };
  }

  const userRoleIds = [user.role];
  if (userRoleIds.includes("super_admin")) {
    return {
      authorized: true,
      user: user,
    };
  }

  // 对于非超级管理员，检查是否有admin角色
  if (userRoleIds.includes("admin")) {
    return {
      authorized: true,
      user: user,
    };
  }

  // 其他角色暂时不允许访问
  return {
    authorized: false,
    user: authResult.user,
    error: "权限不足",
    status: 403,
  };
}

/**
 * 创建未授权响应
 */
export function unauthorizedResponse(error: string = "未登录"): NextResponse {
  return NextResponse.json({ success: false, error }, { status: 401 });
}

/**
 * 创建权限不足响应
 */
export function forbiddenResponse(error: string = "权限不足"): NextResponse {
  return NextResponse.json({ success: false, error }, { status: 403 });
}

/**
 * 创建权限检查失败的响应
 */
export function permissionDeniedResponse(
  result: PermissionCheckResult,
): NextResponse {
  if (result.status === 401) {
    return unauthorizedResponse(result.error);
  }
  return forbiddenResponse(result.error);
}

/**
 * 快捷方法：检查管理员权限并返回响应
 */
export async function withAdminCheck<T>(
  handler: (user: any) => Promise<T>,
): Promise<T | NextResponse> {
  const result = await requireAdmin();
  if (!result.authorized) {
    return permissionDeniedResponse(result);
  }
  return handler(result.user);
}

/**
 * 快捷方法：检查超级管理员权限并返回响应
 */
export async function withSuperAdminCheck<T>(
  handler: (user: any) => Promise<T>,
): Promise<T | NextResponse> {
  const result = await requireSuperAdmin();
  if (!result.authorized) {
    return permissionDeniedResponse(result);
  }
  return handler(result.user);
}

/**
 * 快捷方法：检查指定权限并返回响应
 */
export async function withPermissionCheck<T>(
  permissionId: string,
  handler: (user: any) => Promise<T>,
): Promise<T | NextResponse> {
  const result = await requirePermission(permissionId);
  if (!result.authorized) {
    return permissionDeniedResponse(result);
  }
  return handler(result.user);
}
