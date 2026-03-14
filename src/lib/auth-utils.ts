import { cookies } from "next/headers";
import { db } from "@/lib/db";

export async function parseUserIdFromCookie(
  cookieValue: string | undefined,
): Promise<string | null> {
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

  const userId = await parseUserIdFromCookie(token);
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

  // 从 UserRole 表中获取用户角色，优先使用 super_admin，其次是 admin，最后是 user
  let userRole = "user";
  if (user.userRoles && user.userRoles.length > 0) {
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
