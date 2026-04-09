"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { User, getUserFromCookie, KICKED_OUT_EVENT } from "@/lib/auth";
import { toast } from "sonner";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (user: User) => void;
  logout: () => void;
  requireAuth: (action: () => void, message?: string) => boolean;
  openLoginModal: (message?: string) => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 全局事件名称
export const OPEN_LOGIN_EVENT = "openGlobalLoginModal";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  console.log("AuthProvider - 组件渲染，pathname:", pathname);

  useEffect(() => {
    console.log("AuthProvider - useEffect 执行，组件挂载");
    // 只在组件挂载时初始化一次认证状态
    const initAuth = async () => {
      try {
        console.log("AuthProvider - initAuth 开始执行");
        setIsLoading(true);
        // 先从 localStorage 获取用户信息
        const userFromStorage = localStorage.getItem("zhige_user");
        let storedUser = null;
        if (userFromStorage) {
          try {
            storedUser = JSON.parse(userFromStorage);
            console.log(
              "AuthProvider - initAuth - 从 localStorage 获取用户:",
              storedUser,
            );
          } catch (e) {
            console.error("解析 localStorage 用户信息失败:", e);
          }
        }
        
        // 如果 localStorage 中没有，再从 cookie 获取
        if (!storedUser) {
          const userFromCookie = await getUserFromCookie();
          console.log(
            "AuthProvider - initAuth - 从 cookie 获取用户:",
            userFromCookie,
          );
          storedUser = userFromCookie;
        }
        
        setUser(storedUser);
      } catch (err) {
        console.error("初始化认证状态错误:", err);
        setError("初始化认证状态失败");
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []); // 只在组件挂载时执行一次

  // 定期轮询检查会话状态（检测是否被踢出）
  useEffect(() => {
    if (!user) return;

    let isChecking = false;
    const checkSession = async () => {
      if (isChecking) return;
      isChecking = true;

      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });
        const data = await response.json();

        // 检查是否被踢出
        if (data.kicked) {
          console.log("AuthProvider - 轮询检测到被踢出");
          setUser(null);
          localStorage.removeItem("zhige_user");
          toast.error("您的账号已被系统管理员强制退出，请稍后重试！", {
            duration: 5000,
          });
          // 延迟后打开登录弹窗
          setTimeout(() => {
            openLoginModal("您的账号已被系统管理员强制退出，请稍后重试！");
          }, 1000);
        }
      } catch (error) {
        console.error("检查会话状态失败:", error);
      } finally {
        isChecking = false;
      }
    };

    // 每15秒检查一次
    const intervalId = setInterval(checkSession, 15000);

    return () => {
      clearInterval(intervalId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // 定期更新用户活跃时间（用于管理员后台在线状态判断）
  useEffect(() => {
    if (!user) return;

    const updateActivity = async () => {
      try {
        const response = await fetch("/api/user/activity", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        });
        
        // 只记录非 200 状态
        if (!response.ok) {
          console.warn("更新活跃时间 - 非成功响应:", response.status);
        }
      } catch (error) {
        // 静默处理错误，不影响用户体验
        // 只在开发环境打印详细错误
        if (process.env.NODE_ENV === "development") {
          console.warn("更新活跃时间失败（已忽略）:", error instanceof Error ? error.message : error);
        }
      }
    };

    // 延迟 2 秒后更新第一次，避免页面加载时立即请求
    const initialTimeout = setTimeout(updateActivity, 2000);

    // 每 5 分钟更新一次活跃时间
    const intervalId = setInterval(updateActivity, 5 * 60 * 1000);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(intervalId);
    };
  }, [user]);

  useEffect(() => {
    // 监听用户登录事件 - 重新从 localStorage 中获取用户信息并更新状态
    const handleUserLogin = () => {
      try {
        const storedUser = localStorage.getItem("zhige_user");
        if (storedUser) {
          const user = JSON.parse(storedUser);
          setUser(user);
        }
      } catch (err) {
        console.error("从 localStorage 获取用户信息错误:", err);
      }
    };

    // 监听用户退出登录事件
    const handleUserLogout = () => {
      setUser(null);
    };

    // 监听被踢出事件（账号在其他设备登录）
    const handleKickedOut = (event: CustomEvent) => {
      console.log("AuthProvider - 收到被踢出事件");
      setUser(null);
      // 显示提示
      toast.error("您的账号已被系统管理员强制退出，请稍后重试！", {
        duration: 5000,
      });
      // 延迟后打开登录弹窗
      setTimeout(() => {
        openLoginModal("您的账号已被系统管理员强制退出，请稍后重试！");
      }, 1000);
    };

    window.addEventListener("userLogin", handleUserLogin);
    window.addEventListener("userLogout", handleUserLogout);
    window.addEventListener(KICKED_OUT_EVENT, handleKickedOut as EventListener);

    return () => {
      window.removeEventListener("userLogin", handleUserLogin);
      window.removeEventListener("userLogout", handleUserLogout);
      window.removeEventListener(
        KICKED_OUT_EVENT,
        handleKickedOut as EventListener,
      );
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = (user: User) => {
    console.log("AuthProvider - login 被调用, user:", user);
    setUser(user);
    setError(null);
  };

  const logout = () => {
    console.log("AuthProvider - logout 被调用");
    setUser(null);
    setError(null);
  };

  // 刷新用户信息（用于支付成功后更新角色等）
  const refreshUser = async () => {
    try {
      const response = await fetch("/api/auth/me", {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        console.log("[AuthProvider] refreshUser 响应:", data);
        // /api/auth/me 返回格式是 { success: true, data: { id, role, username } }
        if (data.success && data.data) {
          const userData = data.data;
          setUser(userData);
          // 同时更新localStorage
          localStorage.setItem("zhige_user", JSON.stringify(userData));
          console.log("[AuthProvider] 用户角色已更新为:", userData.role);
        }
      }
    } catch (error) {
      console.error("刷新用户信息失败:", error);
    }
  };

  // 触发全局登录弹窗事件
  const openLoginModal = useCallback((message?: string) => {
    console.log("AuthProvider - openLoginModal 被调用");
    if (typeof window !== "undefined") {
      const event = new CustomEvent(OPEN_LOGIN_EVENT, {
        detail: { message },
      });
      console.log("AuthProvider - 触发事件:", OPEN_LOGIN_EVENT);
      window.dispatchEvent(event);
    }
  }, []);

  const requireAuth = useCallback(
    (action: () => void, message?: string) => {
      const storedUser =
        typeof window !== "undefined"
          ? localStorage.getItem("zhige_user")
          : null;
      const token =
        typeof window !== "undefined"
          ? document.cookie
              .split("; ")
              .find((row) => row.startsWith("zhige_token="))
              ?.split("=")[1]
          : null;

      if (!storedUser && !token && !user) {
        toast.error(message || "请先登录后再进行此操作", { duration: 1500 });
        openLoginModal(message);
        return false;
      }

      action();
      return true;
    },
    [user, openLoginModal],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        error,
        login,
        logout,
        requireAuth,
        openLoginModal,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
