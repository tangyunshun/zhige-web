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

  // 解析 token，格式为 "userId:role"
  const [userId, cookieRole] = token.split(":");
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

  // 优先使用 cookie 中的角色信息，其次从数据库获取
  let userRole = cookieRole || "user";

  // 如果 cookie 中没有角色信息，从 UserRole 表中获取
  if (!cookieRole && user.userRoles && user.userRoles.length > 0) {
    const roleIds = user.userRoles.map((ur) => ur.role.roleId);
    if (roleIds.includes("super_admin")) {
      userRole = "super_admin";
    } else if (roleIds.includes("admin")) {
      userRole = "admin";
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
