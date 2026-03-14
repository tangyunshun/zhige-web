"use client";

import { toast } from "sonner";

export type AuthCheckResult = {
  isAuthenticated: boolean;
  user: any | null;
};

export function checkAuth(): AuthCheckResult {
  if (typeof window === "undefined") {
    return { isAuthenticated: false, user: null };
  }

  const storedUser = localStorage.getItem("zhige_user");
  const token = document.cookie
    .split("; ")
    .find((row) => row.startsWith("zhige_token="))
    ?.split("=")[1];

  if (!storedUser && !token) {
    return { isAuthenticated: false, user: null };
  }

  if (storedUser) {
    try {
      const user = JSON.parse(storedUser);
      return { isAuthenticated: true, user };
    } catch {
      return { isAuthenticated: false, user: null };
    }
  }

  return { isAuthenticated: !!token, user: null };
}

export interface RequireAuthOptions {
  message?: string;
  redirectToHome?: boolean;
  onUnauthorized?: () => void;
}

export function requireAuth(options: RequireAuthOptions = {}): AuthCheckResult {
  const {
    message = "请先登录后再进行此操作",
    redirectToHome = false,
    onUnauthorized,
  } = options;

  const result = checkAuth();

  if (!result.isAuthenticated) {
    toast.error(message, {
      duration: 2000,
    });

    if (onUnauthorized) {
      onUnauthorized();
    } else if (redirectToHome) {
      setTimeout(() => {
        const homeUrl = new URL(window.location.origin);
        homeUrl.searchParams.set("auth", "login");
        homeUrl.searchParams.set("message", message);
        window.location.href = homeUrl.toString();
      }, 1500);
    } else {
      const homeUrl = new URL(window.location.origin);
      homeUrl.searchParams.set("auth", "login");
      homeUrl.searchParams.set("message", message);
      window.location.href = homeUrl.toString();
    }
  }

  return result;
}

export function useAuthGuard() {
  const auth = checkAuth();

  const guard = (action: () => void, options: Omit<RequireAuthOptions, "onUnauthorized"> = {}) => {
    if (!auth.isAuthenticated) {
      const { message = "请先登录后再进行此操作", redirectToHome = false } = options;
      
      toast.error(message, {
        duration: 2000,
      });

      if (redirectToHome) {
        setTimeout(() => {
          const homeUrl = new URL(window.location.origin);
          homeUrl.searchParams.set("auth", "login");
          homeUrl.searchParams.set("message", message);
          window.location.href = homeUrl.toString();
        }, 1500);
      } else {
        const homeUrl = new URL(window.location.origin);
        homeUrl.searchParams.set("auth", "login");
        homeUrl.searchParams.set("message", message);
        window.location.href = homeUrl.toString();
      }
      return false;
    }
    
    action();
    return true;
  };

  return { auth, guard };
}
