"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { getLocalDateParts } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { adminApi, setupAdminIdleTimeout, post } from "@/lib/api";

interface DateRange {
  startDate: string;
  endDate: string;
}

interface Role {
  roleId: string;
  name: string;
  description: string | null;
}

interface User {
  id: string;
  username: string;
  role: string;
  roles: Role[];
  avatar?: string;
}

interface AdminContextType {
  user: User | null;
  logout: () => Promise<void>;
  selectedYear: number;
  selectedMonth: number;
  setSelectedYear: (year: number) => void;
  setSelectedMonth: (month: number) => void;
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;
  isCustomDateRange: boolean;
  setIsCustomDateRange: (isCustom: boolean) => void;
  timeRangeType: string;
  setTimeRangeType: (type: string) => void;
  refreshTrigger: number;
  triggerRefresh: () => void;
  exportTrigger: number;
  triggerExport: () => void;
  getSelectedDateString: () => string;
  getQueryParams: () => {
    month?: string;
    startDate?: string;
    endDate?: string;
  };
  checkPermission: (permissionId: string) => Promise<boolean>;
  hasPermission: (permissionId: string) => boolean;
  hasRole: (roleId: string) => boolean;
  userPermissions: string[];
  refreshPermissions: () => Promise<void>;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  console.log("=== AdminProvider 渲染开始 ===");
  const router = useRouter();
  const auth = useAuth();

  const { year: localYear, month: localMonth } = getLocalDateParts();

  const [selectedYear, setSelectedYear] = useState(localYear);
  const [selectedMonth, setSelectedMonth] = useState(localMonth);
  const [timeRangeType, setTimeRangeType] = useState<string>("monthly");
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [exportTrigger, setExportTrigger] = useState(0);
  const [user, setUser] = useState<User | null>(null);
  const [userPermissions, setUserPermissions] = useState<string[]>([]);

  const today = new Date();
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(today.getDate() - 30);

