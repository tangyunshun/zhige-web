// 认证工具函数
export interface User {
  id: string;
  email?: string;
  username?: string;
  name?: string;
  nickname?: string;
  avatar?: string | null;
  role?: string;
}

export interface Session {
  user?: User;
  expires: string;
}

/**
 * 被踢出事件
 */
export const KICKED_OUT_EVENT = "kicked_out";

/**
 * 获取当前登录用户
 */
export async function getCurrentUser(): Promise<User | null> {
  try {
    const response = await fetch("/api/auth/session");
    if (!response.ok) {
      return null;
    }
    const session = await response.json();
    return session.user || null;
  } catch (error) {
    console.error("Failed to get current user:", error);
    return null;
  }
}

/**
 * 从 cookie 获取用户
 */
export function getUserFromCookie(): User | null {
  if (typeof document === "undefined") {
    return null;
  }

  const cookie = document.cookie
    .split(";")
    .find((c) => c.trim().startsWith("user="));
  if (!cookie) {
    return null;
  }

  try {
    const userData = decodeURIComponent(cookie.split("=")[1]);
    return JSON.parse(userData);
  } catch (error) {
    console.error("Failed to parse user cookie:", error);
    return null;
  }
}

/**
 * 检查用户是否已登录
 */
export async function isLoggedIn(): Promise<boolean> {
  const user = await getCurrentUser();
  return user !== null;
}

/**
 * 检查用户是否是管理员
 */
export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.role === "admin" || user?.role === "super_admin";
}

/**
 * 登出
 */
export async function signOut(): Promise<void> {
  try {
    await fetch("/api/auth/signout", { method: "POST" });
    window.location.reload();
  } catch (error) {
    console.error("Failed to sign out:", error);
  }
}
