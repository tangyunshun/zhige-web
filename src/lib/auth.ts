"use client";

export interface User {
  id: string;
  username: string;
  nickname?: string;
  email?: string;
  avatar?: string;
  bio?: string;
  role?: string;
  level?: number;
  points?: number;
  phone?: string;
  status?: string;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

export async function getUserFromCookie(): Promise<User | null> {
  try {
    // 检查是否在客户端环境
    if (typeof window === "undefined") {
      return null;
    }
    
    // 优先从 localStorage 中获取用户信息
    const storedUser = localStorage.getItem("zhige_user");
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        console.log("getUserFromCookie - 从 localStorage 获取用户:", user);
        return user;
      } catch (err) {
        console.error("解析 localStorage 用户信息错误:", err);
        localStorage.removeItem("zhige_user");
      }
    }
    
    // 如果 localStorage 中没有用户信息，则从 cookie 中获取
    const cookieValue = document.cookie
      .split("; ")
      .find((row) => row.startsWith("zhige_token="))
      ?.split("=")[1];

    if (!cookieValue) {
      console.log("getUserFromCookie - cookie 不存在，返回 null");
      return null;
    }

    // 解析 cookie 值（格式：userId:role）
    let userId = cookieValue;
    if (cookieValue.includes(":")) {
      userId = cookieValue.split(":")[0];
    }

    if (!userId) {
      console.log("getUserFromCookie - userId 为空，返回 null");
      return null;
    }

    console.log("getUserFromCookie - userId:", userId);

    // 通过 API 调用获取用户信息，确保用户存在
    const response = await fetch("/api/auth/me", {
      credentials: "include",
    });

    console.log("getUserFromCookie - API 响应状态:", response.status);

    if (!response.ok) {
      console.log("getUserFromCookie - API 响应不成功，返回 null");
      return null;
    }

    const data = await response.json();
    console.log("getUserFromCookie - API 响应数据:", data);
    
    if (!data.success || !data.data) {
      console.log("getUserFromCookie - API 响应数据无效，返回 null");
      return null;
    }

    console.log("getUserFromCookie - 返回用户信息:", data.data);
    return data.data;
  } catch (error) {
    console.error("获取用户信息错误:", error);
    return null;
  }
}

export function logout() {
  // 在客户端环境中，使用 document.cookie 直接设置
  document.cookie = "zhige_token=; max-age=0; path=/;";
  // 同时清除 localStorage 中的用户信息
  localStorage.removeItem("zhige_user");
}
