import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

// 存储键名
const STORAGE_KEYS = {
  C_ACCESS_TOKEN: "zhige_c_access_token",
  C_REFRESH_TOKEN: "zhige_c_refresh_token",
  B_ACCESS_TOKEN: "zhige_b_access_token",
  B_REFRESH_TOKEN: "zhige_b_refresh_token",
};

// 环境类型
type EnvironmentType = "client" | "admin";

// 存储策略
class StorageStrategy {
  private env: EnvironmentType;
  private rememberMe: boolean;

  constructor(env: EnvironmentType, rememberMe: boolean = false) {
    this.env = env;
    this.rememberMe = rememberMe;
  }

  private getStorage() {
    if (this.env === "admin") {
      // B端强制使用 sessionStorage
      return sessionStorage;
    }
    // C端根据是否记住我选择存储方式
    return this.rememberMe ? localStorage : sessionStorage;
  }

  set(key: string, value: string) {
    this.getStorage().setItem(key, value);
  }

  get(key: string) {
    return this.getStorage().getItem(key);
  }

  remove(key: string) {
    this.getStorage().removeItem(key);
  }

  clear() {
    if (this.env === "admin") {
      // B端仅清除后台相关的存储
      this.remove(STORAGE_KEYS.B_ACCESS_TOKEN);
      this.remove(STORAGE_KEYS.B_REFRESH_TOKEN);
    } else {
      // C端清除门户相关的存储
      this.remove(STORAGE_KEYS.C_ACCESS_TOKEN);
      this.remove(STORAGE_KEYS.C_REFRESH_TOKEN);
    }
  }
}

// API 实例类
class ApiClient {
  private instance: AxiosInstance;
  private storage: StorageStrategy;
  private env: EnvironmentType;
  private refreshTokenPromise: Promise<string> | null = null;
  private requestQueue: Array<() => void> = [];

