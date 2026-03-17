"use client";

export interface User {
  id: string;
  username: string;
  nickname?: string;
  email?: string | null;
  avatar?: string | null;
  bio?: string;
  role?: string;
  level?: number;
  points?: number;
  phone?: string | null;
  status?: string;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

// 被踢出事件名称
export const KICKED_OUT_EVENT = "zhige_kicked_out";

export async function getUserFromCookie(): Promise<User | null> {
  try {
    // 检查是否在客户端环境
    if (typeof window === "undefined") {
      return null;
    }

    // 首先检查 cookie 是否存在
    const cookieValue = document.cookie
      .split("; ")
      .find((row) => row.startsWith("zhige_token="))
      ?.split("=")[1];

    if (!cookieValue) {
      console.log(
        "getUserFromCookie - cookie 不存在，尝试从 localStorage 获取缓存",
      );
      // 尝试从 localStorage 获取缓存（仅作为降级方案）
      const storedUser = localStorage.getItem("zhige_user");
      if (storedUser) {
        try {
          return JSON.parse(storedUser);
        } catch {
          localStorage.removeItem("zhige_user");
        }
      }
      return null;
    }

    // 始终优先从服务器获取用户信息，确保数据一致性
    const response = await fetch("/api/auth/me", {
      credentials: "include",
    });

    console.log("getUserFromCookie - API 响应状态:", response.status);

    if (!response.ok) {
      console.log(
        "getUserFromCookie - API 响应不成功，尝试从 localStorage 获取缓存",
      );
      // 发生错误时，尝试从 localStorage 获取缓存（仅作为降级方案）
      const storedUser = localStorage.getItem("zhige_user");
      if (storedUser) {
        try {
          return JSON.parse(storedUser);
        } catch {
          localStorage.removeItem("zhige_user");
        }
      }
      if (response.status === 401) {
        // 清除 cookie
        document.cookie =
          "zhige_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
        localStorage.removeItem("zhige_user");
        localStorage.removeItem("zhige_token");
        return null;
      }
      return null;
    }

    const data = await response.json();
    console.log("getUserFromCookie - API 响应数据:", data);

    // 检查是否被踢出（账号在其他设备登录）
    if (data.kicked) {
      console.log("getUserFromCookie - 账号在其他设备登录，被踢出");
      localStorage.removeItem("zhige_user");
      localStorage.removeItem("zhige_token");
      // 触发被踢出事件，通知前端显示提示
      if (typeof window !== "undefined") {
        const event = new CustomEvent(KICKED_OUT_EVENT, {
          detail: { message: data.message },
        });
        window.dispatchEvent(event);
      }
      return null;
    }

    if (!data.success || !data.data) {
      console.log(
        "getUserFromCookie - API 响应数据无效，尝试从 localStorage 获取缓存",
      );
      // 发生错误时，尝试从 localStorage 获取缓存（仅作为降级方案）
      const storedUser = localStorage.getItem("zhige_user");
      if (storedUser) {
        try {
          return JSON.parse(storedUser);
        } catch {
          localStorage.removeItem("zhige_user");
        }
      }
      return null;
    }

    // 更新 localStorage 中的用户信息，确保与服务器一致
    localStorage.setItem("zhige_user", JSON.stringify(data.data));
    console.log("getUserFromCookie - 返回用户信息:", data.data);
    return data.data;
  } catch (error) {
    console.error("获取用户信息错误:", error);
    // 发生错误时，尝试从 localStorage 获取缓存（仅作为降级方案）
    const storedUser = localStorage.getItem("zhige_user");
    if (storedUser) {
      try {
        return JSON.parse(storedUser);
      } catch {
        localStorage.removeItem("zhige_user");
      }
    }
    return null;
  }
}

export function logout() {
  // 在客户端环境中，使用 document.cookie 直接设置
  document.cookie = "zhige_token=; max-age=0; path=/;";
  // 同时清除 localStorage 中的用户信息
  localStorage.removeItem("zhige_user");
}
