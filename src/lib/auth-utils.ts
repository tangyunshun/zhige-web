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

export async function getAuthUser(request?: any) {
  try {

    let token;
    let cookieStore;

    console.log("Request object:", request ? "Yes" : "No");

    if (request) {
      console.log("Request has cookies:", request.cookies ? "Yes" : "No");
      console.log("Request has headers:", request.headers ? "Yes" : "No");

      // 在 API 路由中，尝试从 request.cookies 中获取 cookie
      if (request.cookies) {
        try {
          const cookie = request.cookies.get("zhige_token");
          console.log("Cookie object:", cookie);
          token = cookie?.value;
          console.log("Token from request.cookies:", token);
        } catch (error) {
          console.error("Error getting cookie from request.cookies:", error);
        }
      }

      // 尝试从 headers 中获取 cookie
      if (!token && request.headers) {
        try {
          const cookieHeader = request.headers.get("cookie");
          console.log("Cookie header:", cookieHeader);

          if (cookieHeader) {
            // 从 cookie 字符串中提取 zhige_token
            const cookieMatch = cookieHeader.match(/zhige_token=([^;]+)/);
            if (cookieMatch) {
              token = cookieMatch[1];
              console.log("Token from cookie header:", token);
            }
          }
        } catch (error) {
          console.error("Error getting cookie from headers:", error);
        }
      }
    }

    // 无论是否有 request 参数，都尝试使用 cookies() 函数获取 cookie
    if (!token) {
      try {
        cookieStore = await cookies();
        const cookie = cookieStore.get("zhige_token");
        console.log("Cookie object from cookies():", cookie);
        token = cookie?.value;
        console.log("Token from cookies():", token);
      } catch (error) {
        console.error("Error getting cookie from cookies():", error);
      }
    }

    console.log("Final token:", token);

    if (!token) {
      console.log("No token found in cookie");
      return null;
    }

    const tokenParts = token.split(":");
    const userId = tokenParts[0];
    const cookieRole = tokenParts[1];
    const cookieSessionToken = tokenParts[2];
    console.log("Token parts:", { userId, cookieRole, cookieSessionToken });

    if (!userId) {
      console.log("No userId found in token");
      return null;
    }

    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
        userProfile: true,
      },
    });
    console.log("User found:", user ? "Yes" : "No");

    if (!user) {
      console.log("User not found");
      return null;
    }

    console.log("User session token:", user.sessionToken);
    console.log("Cookie session token:", cookieSessionToken);
    if (cookieSessionToken && user.sessionToken !== cookieSessionToken) {
      console.log("Session token mismatch");
      // 清除当前cookie
      if (cookieStore) {
        cookieStore.delete("zhige_token");
      }
      return null;
    }

    // 使用用户的role字段
    let userRole = user.role || "user"; // 默认角色
    if (cookieRole) {
      // 也可以使用 cookie 中的角色
      userRole = cookieRole;
    }

    console.log("Final user role:", userRole);

    return {
      ...user,
      role: userRole,
      vipLevel: null,
    };
  } catch (error) {
    console.error("Error in getAuthUser:", error);
    return null;
  }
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
 * 检查用户是否拥有指定权限（包括角色权限和会员权限）
 * @param permissionId 权限ID，如 "admin_user_view"
 * @returns 是否拥有权限
 */
export async function checkUserPermission(
  permissionId: string,
): Promise<boolean> {
  const user = await getAuthUser();
  if (!user) return false;

  const userRoleIds = [user.role];

  // 超级管理员和管理员拥有所有权限
  if (userRoleIds.includes("super_admin") || userRoleIds.includes("admin"))
    return true;

  // 对于其他角色，暂时返回false
  // 后续可以根据需要添加基于角色的权限检查
  return false;
}

/**
 * 检查用户是否拥有管理员权限（super_admin 或 admin 角色）
 * @returns 是否拥有管理员权限
 */
export async function isAdmin(): Promise<boolean> {
  const user = await getAuthUser();
  if (!user) return false;

  return user.role === "super_admin" || user.role === "admin";
}

/**
 * 检查用户是否拥有指定角色
 * @param roleId 角色 ID
 * @returns 是否拥有该角色
 */
export async function hasRole(roleId: string): Promise<boolean> {
  const user = await getAuthUser();
  if (!user) return false;

  return user.role === roleId;
}

/**
 * 检查用户是否拥有指定 VIP 等级或更高等级
 * @param level 等级数字
 * @returns 是否拥有该等级或更高等级
 */
export async function hasVipLevel(level: number): Promise<boolean> {
  const user = await getAuthUser();
  if (!user) return false;
  // 由于 getAuthUser 总是返回 vipLevel: null，暂时直接返回 false
  // 后续可以根据实际情况修改
  return false;
}

/**
 * 获取用户的所有角色 ID
 * @param request 请求对象
 * @returns 角色 ID 数组
 */
export async function getUserRoleIds(request?: any): Promise<string[]> {
  const user = await getAuthUser(request);
  if (!user) return [];
  return [user.role];
}

/**
 * 获取用户的所有权限 ID（包括角色权限和会员权限）
 * @returns 权限 ID 数组
 */
export async function getUserPermissions(): Promise<string[]> {
  const user = await getAuthUser();
  if (!user) return [];

  const userRoleIds = [user.role];
  if (userRoleIds.includes("super_admin") || userRoleIds.includes("admin")) {
    try {
      const allPermissions = await db.permission.findMany({
        select: { permissionId: true },
      });
      return allPermissions.map((p) => p.permissionId);
    } catch (error) {
      console.error("获取所有权限失败:", error);
      return [];
    }
  }

  // 对于非管理员角色，返回空数组或基于角色的默认权限
  // 这里可以根据需要添加基于角色的权限逻辑
  return [];
}