  constructor(env: EnvironmentType, rememberMe: boolean = false) {
    this.env = env;
    this.storage = new StorageStrategy(env, rememberMe);
    this.instance = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL || "/api",
      timeout: 10000,
    });
    this.setupInterceptors();
    // 初始化时从 cookie 中读取 token 并存储到 sessionStorage/localStorage
    this.initTokenFromCookie();
  }

  private initTokenFromCookie() {
    if (typeof window !== "undefined") {
      console.log("=== initTokenFromCookie 开始 ===");
      console.log("当前环境:", this.env);

      // 首先从 localStorage 中读取 token
      const localStorageToken = localStorage.getItem("zhige_token");
      console.log("从 localStorage 读取的 token:", localStorageToken);

      if (localStorageToken) {
        console.log("从 localStorage 读取到 token，开始存储到 storage");
        const accessTokenKey =
          this.env === "admin"
            ? STORAGE_KEYS.B_ACCESS_TOKEN
            : STORAGE_KEYS.C_ACCESS_TOKEN;
        const refreshTokenKey =
          this.env === "admin"
            ? STORAGE_KEYS.B_REFRESH_TOKEN
            : STORAGE_KEYS.C_REFRESH_TOKEN;

        console.log("存储的 access token 键:", accessTokenKey);
        console.log("存储的 refresh token 键:", refreshTokenKey);

        this.storage.set(accessTokenKey, localStorageToken);
        this.storage.set(refreshTokenKey, localStorageToken);

        console.log(
          "存储后从 storage 读取的 access token:",
          this.storage.get(accessTokenKey),
        );
        console.log(
          "存储后从 storage 读取的 refresh token:",
          this.storage.get(refreshTokenKey),
        );
      } else if (document.cookie) {
        // 从 cookie 中读取 token
        console.log("localStorage 中没有 token，尝试从 cookie 中读取");
        console.log("当前 cookie:", document.cookie);

        const cookieMatch = document.cookie.match(/zhige_token=([^;]+)/);
        if (cookieMatch) {
          const token = cookieMatch[1];
          console.log("从 cookie 读取到 token:", token);

          const accessTokenKey =
            this.env === "admin"
              ? STORAGE_KEYS.B_ACCESS_TOKEN
              : STORAGE_KEYS.C_ACCESS_TOKEN;
          const refreshTokenKey =
            this.env === "admin"
              ? STORAGE_KEYS.B_REFRESH_TOKEN
              : STORAGE_KEYS.C_REFRESH_TOKEN;

          console.log("存储的 access token 键:", accessTokenKey);
          console.log("存储的 refresh token 键:", refreshTokenKey);

          this.storage.set(accessTokenKey, token);
          this.storage.set(refreshTokenKey, token);

          console.log(
            "存储后从 storage 读取的 access token:",
            this.storage.get(accessTokenKey),
          );
          console.log(
            "存储后从 storage 读取的 refresh token:",
            this.storage.get(refreshTokenKey),
          );
        } else {
          console.log("cookie 中没有找到 zhige_token");
        }
      } else {
        console.log("既没有 localStorage，也没有 cookie");
      }
      console.log("=== initTokenFromCookie 结束 ===");
    }
  }

  // 公共方法：手动初始化 token
  public initToken() {
    this.initTokenFromCookie();
  }

  private setupInterceptors() {
    // 请求拦截器
    this.instance.interceptors.request.use(
      (config) => {
        const accessToken = this.getAccessToken();
        if (accessToken) {
          config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      },
    );

    // 响应拦截器
    this.instance.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        // 处理网络错误
        if (!error.response) {
          if (typeof toast !== "undefined") {
            toast.error("网络连接异常，请检查您的网络");
          }
          return Promise.reject(error);
        }

        // 处理 401 错误
        if (error.response.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          // 加入请求队列
          const retryOriginalRequest = new Promise<void>((resolve) => {
            this.requestQueue.push(() => {
              resolve();
            });
          });

          // 刷新 Token
          if (!this.refreshTokenPromise) {
            this.refreshTokenPromise = this.refreshToken();
          }

          try {
            await this.refreshTokenPromise;
            // 重新执行队列中的所有请求
            this.requestQueue.forEach((callback) => callback());
            this.requestQueue = [];
            this.refreshTokenPromise = null;
            // 重新执行当前请求
            return this.instance(originalRequest);
          } catch (refreshError) {
            // 刷新失败，跳转到登录页
            this.logout();
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      },
    );
  }

  // 公共方法：获取访问令牌
  public getAccessToken() {
    return this.storage.get(
      this.env === "admin"
        ? STORAGE_KEYS.B_ACCESS_TOKEN
        : STORAGE_KEYS.C_ACCESS_TOKEN,
    );
  }

  private getRefreshToken() {
    return this.storage.get(
      this.env === "admin"
        ? STORAGE_KEYS.B_REFRESH_TOKEN
        : STORAGE_KEYS.C_REFRESH_TOKEN,
    );
  }

  private async refreshToken() {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    try {
      const response = await axios.post("/api/auth/refresh", {
        refreshToken,
      });

      const { accessToken, refreshToken: newRefreshToken } = response.data;

      // 更新存储中的 Token
      this.storage.set(
        this.env === "admin"
          ? STORAGE_KEYS.B_ACCESS_TOKEN
          : STORAGE_KEYS.C_ACCESS_TOKEN,
        accessToken,
      );
      this.storage.set(
        this.env === "admin"
          ? STORAGE_KEYS.B_REFRESH_TOKEN
          : STORAGE_KEYS.C_REFRESH_TOKEN,
        newRefreshToken,
      );

      return accessToken;
    } catch (error) {
      throw error;
    }
  }

  // 登录
  async login(credentials: any, rememberMe: boolean = false) {
    const response = await this.instance.post("/api/auth/login", credentials);
    const { accessToken, refreshToken } = response.data;

    // 更新存储策略
    this.storage = new StorageStrategy(this.env, rememberMe);

    // 存储 Token
    this.storage.set(
      this.env === "admin"
        ? STORAGE_KEYS.B_ACCESS_TOKEN
        : STORAGE_KEYS.C_ACCESS_TOKEN,
      accessToken,
    );
    this.storage.set(
      this.env === "admin"
        ? STORAGE_KEYS.B_REFRESH_TOKEN
        : STORAGE_KEYS.C_REFRESH_TOKEN,
      refreshToken,
    );

    return response.data;
  }

  // 登出
  logout() {
    this.storage.clear();
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
  }

  // 发起请求
  async request<T = any>(config: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.request<T>(config);
    return response.data;
  }

  // GET 请求
  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.get<T>(url, config);
    return response.data;
  }

  // POST 请求
  async post<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await this.instance.post<T>(url, data, config);
    return response.data;
  }

  // PUT 请求
  async put<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await this.instance.put<T>(url, data, config);
    return response.data;
  }

  // DELETE 请求
  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.delete<T>(url, config);
    return response.data;
  }
}

// 创建 API 实例
export const clientApi = new ApiClient("client");
export const adminApi = new ApiClient("admin");

// B端静默超时管理
export const setupAdminIdleTimeout = () => {
  let idleTimer: NodeJS.Timeout | null = null;
  const IDLE_TIME = 30 * 60 * 1000; // 30分钟
  const resetIdleTimer = () => {
    if (idleTimer) {
      clearTimeout(idleTimer);
    }
    idleTimer = setTimeout(() => {
      // 清除 sessionStorage
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.removeItem(STORAGE_KEYS.B_ACCESS_TOKEN);
        sessionStorage.removeItem(STORAGE_KEYS.B_REFRESH_TOKEN);
      }
      // 弹窗提示
      if (typeof toast !== "undefined") {
        toast.error("登录状态已失效，请重新登录");
      }
      // 跳转到登录页
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }, IDLE_TIME);
  };

  // 监听用户操作
  const events = ["mousedown", "mousemove", "keypress", "scroll", "touchstart"];
  events.forEach((event) => {
    window.addEventListener(event, resetIdleTimer);
  });

  // 初始化
  resetIdleTimer();

  // 清理函数
  return () => {
    events.forEach((event) => {
      window.removeEventListener(event, resetIdleTimer);
    });
    if (idleTimer) {
      clearTimeout(idleTimer);
    }
  };
};