  // 使用本地时间格式化，避免时区问题
  const formatDate = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: formatDate(thirtyDaysAgo),
    endDate: formatDate(today),
  });
  const [isCustomDateRange, setIsCustomDateRange] = useState(false);

  useEffect(() => {
    const savedState = localStorage.getItem("adminDashboardState");
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        // 页面刷新时不恢复年月选择，始终使用当前年月
        // if (parsed.selectedYear) setSelectedYear(parsed.selectedYear);
        // if (parsed.selectedMonth) setSelectedMonth(parsed.selectedMonth);
        if (parsed.timeRangeType) setTimeRangeType(parsed.timeRangeType);
        if (parsed.dateRange) setDateRange(parsed.dateRange);
        if (typeof parsed.isCustomDateRange === "boolean")
          setIsCustomDateRange(parsed.isCustomDateRange);
      } catch (e) {
        console.error("恢复状态失败:", e);
      }
    }
  }, []);

  // B端静默超时管理
  useEffect(() => {
    const cleanup = setupAdminIdleTimeout();
    return cleanup;
  }, []);

  useEffect(() => {
    const state = {
      // 不保存年月选择，页面刷新时始终使用当前年月
      // selectedYear,
      // selectedMonth,
      timeRangeType,
      dateRange,
      isCustomDateRange,
    };
    localStorage.setItem("adminDashboardState", JSON.stringify(state));
  }, [
    selectedYear, // 保留在依赖数组中，但不保存到 localStorage
    selectedMonth, // 保留在依赖数组中，但不保存到 localStorage
    timeRangeType,
    dateRange,
    isCustomDateRange,
  ]);

  const triggerRefresh = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  const triggerExport = useCallback(() => {
    setExportTrigger((prev) => prev + 1);
  }, []);

  useEffect(() => {
    console.log(
      "AdminContext useEffect 执行，auth.isLoading:",
      auth.isLoading,
      "auth.user:",
      auth.user,
    );
    const fetchUserInfo = async () => {
      try {
        // 等待 AuthProvider 加载完成
        if (auth.isLoading) {
          console.log("AuthProvider 还在加载中，等待...");
          return;
        }

        // 如果 auth.user 存在，直接使用
        let currentUser = auth.user;

        // 如果 auth.user 不存在，尝试从 cookie 直接获取
        if (!currentUser) {
          console.log("AuthProvider 未提供用户，尝试从 API 获取");
          try {
            const meResponse = await fetch("/api/auth/me", {
              credentials: "include",
            });
            if (meResponse.ok) {
              const meData = await meResponse.json();
              if (meData.success && meData.data) {
                currentUser = meData.data;
                console.log("从 API 获取到用户:", currentUser);
              }
            }
          } catch (error) {
            console.error("从 API 获取用户失败:", error);
          }
        }

        if (currentUser) {
          console.log("使用用户信息:", currentUser);

          let roles = [];
          let permissions = [];
          try {
            const rolesResponse = await fetch("/api/auth/roles", {
              credentials: "include",
            });
            if (rolesResponse.ok) {
              const rolesData = await rolesResponse.json();
              if (rolesData.success && rolesData.data) {
                roles = rolesData.data.roles || [];
              }
            }

            const permissionsResponse = await fetch("/api/auth/permissions", {
              credentials: "include",
            });
            if (permissionsResponse.ok) {
              const permissionsData = await permissionsResponse.json();
              if (permissionsData.success && permissionsData.data) {
                permissions = permissionsData.data.permissions || [];
              }
            }
          } catch (error) {
            console.error("获取角色和权限失败:", error);
          }

          const hasAdminAccess =
            currentUser.role === "super_admin" ||
            currentUser.role === "admin" ||
            currentUser.role === "administrator" ||
            roles.some(
              (r: Role) => r.roleId === "super_admin" || r.roleId === "admin",
            ) ||
            permissions.includes("admin_access");

          if (!hasAdminAccess) {
            // 没有管理员权限，直接重定向到首页
            console.warn(`用户没有管理员权限，当前角色：${currentUser.role}`);
            router.push("/");
            return;
          }

          console.log("设置管理员用户:", currentUser);
          setUser({
            id: currentUser.id,
            username: currentUser.username || currentUser.email || "user",
            role: currentUser.role || "user",
            roles,
          });
          setUserPermissions(permissions);
        } else {
          // 确实未登录
          console.error("用户未登录，重定向到登录页");
          router.push("/?login=true");
        }
      } catch (error) {
        console.error("获取用户信息失败:", error);
      }
    };

    fetchUserInfo();
  }, [router, auth.user, auth.isLoading]);

  const logout = useCallback(async () => {
    try {
      const response = await post<any>("/admin/auth/logout", {});
      if (response.success) {
        auth.logout();
        setUser(null);
        window.location.href = "/";
      }
    } catch (error) {
      console.error("退出登录失败:", error);
    }
  }, [auth]);

  const getSelectedDateString = useCallback(() => {
    return `${selectedYear}-${String(selectedMonth).padStart(2, "0")}`;
  }, [selectedYear, selectedMonth]);

  const getQueryParams = useCallback(() => {
    if (isCustomDateRange) {
      return {
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      };
    }
    return {
      month: `${selectedYear}-${String(selectedMonth).padStart(2, "0")}`,
    };
  }, [isCustomDateRange, dateRange, selectedYear, selectedMonth]);

  const hasRole = useCallback(
    (roleId: string): boolean => {
      if (!user) return false;
      if (user.role === roleId) return true;
      return user.roles.some((role) => role.roleId === roleId);
    },
    [user],
  );

  const hasAnyPermission = useCallback(
    (permissions: string[]): boolean => {
      if (!user) return false;
      if (hasRole("super_admin")) return true;
      return permissions.some((p) => userPermissions.includes(p));
    },
    [user, userPermissions, hasRole],
  );

  const hasAllPermissions = useCallback(
    (permissions: string[]): boolean => {
      if (!user) return false;
      if (hasRole("super_admin")) return true;
      return permissions.every((p) => userPermissions.includes(p));
    },
    [user, userPermissions, hasRole],
  );

  const checkPermission = useCallback(
    async (permissionId: string): Promise<boolean> => {
      if (!user) return false;

      if (hasRole("super_admin") || hasRole("admin")) {
        return true;
      }

      if (userPermissions.includes(permissionId)) {
        return true;
      }

      try {
        const response = await fetch("/api/admin/check-permission", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            userId: user.id,
            permissionId,
          }),
        });

        if (response.ok) {
          const result = await response.json();
          if (result.hasPermission && !userPermissions.includes(permissionId)) {
            setUserPermissions((prev) => [...prev, permissionId]);
          }
          return result.hasPermission;
        }
        return false;
      } catch (error) {
        console.error("权限检查失败:", error);
        return false;
      }
    },
    [user, userPermissions, hasRole],
  );

  const hasPermission = useCallback(
    (permissionId: string): boolean => {
      if (!user) return false;
      if (hasRole("super_admin") || hasRole("admin")) {
        return true;
      }
      return userPermissions.includes(permissionId);
    },
    [user, userPermissions, hasRole],
  );

  const refreshPermissions = useCallback(async () => {
    if (!user) return;
    try {
      const response = await fetch("/api/auth/permissions", {
        credentials: "include",
      });
      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          setUserPermissions(result.data.permissions || []);
        }
      }
    } catch (error) {
      console.error("刷新权限失败:", error);
    }
  }, [user]);

  return (
    <AdminContext.Provider
      value={{
        user,
        logout,
        selectedYear,
        selectedMonth,
        setSelectedYear,
        setSelectedMonth,
        dateRange,
        setDateRange,
        isCustomDateRange,
        setIsCustomDateRange,
        timeRangeType,
        setTimeRangeType,
        refreshTrigger,
        triggerRefresh,
        exportTrigger,
        triggerExport,
        getSelectedDateString,
        getQueryParams,
        checkPermission,
        hasPermission,
        hasRole,
        userPermissions,
        refreshPermissions,
        hasAnyPermission,
        hasAllPermissions,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
}
