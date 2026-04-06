// 认证 Hook
import { useState, useEffect } from "react";
import { getCurrentUser, isLoggedIn, isAdmin } from "./auth";

export interface User {
  id: string;
  email?: string;
  name?: string;
  nickname?: string;
  avatar?: string | null;
  role?: string;
}

export interface UseAuthResult {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  role?: string;
  refresh: () => Promise<void>;
}

/**
 * 认证状态 Hook
 */
export function useAuth(): UseAuthResult {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [isSuperAdminUser, setIsSuperAdminUser] = useState(false);

  const loadUser = async () => {
    setIsLoading(true);
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);

      const admin = await isAdmin();
      setIsAdminUser(admin);
      setIsSuperAdminUser(currentUser?.role === "super_admin");
    } catch (error) {
      console.error("Failed to load user:", error);
      setUser(null);
      setIsAdminUser(false);
      setIsSuperAdminUser(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const refresh = async () => {
    await loadUser();
  };

  return {
    user,
    isLoading,
    isAuthenticated: user !== null,
    isAdmin: isAdminUser,
    isSuperAdmin: isSuperAdminUser,
    role: user?.role,
    refresh,
  };
}

/**
 * 检查是否已登录 Hook
 */
export function useRequireAuth(redirectUrl?: string) {
  const { user, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated && redirectUrl) {
      window.location.href = redirectUrl;
    }
  }, [isLoading, isAuthenticated, redirectUrl]);

  return { user, isLoading, isAuthenticated };
}
