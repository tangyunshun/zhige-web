// API 工具函数
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * 通用 API 请求函数
 */
export async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || "请求失败",
        message: data.message,
      };
    }

    return {
      success: true,
      data: data as T,
    };
  } catch (error) {
    console.error("API request failed:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "网络错误",
    };
  }
}

/**
 * GET 请求
 */
export async function get<T>(endpoint: string): Promise<ApiResponse<T>> {
  return apiRequest<T>(endpoint, { method: "GET" });
}

/**
 * POST 请求
 */
export async function post<T>(
  endpoint: string,
  body: any,
): Promise<ApiResponse<T>> {
  return apiRequest<T>(endpoint, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

/**
 * PUT 请求
 */
export async function put<T>(
  endpoint: string,
  body: any,
): Promise<ApiResponse<T>> {
  return apiRequest<T>(endpoint, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

/**
 * DELETE 请求
 */
export async function del<T>(endpoint: string): Promise<ApiResponse<T>> {
  return apiRequest<T>(endpoint, { method: "DELETE" });
}

/**
 * 管理员 API
 */
export const adminApi = {
  async getStats() {
    return get<any>("/admin/stats");
  },
  async getAnalytics() {
    return get<any>("/admin/analytics");
  },
};

/**
 * 设置管理员空闲超时
 */
export function setupAdminIdleTimeout(timeoutMs: number = 30 * 60 * 1000) {
  let timeout: NodeJS.Timeout;

  const reset = () => {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      console.log("Admin session timed out due to inactivity");
      // 可以在这里执行登出操作
    }, timeoutMs);
  };

  // 监听用户活动
  if (typeof window !== "undefined") {
    window.addEventListener("mousemove", reset);
    window.addEventListener("keydown", reset);
    window.addEventListener("click", reset);
    reset();
  }

  return () => {
    clearTimeout(timeout);
    if (typeof window !== "undefined") {
      window.removeEventListener("mousemove", reset);
      window.removeEventListener("keydown", reset);
      window.removeEventListener("click", reset);
    }
  };
}
