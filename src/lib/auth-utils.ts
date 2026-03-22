import { cookies } from "next/headers";
import { db } from "@/lib/db";

export function parseUserIdFromCookie(
  cookieValue: string | undefined,
): string | null {
  if (!cookieValue) return null;
  if (cookieValue.includes(":")) {
    return cookieValue.split(":")[0];
  }
  return cookieValue;
}

export async function getCurrentUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get("zhige_token")?.value;
  return parseUserIdFromCookie(cookieValue);
}

export async function getAuthUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("zhige_token")?.value;

  if (!token) {
    return null;
  }

  const tokenParts = token.split(":");
  const userId = tokenParts[0];
  const cookieRole = tokenParts[1];
  const cookieSessionToken = tokenParts[2];

  if (!userId) {
    return null;
  }

  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
      userProfile: true,
      userRoles: {
        include: {
          role: true,
        },
      },
    },
  });

  if (!user) return null;

  if (cookieSessionToken && user.sessionToken !== cookieSessionToken) {
    return null;
  }

  let userRole = cookieRole || "user";

  if (!cookieRole && user.userRoles && user.userRoles.length > 0) {
    const roleIds = user.userRoles.map((ur) => ur.role.roleId);
    if (roleIds.includes("super_admin")) {
      userRole = "super_admin";
    } else if (roleIds.includes("admin")) {
      userRole = "admin";
    } else if (roleIds.includes("creator")) {
      userRole = "creator";
    }
  }

  return {
    ...user,
    role: userRole,
  };
}

/**
 * 验证当前用户是否为超级管理员
 * @throws {Error} UNAUTHORIZED 或 FORBIDDEN
 */
export async function requireSuperAdmin() {
  const user = await getAuthUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  if (user.role !== "super_admin") {
    throw new Error("FORBIDDEN");
  }
}

/**
 * 检查用户是否拥有指定权限
 * @param permissionId 权限ID，如 "admin_user_view"
 * @returns 是否拥有权限
 */
export async function checkUserPermission(permissionId: string): Promise<boolean> {
  const user = await getAuthUser();
  if (!user) return false;

  const userRoleIds = user.userRoles?.map((ur) => ur.role.roleId) || [];

  if (userRoleIds.includes("super_admin")) return true;

  const rolePermissions = await db.rolePermission.findFirst({
    where: {
      permissionId,
      roleId: { in: userRoleIds },
    },
  });

  return !!rolePermissions;
}

/**
 * 检查用户是否拥有管理员权限（super_admin 或 admin 角色）
 * @returns 是否拥有管理员权限
 */
export async function isAdmin(): Promise<boolean> {
  const user = await getAuthUser();
  if (!user) return false;

  const userRoleIds = user.userRoles?.map((ur) => ur.role.roleId) || [];
  return userRoleIds.includes("super_admin") || userRoleIds.includes("admin");
}

/**
 * 检查用户是否拥有指定角色
 * @param roleId 角色ID
 * @returns 是否拥有该角色
 */
export async function hasRole(roleId: string): Promise<boolean> {
  const user = await getAuthUser();
  if (!user) return false;

  const userRoleIds = user.userRoles?.map((ur) => ur.role.roleId) || [];
  return userRoleIds.includes(roleId);
}

/**
 * 获取用户的所有角色ID
 * @returns 角色ID数组
 */
export async function getUserRoleIds(): Promise<string[]> {
  const user = await getAuthUser();
  if (!user) return [];
  return user.userRoles?.map((ur) => ur.role.roleId) || [];
}

/**
 * 获取用户的所有权限ID
 * @returns 权限ID数组
 */
export async function getUserPermissions(): Promise<string[]> {
  const user = await getAuthUser();
  if (!user) return [];

  const userRoleIds = user.userRoles?.map((ur) => ur.role.roleId) || [];
  if (userRoleIds.includes("super_admin")) {
    const allPermissions = await db.permission.findMany({
      where: { isActive: true },
      select: { permissionId: true },
    });
    return allPermissions.map((p) => p.permissionId);
  }

  const rolePermissions = await db.rolePermission.findMany({
    where: {
      roleId: { in: userRoleIds },
    },
    select: { permissionId: true },
  });

  return [...new Set(rolePermissions.map((rp) => rp.permissionId))];
}
