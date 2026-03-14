"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { usePathname } from "next/navigation";
import { User, getUserFromCookie } from "@/lib/auth";
import { toast } from "sonner";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (user: User) => void;
  logout: () => void;
  requireAuth: (action: () => void, message?: string) => boolean;
  openLoginModal: (message?: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 全局事件名称
export const OPEN_LOGIN_EVENT = "openGlobalLoginModal";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  console.log("AuthProvider - 组件渲染，pathname:", pathname);

  useEffect(() => {
    console.log("AuthProvider - useEffect 执行，pathname:", pathname);
    // 过滤掉 Vite 的内部路径
    if (pathname.startsWith("/@vite")) {
      console.log("AuthProvider - 跳过 Vite 内部路径");
      return;
    }
    // 当路径变化时重新初始化认证状态
    const initAuth = async () => {
      try {
        console.log("AuthProvider - initAuth 开始执行");
        setIsLoading(true);
        const userFromCookie = await getUserFromCookie();
        console.log(
          "AuthProvider - initAuth - 从 cookie 获取用户:",
          userFromCookie,
        );
        setUser(userFromCookie);
      } catch (err) {
        console.error("初始化认证状态错误:", err);
        setError("初始化认证状态失败");
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, [pathname]); // 当路径变化时重新初始化认证状态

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

    window.addEventListener("userLogin", handleUserLogin);
    window.addEventListener("userLogout", handleUserLogout);

    return () => {
      window.removeEventListener("userLogin", handleUserLogin);
      window.removeEventListener("userLogout", handleUserLogout);
    };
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
