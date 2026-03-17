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
  // 用户信息
  user: User | null;
  logout: () => Promise<void>;
  // 日期筛选 - 月份选择
  selectedYear: number;
  selectedMonth: number;
  setSelectedYear: (year: number) => void;
  setSelectedMonth: (month: number) => void;
  // 日期筛选 - 自定义区间
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;
  isCustomDateRange: boolean;
  setIsCustomDateRange: (isCustom: boolean) => void;
  // 时间范围类型
  timeRangeType: string;
  setTimeRangeType: (type: string) => void;
  // 刷新数据
  refreshTrigger: number;
  triggerRefresh: () => void;
  // 导出报表
  exportTrigger: number;
  triggerExport: () => void;
  // 获取日期字符串
  getSelectedDateString: () => string;
  // 获取查询参数
  getQueryParams: () => {
    month?: string;
    startDate?: string;
    endDate?: string;
  };
  // 权限检查
  checkPermission: (permissionId: string) => Promise<boolean>;
  // 检查用户是否拥有特定角色
  hasRole: (roleId: string) => boolean;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  // 使用本地时间初始化
  const { year: localYear, month: localMonth } = getLocalDateParts();

  const [selectedYear, setSelectedYear] = useState(localYear);
  const [selectedMonth, setSelectedMonth] = useState(localMonth);
  const [timeRangeType, setTimeRangeType] = useState<string>("monthly");
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [exportTrigger, setExportTrigger] = useState(0);
  const [user, setUser] = useState<User | null>(null);

  // 自定义日期区间状态
  const today = new Date();
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(today.getDate() - 30);

  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: thirtyDaysAgo.toISOString().split("T")[0],
    endDate: today.toISOString().split("T")[0],
  });
  const [isCustomDateRange, setIsCustomDateRange] = useState(false);

  // 从 localStorage 恢复状态
  useEffect(() => {
    const savedState = localStorage.getItem("adminDashboardState");
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        if (parsed.selectedYear) setSelectedYear(parsed.selectedYear);
        if (parsed.selectedMonth) setSelectedMonth(parsed.selectedMonth);
        if (parsed.timeRangeType) setTimeRangeType(parsed.timeRangeType);
        if (parsed.dateRange) setDateRange(parsed.dateRange);
        if (typeof parsed.isCustomDateRange === "boolean")
          setIsCustomDateRange(parsed.isCustomDateRange);
      } catch (e) {
        console.error("恢复状态失败:", e);
      }
    }
  }, []);

  // 保存状态到 localStorage
  useEffect(() => {
    const state = {
      selectedYear,
      selectedMonth,
      timeRangeType,
      dateRange,
      isCustomDateRange,
    };
    localStorage.setItem("adminDashboardState", JSON.stringify(state));
  }, [
    selectedYear,
    selectedMonth,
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

  // 获取当前用户信息
  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });
        if (response.ok) {
          const result = await response.json();
          if (result.success && result.data) {
            // 获取用户角色信息
            const rolesResponse = await fetch("/api/auth/roles", {
              credentials: "include",
            });
            let roles = [];
            if (rolesResponse.ok) {
              const rolesResult = await rolesResponse.json();
              if (rolesResult.success && rolesResult.data) {
                roles = rolesResult.data.roles || [];
              }
            }
            setUser({
              id: result.data.userId,
              username: result.data.username,
              role: result.data.role,
              roles,
            });
          } else {
            // 未登录，清空本地存储和 cookie 并重定向到首页
            localStorage.removeItem("zhige_user");
            localStorage.removeItem("zhige_token");
            document.cookie = "zhige_token=; max-age=0; path=/;";
            // 重定向到首页并显示登录模态框
            router.push("/?login=true");
          }
        } else {
          // 获取用户信息失败，清空本地存储和 cookie 并重定向到首页
          localStorage.removeItem("zhige_user");
          localStorage.removeItem("zhige_token");
          document.cookie = "zhige_token=; max-age=0; path=/;";
          // 重定向到首页并显示登录模态框
          router.push("/?login=true");
        }
      } catch (error) {
        console.error("获取用户信息失败:", error);
        localStorage.removeItem("zhige_user");
        localStorage.removeItem("zhige_token");
        document.cookie = "zhige_token=; max-age=0; path=/;";
        // 重定向到首页并显示登录模态框
        router.push("/?login=true");
      }
    };

    fetchUserInfo();
  }, [router]);

  // 退出登录
  const logout = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      if (response.ok) {
        setUser(null);
        // 强制刷新页面以清除所有状态
        window.location.href = "/";
      }
    } catch (error) {
      console.error("退出登录失败:", error);
    }
  }, []);

  const getSelectedDateString = useCallback(() => {
    return `${selectedYear}-${String(selectedMonth).padStart(2, "0")}`;
  }, [selectedYear, selectedMonth]);

  // 获取查询参数 - 根据是否使用自定义日期区间返回不同参数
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

  // 权限检查
  const checkPermission = useCallback(
    async (permissionId: string): Promise<boolean> => {
      if (!user) return false;

      // 检查用户是否拥有超级管理员或管理员角色
      if (hasRole("super_admin") || hasRole("admin")) {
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
          return result.hasPermission;
        }
        return false;
      } catch (error) {
        console.error("权限检查失败:", error);
        return false;
      }
    },
    [user],
  );

  // 检查用户是否拥有特定角色
  const hasRole = useCallback(
    (roleId: string): boolean => {
      if (!user) return false;
      return user.roles.some((role) => role.roleId === roleId);
    },
    [user],
  );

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
        hasRole,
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
