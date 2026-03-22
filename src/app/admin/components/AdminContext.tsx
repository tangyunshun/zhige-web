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
  hasRole: (roleId: string) => boolean;
  userPermissions: string[];
  refreshPermissions: () => Promise<void>;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();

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

  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: thirtyDaysAgo.toISOString().split("T")[0],
    endDate: today.toISOString().split("T")[0],
  });
  const [isCustomDateRange, setIsCustomDateRange] = useState(false);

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

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });
        if (response.ok) {
          const result = await response.json();
          if (result.success && result.data) {
            const userData = result.data;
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

            const permissionsResponse = await fetch("/api/auth/permissions", {
              credentials: "include",
            });
            let permissions = [];
            if (permissionsResponse.ok) {
              const permissionsResult = await permissionsResponse.json();
              if (permissionsResult.success && permissionsResult.data) {
                permissions = permissionsResult.data.permissions || [];
              }
            }

            const hasAdminAccess =
              userData.role === "super_admin" ||
              userData.role === "admin" ||
              userData.role === "administrator" ||
              roles.some((r: Role) => r.roleId === "super_admin" || r.roleId === "admin") ||
              permissions.includes("admin_access");

            if (!hasAdminAccess) {
              router.push("/");
              return;
            }

            setUser({
              id: userData.userId,
              username: userData.username,
              role: userData.role,
              roles,
            });
            setUserPermissions(permissions);
          } else {
            localStorage.removeItem("zhige_user");
            localStorage.removeItem("zhige_token");
            document.cookie = "zhige_token=; max-age=0; path=/;";
            router.push("/?login=true");
          }
        } else {
          localStorage.removeItem("zhige_user");
          localStorage.removeItem("zhige_token");
          document.cookie = "zhige_token=; max-age=0; path=/;";
          router.push("/?login=true");
        }
      } catch (error) {
        console.error("获取用户信息失败:", error);
        localStorage.removeItem("zhige_user");
        localStorage.removeItem("zhige_token");
        document.cookie = "zhige_token=; max-age=0; path=/;";
        router.push("/?login=true");
      }
    };

    fetchUserInfo();
  }, [router]);

  const logout = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      if (response.ok) {
        setUser(null);
        window.location.href = "/";
      }
    } catch (error) {
      console.error("退出登录失败:", error);
    }
  }, []);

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
