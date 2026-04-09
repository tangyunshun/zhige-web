"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Users,
  Search,
  Filter,
  ShieldCheck,
  Crown,
  Mail,
  Edit3,
  Ban,
  TrendingUp,
  ShieldAlert,
  ArrowRight,
  X,
  CheckCircle2,
  AlertTriangle,
  Clock,
  MapPin,
  Calendar,
  CreditCard,
  Activity,
  BarChart3,
  PieChart,
  UserPlus,
  Download,
  MoreHorizontal,
  Phone,
  Tag,
  Zap,
  Eye,
  Lock,
  Unlock,
  Trash2,
  Key,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Layers,
  Target,
  Award,
  AlertCircle,
  Shield,
  Coins,
} from "lucide-react";
import { useAdmin } from "@/app/admin/components/AdminContext";
import { getUserAvatar } from "@/lib/avatar-utils";
import { handleGlobalExport } from "@/lib/export-utils";
import { formatUserDataForExport } from "@/lib/export-template";
import { toast } from "sonner";

// 确认对话框组件（与风险管控页面完全一致）
const ConfirmDialog = ({
  isOpen,
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  type = "danger",
  inputField,
}: {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  onConfirm: (input?: string) => void;
  onCancel: () => void;
  type?: "danger" | "warning" | "info";
  inputField?: {
    label: string;
    placeholder: string;
    minLength?: number;
  };
}) => {
  const [inputValue, setInputValue] = useState("");

  if (!isOpen) return null;

  const colors = {
    danger: { bg: "bg-red-500", hover: "hover:bg-red-600" },
    warning: { bg: "bg-amber-500", hover: "hover:bg-amber-600" },
    info: { bg: "bg-blue-500", hover: "hover:bg-blue-600" },
  };

  const handleConfirm = () => {
    if (
      inputField &&
      inputField.minLength &&
      inputValue.trim().length < inputField.minLength
    ) {
      return;
    }
    onConfirm(inputValue);
    setInputValue("");
  };

  const handleCancel = () => {
    onCancel();
    setInputValue("");
  };

  const isConfirmDisabled =
    inputField && inputField.minLength
      ? inputValue.trim().length < inputField.minLength
      : false;

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-black/50 p-4">
      <div className="animate-scale-in w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
          <AlertTriangle size={24} className="text-slate-600" />
        </div>
        <h3 className="mb-2 text-lg font-semibold text-slate-900">{title}</h3>
        <p className="mb-4 text-sm text-slate-500">{message}</p>
        {inputField && (
          <div className="mb-6 space-y-2">
            <label className="text-sm font-medium text-slate-700">
              {inputField.label}
            </label>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={inputField.placeholder}
              minLength={inputField.minLength}
              className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {inputField.minLength &&
              inputValue.trim().length > 0 &&
              inputValue.trim().length < inputField.minLength && (
                <p className="text-xs text-red-500">
                  封禁原因至少需要{inputField.minLength}个字符，当前
                  {inputValue.trim().length}个字符
                </p>
              )}
          </div>
        )}
        <div className="flex gap-3">
          <button
            onClick={handleCancel}
            className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            {cancelText}
          </button>
          <button
            onClick={handleConfirm}
            disabled={isConfirmDisabled}
            className={`flex-1 rounded-lg ${colors[type].bg} px-4 py-2.5 text-sm font-medium text-white transition-colors ${colors[type].hover} disabled:cursor-not-allowed disabled:opacity-50`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

// 根据角色ID获取颜色（全局函数，避免重复定义）
const getRoleColor = (roleId: string, roles: any[]) => {
  const role = roles.find((r) => r.roleId === roleId);
  return role?.color || "slate";
};

interface User {
  id: string;
  username: string;
  nickname: string;
  avatar: string;
  role: string;
  roleName: string;
  roleColor: string;
  level: number;
  points: number;
  email?: string;
  phone?: string;
  lastActive: string;
  joined: string;
  status: "active" | "warning" | "banned" | "inactive";
  riskScore: number;
  riskLevel: "low" | "medium" | "high" | "critical";
  riskStats: {
    anomalies: number;
    violations: number;
    reports: number;
  };
  balance?: number;
  totalEarned?: number;
  totalSpent?: number;
  stats?: {
    posts: number;
    followers: number;
    following: number;
    downloads: number;
  };
  tags?: string[];
  loginHistory?: Array<{
    ip: string;
    device: string;
    time: string;
    location?: string;
  }>;
  creditScore?: number;
  location?: string;
  handle?: string;
  isVip?: boolean;
  vipLevel?: number;
  name?: string;
  gender?: "male" | "female" | "other";
  ageRange?: string;
  bio?: string;
}

export default function UsersPage() {
  console.log("UsersPage 组件渲染...");
  const {
    checkPermission,
    hasRole,
    user: adminUser,
    isCustomDateRange,
    dateRange,
    selectedYear,
    selectedMonth,
  } = useAdmin();
  const [users, setUsers] = useState<User[]>([]);
  const [originalUsers, setOriginalUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterOnline, setFilterOnline] = useState("all");
  const [filterLevel, setFilterLevel] = useState({ min: 1, max: 5 });
  const [filterPoints, setFilterPoints] = useState({ min: 0, max: 10000 });
  const [filterRiskLevel, setFilterRiskLevel] = useState("all");
  // 初始状态态设置为当月范围
  // 获取当前月份范围
  const getCurrentMonthRange = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0);
    const formatDate = (date: Date) => {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    };
    return {
      start: formatDate(startDate),
      end: formatDate(endDate),
    };
  };

  const [filterJoinedDate, setFilterJoinedDate] = useState(
    getCurrentMonthRange(),
  );
  const [filterLastActiveDate, setFilterLastActiveDate] = useState({
    start: "",
    end: "",
  });
  const [sortBy, setSortBy] = useState("joined");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [showDetailPanel, setShowDetailPanel] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [toastState, setToastState] = useState({
    show: false,
    msg: "",
    type: "success",
  });
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [showBanModal, setShowBanModal] = useState(false);
  const [showKickModal, setShowKickModal] = useState(false);
  const [kickingUser, setKickingUser] = useState<User | null>(null);
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [showPointsModal, setShowPointsModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  // 确认对话框状态态（与风险管控页面完全一致）
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText: string;
    cancelText: string;
    onConfirm: (input?: string) => void;
    type?: "danger" | "warning" | "info";
    inputField?: {
      label: string;
      placeholder: string;
      minLength?: number;
    };
  }>({
    isOpen: false,
    title: "",
    message: "",
    confirmText: "",
    cancelText: "",
    onConfirm: () => {},
  });
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [dropdownPosition, setDropdownPosition] = useState<"up" | "down">(
    "down",
  );
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [resettingUser, setResettingUser] = useState<User | null>(null);
  const [banningUser, setBanningUser] = useState<User | null>(null);
  const [levelUser, setLevelUser] = useState<User | null>(null);
  const [pointsUser, setPointsUser] = useState<User | null>(null);
  const [roleUser, setRoleUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({
    nickname: "",
    email: "",
    phone: "",
    role: "",
    status: "active" as "active" | "warning" | "banned" | "inactive",
    avatar: "",
    gender: "" as "male" | "female" | "other" | "",
    ageRange: "",
    location: "",
    bio: "",
    tags: [] as string[],
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({
    nickname: "",
    email: "",
    phone: "",
  });
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [levelForm, setLevelForm] = useState({ level: 1 });
  const [pointsForm, setPointsForm] = useState({
    points: 0,
    reason: "",
    type: "add" as "add" | "subtract",
  });
  const [roleForm, setRoleForm] = useState({ role: "" });
  const [roles, setRoles] = useState<any[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [statusConfigs, setStatusConfigs] = useState<
    { key: string; label: string; color: string; description?: string }[]
  >([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    warning: 0,
    banned: 0,
    inactive: 0,
    vip: 0,
    riskLevels: {
      low: 0,
      medium: 0,
      high: 0,
      critical: 0,
    },
  });
  const [hasAccess, setHasAccess] = useState(() => {
    if (adminUser) {
      const highestRole = roles[0];
      return adminUser.roles.some(
        (role) => highestRole && role.roleId === highestRole.roleId,
      );
    }
    return false;
  });
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [generatedTempPassword, setGeneratedTempPassword] = useState("");

  // 跟踪 stats 状态变化
  useEffect(() => {
    console.log("stats 状态变化", stats);
    console.log("roles 数组:", roles);
    if (roles[0]) {
      console.log("第一个角色:", roles[0]);
      console.log("stats[roles[0]?.roleId]:", (stats as any)[roles[0].roleId]);
      console.log("stats.super_admin:", (stats as any).super_admin);
    }
  }, [stats, roles]);

  // 当adminUser变化时，更新hasAccess状态
  useEffect(() => {
    if (adminUser) {
      const highestRole = roles[0];
      const hasAdminRole = adminUser.roles.some(
        (role) => highestRole && role.roleId === highestRole.roleId,
      );
      setHasAccess(hasAdminRole);
    }
  }, [adminUser, roles]);

  // 当组件加载时，获取当前用户信息、角色列表
  useEffect(() => {
    console.log("组件加载，获取当前用户信息、角色列表...");
    const fetchData = async () => {
      try {
        await fetchCurrentUser();
        await fetchRoles(); // 先获取角色数据
        // 用户数据会在下面的 useEffect 中自动获取（因为依赖 roles）
        console.log("获取数据成功");
      } catch (error) {
        console.error("获取数据失败:", error);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    // 先获取当前用户信息，然后再获取用户列表
    const init = async () => {
      await fetchCurrentUser();
    };
    init();

    // 监听用户登录事件
    const handleUserLogin = async () => {
      await fetchCurrentUser();
    };

    window.addEventListener("userLogin", handleUserLogin);

    return () => {
      window.removeEventListener("userLogin", handleUserLogin);
    };
  }, []);

  // 当分页或筛选条件变化时，重新获取用户列表
  useEffect(() => {
    console.log("筛选条件变化，重新获取用户列表...");
    fetchUsers();
  }, [
    currentPage,
    pageSize,
    filterRole,
    filterStatus,
    filterOnline,
    filterRiskLevel,
    sortBy,
    filterJoinedDate,
    filterLastActiveDate,
    filterLevel,
    filterPoints,
    searchQuery,
    roles,
  ]);

  const fetchCurrentUser = async () => {
    try {
      console.log("开始获取当前用户信息...");
      const response = await fetch("/api/auth/me", {
        credentials: "include",
      });
      console.log("获取当前用户信息响应状态", response.status);
      const data = await response.json();
      console.log("获取当前用户信息响应数据:", data);
      if (data.success && data.data) {
        console.log("设置当前用户信息:", data.data);
        setCurrentUser(data.data);
      } else {
        console.log("获取当前用户信息失败:", data.message);
      }
    } catch (error) {
      console.error("获取当前用户信息失败:", error);
    }
  };

  const fetchRoles = async () => {
    try {
      setIsLoadingRoles(true);
      // 并行获取角色和状态配置
      const [rolesRes, statusesRes] = await Promise.all([
        fetch("/api/admin/roles", { credentials: "include" }),
        fetch("/api/admin/user-statuses", { credentials: "include" }),
      ]);

      // 处理角色配置
      console.log("角色API响应状态:", rolesRes.status);

      // 检查响应是否成功
      if (!rolesRes.ok) {
        console.error("角色API请求失败，状态码:", rolesRes.status);
        const errorText = await rolesRes.text();
        console.error("错误响应内容:", errorText);
        setRoles([]);
      } else {
        // 检查响应内容类型
        const rolesContentType = rolesRes.headers.get("content-type");
        if (
          !rolesContentType ||
          !rolesContentType.includes("application/json")
        ) {
          console.error("角色API响应不是JSON格式:", rolesContentType);
          const errorText = await rolesRes.text();
          console.error("错误响应内容:", errorText);
          setRoles([]);
        } else {
          const rolesData = await rolesRes.json();
          console.log("角色API返回:", rolesData);
          if (rolesData.success) {
            // 只显示启用的角色，并确保每个角色都有颜色
            const activeRoles = rolesData.data
              .filter((role: any) => role.is_active || role.isActive)
              .map((role: any) => {
                const roleObj = {
                  ...role,
                  color: role.color || "from-gray-500 to-gray-600",
                  roleId: role.roleId || role.role_id || role.id,
                  isActive: role.is_active || role.isActive,
                };
                console.log(
                  `角色 ${roleObj.name} (${roleObj.roleId}) 颜色：`,
                  roleObj.color,
                );
                return roleObj;
              });
            console.log("启用的角色:", activeRoles);
            setRoles(activeRoles);
          } else {
            console.error("获取角色列表失败:", rolesData.message);
            setRoles([]);
          }
        }
      }

      // 处理状态配置
      console.log("状态API响应状态:", statusesRes.status);
      if (!statusesRes.ok) {
        console.error("状态API请求失败，状态码:", statusesRes.status);
        const errorText = await statusesRes.text();
        console.error("错误响应内容:", errorText);
        setStatusConfigs([]);
      } else {
        // 检查响应内容类型
        const statusesContentType = statusesRes.headers.get("content-type");
        if (
          !statusesContentType ||
          !statusesContentType.includes("application/json")
        ) {
          console.error("状态API响应不是JSON格式:", statusesContentType);
          const errorText = await statusesRes.text();
          console.error("错误响应内容:", errorText);
          setStatusConfigs([]);
        } else {
          const statusesData = await statusesRes.json();
          if (statusesData.success && Array.isArray(statusesData.data)) {
            setStatusConfigs(statusesData.data);
          } else {
            console.error("获取状态配置失败", statusesData.message);
            setStatusConfigs([]);
          }
        }
      }
    } catch (error) {
      console.error("获取配置失败:", error);
      setRoles([]);
      setStatusConfigs([]);
    } finally {
      setIsLoadingRoles(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      console.log("开始获取用户列表...");

      // 构建查询参数
      const params = new URLSearchParams();
      params.append("page", currentPage.toString());
      params.append("limit", pageSize.toString());
      params.append("sortBy", sortBy);
      if (searchQuery) {
        params.append("search", searchQuery);
      }
      if (filterRole !== "all") {
        params.append("role", filterRole);
      }
      if (filterStatus !== "all") {
        params.append("status", filterStatus);
      }
      if (filterRiskLevel !== "all") {
        params.append("riskLevel", filterRiskLevel);
      }
      if (filterLevel.min > 1 || filterLevel.max < 5) {
        params.append("minLevel", filterLevel.min.toString());
        params.append("maxLevel", filterLevel.max.toString());
      }
      if (filterPoints.min > 0 || filterPoints.max < 10000) {
        params.append("minPoints", filterPoints.min.toString());
        params.append("maxPoints", filterPoints.max.toString());
      }
      if (filterJoinedDate.start) {
        params.append("startJoinedDate", filterJoinedDate.start);
      }
      if (filterJoinedDate.end) {
        params.append("endJoinedDate", filterJoinedDate.end);
      }
      if (filterLastActiveDate.start) {
        params.append("startLastActiveDate", filterLastActiveDate.start);
      }
      if (filterLastActiveDate.end) {
        params.append("endLastActiveDate", filterLastActiveDate.end);
      }

      console.log("请求URL:", `/api/admin/users?${params.toString()}`);
      const response = await fetch(`/api/admin/users?${params.toString()}`, {
        credentials: "include",
      });
      console.log("API响应状态", response.status);

      // 检查响应是否成功
      if (!response.ok) {
        console.error("API请求失败，状态码:", response.status);
        const errorText = await response.text();
        console.error("错误响应内容:", errorText);
        setToastState({
          show: true,
          msg: `API 请求失败：${response.status}`,
          type: "error",
        });
        return;
      }

      // 检查响应内容类型
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        console.error("响应不是 JSON 格式:", contentType);
        const errorText = await response.text();
        console.error("错误响应内容:", errorText);
        setToastState({
          show: true,
          msg: "API 返回了非 JSON 响应",
          type: "error",
        });
        return;
      }

      const data = await response.json();
      console.log("API响应数据:", JSON.stringify(data, null, 2));

      if (data.success) {
        // 检查 VIP 用户数据
        const vipUsers = data.data.users.filter((u: any) => u.isVip);
        console.log(
          "VIP 用户数量:",
          vipUsers.length,
          "VIP 会员数:",
          data.data.stats?.vip,
        );
        // 检查是否有管理员账号（前两个角色视为管理员
        const adminRoleIds = roles.slice(0, 2).map((r: any) => r.roleId);
        const adminUsers = data.data.users.filter((user: { role: string }) =>
          adminRoleIds.includes(user.role),
        );
        console.log("管理员账号", adminUsers);

        // 在线状态筛选
        let filteredUsers = data.data.users;
        if (filterOnline !== "all") {
          filteredUsers = filteredUsers.filter((user: User) => {
            const isOnline = isUserOnline(user);
            return filterOnline === "online" ? isOnline : !isOnline;
          });
        }

        // 存储原始用户数据（未经过在线状态态筛选）
        setOriginalUsers(data.data.users);
        setUsers(filteredUsers);
        setTotalUsers(filteredUsers.length);
        setTotalPages(Math.ceil(filteredUsers.length / pageSize));
        if (data.data.stats) {
          console.log("设置stats:", data.data.stats);
          setStats(data.data.stats);
        } else {
          console.log("API没有返回stats，保持当前stats不变");
        }
      } else {
        console.log("获取用户列表失败:", data.message);
        setToastState({
          show: true,
          msg: data.message || "获取用户列表失败",
          type: "error",
        });
      }
    } catch (error) {
      console.error("获取用户列表失败:", error);
      setToastState({ show: true, msg: "获取用户列表失败", type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  // 直接使用后端返回的用户列表，后端已经处理了筛选和排序
  const sortedUsers = users;

  // 分页逻辑
  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToastState({ show: true, msg, type });
    setTimeout(
      () => setToastState({ show: false, msg: "", type: "success" }),
      3000,
    );
  };

  // 格式化时间为相对时间（几小时前，几天前）
  const formatRelativeTime = (dateString: string): string => {
    if (!dateString) return "从未活跃";

    const date = new Date(dateString);

    // 检查日期是否有效
    if (isNaN(date.getTime())) {
      return "从未活跃";
    }

    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) {
      return "刚刚";
    } else if (diffInSeconds < 3600) {
      return `${Math.floor(diffInSeconds / 60)}分钟前`;
    } else if (diffInSeconds < 86400) {
      return `${Math.floor(diffInSeconds / 3600)}小时前`;
    } else if (diffInSeconds < 604800) {
      return `${Math.floor(diffInSeconds / 86400)}天前`;
    } else if (diffInSeconds < 2592000) {
      return `${Math.floor(diffInSeconds / 604800)}周前`;
    } else if (diffInSeconds < 31536000) {
      return `${Math.floor(diffInSeconds / 2592000)}个月前`;
    } else {
      // 格式化成年月日
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    }
  };

  // 格式化本地时区的日期（只显示年月日）
  const formatLocalDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  };

  // 格式化本地时区的时间（完整格式）
  const formatLocalTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
  };

  const isCurrentUser = (userId: string): boolean => {
    const currentUser = getCurrentUser();
    return currentUser?.id === userId;
  };

  // 获取当前用户
  const getCurrentUser = () => {
    return currentUser;
  };

  const canEditUser = (user: User): boolean => {
    const currentUser = getCurrentUser();
    if (!currentUser) return false;
    // 获取最高风险权限角色（第一个角色）
    const highestRole = roles[0];
    // 最高风险权限角色不能编辑其他最高权限角色"
    if (
      highestRole &&
      user.role === highestRole.roleId &&
      user.id !== currentUser.id
    )
      return false;
    if (user.id === currentUser.id) {
      return true;
    }
    // 使用 roles 数组中风险的索引作为层级（索引越小，层级越高
    const currentUserRoleIndex = roles.findIndex(
      (r: any) => r.roleId === currentUser.role,
    );
    const targetUserRoleIndex = roles.findIndex(
      (r: any) => r.roleId === user.role,
    );
    // 如果找不到角色，默认层级为0
    const currentUserLevel =
      currentUserRoleIndex === -1 ? 0 : roles.length - currentUserRoleIndex;
    const targetUserLevel =
      targetUserRoleIndex === -1 ? 0 : roles.length - targetUserRoleIndex;
    return currentUserLevel > targetUserLevel;
  };

  const canDeleteUser = (user: User): boolean => {
    const currentUser = getCurrentUser();
    if (!currentUser) return false;
    // 获取最高风险权限角色（第一个角色）
    const highestRole = roles[0];
    // 不能删除最高权限角色"
    if (highestRole && user.role === highestRole.roleId) return false;
    if (user.id === currentUser.id) return false;
    // 使用 roles 数组中风险的索引作为层级（索引越小，层级越高
    const currentUserRoleIndex = roles.findIndex(
      (r: any) => r.roleId === currentUser.role,
    );
    const targetUserRoleIndex = roles.findIndex(
      (r: any) => r.roleId === user.role,
    );
    // 如果找不到角色，默认层级为0
    const currentUserLevel =
      currentUserRoleIndex === -1 ? 0 : roles.length - currentUserRoleIndex;
    const targetUserLevel =
      targetUserRoleIndex === -1 ? 0 : roles.length - targetUserRoleIndex;
    return currentUserLevel > targetUserLevel;
  };

  const isUserOnline = (user: User): boolean => {
    if (!user || !user.lastActive) {
      console.log(`用户 ${user?.username} 没有lastActive字段`);
      return false;
    }
    const lastActiveTime = new Date(user.lastActive).getTime();
    const now = Date.now();
    const fifteenMinutes = 15 * 60 * 1000;
    const isOnline = now - lastActiveTime < fifteenMinutes;
    // 格式化时间为年月日时分秒
    const formatDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");
      const seconds = String(date.getSeconds()).padStart(2, "0");
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    };
    console.log(
      `用户 ${user.username} 在线状态 ${isOnline}, 最后活跃时间 ${formatDate(new Date(user.lastActive))}, 当前时间: ${formatDate(new Date())}, 时间差 ${(now - lastActiveTime) / 1000} 秒`,
    );
    return isOnline;
  };

  const canKickUser = (user: User): boolean => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      console.log("canKickUser: 没有当前用户");
      return false;
    }
    // 获取最高风险权限角色（第一个角色）
    const highestRole = roles[0];
    // 最高风险权限角色不能踢其他最高权限角色"
    if (highestRole && user.role === highestRole.roleId) {
      console.log(
        `canKickUser: 用户 ${user.username} 是最高风险权限角色，不能踢出`,
      );
      return false;
    }
    if (user.id === currentUser.id) {
      console.log(`canKickUser: 不能踢自己`);
      return false;
    }
    // 使用 roles 数组中风险的索引作为层级（索引越小，层级越高
    const currentUserRoleIndex = roles.findIndex(
      (r: any) => r.roleId === currentUser.role,
    );
    const targetUserRoleIndex = roles.findIndex(
      (r: any) => r.roleId === user.role,
    );
    // 如果找不到角色，默认层级为0
    const currentUserRoleLevel =
      currentUserRoleIndex === -1 ? 0 : roles.length - currentUserRoleIndex;
    const targetUserRoleLevel =
      targetUserRoleIndex === -1 ? 0 : roles.length - targetUserRoleIndex;
    const hasPermission = currentUserRoleLevel > targetUserRoleLevel;
    const isOnline = isUserOnline(user);
    console.log(
      `canKickUser: 当前用户 ${currentUser.username} (角色等级: ${currentUserRoleLevel}), 目标用户 ${user.username} (角色等级: ${targetUserRoleLevel}), 有权限 ${hasPermission}, 在线: ${isOnline}, 最终结果 ${hasPermission && isOnline}`,
    );
    return hasPermission && isOnline;
  };

  const canBanUser = (user: User): boolean => {
    const currentUser = getCurrentUser();
    if (!currentUser) return false;
    // 获取最高风险权限角色（第一个角色）
    const highestRole = roles[0];
    // 最高风险权限角色不能封禁其他最高权限角色"
    if (highestRole && user.role === highestRole.roleId) return false;
    if (user.id === currentUser.id) return false;
    // 使用 roles 数组中风险的索引作为层级（索引越小，层级越高
    const currentUserRoleIndex = roles.findIndex(
      (r: any) => r.roleId === currentUser.role,
    );
    const targetUserRoleIndex = roles.findIndex(
      (r: any) => r.roleId === user.role,
    );
    // 如果找不到角色，默认层级为0
    const currentUserLevel =
      currentUserRoleIndex === -1 ? 0 : roles.length - currentUserRoleIndex;
    const targetUserLevel =
      targetUserRoleIndex === -1 ? 0 : roles.length - targetUserRoleIndex;
    return currentUserLevel > targetUserLevel;
  };

  const canResetPassword = (user: User): boolean => {
    const currentUser = getCurrentUser();
    if (!currentUser) return false;
    // 获取最高风险权限角色（第一个角色）
    const highestRole = roles[0];
    // 最高风险权限角色不能重置其他最高风险权限角色密码
    if (
      highestRole &&
      user.role === highestRole.roleId &&
      user.id !== currentUser.id
    )
      return false;
    if (user.id === currentUser.id) return false;
    // 使用 roles 数组中风险的索引作为层级（索引越小，层级越高
    const currentUserRoleIndex = roles.findIndex(
      (r: any) => r.roleId === currentUser.role,
    );
    const targetUserRoleIndex = roles.findIndex(
      (r: any) => r.roleId === user.role,
    );
    // 如果找不到角色，默认层级为0
    const currentUserLevel =
      currentUserRoleIndex === -1 ? 0 : roles.length - currentUserRoleIndex;
    const targetUserLevel =
      targetUserRoleIndex === -1 ? 0 : roles.length - targetUserRoleIndex;
    return currentUserLevel > targetUserLevel;
  };

  const canModifyUserRole = (user: User): boolean => {
    const currentUser = getCurrentUser();
    if (!currentUser) return false;
    if (user.id === currentUser.id) return false;
    // 获取最高风险权限角色（第一个角色）
    const highestRole = roles[0];
    if (!highestRole || currentUser.role !== highestRole.roleId) return false;
    // 最高风险权限角色不能修改其他最高风险权限角色的角色
    return user.role !== highestRole.roleId;
  };

  const canModifyUserLevel = (user: User): boolean => {
    const currentUser = getCurrentUser();
    if (!currentUser) return false;
    if (user.id === currentUser.id) return false;
    // 使用 roles 数组中风险的索引作为层级（索引越小，层级越高
    const currentUserRoleIndex = roles.findIndex(
      (r: any) => r.roleId === currentUser.role,
    );
    const targetUserRoleIndex = roles.findIndex(
      (r: any) => r.roleId === user.role,
    );
    // 如果找不到角色，默认层级为0
    const currentUserLevel =
      currentUserRoleIndex === -1 ? 0 : roles.length - currentUserRoleIndex;
    const targetUserLevel =
      targetUserRoleIndex === -1 ? 0 : roles.length - targetUserRoleIndex;
    return currentUserLevel > targetUserLevel;
  };

  const canModifyUserPoints = (user: User): boolean => {
    const currentUser = getCurrentUser();
    if (!currentUser) return false;
    // 使用 roles 数组中风险的索引作为层级（索引越小，层级越高
    const currentUserRoleIndex = roles.findIndex(
      (r: any) => r.roleId === currentUser.role,
    );
    const targetUserRoleIndex = roles.findIndex(
      (r: any) => r.roleId === user.role,
    );
    // 如果找不到角色，默认层级为0
    const currentUserLevel =
      currentUserRoleIndex === -1 ? 0 : roles.length - currentUserRoleIndex;
    const targetUserLevel =
      targetUserRoleIndex === -1 ? 0 : roles.length - targetUserRoleIndex;
    return currentUserLevel > targetUserLevel;
  };

  const getUserOperationStatus = (user: User) => {
    const isSelf = isCurrentUser(user.id);
    const canEdit = canEditUser(user);
    const canDelete = canDeleteUser(user);
    const canBan = canBanUser(user);
    const canKick = canKickUser(user);
    const canResetPwd = canResetPassword(user);
    const canModifyRole = canModifyUserRole(user);
    const canModifyLevel = canModifyUserLevel(user);
    const canModifyPoints = canModifyUserPoints(user);
    // 检查是否有踢出权限（不考虑在线状态态）
    const currentUser = getCurrentUser();
    const highestRole = roles[0];
    let hasKickPermission = false;
    if (currentUser) {
      if (highestRole && user.role === highestRole.roleId) {
        hasKickPermission = false;
      } else if (user.id === currentUser.id) {
        hasKickPermission = false;
      } else {
        // 使用 roles 数组中风险的索引作为层级（索引越小，层级越高
        const currentUserRoleIndex = roles.findIndex(
          (r: any) => r.roleId === currentUser.role,
        );
        const targetUserRoleIndex = roles.findIndex(
          (r: any) => r.roleId === user.role,
        );
        // 如果找不到角色，默认层级为0
        const currentUserRoleLevel =
          currentUserRoleIndex === -1 ? 0 : roles.length - currentUserRoleIndex;
        const targetUserRoleLevel =
          targetUserRoleIndex === -1 ? 0 : roles.length - targetUserRoleIndex;
        hasKickPermission = currentUserRoleLevel > targetUserRoleLevel;
      }
    }
    // 踢出登录按钮是否禁用户（有权限但用户离线）
    const canKickDisabled = hasKickPermission && !isUserOnline(user);

    return {
      isSelf,
      canEdit,
      canDelete,
      canKick,
      canKickDisabled,
      canBan,
      canResetPwd,
      canModifyRole,
      canModifyLevel,
      canModifyPoints,
      canView: true,
      canSelect: !isSelf && highestRole && user.role !== highestRole.roleId,
      canBatchBan: !isSelf && canBan,
      canBatchDelete: !isSelf && canDelete,
    };
  };

  const handleUserClick = (user: User) => {
    setSelectedUser(user);
    setShowDetailPanel(true);
  };

  const handleEditUser = (user: User) => {
    if (!user) return;
    setEditingUser(user);
    setEditForm({
      nickname: user.nickname,
      email: user.email || "",
      phone: user.phone || "",
      role: user.role,
      status: user.status,
      avatar: user.avatar || "",
      gender: (user.gender as "male" | "female" | "other") || "",
      ageRange: user.ageRange || "",
      location: user.location || "",
      bio: user.bio || "",
      tags: user.tags || [],
    });
    setAvatarPreview(user.avatar || "");
    setFormErrors({ nickname: "", email: "", phone: "" });
    setShowEditModal(true);
  };

  const handleDeleteUser = (user: User) => {
    if (!user) return;
    setConfirmDialog({
      isOpen: true,
      title: "确认删除",
      message: `确定要删除用户"${user.nickname}" 吗？此操作不可恢复，该用户的所有数据将被永久删除。`,
      confirmText: "确认删除",
      cancelText: "取消",
      onConfirm: async () => {
        try {
          const response = await fetch(`/api/admin/users/${user.id}`, {
            method: "DELETE",
            credentials: "include",
          });

          const data = await response.json();
          if (data.success) {
            showToast("用户删除成功");
            // 立即更新本地状态
            setUsers((prevUsers) => prevUsers.filter((u) => u.id !== user.id));
            // 然后从服务器获取最新数据
            fetchUsers();
          } else {
            showToast(data.message || "删除失败", "error");
          }
        } catch (error) {
          console.error("删除用户失败:", error);
          showToast("删除失败", "error");
        }
        setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
      },
      type: "danger",
    });
  };

  const handleResetPassword = (user: User) => {
    if (!user) return;
    setResettingUser(user);
    setGeneratedTempPassword("");
    setShowResetPasswordModal(true);
  };

  const handleSaveEdit = async () => {
    // 表单验证
    const errors: Record<string, string> = {
      nickname: "",
      email: "",
      phone: "",
    };

    if (!editForm.nickname.trim()) {
      errors.nickname = "昵称不能为空";
    }

    if (editForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email)) {
      errors.email = "邮箱格式不正确";
    }

    if (!editForm.phone.trim()) {
      errors.phone = "手机号不能为空";
    } else if (!/^1[3-9]\d{9}$/.test(editForm.phone)) {
      errors.phone = "手机号格式不正确";
    }

    setFormErrors(errors);

    // 检查是否有错误
    const hasErrors = Object.values(errors).some((error) => error !== "");
    if (hasErrors) {
      showToast("请检查表单填写是否正确", "error");
      return;
    }

    try {
      console.log("开始更新用户信息，用户ID:", editingUser!.id);
      console.log("更新数据:", editForm);
      const response = await fetch(`/api/admin/users/${editingUser!.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(editForm),
      });

      console.log("API响应状态", response.status);
      const data = await response.json();
      console.log("API响应数据:", data);
      if (data.success) {
        showToast("用户信息更新成功");
        setShowEditModal(false);
        // 立即更新本地状态
        setUsers((prevUsers) =>
          prevUsers.map((user) =>
            user.id === editingUser!.id
              ? {
                  ...user,
                  nickname: editForm.nickname,
                  email: editForm.email,
                  phone: editForm.phone,
                  role: editForm.role,
                  status: editForm.status,
                  avatar: editForm.avatar,
                  gender: editForm.gender || undefined,
                  ageRange: editForm.ageRange || undefined,
                  location: editForm.location || undefined,
                  bio: editForm.bio,
                  tags: editForm.tags,
                  roleName:
                    roles.find((r: any) => r.roleId === editForm.role)?.name ||
                    editForm.role,
                }
              : user,
          ),
        );
        // 同时更新 selectedUser 状态态，确保用户详情页显示最新数据
        setSelectedUser((prev) =>
          prev && prev.id === editingUser!.id
            ? {
                ...prev,
                nickname: editForm.nickname,
                email: editForm.email,
                phone: editForm.phone,
                role: editForm.role,
                status: editForm.status,
                avatar: editForm.avatar,
                gender: editForm.gender || undefined,
                ageRange: editForm.ageRange || undefined,
                location: editForm.location || undefined,
                bio: editForm.bio,
                tags: editForm.tags,
                roleName:
                  roles.find((r: any) => r.roleId === editForm.role)?.name ||
                  editForm.role,
              }
            : prev,
        );
        // 然后从服务器获取最新数据
        fetchUsers();
      } else {
        showToast(data.message || "更新失败", "error");
      }
    } catch (error) {
      showToast("更新失败", "error");
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
        setEditForm({ ...editForm, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTagChange = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const target = e.target as HTMLInputElement;
      if (target.value.trim()) {
        setEditForm({
          ...editForm,
          tags: [...editForm.tags, target.value.trim()],
        });
        target.value = "";
      }
    }
  };

  const removeTag = (tag: string) => {
    setEditForm({
      ...editForm,
      tags: editForm.tags.filter((t) => t !== tag),
    });
  };

  const generateRandomAvatar = () => {
    // 生成随机头像URL - 使用 dicebear头像生成器
    const randomSeed = Math.random().toString(36).substring(7);
    const styles = [
      "adventurer",
      "avataaars",
      "bottts",
      "fun-emoji",
      "lorelei",
      "micah",
      "miniavs",
      "personas",
      "thumbs",
    ];
    const randomStyle = styles[Math.floor(Math.random() * styles.length)];
    const avatarUrl = `https://api.dicebear.com/7.x/${randomStyle}/svg?seed=${randomSeed}`;
    setAvatarPreview(avatarUrl);
    setEditForm({ ...editForm, avatar: avatarUrl });
  };

  const generateStrongPassword = () => {
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const specials = "!@#$%^&*";

    let password = "";
    password += uppercase.charAt(Math.floor(Math.random() * uppercase.length));
    password += lowercase.charAt(Math.floor(Math.random() * lowercase.length));
    password += numbers.charAt(Math.floor(Math.random() * numbers.length));
    password += specials.charAt(Math.floor(Math.random() * specials.length));

    const allChars = uppercase + lowercase + numbers + specials;
    for (let i = 0; i < 8; i++) {
      password += allChars.charAt(Math.floor(Math.random() * allChars.length));
    }

    return password
      .split("")
      .sort(() => 0.5 - Math.random())
      .join("");
  };

  const handleConfirmResetPassword = async () => {
    try {
      const tempPassword = "zhige123456";
      const response = await fetch(
        `/api/admin/users/${resettingUser!.id}/reset-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        },
      );

      const data = await response.json();
      if (data.success) {
        setGeneratedTempPassword(tempPassword);
        showToast("密码重置成功");
        fetchUsers();
      } else {
        showToast(data.message || "重置失败", "error");
      }
    } catch (error) {
      console.error("重置密码错误:", error);
      showToast("重置失败", "error");
    }
  };

  const handleKickUser = (user: User) => {
    if (!user) return;
    setConfirmDialog({
      isOpen: true,
      title: "踢出登录",
      message: `确定要将用户 "${user.nickname}" 踢出登录吗？该用户将被强制下线，需要重新登录才能继续使用。`,
      confirmText: "确认踢出",
      cancelText: "取消",
      onConfirm: async () => {
        try {
          const response = await fetch(`/api/admin/users/${user.id}/kick`, {
            method: "POST",
            credentials: "include",
          });

          const data = await response.json();
          if (data.success) {
            showToast("用户已被踢出登录");
            fetchUsers();
          } else {
            showToast(data.message || "操作失败", "error");
          }
        } catch (error) {
          console.error("踢出用户失败:", error);
          showToast("操作失败", "error");
        }
        setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
      },
      type: "warning",
    });
  };

  const handleLevelUser = (user: User) => {
    if (!user) return;
    setLevelUser(user);
    setLevelForm({ level: user.level });
    setShowLevelModal(true);
  };

  const handleConfirmLevel = async () => {
    try {
      const response = await fetch(`/api/admin/users/${levelUser!.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ level: levelForm.level }),
      });

      const data = await response.json();
      if (data.success) {
        showToast("等级调整成功");
        setShowLevelModal(false);
        // 立即更新本地状态
        setUsers((prevUsers) =>
          prevUsers.map((user) =>
            user.id === levelUser!.id
              ? { ...user, level: levelForm.level }
              : user,
          ),
        );
        // 同时更新 selectedUser 状态态，确保用户详情页显示最新数据
        setSelectedUser((prev) =>
          prev && prev.id === levelUser!.id
            ? { ...prev, level: levelForm.level }
            : prev,
        );
        // 然后从服务器获取最新数据
        fetchUsers();
      } else {
        showToast(data.message || "操作失败", "error");
      }
    } catch (error) {
      showToast("操作失败", "error");
    }
  };

  const handlePointsUser = (user: User) => {
    if (!user) return;
    setPointsUser(user);
    setPointsForm({ points: 0, reason: "", type: "add" });
    setShowPointsModal(true);
  };

  const handleConfirmPoints = async () => {
    try {
      const response = await fetch(
        `/api/admin/users/${pointsUser!.id}/points`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            amount: pointsForm.points,
            reason: pointsForm.reason,
            type: pointsForm.type,
          }),
        },
      );

      const data = await response.json();
      console.log("积分操作API返回:", data);
      if (data.success) {
        showToast("积分操作成功");
        setShowPointsModal(false);
        // 立即更新本地状态
        setUsers((prevUsers) => {
          console.log(
            "更新users",
            prevUsers.find((u) => u.id === pointsUser!.id),
          );
          const newUsers = prevUsers.map((user) =>
            user.id === pointsUser!.id
              ? {
                  ...user,
                  points: data.data.newPoints,
                  level: data.data.newLevel,
                }
              : user,
          );
          console.log(
            "更新users",
            newUsers.find((u) => u.id === pointsUser!.id),
          );
          return newUsers;
        });
        // 同时更新 selectedUser 状态态，确保用户详情页显示最新数据
        setSelectedUser((prev) => {
          console.log("更新selectedUser", prev);
          const newSelectedUser =
            prev && prev.id === pointsUser!.id
              ? {
                  ...prev,
                  points: data.data.newPoints,
                  level: data.data.newLevel,
                }
              : prev;
          console.log("更新selectedUser", newSelectedUser);
          return newSelectedUser;
        });
        // 延迟一点再从服务器获取最新数据，确保本地更新先生效
        setTimeout(() => {
          fetchUsers();
        }, 100);
      } else {
        showToast(data.message || "操作失败", "error");
      }
    } catch (error) {
      console.error("积分操作错误:", error);
      showToast("操作失败", "error");
    }
  };

  const handleRoleUser = async (user: User) => {
    if (!user) return;
    setRoleUser(user);
    setRoleForm({ role: user.role });
    // 获取最新的角色列表
    await fetchRoles();
    setShowRoleModal(true);
  };

  const handleConfirmRole = async () => {
    try {
      const response = await fetch(`/api/admin/users/${roleUser!.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ role: roleForm.role }),
      });

      const data = await response.json();
      if (data.success) {
        showToast("角色修改成功");
        setShowRoleModal(false);
        // 立即更新本地状态
        setUsers((prevUsers) =>
          prevUsers.map((user) =>
            user.id === roleUser!.id
              ? {
                  ...user,
                  role: roleForm.role,
                  roleName:
                    roles.find((r: any) => r.roleId === roleForm.role)?.name ||
                    roleForm.role,
                }
              : user,
          ),
        );
        // 同时更新 selectedUser 状态态，确保用户详情页显示最新数据
        setSelectedUser((prev) =>
          prev && prev.id === roleUser!.id
            ? {
                ...prev,
                role: roleForm.role,
                roleName:
                  roles.find((r: any) => r.roleId === roleForm.role)?.name ||
                  roleForm.role,
              }
            : prev,
        );
        // 等待 fetchUsers 完成，确保用户列表和统计数据更新
        await fetchUsers();
        // 同时刷新角色列表，确保统计数据正确
        await fetchRoles();
      } else {
        showToast(data.message || "操作失败", "error");
      }
    } catch (error) {
      showToast("操作失败", "error");
    }
  };

  const handleBatchAction = async (action: string) => {
    if (selectedUserIds.length === 0) {
      showToast("请先选择用户", "error");
      return;
    }

    // 检查选中风险的用户中风险是否包含最高权限角色"
    const selectedUsers = users.filter((u) => selectedUserIds.includes(u.id));
    // 获取第一个角色作为最高风险权限角色（roles数组按权限排序）
    const highestRole = roles[0];
    const hasHighestRole = highestRole
      ? selectedUsers.some((u) => u.role === highestRole.roleId)
      : false;

    if (hasHighestRole) {
      showToast(
        `不能对${highestRole?.name || "最高权限角色"}执行批量操作`,
        "error",
      );
      return;
    }

    try {
      const response = await fetch("/api/admin/users/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          userIds: selectedUserIds,
          action,
        }),
      });

      const data = await response.json();
      if (data.success) {
        showToast(
          `批量${action === "ban" ? "封禁用户" : action === "unban" ? "解封用户" : action === "delete" ? "删除" : "导出"}成功`,
        );
        setSelectedUserIds([]);
        fetchUsers();
      } else {
        showToast(data.message || "操作失败", "error");
      }
    } catch (error) {
      showToast("操作失败", "error");
    }
  };

  const handleExportUsers = async () => {
    try {
      // 获取导出数据
      const exportData = await getExportUserData();

      // 检查数据是否为空
      if (!exportData || exportData.length === 0) {
        toast.error("当前筛选条件下未查询到任何记录，无法导出");
        return;
      }

      // 使用统一的工具函数格式化数据
      const dataWithIndex = formatUserDataForExport(exportData);

      // 使用正确的日期范围
      const exportDateRange = isCustomDateRange
        ? {
            start: dateRange.startDate,
            end: dateRange.endDate,
          }
        : {
            start: `${selectedYear}-${String(selectedMonth).padStart(2, "0")}-01`,
            end: `${selectedYear}-${String(selectedMonth).padStart(2, "0")}-${new Date(selectedYear, selectedMonth, 0).getDate()}`,
          };

      // 使用全局导出函数
      await handleGlobalExport({
        module: "user-management",
        moduleName: "用户管理",
        columns: [
          { key: "index", header: "序号", width: 10, alignment: "center" },
          { key: "username", header: "用户名", width: 15 },
          { key: "nickname", header: "昵称", width: 15 },
          { key: "email", header: "邮箱", width: 20 },
          { key: "phone", header: "手机号", width: 15 },
          { key: "createdAt", header: "注册时间", width: 20 },
          { key: "role", header: "角色", width: 12 },
          { key: "status", header: "状态", width: 10 },
          { key: "level", header: "等级", width: 8 },
          { key: "vipLevel", header: "VIP 等级", width: 15 },
          {
            key: "points",
            header: "积分",
            width: 10,
            alignment: "right",
            format: "#,##0",
          },
          { key: "riskLevel", header: "风险等级", width: 12 },
          {
            key: "riskScore",
            header: "风险评分",
            width: 10,
            alignment: "right",
          },
          {
            key: "resourceCount",
            header: "资源数",
            width: 10,
            alignment: "center",
          },
          {
            key: "postCount",
            header: "帖子数",
            width: 10,
            alignment: "center",
          },
          { key: "lastActive", header: "最后活跃", width: 22 },
        ],
        data: dataWithIndex,
        dateRange: exportDateRange,
        dateRangeType: isCustomDateRange ? "custom" : "month",
      });
    } catch (error) {
      console.error("导出失败:", error);
      toast.error("导出失败，请联系管理员");
    }
  };

  // 获取导出数据的函数
  const getExportUserData = async () => {
    console.log("开始获取导出数据...");
    console.log("当前筛选条件:", {
      filterJoinedDate,
      filterLastActiveDate,
      filterRole,
      filterStatus,
      filterOnline,
      filterRiskLevel,
      filterLevel,
      filterPoints,
      searchQuery,
    });

    // 构建筛选参数
    const params = new URLSearchParams();
    params.append("page", "1");
    params.append("limit", "1000"); // 获取所有数据

    if (searchQuery) params.append("search", searchQuery);
    if (filterRole !== "all") params.append("role", filterRole);
    if (filterStatus !== "all") params.append("status", filterStatus);
    if (filterOnline !== "all") params.append("online", filterOnline);
    if (filterRiskLevel !== "all") params.append("riskLevel", filterRiskLevel);
    if (filterLevel.min !== 1 || filterLevel.max !== 5) {
      params.append("minLevel", filterLevel.min.toString());
      params.append("maxLevel", filterLevel.max.toString());
    }
    if (filterPoints.min !== 0 || filterPoints.max !== 10000) {
      params.append("minPoints", filterPoints.min.toString());
      params.append("maxPoints", filterPoints.max.toString());
    }
    if (filterJoinedDate.start) {
      params.append("startJoinedDate", filterJoinedDate.start);
      console.log("添加注册时间开始筛选:", filterJoinedDate.start);
    }
    if (filterJoinedDate.end) {
      params.append("endJoinedDate", filterJoinedDate.end);
      console.log("添加注册时间结束筛选:", filterJoinedDate.end);
    }
    if (filterLastActiveDate.start)
      params.append("startLastActiveDate", filterLastActiveDate.start);
    if (filterLastActiveDate.end)
      params.append("endLastActiveDate", filterLastActiveDate.end);

    const apiUrl = `/api/admin/users?${params.toString()}`;
    console.log("请求 URL:", apiUrl);

    const response = await fetch(apiUrl, {
      credentials: "include",
    });

    if (!response.ok) {
      console.error("API 请求失败，状态码:", response.status);
      throw new Error("获取数据失败");
    }

    const result = await response.json();
    console.log("API 返回结果:", {
      success: result.success,
      usersCount: result.data?.users?.length,
      total: result.data?.total,
    });

    return result.data?.users || [];
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600">
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            正常
          </span>
        );
      case "warning":
        return (
          <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-600">
            <AlertTriangle size={10} />
            风险
          </span>
        );
      case "banned":
        return (
          <span className="flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-600">
            <Ban size={10} />
            封禁
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
            <Clock size={10} />
            未激活"
          </span>
        );
    }
  };

  // 风险评分徽章
  const getRiskBadge = (riskLevel: string, riskScore: number) => {
    if (riskScore === 0) return null;

    switch (riskLevel) {
      case "critical":
        return (
          <span
            className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700"
            title={`风险评分: ${riskScore}`}
          >
            <ShieldAlert size={10} />
            极高风险
          </span>
        );
      case "high":
        return (
          <span
            className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-700"
            title={`风险评分: ${riskScore}`}
          >
            <AlertTriangle size={10} />
            高风险
          </span>
        );
      case "medium":
        return (
          <span
            className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700"
            title={`风险评分: ${riskScore}`}
          >
            <AlertCircle size={10} />
            中风险
          </span>
        );
      default:
        return (
          <span
            className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600"
            title={`风险评分: ${riskScore}`}
          >
            <Shield size={10} />
            低风险
          </span>
        );
    }
  };

  const getRoleBadgeStyle = (roleColor: string) => {
    if (roleColor) {
      // 检查roleColor是否已经包含bg-gradient前缀
      if (roleColor.includes("bg-gradient")) {
        return {
          bg: roleColor,
          text: "text-white",
        };
      }
      // 否则，将其视为颜色名称，添加渐变前缀
      const colorClasses = roleColor.split(" ");
      if (colorClasses.length >= 2) {
        return {
          bg: `bg-gradient-to-r ${colorClasses[0]} ${colorClasses[1]}`,
          text: "text-white",
        };
      }
    }
    return {
      bg: "bg-slate-100",
      text: "text-slate-700",
    };
  };

  return (
    <div className="flex h-screen w-full bg-[#F8FAFC]">
      {/* Toast */}
      {toast.show && (
        <div
          className={`fixed right-4 top-4 z-50 flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium shadow-lg ${toast.type === "success" ? "bg-emerald-500 text-white" : "bg-red-500 text-white"}`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={16} />
          ) : (
            <AlertTriangle size={16} />
          )}
          {toast.msg}
        </div>
      )}

      {/* 左侧筛选面板*/}
      <div className="w-64 shrink-0 overflow-y-auto border-r border-slate-200 bg-white p-4">
        {/* 快速统计*/}
        <div className="mb-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <Users size={16} className="text-indigo-600" />
              用户概览
            </h2>
            <span
              className="rounded bg-indigo-100 px-1.5 py-0.5 text-[9px] font-medium text-indigo-600"
              title="以下统计数据基于系统中所有用户，不受筛选条件影响"
            >
              全部用户
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-indigo-50 p-3">
              <div className="text-lg font-bold text-indigo-600">
                {stats.total}
              </div>
              <div className="text-[10px] text-slate-500">总用户</div>
            </div>
            <div className="rounded-lg bg-emerald-50 p-3">
              <div className="text-lg font-bold text-emerald-600">
                {stats.active}
              </div>
              <div className="text-[10px] text-slate-500">活跃</div>
            </div>
            {/* 动态显示前两个角色的统计*/}
            {roles.slice(0, 2).map((role: any) => (
              <div key={role.roleId} className="rounded-lg bg-slate-50 p-3">
                <div className="text-lg font-bold text-slate-600">
                  {(stats as any)[role.roleId] || 0}
                </div>
                <div className="text-[10px] text-slate-500">{role.name}</div>
              </div>
            ))}
            <div className="rounded-lg bg-amber-50 p-3">
              <div className="text-lg font-bold text-amber-600">
                {stats.vip}
              </div>
              <div className="text-[10px] text-slate-500">VIP 会员</div>
            </div>
            <div className="rounded-lg bg-red-50 p-3">
              <div className="text-lg font-bold text-red-600">
                {stats.warning + stats.banned}
              </div>
              <div className="text-[10px] text-slate-500">异常</div>
            </div>
          </div>
        </div>

        {/* 搜索 */}
        <div className="mb-4">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={14}
            />
            <input
              type="text"
              placeholder="搜索用户..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-md border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* 筛选条件*/}
        <div className="space-y-4">
          {/* VIP 会员筛选*/}
          <div>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Crown size={12} className="text-amber-500" /> VIP 会员
            </h3>
            <div className="space-y-1">
              {[
                {
                  key: "all",
                  label: "全部用户",
                  count: (stats as any).filterStats?.total || stats.total,
                },
                {
                  key: "vip",
                  label: "VIP 会员",
                  count: (stats as any).filterStats?.vip || stats.vip,
                },
                {
                  key: "non_vip",
                  label: "普通用户",
                  count:
                    ((stats as any).filterStats?.total || stats.total) -
                    ((stats as any).filterStats?.vip || stats.vip),
                },
              ].map((item) => (
                <button
                  key={item.key}
                  onClick={() =>
                    setFilterRole(
                      item.key === "vip"
                        ? "vip"
                        : item.key === "all"
                          ? "all"
                          : "non_vip",
                    )
                  }
                  className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs transition-colors ${
                    (item.key === "vip" && filterRole === "vip") ||
                    (item.key === "all" && filterRole === "all") ||
                    (item.key === "non_vip" && filterRole === "non_vip")
                      ? "bg-indigo-50 text-indigo-600"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                    {item.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 角色筛选*/}
          <div>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <ShieldCheck size={12} /> 用户角色
            </h3>
            <div className="space-y-1">
              {[
                {
                  key: "all",
                  label: "全部角色",
                  count: (stats as any).filterStats?.total || stats.total,
                },
                // 动态生成角色列表，从 roles 数组中获取所有启用的角色
                ...roles.map((role) => ({
                  key: role.roleId,
                  label: role.name,
                  count:
                    ((stats as any).filterStats as any)?.[role.roleId] ||
                    (stats as any)[role.roleId] ||
                    0,
                })),
              ].map((role) => (
                <button
                  key={role.key}
                  onClick={() => setFilterRole(role.key)}
                  className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs transition-colors ${filterRole === role.key ? "bg-indigo-50 text-indigo-600" : "text-slate-600 hover:bg-slate-50"}`}
                >
                  <span>{role.label}</span>
                  <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                    {role.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 状态筛选*/}
          <div>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Activity size={12} /> 账号状态
            </h3>
            <div className="space-y-1">
              {[
                {
                  key: "all",
                  label: "全部状态",
                  count: (stats as any).filterStats?.total || stats.total,
                },
                ...statusConfigs.map((status) => ({
                  key: status.key,
                  label: status.label,
                  count:
                    typeof ((stats as any).filterStats as any)?.[
                      status.key as keyof typeof stats
                    ] === "number"
                      ? (((stats as any).filterStats as any)[
                          status.key as keyof typeof stats
                        ] as number)
                      : typeof stats[status.key as keyof typeof stats] ===
                          "number"
                        ? (stats[status.key as keyof typeof stats] as number)
                        : 0,
                })),
              ].map((status) => (
                <button
                  key={status.key}
                  onClick={() => setFilterStatus(status.key)}
                  className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs transition-colors ${filterStatus === status.key ? "bg-indigo-50 text-indigo-600" : "text-slate-600 hover:bg-slate-50"}`}
                >
                  <span>{status.label}</span>
                  <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                    {status.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 在线状态筛选*/}
          <div>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Zap size={12} /> 在线状态
            </h3>
            <div className="space-y-1">
              {[
                { key: "all", label: "全部状态", count: stats.total },
                {
                  key: "online",
                  label: "在线",
                  count: originalUsers.filter((u) => isUserOnline(u)).length,
                },
                {
                  key: "offline",
                  label: "离线",
                  count: originalUsers.filter((u) => !isUserOnline(u)).length,
                },
              ].map((status) => (
                <button
                  key={status.key}
                  onClick={() => setFilterOnline(status.key)}
                  className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs transition-colors ${filterOnline === status.key ? "bg-indigo-50 text-indigo-600" : "text-slate-600 hover:bg-slate-50"}`}
                >
                  <span>{status.label}</span>
                  <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                    {status.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 风险等级筛选*/}
          <div>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <ShieldAlert size={12} /> 风险等级
            </h3>
            <div className="space-y-1">
              {[
                { key: "all", label: "全部等级", count: stats.total },
                {
                  key: "low",
                  label: "低风险",
                  count: originalUsers.filter((u) => u.riskLevel === "low")
                    .length,
                },
                {
                  key: "medium",
                  label: "中风险",
                  count: originalUsers.filter((u) => u.riskLevel === "medium")
                    .length,
                },
                {
                  key: "high",
                  label: "高风险",
                  count: originalUsers.filter((u) => u.riskLevel === "high")
                    .length,
                },
                {
                  key: "critical",
                  label: "极高风险",
                  count: originalUsers.filter((u) => u.riskLevel === "critical")
                    .length,
                },
              ].map((risk) => (
                <button
                  key={risk.key}
                  onClick={() => setFilterRiskLevel(risk.key)}
                  className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs transition-colors ${filterRiskLevel === risk.key ? "bg-indigo-50 text-indigo-600" : "text-slate-600 hover:bg-slate-50"}`}
                >
                  <span>{risk.label}</span>
                  <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                    {risk.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 重置筛选*/}
          <div className="mt-4">
            <button
              onClick={() => {
                setSearchQuery("");
                setFilterRole("all");
                setFilterStatus("all");
                setFilterOnline("all");
                setFilterLevel({ min: 1, max: 5 });
                setFilterPoints({ min: 0, max: 10000 });
                setFilterRiskLevel("all");
                setFilterJoinedDate({ start: "", end: "" });
                setFilterLastActiveDate({ start: "", end: "" });
              }}
              className="w-full rounded-md bg-slate-100 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200"
            >
              重置筛选
            </button>
          </div>
        </div>
      </div>

      {/* 中间用户列表区域 */}
      {!showDetailPanel && (
        <div className="flex min-w-0 flex-1 flex-col bg-[#F8FAFC]">
          {/* 顶部工具栏*/}
          <div className="mx-4 mt-4 rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    系统状态· 全部正常
                  </span>
                </div>
                <h1 className="text-lg font-semibold text-slate-900 md:text-xl">
                  用户管理
                </h1>
                <p className="whitespace-nowrap text-xs text-slate-500">
                  {sortedUsers.length} 位用户· 实时管理平台用户
                </p>
              </div>
              <div className="flex w-full flex-col gap-2">
                {/* 排序和视图操作*/}
                <div className="flex flex-wrap items-center gap-2">
                  {/* 排序 + 对应筛选组 */}
                  <div
                    className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 transition-colors ${
                      sortBy === "joined" || sortBy === "lastActive"
                        ? "border-indigo-200 bg-indigo-50"
                        : sortBy === "points"
                          ? "border-blue-200 bg-blue-50"
                          : sortBy === "level"
                            ? "border-purple-200 bg-purple-50"
                            : "border-slate-200 bg-white"
                    }`}
                  >
                    <span className="text-xs text-slate-500"></span>
                    <select
                      value={sortBy}
                      onChange={(e) => {
                        const newSortBy = e.target.value;
                        setSortBy(newSortBy);

                        // 根据排序类型联动设置筛选
                        const now = new Date();
                        const year = now.getFullYear();
                        const month = now.getMonth();

                        // 当月1日
                        const startDate = new Date(year, month, 1);

                        // 当月最后一天
                        const endDate = new Date(year, month + 1, 0);

                        // 格式化为 YYYY-MM-DD
                        const formatDate = (date: Date) => {
                          const y = date.getFullYear();
                          const m = String(date.getMonth() + 1).padStart(
                            2,
                            "0",
                          );
                          const d = String(date.getDate()).padStart(2, "0");
                          return `${y}-${m}-${d}`;
                        };

                        const currentMonthRange = {
                          start: formatDate(startDate),
                          end: formatDate(endDate),
                        };

                        // 先清除所有筛选条件
                        setFilterJoinedDate({ start: "", end: "" });
                        setFilterLastActiveDate({ start: "", end: "" });
                        setFilterPoints({ min: 0, max: 5000 });
                        setFilterLevel({ min: 1, max: 5 });

                        if (newSortBy === "joined") {
                          // 选择注册时间排序时，设置当月范围
                          setFilterJoinedDate(currentMonthRange);
                        } else if (newSortBy === "lastActive") {
                          // 选择最近活跃排序时，设置当月范围
                          setFilterLastActiveDate(currentMonthRange);
                        } else if (newSortBy === "points") {
                          // 选择积分排序时，设置默认积分范围
                          setFilterPoints({ min: 0, max: 5000 });
                        } else if (newSortBy === "level") {
                          // 选择等级排序时，设置默认等级范围
                          setFilterLevel({ min: 1, max: 5 });
                        }
                      }}
                      className="rounded border-0 bg-transparent px-2 py-1 text-xs font-medium outline-none focus:ring-0"
                    >
                      <option value="joined">注册时间</option>
                      <option value="lastActive">最近活跃</option>
                      <option value="points">积分</option>
                      <option value="level">等级</option>
                    </select>
                    <span className="text-xs text-slate-500">筛选</span>

                    {/* 注册时间筛选（仅在注册时间排序时显示） */}
                    {sortBy === "joined" && (
                      <div className="flex items-center gap-2">
                        <input
                          type="date"
                          value={filterJoinedDate.start}
                          onChange={(e) => {
                            setFilterJoinedDate({
                              ...filterJoinedDate,
                              start: e.target.value,
                            });
                            // 自动切换到按注册时间排序
                            setSortBy("joined");
                          }}
                          className="w-32 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        />
                        <span className="text-xs text-slate-400">-</span>
                        <input
                          type="date"
                          value={filterJoinedDate.end}
                          onChange={(e) => {
                            setFilterJoinedDate({
                              ...filterJoinedDate,
                              end: e.target.value,
                            });
                            // 自动切换到按注册时间排序
                            setSortBy("joined");
                          }}
                          className="w-32 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        />
                        {(filterJoinedDate.start || filterJoinedDate.end) && (
                          <button
                            onClick={() => {
                              setFilterJoinedDate({ start: "", end: "" });
                            }}
                            className="flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600 transition-colors hover:bg-slate-50"
                          >
                            <X size={12} />
                            清除
                          </button>
                        )}
                      </div>
                    )}

                    {/* 最后活跃筛选（仅在最近活跃排序时显示*/}
                    {sortBy === "lastActive" && (
                      <div className="flex items-center gap-2">
                        <input
                          type="date"
                          value={filterLastActiveDate.start}
                          onChange={(e) =>
                            setFilterLastActiveDate({
                              ...filterLastActiveDate,
                              start: e.target.value,
                            })
                          }
                          className="w-32 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        />
                        <span className="text-xs text-slate-400">-</span>
                        <input
                          type="date"
                          value={filterLastActiveDate.end}
                          onChange={(e) =>
                            setFilterLastActiveDate({
                              ...filterLastActiveDate,
                              end: e.target.value,
                            })
                          }
                          className="w-32 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        />
                        {(filterLastActiveDate.start ||
                          filterLastActiveDate.end) && (
                          <button
                            onClick={() => {
                              setFilterLastActiveDate({ start: "", end: "" });
                            }}
                            className="flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600 transition-colors hover:bg-slate-50"
                          >
                            <X size={12} />
                            清除
                          </button>
                        )}
                      </div>
                    )}

                    {/* 积分筛选（仅在积分排序时显示） */}
                    {sortBy === "points" && (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          value={filterPoints.min}
                          onChange={(e) =>
                            setFilterPoints({
                              ...filterPoints,
                              min: parseInt(e.target.value) || 0,
                            })
                          }
                          className="w-20 rounded-md border border-slate-200 bg-white px-3 py-2 text-center text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        />
                        <span className="text-xs text-slate-400">-</span>
                        <input
                          type="number"
                          min="0"
                          value={filterPoints.max}
                          onChange={(e) =>
                            setFilterPoints({
                              ...filterPoints,
                              max: parseInt(e.target.value) || 10000,
                            })
                          }
                          className="w-20 rounded-md border border-slate-200 bg-white px-3 py-2 text-center text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        />
                        {(filterPoints.min !== 0 ||
                          filterPoints.max !== 10000) && (
                          <button
                            onClick={() => {
                              setFilterPoints({ min: 0, max: 10000 });
                            }}
                            className="flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600 transition-colors hover:bg-slate-50"
                          >
                            <X size={12} />
                            清除
                          </button>
                        )}
                      </div>
                    )}

                    {/* 等级筛选（仅在等级排序时显示） */}
                    {sortBy === "level" && (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="1"
                          max="5"
                          value={filterLevel.min}
                          onChange={(e) =>
                            setFilterLevel({
                              ...filterLevel,
                              min: parseInt(e.target.value) || 1,
                            })
                          }
                          className="w-12 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-center text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        />
                        <span className="text-xs text-slate-400">-</span>
                        <input
                          type="number"
                          min="1"
                          max="5"
                          value={filterLevel.max}
                          onChange={(e) =>
                            setFilterLevel({
                              ...filterLevel,
                              max: parseInt(e.target.value) || 5,
                            })
                          }
                          className="w-12 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-center text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        />
                        {(filterLevel.min !== 1 || filterLevel.max !== 5) && (
                          <button
                            onClick={() => {
                              setFilterLevel({ min: 1, max: 5 });
                            }}
                            className="flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600 transition-colors hover:bg-slate-50"
                          >
                            <X size={12} />
                            清除
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* 第二行：视图切换、批量操作*/}
                <div className="flex flex-wrap items-center gap-2">
                  {/* 视图切换 */}
                  <div className="flex rounded-lg border border-slate-200 bg-white p-1">
                    <button
                      onClick={() => setViewMode("grid")}
                      className={`rounded-md p-1.5 ${viewMode === "grid" ? "bg-indigo-50 text-indigo-600" : "text-slate-400"}`}
                    >
                      <Layers size={14} />
                    </button>
                    <button
                      onClick={() => setViewMode("list")}
                      className={`rounded-md p-1.5 ${viewMode === "list" ? "bg-indigo-50 text-indigo-600" : "text-slate-400"}`}
                    >
                      <BarChart3 size={14} />
                    </button>
                  </div>

                  {/* 批量操作 */}
                  <button
                    onClick={() => handleBatchAction("ban")}
                    disabled={selectedUserIds.length === 0}
                    className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                      selectedUserIds.length === 0
                        ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                        : "border-red-200 bg-red-100 text-red-700 hover:bg-red-200"
                    }`}
                  >
                    <Ban size={12} />
                    <span className="hidden sm:inline">批量禁用户</span>
                    <span className="sm:hidden">禁用户</span>
                  </button>
                  <button
                    onClick={() => handleBatchAction("unban")}
                    disabled={selectedUserIds.length === 0}
                    className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                      selectedUserIds.length === 0
                        ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                        : "border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                    }`}
                  >
                    <Unlock size={12} />
                    <span className="hidden sm:inline">批量启用</span>
                    <span className="sm:hidden">启用</span>
                  </button>
                  <button
                    onClick={() => handleBatchAction("delete")}
                    disabled={selectedUserIds.length === 0}
                    className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                      selectedUserIds.length === 0
                        ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                        : "border-red-200 bg-red-100 text-red-700 hover:bg-red-200"
                    }`}
                  >
                    <Trash2 size={12} />
                    <span className="hidden sm:inline">批量删除</span>
                    <span className="sm:hidden">删除</span>
                  </button>

                  {/* 导出 */}
                  <button
                    onClick={handleExportUsers}
                    className="flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-100 px-2 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-200"
                  >
                    <Download size={12} />
                    <span className="hidden sm:inline">导出</span>
                    <span className="sm:hidden">导出</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 已选中提示 */}
          {selectedUserIds.length > 0 && (
            <div className="mx-4 mt-2 flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-xs text-indigo-700">
              <CheckCircle2 size={14} className="text-indigo-600" />
              <span className="font-medium">
                已选中 {selectedUserIds.length} 条数据
              </span>
              <button
                onClick={() => setSelectedUserIds([])}
                className="ml-2 text-indigo-500 hover:text-indigo-800"
              >
                取消选择
              </button>
            </div>
          )}

          {/* 用户列表 */}
          <div className="mt-1 space-y-4 p-4">
            {viewMode === "grid" ? (
              // 网格视图 - 用户画像卡片
              sortedUsers.length === 0 ? (
                <div className="col-span-full flex flex-col items-center justify-center py-12">
                  <Users size={64} className="text-slate-300" />
                  <p className="mt-4 text-lg font-medium text-slate-600">
                    {isLoading ? "加载中..." : "当前筛选条件下暂无用户数据"}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    {isLoading ? "请稍候" : "请调整筛选条件或清除筛选"}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {sortedUsers.map((user) => {
                    const ops = getUserOperationStatus(user);
                    return (
                      <div
                        key={user.id}
                        onClick={() => handleUserClick(user)}
                        className={`group relative cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-md ${user.status === "warning" ? "border-amber-200" : user.status === "banned" ? "border-red-200" : user.status === "inactive" ? "border-slate-300" : "border-slate-200"}`}
                      >
                        {/* 顶部背景 */}
                        <div
                          className={`relative h-12 ${getRoleBadgeStyle(user.roleColor).bg}`}
                        >
                          {/* 复选框 */}
                          {ops.canSelect && (
                            <div
                              className="absolute right-3 top-3 z-10"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input
                                type="checkbox"
                                checked={selectedUserIds.includes(user.id)}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  if (e.target.checked) {
                                    setSelectedUserIds([
                                      ...selectedUserIds,
                                      user.id,
                                    ]);
                                  } else {
                                    setSelectedUserIds(
                                      selectedUserIds.filter(
                                        (id) => id !== user.id,
                                      ),
                                    );
                                  }
                                }}
                                onClick={(e) => e.stopPropagation()}
                                className="h-4 w-4 cursor-pointer rounded border-white/50 bg-white/20 text-indigo-600 focus:ring-2 focus:ring-white/50"
                              />
                            </div>
                          )}
                          {ops.isSelf && (
                            <div className="absolute right-3 top-3 z-10">
                              <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-medium text-white">
                                自己
                              </span>
                            </div>
                          )}
                        </div>

                        {/* 内容区域 */}
                        <div className="p-4">
                          {/* 头像和基本信息*/}
                          <div className="mb-4 flex items-center gap-4">
                            <div className="relative -mt-8">
                              <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white shadow-md">
                                <img
                                  src={getUserAvatar(user)}
                                  alt={user.nickname}
                                  className="h-full w-full rounded-full object-cover"
                                />
                              </div>
                              {/* 在线状态态指示器 */}
                              <div
                                className={`absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-white ${isUserOnline(user) ? "bg-emerald-500" : "bg-slate-300"}`}
                                title={isUserOnline(user) ? "在线" : "离线"}
                              ></div>
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between">
                                <div className="min-w-0 flex-1">
                                  <h3 className="truncate text-base font-semibold text-slate-800">
                                    {user.nickname}
                                  </h3>
                                  <p className="truncate text-xs text-slate-400">
                                    @{user.username}
                                  </p>
                                </div>
                                <span className="whitespace-nowrap text-xs font-semibold text-indigo-600">
                                  LV.{user.level}
                                </span>
                              </div>
                              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                {/* 角色标签 */}
                                <span
                                  className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-medium ${getRoleBadgeStyle(user.roleColor).bg} ${getRoleBadgeStyle(user.roleColor).text}`}
                                >
                                  {user.roleName}
                                </span>
                                {/* VIP 标签 */}
                                {user.isVip && (
                                  <span className="shrink-0 whitespace-nowrap rounded-full bg-gradient-to-r from-amber-400 to-orange-400 px-2 py-0.5 text-[10px] font-medium text-white shadow-sm">
                                    <Crown size={8} className="mr-0.5 inline" />
                                    VIP
                                    {user.vipLevel
                                      ? ` Lv.${user.vipLevel}`
                                      : ""}
                                  </span>
                                )}
                                {/* 风险等级标签 */}
                                {getRiskBadge(user.riskLevel, user.riskScore)}
                              </div>
                            </div>
                          </div>

                          {/* 数据统计 */}
                          <div className="mb-3 grid grid-cols-2 gap-2">
                            <div className="rounded-lg bg-gradient-to-br from-indigo-50 to-violet-50 p-3 shadow-sm">
                              <div className="text-base font-semibold text-indigo-700">
                                {user.points}
                              </div>
                              <div className="text-xs text-indigo-500">
                                积分
                              </div>
                            </div>
                            <div className="rounded-lg bg-gradient-to-br from-blue-50 to-cyan-50 p-3 shadow-sm">
                              <div className="text-base font-semibold text-blue-700">
                                {user.stats?.posts || 0}
                              </div>
                              <div className="text-xs text-blue-500">
                                发布资源
                              </div>
                            </div>
                          </div>

                          {/* 时间信息 */}
                          <div className="space-y-1 border-t border-slate-100 pt-2 text-xs text-slate-500">
                            <div className="flex items-center gap-1">
                              <Clock size={10} />
                              <span className="text-xs">
                                最后活跃：{formatRelativeTime(user.lastActive)}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar size={10} />
                              <span className="text-xs">
                                注册时间：{formatLocalDate(user.joined)}
                              </span>
                            </div>
                          </div>

                          {/* 操作按钮 - 只有当有操作权限时才显示整个区域 */}
                          {(ops.canEdit ||
                            ops.canBan ||
                            ops.canKick ||
                            ops.canKickDisabled ||
                            ops.canModifyLevel ||
                            ops.canModifyPoints ||
                            ops.canModifyRole ||
                            ops.canResetPwd ||
                            ops.canDelete ||
                            ops.isSelf) && (
                            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                              {/* 主要操作 - 文字+图标 */}
                              <div className="flex items-center gap-1.5">
                                {ops.canEdit && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleEditUser(user);
                                    }}
                                    className="flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-600 transition-all hover:bg-indigo-100 hover:text-indigo-700"
                                    title="编辑"
                                  >
                                    <Edit3 size={12} />
                                    编辑
                                  </button>
                                )}
                                {ops.canBan && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (user.status === "active") {
                                        // 封禁 - 需要输入原因
                                        setConfirmDialog({
                                          isOpen: true,
                                          title: "确认封禁",
                                          message: `确定要封禁用户"${user.nickname}" 吗？封禁后该用户将无法登录系统。`,
                                          confirmText: "确认封禁",
                                          cancelText: "取消",
                                          type: "danger",
                                          inputField: {
                                            label:
                                              "请填写封禁原因（至少5个字符）：",
                                            placeholder: "请输入封禁原因...",
                                            minLength: 5,
                                          },
                                          onConfirm: async (reason) => {
                                            if (
                                              reason &&
                                              reason.trim().length >= 5
                                            ) {
                                              try {
                                                const response = await fetch(
                                                  `/api/admin/users/${user.id}`,
                                                  {
                                                    method: "PATCH",
                                                    headers: {
                                                      "Content-Type":
                                                        "application/json",
                                                    },
                                                    credentials: "include",
                                                    body: JSON.stringify({
                                                      status: "banned",
                                                      banReason: reason.trim(),
                                                    }),
                                                  },
                                                );

                                                const data =
                                                  await response.json();
                                                if (data.success) {
                                                  showToast("用户已封禁");
                                                  fetchUsers();
                                                } else {
                                                  showToast(
                                                    data.message || "操作失败",
                                                    "error",
                                                  );
                                                }
                                              } catch (error) {
                                                console.error(
                                                  "封禁用户失败:",
                                                  error,
                                                );
                                                showToast("操作失败", "error");
                                              }
                                            } else if (reason !== undefined) {
                                              showToast(
                                                "封禁原因至少需要5个字符",
                                                "error",
                                              );
                                            }
                                            setConfirmDialog((prev) => ({
                                              ...prev,
                                              isOpen: false,
                                            }));
                                          },
                                        });
                                      } else {
                                        // 解封 - 不需要原因
                                        setConfirmDialog({
                                          isOpen: true,
                                          title: "确认解封",
                                          message: `确定要解封用户"${user.nickname}" 吗？解封后该用户将恢复正常使用权限。`,
                                          confirmText: "确认解封",
                                          cancelText: "取消",
                                          type: "info",
                                          onConfirm: async () => {
                                            try {
                                              const response = await fetch(
                                                `/api/admin/users/${user.id}`,
                                                {
                                                  method: "PATCH",
                                                  headers: {
                                                    "Content-Type":
                                                      "application/json",
                                                  },
                                                  credentials: "include",
                                                  body: JSON.stringify({
                                                    status: "active",
                                                  }),
                                                },
                                              );

                                              const data =
                                                await response.json();
                                              if (data.success) {
                                                showToast("用户已解封");
                                                fetchUsers();
                                              } else {
                                                showToast(
                                                  data.message || "操作失败",
                                                  "error",
                                                );
                                              }
                                            } catch (error) {
                                              console.error(
                                                "解封用户失败:",
                                                error,
                                              );
                                              showToast("操作失败", "error");
                                            }
                                            setConfirmDialog((prev) => ({
                                              ...prev,
                                              isOpen: false,
                                            }));
                                          },
                                        });
                                      }
                                    }}
                                    className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-all ${user.status === "active" ? "bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700" : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700"}`}
                                    title={
                                      user.status === "active" ? "封禁" : "解封"
                                    }
                                  >
                                    {user.status === "active" ? (
                                      <Ban size={12} />
                                    ) : (
                                      <Unlock size={12} />
                                    )}
                                    {user.status === "active" ? "封禁" : "解封"}
                                  </button>
                                )}
                              </div>

                              {/* 更多操作下拉菜单 - 只有当有操作权限时才显示 */}
                              {(ops.canModifyLevel ||
                                ops.canModifyPoints ||
                                ops.canModifyRole ||
                                ops.canResetPwd ||
                                ops.canDelete ||
                                ops.canKick ||
                                ops.canKickDisabled) && (
                                <div className="relative">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenDropdownId(
                                        openDropdownId === user.id
                                          ? null
                                          : user.id,
                                      );
                                    }}
                                    className="flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 transition-all hover:bg-slate-200 hover:text-slate-800"
                                  >
                                    <svg
                                      className="h-3 w-3"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                                      />
                                    </svg>
                                    更多
                                  </button>

                                  {openDropdownId === user.id && (
                                    <>
                                      {/* 遮罩层- 点击关闭下拉菜单 */}
                                      <div
                                        className="fixed inset-0 z-40"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setOpenDropdownId(null);
                                        }}
                                      />
                                      {/* 下拉菜单 */}
                                      <div className="absolute bottom-full right-0 z-50 mb-1 w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                                        {ops.canModifyLevel && (
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setOpenDropdownId(null);
                                              handleLevelUser(user);
                                            }}
                                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-700 transition-colors hover:bg-purple-50 hover:text-purple-700"
                                          >
                                            <Award
                                              size={14}
                                              className="text-purple-500"
                                            />
                                            调整等级
                                          </button>
                                        )}
                                        {ops.canModifyPoints && (
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setOpenDropdownId(null);
                                              handlePointsUser(user);
                                            }}
                                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-700"
                                          >
                                            <CreditCard
                                              size={14}
                                              className="text-blue-500"
                                            />
                                            积分操作
                                          </button>
                                        )}
                                        {ops.canModifyRole && (
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setOpenDropdownId(null);
                                              handleRoleUser(user);
                                            }}
                                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-700 transition-colors hover:bg-cyan-50 hover:text-cyan-700"
                                          >
                                            <ShieldCheck
                                              size={14}
                                              className="text-cyan-500"
                                            />
                                            修改角色
                                          </button>
                                        )}
                                        {ops.canResetPwd && (
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setOpenDropdownId(null);
                                              handleResetPassword(user);
                                            }}
                                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-700 transition-colors hover:bg-amber-50 hover:text-amber-700"
                                          >
                                            <Key
                                              size={14}
                                              className="text-amber-500"
                                            />
                                            重置密码
                                          </button>
                                        )}
                                        {ops.canKick && (
                                          <button
                                            onClick={(e) => {
                                              if (!ops.canKickDisabled) {
                                                e.stopPropagation();
                                                setOpenDropdownId(null);
                                                handleKickUser(user);
                                              }
                                            }}
                                            className={`flex w-full items-center gap-2 px-3 py-2 text-left text-xs transition-colors ${ops.canKick ? "text-slate-700 hover:bg-orange-50 hover:text-orange-700" : "cursor-not-allowed text-slate-400"}`}
                                          >
                                            <Zap
                                              size={14}
                                              className={
                                                ops.canKick
                                                  ? "text-orange-500"
                                                  : "text-slate-400"
                                              }
                                            />
                                            踢出登录
                                          </button>
                                        )}
                                        {ops.canDelete && (
                                          <>
                                            <div className="my-1 border-t border-slate-100" />
                                            <button
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setOpenDropdownId(null);
                                                handleDeleteUser(user);
                                              }}
                                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-red-600 transition-colors hover:bg-red-50"
                                            >
                                              <Trash2
                                                size={14}
                                                className="text-red-500"
                                              />
                                              删除用户
                                            </button>
                                          </>
                                        )}
                                      </div>
                                    </>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : (
              // 列表视图
              <div className="rounded-xl border border-slate-200 bg-white">
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <th className="w-8 px-1 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={
                            selectedUserIds.length > 0 &&
                            selectedUserIds.length ===
                              sortedUsers.filter((user) => {
                                const ops = getUserOperationStatus(user);
                                return ops.canSelect;
                              }).length
                          }
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedUserIds(
                                sortedUsers
                                  .filter((user) => {
                                    const ops = getUserOperationStatus(user);
                                    return ops.canSelect;
                                  })
                                  .map((user) => user.id),
                              );
                            } else {
                              setSelectedUserIds([]);
                            }
                          }}
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                      </th>
                      <th className="w-48 px-2 py-3 text-sm">用户信息</th>
                      <th className="w-23 whitespace-nowrap px-1 py-3 text-center text-sm">
                        积分
                      </th>
                      <th className="w-16 whitespace-nowrap px-1 py-3 text-center text-sm">
                        发布资源
                      </th>
                      <th className="w-20 whitespace-nowrap px-1 py-3 text-center text-sm">
                        最后活跃
                      </th>
                      <th className="w-20 whitespace-nowrap px-1 py-3 text-center text-sm">
                        注册时间
                      </th>
                      <th className="w-12 whitespace-nowrap px-1 py-3 text-center text-sm">
                        等级
                      </th>
                      <th className="w-32 px-5 py-3 text-right text-sm">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sortedUsers.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-12">
                          <div className="flex flex-col items-center justify-center">
                            <Users size={64} className="text-slate-300" />
                            <p className="mt-4 text-lg font-medium text-slate-600">
                              {isLoading
                                ? "加载中..."
                                : "当前筛选条件下暂无用户数据"}
                            </p>
                            <p className="mt-2 text-sm text-slate-500">
                              {isLoading
                                ? "请稍候"
                                : "请调整筛选条件或清除筛选"}
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      sortedUsers.map((user, index) => {
                        const ops = getUserOperationStatus(user);
                        return (
                          <tr
                            key={user.id}
                            className="transition-colors hover:bg-slate-50"
                          >
                            <td className="px-1 py-2 text-center">
                              {ops.canSelect && (
                                <input
                                  type="checkbox"
                                  checked={selectedUserIds.includes(user.id)}
                                  onChange={(e) => {
                                    e.stopPropagation();
                                    if (e.target.checked) {
                                      setSelectedUserIds([
                                        ...selectedUserIds,
                                        user.id,
                                      ]);
                                    } else {
                                      setSelectedUserIds(
                                        selectedUserIds.filter(
                                          (id) => id !== user.id,
                                        ),
                                      );
                                    }
                                  }}
                                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                              )}
                            </td>
                            <td className="w-[150px] px-2 py-2">
                              <div
                                className="flex items-center gap-1.5"
                                onClick={() => handleUserClick(user)}
                              >
                                <div className="relative shrink-0 cursor-pointer">
                                  <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white shadow-md">
                                    <img
                                      src={getUserAvatar(user)}
                                      alt={user.nickname}
                                      className="h-full w-full rounded-full object-cover"
                                    />
                                  </div>
                                  {/* 在线状态标记*/}
                                  <div
                                    className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white ${isUserOnline(user) ? "bg-emerald-500" : "bg-slate-300"}`}
                                    title={isUserOnline(user) ? "在线" : "离线"}
                                  />
                                </div>
                                <div className="flex min-w-0 flex-col overflow-hidden">
                                  <span className="truncate text-sm font-semibold text-slate-800">
                                    {user.nickname}
                                  </span>
                                  <span className="truncate text-xs text-slate-400">
                                    @{user.username}
                                  </span>
                                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                    {/* 角色标签 */}
                                    <span
                                      className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-medium ${getRoleBadgeStyle(user.roleColor).bg} ${getRoleBadgeStyle(user.roleColor).text}`}
                                    >
                                      {user.roleName}
                                    </span>
                                    {/* VIP 标签 */}
                                    {user.isVip && (
                                      <span className="shrink-0 whitespace-nowrap rounded-full bg-gradient-to-r from-amber-400 to-orange-400 px-2 py-0.5 text-[10px] font-medium text-white shadow-sm">
                                        <Crown
                                          size={8}
                                          className="mr-0.5 inline"
                                        />
                                        VIP
                                        {user.vipLevel
                                          ? ` Lv.${user.vipLevel}`
                                          : ""}
                                      </span>
                                    )}
                                    {/* 风险等级标签 */}
                                    {getRiskBadge(
                                      user.riskLevel,
                                      user.riskScore,
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-1 py-2">
                              <div className="flex items-center justify-start whitespace-nowrap">
                                <span className="text-sm font-semibold text-indigo-700">
                                  {user.points}
                                </span>
                              </div>
                            </td>
                            <td className="px-1 py-2">
                              <div className="flex items-center justify-start whitespace-nowrap">
                                <span className="flex items-center gap-1">
                                  {user.stats?.posts || 0} 份/个
                                </span>
                              </div>
                            </td>
                            <td className="px-1 py-2">
                              <div className="whitespace-nowrap text-left text-sm text-slate-600">
                                {formatRelativeTime(user.lastActive)}
                              </div>
                            </td>
                            <td className="px-1 py-2">
                              <div className="whitespace-nowrap text-left text-sm text-slate-600">
                                {formatLocalDate(user.joined)}
                              </div>
                            </td>
                            <td className="px-3 py-2">
                              <div className="whitespace-nowrap text-left text-xs font-semibold text-indigo-600">
                                LV.{user.level}
                              </div>
                            </td>
                            <td className="px-1 py-2 text-right">
                              <div className="flex items-center justify-end gap-1">
                                {/* 查看详情 */}
                                {ops.canView && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleUserClick(user);
                                    }}
                                    className="flex items-center gap-1 rounded-md bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-800"
                                    title="查看详情"
                                  >
                                    <Eye size={12} />
                                    查看
                                  </button>
                                )}
                                {/* 编辑 */}
                                {ops.canEdit && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleEditUser(user);
                                    }}
                                    className="flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-600 transition-all hover:bg-indigo-100 hover:text-indigo-700"
                                    title="编辑"
                                  >
                                    <Edit3 size={12} />
                                    编辑
                                  </button>
                                )}
                                {/* 封禁/解封 */}
                                {ops.canBan && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (user.status === "active") {
                                        // 封禁 - 需要输入原因
                                        setConfirmDialog({
                                          isOpen: true,
                                          title: "确认封禁",
                                          message: `确定要封禁用户"${user.nickname}" 吗？封禁后该用户将无法登录系统。`,
                                          confirmText: "确认封禁",
                                          cancelText: "取消",
                                          type: "danger",
                                          inputField: {
                                            label:
                                              "请填写封禁原因（至少5个字符）：",
                                            placeholder: "请输入封禁原因...",
                                            minLength: 5,
                                          },
                                          onConfirm: async (reason) => {
                                            if (
                                              reason &&
                                              reason.trim().length >= 5
                                            ) {
                                              try {
                                                const response = await fetch(
                                                  `/api/admin/users/${user.id}`,
                                                  {
                                                    method: "PATCH",
                                                    headers: {
                                                      "Content-Type":
                                                        "application/json",
                                                    },
                                                    credentials: "include",
                                                    body: JSON.stringify({
                                                      status: "banned",
                                                      banReason: reason.trim(),
                                                    }),
                                                  },
                                                );

                                                const data =
                                                  await response.json();
                                                if (data.success) {
                                                  showToast("用户已封禁");
                                                  fetchUsers();
                                                } else {
                                                  showToast(
                                                    data.message || "操作失败",
                                                    "error",
                                                  );
                                                }
                                              } catch (error) {
                                                console.error(
                                                  "封禁用户失败:",
                                                  error,
                                                );
                                                showToast("操作失败", "error");
                                              }
                                            } else if (reason !== undefined) {
                                              showToast(
                                                "封禁原因至少需要5个字符",
                                                "error",
                                              );
                                            }
                                            setConfirmDialog((prev) => ({
                                              ...prev,
                                              isOpen: false,
                                            }));
                                          },
                                        });
                                      } else {
                                        // 解封 - 不需要原因
                                        setConfirmDialog({
                                          isOpen: true,
                                          title: "确认解封",
                                          message: `确定要解封用户"${user.nickname}" 吗？解封后该用户将恢复正常使用权限。`,
                                          confirmText: "确认解封",
                                          cancelText: "取消",
                                          type: "info",
                                          onConfirm: async () => {
                                            try {
                                              const response = await fetch(
                                                `/api/admin/users/${user.id}`,
                                                {
                                                  method: "PATCH",
                                                  headers: {
                                                    "Content-Type":
                                                      "application/json",
                                                  },
                                                  credentials: "include",
                                                  body: JSON.stringify({
                                                    status: "active",
                                                  }),
                                                },
                                              );

                                              const data =
                                                await response.json();
                                              if (data.success) {
                                                showToast("用户已解封");
                                                fetchUsers();
                                              } else {
                                                showToast(
                                                  data.message || "操作失败",
                                                  "error",
                                                );
                                              }
                                            } catch (error) {
                                              console.error(
                                                "解封用户失败:",
                                                error,
                                              );
                                              showToast("操作失败", "error");
                                            }
                                            setConfirmDialog((prev) => ({
                                              ...prev,
                                              isOpen: false,
                                            }));
                                          },
                                        });
                                      }
                                    }}
                                    className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-all ${user.status === "active" ? "bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700" : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700"}`}
                                    title={
                                      user.status === "active" ? "封禁" : "解封"
                                    }
                                  >
                                    {user.status === "active" ? (
                                      <Ban size={12} />
                                    ) : (
                                      <Unlock size={12} />
                                    )}
                                    {user.status === "active" ? "封禁" : "解封"}
                                  </button>
                                )}
                                {/* 更多操作下拉菜单 */}
                                {(ops.canModifyLevel ||
                                  ops.canModifyPoints ||
                                  ops.canModifyRole ||
                                  ops.canResetPwd ||
                                  ops.canKick ||
                                  ops.canDelete) && (
                                  <div className="relative">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenDropdownId(
                                          openDropdownId === user.id
                                            ? null
                                            : user.id,
                                        );
                                      }}
                                      className="flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 transition-all hover:bg-slate-200 hover:text-slate-800"
                                    >
                                      <svg
                                        className="h-3 w-3"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                                        />
                                      </svg>
                                      更多
                                    </button>
                                    {openDropdownId === user.id && (
                                      <>
                                        {/* 遮罩层- 点击关闭下拉菜单 */}
                                        <div
                                          className="fixed inset-0 z-40"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setOpenDropdownId(null);
                                          }}
                                        />
                                        {/* 下拉菜单 */}
                                        <div className="absolute bottom-full right-0 z-50 mb-1 w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                                          {ops.canModifyLevel && (
                                            <button
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setOpenDropdownId(null);
                                                handleLevelUser(user);
                                              }}
                                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-700 transition-colors hover:bg-purple-50 hover:text-purple-700"
                                            >
                                              <Award
                                                size={14}
                                                className="text-purple-500"
                                              />
                                              调整等级
                                            </button>
                                          )}
                                          {ops.canModifyPoints && (
                                            <button
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setOpenDropdownId(null);
                                                handlePointsUser(user);
                                              }}
                                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-700"
                                            >
                                              <CreditCard
                                                size={14}
                                                className="text-blue-500"
                                              />
                                              积分操作
                                            </button>
                                          )}
                                          {ops.canModifyRole && (
                                            <button
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setOpenDropdownId(null);
                                                handleRoleUser(user);
                                              }}
                                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-700 transition-colors hover:bg-cyan-50 hover:text-cyan-700"
                                            >
                                              <ShieldCheck
                                                size={14}
                                                className="text-cyan-500"
                                              />
                                              修改角色
                                            </button>
                                          )}
                                          {ops.canResetPwd && (
                                            <button
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setOpenDropdownId(null);
                                                handleResetPassword(user);
                                              }}
                                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-700 transition-colors hover:bg-amber-50 hover:text-amber-700"
                                            >
                                              <Key
                                                size={14}
                                                className="text-amber-500"
                                              />
                                              重置密码
                                            </button>
                                          )}
                                          {ops.canKick && (
                                            <button
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setOpenDropdownId(null);
                                                handleKickUser(user);
                                              }}
                                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-700 transition-colors hover:bg-orange-50 hover:text-orange-700"
                                            >
                                              <Zap
                                                size={14}
                                                className="text-orange-500"
                                              />
                                              踢出登录
                                            </button>
                                          )}
                                          {ops.canDelete && (
                                            <>
                                              <div className="my-1 border-t border-slate-100" />
                                              <button
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  setOpenDropdownId(null);
                                                  handleDeleteUser(user);
                                                }}
                                                className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-red-600 transition-colors hover:bg-red-50"
                                              >
                                                <Trash2
                                                  size={14}
                                                  className="text-red-500"
                                                />
                                                删除用户
                                              </button>
                                            </>
                                          )}
                                        </div>
                                      </>
                                    )}
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* 分页组件 */}
          <div className="mb-4 mt-4 flex items-center justify-between border-t border-slate-200 px-4 py-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">
                显示 {(currentPage - 1) * pageSize + 1} -{" "}
                {Math.min(currentPage * pageSize, totalUsers)} 条，共{" "}
                {totalUsers} 条
              </span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
              >
                <option value={10}>10条/页</option>
                <option value={20}>20条/页</option>
                <option value={50}>50条/页</option>
              </select>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="rounded-md border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                上一页
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum = i + 1;
                if (totalPages > 5) {
                  if (currentPage > 3) {
                    if (currentPage + 2 > totalPages) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                  }
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`rounded-md px-3 py-1 text-xs font-medium ${currentPage === pageNum ? "bg-indigo-100 text-indigo-700" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() =>
                  setCurrentPage(Math.min(totalPages, currentPage + 1))
                }
                disabled={currentPage === totalPages}
                className="rounded-md border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                下一页
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 右侧用户详情面板 */}
      {showDetailPanel && selectedUser && (
        <div className="flex flex-1 flex-col border-l border-slate-200 bg-white">
          {/* 面板头部 */}
          <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowDetailPanel(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
              <h3 className="text-lg font-semibold text-slate-800">用户详情</h3>
            </div>
            {/* 上一页下一个用户切换*/}
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const currentIndex = users.findIndex(
                    (u) => u.id === selectedUser.id,
                  );
                  if (currentIndex > 0) {
                    setSelectedUser(users[currentIndex - 1]);
                  }
                }}
                disabled={
                  !users.length ||
                  users.findIndex((u) => u.id === selectedUser.id) === 0
                }
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
                title="上一个用户"
              >
                <ChevronRight size={18} className="rotate-180" />
              </button>
              <button
                onClick={() => {
                  const currentIndex = users.findIndex(
                    (u) => u.id === selectedUser.id,
                  );
                  if (currentIndex < users.length - 1) {
                    setSelectedUser(users[currentIndex + 1]);
                  }
                }}
                disabled={
                  !users.length ||
                  users.findIndex((u) => u.id === selectedUser.id) ===
                    users.length - 1
                }
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
                title="下一个用户"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {/* 内容区- 响应式网格布局 */}
          <div className="custom-scrollbar flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {/* 用户概览卡片 */}
              <div className="rounded-xl border border-slate-100 bg-gradient-to-br from-slate-50 to-white p-5 shadow-sm md:col-span-1">
                <h4 className="mb-4 text-base font-semibold text-slate-800">
                  用户概览
                </h4>

                {/* 用户基本信息 */}
                <div className="mb-6 text-center">
                  <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full border-4 border-white shadow-md">
                    {selectedUser.avatar ? (
                      <img
                        src={selectedUser.avatar}
                        alt={selectedUser.nickname}
                        className="h-full w-full rounded-full object-cover"
                      />
                    ) : (
                      <div
                        className={`flex h-full w-full items-center justify-center rounded-full text-xl font-semibold text-white ${selectedUser.role === "super_admin" ? "bg-gradient-to-br from-purple-500 to-indigo-600" : selectedUser.role === "admin" ? "bg-gradient-to-br from-blue-500 to-cyan-400" : selectedUser.role === "creator" ? "bg-gradient-to-br from-amber-500 to-orange-400" : selectedUser.role === "vip" ? "bg-gradient-to-br from-pink-500 to-red-400" : "bg-gradient-to-br from-indigo-400 to-violet-500"}`}
                      >
                        {selectedUser.username.charAt(0).toUpperCase()}
                      </div>
                    )}
                    {/* 在线状态标记*/}
                    <div
                      className={`absolute bottom-0 right-0 h-5 w-5 rounded-full border-2 border-white ${isUserOnline(selectedUser) ? "bg-emerald-500" : "bg-slate-300"}`}
                      title={isUserOnline(selectedUser) ? "在线" : "离线"}
                    />
                  </div>
                  <h5 className="mb-2 text-lg font-semibold text-slate-800">
                    {selectedUser.nickname}
                  </h5>
                  <div className="mb-3 flex items-center justify-center gap-2">
                    <span
                      className={`rounded-lg px-3 py-1 text-sm font-medium ${getRoleBadgeStyle(selectedUser.roleColor).bg} ${getRoleBadgeStyle(selectedUser.roleColor).text}`}
                    >
                      {selectedUser.roleName}
                    </span>
                    <span className="text-sm font-medium text-indigo-600">
                      LV.{selectedUser.level}
                    </span>
                  </div>
                  <div className="mb-3 text-center">
                    <p className="text-xs text-slate-500">
                      💡 点击下方「编辑」按钮可修改头像
                    </p>
                  </div>
                </div>

                {/* 数据统计 */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-lg bg-indigo-50 p-3">
                    <span className="text-sm text-slate-600">积分</span>
                    <span className="text-lg font-semibold text-indigo-700">
                      {selectedUser.points}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-blue-50 p-3">
                    <span className="text-sm text-slate-600">发布资源</span>
                    <span className="text-lg font-semibold text-blue-700">
                      {selectedUser.stats?.posts || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-cyan-50 p-3">
                    <span className="text-sm text-slate-600">粉丝</span>
                    <span className="text-lg font-semibold text-cyan-700">
                      {selectedUser.stats?.followers || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-teal-50 p-3">
                    <span className="text-sm text-slate-600">关注</span>
                    <span className="text-lg font-semibold text-teal-700">
                      {selectedUser.stats?.following || 0}
                    </span>
                  </div>
                </div>
              </div>

              {/* 基本信息卡片 */}
              <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm md:col-span-1 lg:col-span-2">
                <h4 className="mb-4 text-base font-semibold text-slate-800">
                  基本信息
                </h4>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="space-y-3">
                    <div className="flex flex-col">
                      <span className="mb-1 text-xs font-medium text-slate-500">
                        用户名
                      </span>
                      <span className="text-sm font-medium text-slate-800">
                        {selectedUser.username}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="mb-1 text-xs font-medium text-slate-500">
                        账号状态
                      </span>
                      <span
                        className={`text-sm font-medium ${selectedUser.status === "active" ? "text-emerald-600" : selectedUser.status === "warning" ? "text-amber-600" : selectedUser.status === "inactive" ? "text-slate-600" : "text-red-600"}`}
                      >
                        {selectedUser.status === "active"
                          ? "正常"
                          : selectedUser.status === "warning"
                            ? "风险预警"
                            : selectedUser.status === "inactive"
                              ? "未激活"
                              : "已封禁"}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="mb-1 text-xs font-medium text-slate-500">
                        最后活跃
                      </span>
                      <span className="text-sm font-medium text-slate-800">
                        {formatLocalTime(selectedUser.lastActive)}
                      </span>
                    </div>
                    {selectedUser.email && (
                      <div className="flex flex-col">
                        <span className="mb-1 text-xs font-medium text-slate-500">
                          邮箱
                        </span>
                        <span className="text-sm font-medium text-slate-800">
                          {selectedUser.email}
                        </span>
                      </div>
                    )}
                    {selectedUser.phone && (
                      <div className="flex flex-col">
                        <span className="mb-1 text-xs font-medium text-slate-500">
                          手机号
                        </span>
                        <span className="text-sm font-medium text-slate-800">
                          {selectedUser.phone}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-3">
                    {selectedUser.gender && (
                      <div className="flex flex-col">
                        <span className="mb-1 text-xs font-medium text-slate-500">
                          性别
                        </span>
                        <span className="text-sm font-medium text-slate-800">
                          {selectedUser.gender === "male"
                            ? "男"
                            : selectedUser.gender === "female"
                              ? "女"
                              : "保密"}
                        </span>
                      </div>
                    )}
                    {selectedUser.ageRange && (
                      <div className="flex flex-col">
                        <span className="mb-1 text-xs font-medium text-slate-500">
                          年龄段
                        </span>
                        <span className="text-sm font-medium text-slate-800">
                          {selectedUser.ageRange}
                        </span>
                      </div>
                    )}
                    {selectedUser.location && (
                      <div className="flex flex-col">
                        <span className="mb-1 text-xs font-medium text-slate-500">
                          所属地区
                        </span>
                        <span className="text-sm font-medium text-slate-800">
                          {selectedUser.location}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-3">
                    <div className="flex flex-col">
                      <span className="mb-1 text-xs font-medium text-slate-500">
                        风险等级
                      </span>
                      <span
                        className={`text-sm font-medium ${selectedUser.riskLevel === "low" ? "text-blue-600" : selectedUser.riskLevel === "medium" ? "text-amber-600" : selectedUser.riskLevel === "high" ? "text-orange-600" : "text-red-600"}`}
                      >
                        {selectedUser.riskLevel === "low"
                          ? "低风险"
                          : selectedUser.riskLevel === "medium"
                            ? "中风险"
                            : selectedUser.riskLevel === "high"
                              ? "高风险"
                              : "极高风险"}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="mb-1 text-xs font-medium text-slate-500">
                        风险评分
                      </span>
                      <span className="text-sm font-medium text-slate-800">
                        {selectedUser.riskScore}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="mb-1 text-xs font-medium text-slate-500">
                        注册时间
                      </span>
                      <span className="text-sm font-medium text-slate-800">
                        {formatLocalTime(selectedUser.joined)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 底部操作按钮*/}
          <div className="shrink-0 border-t border-slate-100 bg-white p-4">
            {(() => {
              const ops = getUserOperationStatus(selectedUser);
              return (
                <div className="flex flex-wrap gap-2">
                  {ops.canEdit && (
                    <button
                      onClick={() => handleEditUser(selectedUser)}
                      className="flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-600 transition-all hover:bg-indigo-100 hover:text-indigo-700"
                    >
                      <Edit3 size={14} />
                      编辑
                    </button>
                  )}
                  {ops.canBan && (
                    <button
                      onClick={() => {
                        if (selectedUser.status === "active") {
                          // 封禁 - 需要输入原因
                          setConfirmDialog({
                            isOpen: true,
                            title: "确认封禁",
                            message: `确定要封禁用户"${selectedUser.nickname}" 吗？封禁后该用户将无法登录系统。`,
                            confirmText: "确认封禁",
                            cancelText: "取消",
                            type: "danger",
                            inputField: {
                              label: "请填写封禁原因（至少5个字符）：",
                              placeholder: "请输入封禁原因...",
                              minLength: 5,
                            },
                            onConfirm: async (reason) => {
                              if (reason && reason.trim().length >= 5) {
                                try {
                                  const response = await fetch(
                                    `/api/admin/users/${selectedUser.id}`,
                                    {
                                      method: "PATCH",
                                      headers: {
                                        "Content-Type": "application/json",
                                      },
                                      credentials: "include",
                                      body: JSON.stringify({
                                        status: "banned",
                                        banReason: reason.trim(),
                                      }),
                                    },
                                  );

                                  const data = await response.json();
                                  if (data.success) {
                                    showToast("用户已封禁");
                                    fetchUsers();
                                  } else {
                                    showToast(
                                      data.message || "操作失败",
                                      "error",
                                    );
                                  }
                                } catch (error) {
                                  console.error("封禁用户失败:", error);
                                  showToast("操作失败", "error");
                                }
                              } else if (reason !== undefined) {
                                showToast("封禁原因至少需要5个字符", "error");
                              }
                              setConfirmDialog((prev) => ({
                                ...prev,
                                isOpen: false,
                              }));
                            },
                          });
                        } else {
                          // 解封 - 不需要原因
                          setConfirmDialog({
                            isOpen: true,
                            title: "确认解封",
                            message: `确定要解封用户"${selectedUser.nickname}" 吗？解封后该用户将恢复正常使用权限。`,
                            confirmText: "确认解封",
                            cancelText: "取消",
                            type: "info",
                            onConfirm: async () => {
                              try {
                                const response = await fetch(
                                  `/api/admin/users/${selectedUser.id}`,
                                  {
                                    method: "PATCH",
                                    headers: {
                                      "Content-Type": "application/json",
                                    },
                                    credentials: "include",
                                    body: JSON.stringify({ status: "active" }),
                                  },
                                );

                                const data = await response.json();
                                if (data.success) {
                                  showToast("用户已解封");
                                  fetchUsers();
                                } else {
                                  showToast(
                                    data.message || "操作失败",
                                    "error",
                                  );
                                }
                              } catch (error) {
                                console.error("解封用户失败:", error);
                                showToast("操作失败", "error");
                              }
                              setConfirmDialog((prev) => ({
                                ...prev,
                                isOpen: false,
                              }));
                            },
                          });
                        }
                      }}
                      className={`flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-all ${selectedUser.status === "active" ? "bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700" : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700"}`}
                    >
                      {selectedUser.status === "active" ? (
                        <Ban size={14} />
                      ) : (
                        <Unlock size={14} />
                      )}
                      {selectedUser.status === "active" ? "封禁" : "解封"}
                    </button>
                  )}
                  {ops.canKick && (
                    <button
                      onClick={() => handleKickUser(selectedUser)}
                      className="flex items-center gap-1 rounded-lg bg-orange-50 px-3 py-2 text-sm font-medium text-orange-600 transition-all hover:bg-orange-100 hover:text-orange-700"
                    >
                      <Zap size={14} />
                      踢出登录
                    </button>
                  )}
                  {ops.canModifyLevel && (
                    <button
                      onClick={() => handleLevelUser(selectedUser)}
                      className="flex items-center gap-1 rounded-lg bg-purple-50 px-3 py-2 text-sm font-medium text-purple-600 transition-all hover:bg-purple-100 hover:text-purple-700"
                    >
                      <Award size={14} />
                      等级
                    </button>
                  )}
                  {ops.canModifyPoints && (
                    <button
                      onClick={() => handlePointsUser(selectedUser)}
                      className="flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-600 transition-all hover:bg-blue-100 hover:text-blue-700"
                    >
                      <CreditCard size={14} />
                      积分
                    </button>
                  )}
                  {ops.canModifyRole && (
                    <button
                      onClick={() => handleRoleUser(selectedUser)}
                      className="flex items-center gap-1 rounded-lg bg-cyan-50 px-3 py-2 text-sm font-medium text-cyan-600 transition-all hover:bg-cyan-100 hover:text-cyan-700"
                    >
                      <ShieldCheck size={14} />
                      角色
                    </button>
                  )}
                  {ops.canResetPwd && (
                    <button
                      onClick={() => handleResetPassword(selectedUser)}
                      className="flex items-center gap-1 rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-600 transition-all hover:bg-amber-100 hover:text-amber-700"
                    >
                      <Key size={14} />
                      密码
                    </button>
                  )}
                  {ops.canDelete && (
                    <button
                      onClick={() => handleDeleteUser(selectedUser)}
                      className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition-all hover:bg-red-100 hover:text-red-700"
                    >
                      <Trash2 size={14} />
                      删除
                    </button>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* 编辑用户弹窗 */}
      {showEditModal && editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* 头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-purple-50 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 shadow-lg shadow-indigo-200">
                  <Edit3 size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    编辑用户信息
                  </h3>
                  <p className="text-xs text-slate-500">
                    修改用户基本信息和权限设置
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="rounded-xl p-2 text-slate-400 transition-all hover:bg-white/80 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* 内容区*/}
            <div className="custom-scrollbar flex-1 overflow-y-auto p-6">
              {/* 用户信息卡片 */}
              <div className="mb-6 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="flex flex-col items-center gap-4">
                  <div className="relative">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white shadow-lg">
                      {avatarPreview ? (
                        <img
                          src={avatarPreview}
                          alt={editingUser.nickname}
                          className="h-full w-full rounded-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = "none";
                            target.nextElementSibling?.classList.remove(
                              "hidden",
                            );
                          }}
                        />
                      ) : null}
                      <div
                        className={`${avatarPreview ? "hidden" : ""} flex h-full w-full items-center justify-center rounded-full text-2xl font-bold text-white ${
                          editingUser.role === "super_admin"
                            ? "bg-gradient-to-br from-purple-500 to-indigo-600"
                            : editingUser.role === "admin"
                              ? "bg-gradient-to-br from-blue-500 to-cyan-400"
                              : editingUser.role === "creator"
                                ? "bg-gradient-to-br from-amber-500 to-orange-400"
                                : "bg-gradient-to-br from-indigo-400 to-violet-500"
                        }`}
                      >
                        {editingUser.username?.charAt(0).toUpperCase() || "?"}
                      </div>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity hover:opacity-100">
                      <div className="flex flex-col gap-2">
                        <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-white/20 px-3 py-1.5 text-xs text-white transition-colors hover:bg-white/30">
                          <svg
                            className="h-4 w-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                          上传
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarChange}
                            className="hidden"
                          />
                        </label>
                        <button
                          onClick={generateRandomAvatar}
                          className="flex items-center gap-2 rounded-lg bg-white/20 px-3 py-1.5 text-xs text-white transition-colors hover:bg-white/30"
                        >
                          <svg
                            className="h-4 w-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                            />
                          </svg>
                          随机
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold text-slate-800">
                      {editingUser.nickname}
                    </p>
                    <span
                      className={`mt-1 inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        editingUser.role === "super_admin"
                          ? "bg-purple-100 text-purple-700"
                          : editingUser.role === "admin"
                            ? "bg-blue-100 text-blue-700"
                            : editingUser.role === "creator"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {editingUser.roleName}
                    </span>
                    <p className="mt-3 text-xs text-slate-500">
                      💡 鼠标悬停在头像上方可上传或随机生成新头像
                    </p>
                  </div>
                </div>
              </div>

              {/* 表单 */}
              <div className="space-y-5">
                {/* 基本信息 */}
                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <div className="flex h-5 w-5 items-center justify-center rounded bg-indigo-100">
                      <span className="text-xs text-indigo-600">1</span>
                    </div>
                    基本信息
                  </h4>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-400"></span>
                        用户
                      </label>
                      <input
                        type="text"
                        value={editingUser?.username || ""}
                        disabled
                        className="w-full cursor-not-allowed rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 outline-none"
                        placeholder="用户名不可修改"
                      />
                      <p className="mt-1 text-xs text-slate-400">
                        用户名注册后不可修改
                      </p>
                    </div>
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-400"></span>
                        <span className="text-red-500">*</span>
                        昵称
                      </label>
                      <input
                        type="text"
                        value={editForm.nickname}
                        onChange={(e) =>
                          setEditForm({ ...editForm, nickname: e.target.value })
                        }
                        className={`w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-all ${formErrors.nickname ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500" : "focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"}`}
                        placeholder="请输入昵称"
                      />
                      {formErrors.nickname && (
                        <p className="mt-1 text-xs text-red-500">
                          {formErrors.nickname}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-400"></span>
                        邮箱
                      </label>
                      <input
                        type="email"
                        value={editForm.email}
                        onChange={(e) =>
                          setEditForm({ ...editForm, email: e.target.value })
                        }
                        className={`w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-all ${formErrors.email ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500" : "focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"}`}
                        placeholder="请输入邮箱"
                      />
                      {formErrors.email && (
                        <p className="mt-1 text-xs text-red-500">
                          {formErrors.email}
                        </p>
                      )}
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                        <span className="text-red-500">*</span>
                        手机号
                      </label>
                      <input
                        type="tel"
                        value={editForm.phone}
                        onChange={(e) =>
                          setEditForm({ ...editForm, phone: e.target.value })
                        }
                        className={`w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-all ${formErrors.phone ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500" : "focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"}`}
                        placeholder="请输入手机号"
                      />
                      {formErrors.phone && (
                        <p className="mt-1 text-xs text-red-500">
                          {formErrors.phone}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-400"></span>
                        性别
                      </label>
                      <div className="flex gap-3">
                        <label className="flex cursor-pointer items-center gap-1 text-xs text-slate-700">
                          <input
                            type="radio"
                            name="gender"
                            value="male"
                            checked={editForm.gender === "male"}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                gender: e.target.value as "male",
                              })
                            }
                            className="h-4 w-4 border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          男
                        </label>
                        <label className="flex cursor-pointer items-center gap-1 text-xs text-slate-700">
                          <input
                            type="radio"
                            name="gender"
                            value="female"
                            checked={editForm.gender === "female"}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                gender: e.target.value as "female",
                              })
                            }
                            className="h-4 w-4 border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          女
                        </label>
                        <label className="flex cursor-pointer items-center gap-1 text-xs text-slate-700">
                          <input
                            type="radio"
                            name="gender"
                            value="other"
                            checked={editForm.gender === "other"}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                gender: e.target.value as "other",
                              })
                            }
                            className="h-4 w-4 border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          保密
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-orange-400"></span>
                        年龄段
                      </label>
                      <select
                        value={editForm.ageRange}
                        onChange={(e) =>
                          setEditForm({ ...editForm, ageRange: e.target.value })
                        }
                        className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      >
                        <option value="">请选择年龄段</option>
                        <option value="18-20岁">18-20岁</option>
                        <option value="21-30岁">21-30岁</option>
                        <option value="31-40岁">31-40岁</option>
                        <option value="41-50岁">41-50岁</option>
                        <option value="51-59岁">51-59岁</option>
                        <option value="60岁及以上">60岁及以上</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-pink-400"></span>
                        所属地区
                      </label>
                      <input
                        type="text"
                        value={editForm.location}
                        onChange={(e) =>
                          setEditForm({ ...editForm, location: e.target.value })
                        }
                        className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        placeholder="所属地区自动获取"
                        disabled
                      />
                      <p className="mt-1 whitespace-nowrap text-xs text-slate-400">
                        所属地区通过注册IP自动获取，不可修改
                      </p>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-purple-400"></span>
                        简介
                      </label>
                      <textarea
                        value={editForm.bio}
                        onChange={(e) =>
                          setEditForm({ ...editForm, bio: e.target.value })
                        }
                        className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        placeholder="请输入个人简介"
                        rows={3}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-400"></span>
                        标签
                      </label>
                      <div className="mb-2 flex flex-wrap gap-2">
                        {editForm.tags.map((tag, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-xs text-amber-700"
                          >
                            <span>{tag}</span>
                            <button
                              onClick={() => removeTag(tag)}
                              className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-200 text-amber-800 hover:bg-amber-300"
                            >
                              <X size={10} />
                            </button>
                          </div>
                        ))}
                      </div>
                      <input
                        type="text"
                        placeholder="输入标签并按Enter添加"
                        onKeyDown={handleTagChange}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-700 outline-none transition-all focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-100"
                      />
                    </div>
                  </div>
                </div>

                {/* 权限设置 */}
                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <div className="flex h-5 w-5 items-center justify-center rounded bg-purple-100">
                      <span className="text-xs text-purple-600">2</span>
                    </div>
                    权限设置
                  </h4>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <ShieldCheck size={12} className="text-purple-500" />
                        角色
                      </label>
                      <div className="relative">
                        <select
                          value={editForm.role}
                          onChange={(e) =>
                            setEditForm({ ...editForm, role: e.target.value })
                          }
                          className="w-full appearance-none rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 pr-8 text-sm text-slate-700 outline-none transition-all focus:border-purple-400 focus:bg-white focus:ring-2 focus:ring-purple-100"
                        >
                          {roles.map((role) => (
                            <option key={role.roleId} value={role.roleId}>
                              {role.name}
                            </option>
                          ))}
                        </select>
                        <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400">
                          <svg
                            className="h-4 w-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            statusConfigs.find((s) => s.key === editForm.status)
                              ?.color
                              ? statusConfigs
                                  .find((s) => s.key === editForm.status)!
                                  .color.replace("#", "bg-[#")
                                  .replace("", "]")
                              : "bg-slate-400"
                          }`}
                          style={{
                            backgroundColor:
                              statusConfigs.find(
                                (s) => s.key === editForm.status,
                              )?.color || "#9CA3AF",
                          }}
                        ></span>
                        状态
                      </label>
                      <div className="relative">
                        <select
                          value={editForm.status}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              status: e.target.value as
                                | "active"
                                | "warning"
                                | "banned"
                                | "inactive",
                            })
                          }
                          className="w-full appearance-none rounded-md border border-slate-200 bg-white px-3 py-2 pr-8 text-sm text-slate-700 outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        >
                          {statusConfigs.map((status) => (
                            <option key={status.key} value={status.key}>
                              {status.label}
                            </option>
                          ))}
                        </select>
                        <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400">
                          <svg
                            className="h-4 w-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 底部按钮 */}
            <div className="flex shrink-0 items-center justify-between border-t border-slate-100 bg-slate-50/50 p-5">
              <button
                onClick={() => setShowEditModal(false)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800"
              >
                取消
              </button>
              <button
                onClick={handleSaveEdit}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-200 transition-all hover:from-indigo-600 hover:to-purple-600 hover:shadow-xl hover:shadow-indigo-300"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                保存修改
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 重置密码弹窗 */}
      {showResetPasswordModal && resettingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-200 p-4">
              <h3 className="text-base font-semibold text-slate-800">
                重置密码
              </h3>
              <button
                onClick={() => {
                  setShowResetPasswordModal(false);
                  setGeneratedTempPassword("");
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {!generatedTempPassword ? (
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100">
                    <Key size={24} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      确定要重置用户"{resettingUser.nickname}" 的密码吗？
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      系统将为用户生成一个固定密码，并会在用户下次登录时进行提示
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                      <CheckCircle2 size={24} className="text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        密码重置成功
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        用户下次登录时将看到密码重置提示
                      </p>
                    </div>
                  </div>
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                    <div className="flex items-center justify-between">
                      <code className="font-mono text-lg font-bold text-emerald-700">
                        {generatedTempPassword}
                      </code>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(generatedTempPassword);
                          showToast("密码已复制到剪贴板");
                        }}
                        className="flex items-center gap-1 rounded-md bg-emerald-100 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-200"
                      >
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                          />
                        </svg>
                        复制
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="flex shrink-0 justify-end gap-2 border-t border-slate-200 p-4">
              {!generatedTempPassword ? (
                <>
                  <button
                    onClick={() => setShowResetPasswordModal(false)}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleConfirmResetPassword}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
                  >
                    重置密码
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    setShowResetPasswordModal(false);
                    setGeneratedTempPassword("");
                  }}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700"
                >
                  完成
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 调整等级弹窗 */}
      {showLevelModal && levelUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* 头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-r from-purple-50 to-pink-50 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500 shadow-lg shadow-purple-200">
                  <Award size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    调整用户等级
                  </h3>
                  <p className="text-xs text-slate-500">
                    当前等级：LV{levelUser.level}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowLevelModal(false)}
                className="rounded-xl p-2 text-slate-400 transition-all hover:bg-white/80 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* 内容区*/}
            <div className="custom-scrollbar flex-1 overflow-y-auto p-6">
              {/* 用户信息卡片 */}
              <div className="mb-6 flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="relative">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white shadow-lg">
                    {levelUser.avatar ? (
                      <img
                        src={levelUser.avatar}
                        alt={levelUser.nickname}
                        className="h-full w-full rounded-full object-cover"
                      />
                    ) : (
                      <div
                        className={`flex h-full w-full items-center justify-center rounded-full text-lg font-bold text-white ${
                          levelUser.role === "super_admin"
                            ? "bg-gradient-to-br from-purple-500 to-indigo-600"
                            : levelUser.role === "admin"
                              ? "bg-gradient-to-br from-blue-500 to-cyan-400"
                              : levelUser.role === "creator"
                                ? "bg-gradient-to-br from-amber-500 to-orange-400"
                                : "bg-gradient-to-br from-indigo-400 to-violet-500"
                        }`}
                      >
                        {levelUser.username?.charAt(0).toUpperCase() || "?"}
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {levelUser.nickname}
                  </p>
                  <p className="text-xs text-slate-500">
                    @{levelUser.username}
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                {/* 等级设置 */}
                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <div className="flex h-5 w-5 items-center justify-center rounded bg-purple-100">
                      <span className="text-xs text-purple-600">1</span>
                    </div>
                    等级设置
                  </h4>
                  <div>
                    <label className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-600">
                      <span className="h-1.5 w-1.5 rounded-full bg-purple-400"></span>
                      新等级(1-5)
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        min="1"
                        max="5"
                        value={levelForm.level}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || 1;
                          setLevelForm({
                            level: Math.min(Math.max(value, 1), 5),
                          });
                        }}
                        className="w-24 rounded-md border border-slate-200 bg-white px-3 py-2 text-center text-sm font-semibold text-slate-700 outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      />
                      <div className="flex-1">
                        <input
                          type="range"
                          min="1"
                          max="5"
                          value={levelForm.level}
                          onChange={(e) =>
                            setLevelForm({ level: parseInt(e.target.value) })
                          }
                          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-purple-500"
                        />
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      调整后等级：
                      <span className="font-semibold text-purple-600">
                        LV{levelForm.level}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-amber-600">
                      当前系统最高风险等级为 LV5
                    </p>
                  </div>
                </div>

                {/* 等级规则说明 */}
                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <div className="flex h-5 w-5 items-center justify-center rounded bg-amber-100">
                      <span className="text-xs text-amber-600">2</span>
                    </div>
                    等级规则说明
                  </h4>
                  <div className="space-y-3 text-xs text-slate-600">
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400"></span>
                      <span>
                        <strong className="text-slate-700">等级获取</strong>
                        用户通过发布资源、获得点赞、评论互动等方式获取经验值，经验值累积可提升等级
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400"></span>
                      <span>
                        <strong className="text-slate-700">等级范围</strong>
                        等级范围LV1-LV100，等级越高风险代表用户在平台的活跃度越高
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400"></span>
                      <span>
                        <strong className="text-slate-700">管理员调整：</strong>
                        管理员可根据用户贡献度、违规行为等因素手机号动调整用户等级
                      </span>
                    </div>
                  </div>
                </div>

                {/* 等级福利 */}
                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <div className="flex h-5 w-5 items-center justify-center rounded bg-pink-100">
                      <span className="text-xs text-pink-600">3</span>
                    </div>
                    等级福利
                  </h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100">
                        <svg
                          className="h-4 w-4 text-emerald-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-700">
                          积分加成
                        </p>
                        <p className="text-[10px] text-slate-500">
                          高风险等级用户获得更多积分
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100">
                        <svg
                          className="h-4 w-4 text-blue-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                          />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-700">
                          专属标识
                        </p>
                        <p className="text-[10px] text-slate-500">
                          等级徽章展示
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-100">
                        <svg
                          className="h-4 w-4 text-purple-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"
                          />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-700">
                          特权功能
                        </p>
                        <p className="text-[10px] text-slate-500">
                          解锁高风险级功能
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100">
                        <svg
                          className="h-4 w-4 text-amber-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                          />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-700">
                          提升等级
                        </p>
                        <p className="text-[10px] text-slate-500">
                          加速等级提升
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 底部按钮 */}
            <div className="flex shrink-0 items-center justify-between border-t border-slate-100 bg-slate-50/50 p-5">
              <button
                onClick={() => setShowLevelModal(false)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800"
              >
                取消
              </button>
              <button
                onClick={handleConfirmLevel}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-purple-200 transition-all hover:from-purple-600 hover:to-pink-600 hover:shadow-xl hover:shadow-purple-300"
              >
                <Award size={16} />
                确认调整
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 积分操作弹窗 */}
      {showPointsModal && pointsUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* 头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 shadow-lg shadow-blue-200">
                  <CreditCard size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">积分操作</h3>
                  <p className="text-xs text-slate-500">调整用户积分余额</p>
                </div>
              </div>
              <button
                onClick={() => setShowPointsModal(false)}
                className="rounded-xl p-2 text-slate-400 transition-all hover:bg-white/80 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* 内容区*/}
            <div className="custom-scrollbar flex-1 overflow-y-auto p-6">
              {/* 用户信息卡片 */}
              <div className="mb-6 flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="relative">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white shadow-lg">
                    {pointsUser.avatar ? (
                      <img
                        src={pointsUser.avatar}
                        alt={pointsUser.nickname}
                        className="h-full w-full rounded-full object-cover"
                      />
                    ) : (
                      <div
                        className={`flex h-full w-full items-center justify-center rounded-full text-lg font-bold text-white ${
                          pointsUser.role === "super_admin"
                            ? "bg-gradient-to-br from-purple-500 to-indigo-600"
                            : pointsUser.role === "admin"
                              ? "bg-gradient-to-br from-blue-500 to-cyan-400"
                              : pointsUser.role === "creator"
                                ? "bg-gradient-to-br from-amber-500 to-orange-400"
                                : "bg-gradient-to-br from-indigo-400 to-violet-500"
                        }`}
                      >
                        {pointsUser.username?.charAt(0).toUpperCase() || "?"}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-800">
                    {pointsUser.nickname}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                      当前积分
                    </span>
                    <span className="text-lg font-bold text-blue-600">
                      {pointsUser.points?.toLocaleString() || 0}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                {/* 积分调整 */}
                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <div className="flex h-5 w-5 items-center justify-center rounded bg-blue-100">
                      <span className="text-xs text-blue-600">1</span>
                    </div>
                    积分调整
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-400"></span>
                        调整类型
                      </label>
                      <div className="flex gap-3">
                        <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 p-3 transition-all hover:bg-slate-50">
                          <input
                            type="radio"
                            name="pointsType"
                            value="add"
                            checked={(pointsForm.type || "add") === "add"}
                            onChange={() =>
                              setPointsForm({ ...pointsForm, type: "add" })
                            }
                            className="h-4 w-4 text-blue-600"
                          />
                          <div>
                            <p className="text-sm font-medium text-slate-700">
                              增加积分
                            </p>
                            <p className="text-xs text-slate-500">奖励用户</p>
                          </div>
                        </label>
                        <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 p-3 transition-all hover:bg-slate-50">
                          <input
                            type="radio"
                            name="pointsType"
                            value="subtract"
                            checked={pointsForm.type === "subtract"}
                            onChange={() =>
                              setPointsForm({ ...pointsForm, type: "subtract" })
                            }
                            className="h-4 w-4 text-red-600"
                          />
                          <div>
                            <p className="text-sm font-medium text-slate-700">
                              扣除积分
                            </p>
                            <p className="text-xs text-slate-500">惩罚违规</p>
                          </div>
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-400"></span>
                        调整数值
                      </label>

                      {/* 当前积分显示 */}
                      <div className="mb-3 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
                        <span className="text-xs text-slate-500">当前积分</span>
                        <span className="text-sm font-semibold text-slate-700">
                          {pointsUser.points?.toLocaleString() || 0}
                        </span>
                      </div>

                      {/* 调整数值输入*/}
                      <div className="flex items-center gap-3">
                        <span
                          className={`text-sm font-medium ${
                            (pointsForm.type || "add") === "add"
                              ? "text-emerald-600"
                              : "text-red-600"
                          }`}
                        >
                          {(pointsForm.type || "add") === "add" ? "+" : "-"}
                        </span>
                        {/* 调试信息 */}
                        {/* <span className="text-xs text-gray-400">type: {pointsForm.type}</span> */}
                        <input
                          type="number"
                          min="1"
                          value={pointsForm.points}
                          onChange={(e) =>
                            setPointsForm({
                              ...pointsForm,
                              points: parseInt(e.target.value) || 0,
                            })
                          }
                          className="w-32 rounded-md border border-slate-200 bg-white px-3 py-2 text-center text-sm font-semibold text-slate-700 outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                          placeholder="输入数值"
                        />
                        <span className="text-sm text-slate-500">积分</span>
                      </div>

                      {/* 调整结果预览 */}
                      <div className="mt-3 rounded-lg bg-blue-50 px-3 py-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-600">
                            {(pointsForm.type || "add") === "add"
                              ? "增加"
                              : "扣除"}{" "}
                            {pointsForm.points || 0} 积分后：
                          </span>
                          <span
                            className={`text-sm font-bold ${
                              ((pointsForm.type || "add") === "add"
                                ? (pointsUser.points || 0) +
                                  (pointsForm.points || 0)
                                : (pointsUser.points || 0) -
                                  (pointsForm.points || 0)) < 0
                                ? "text-red-600"
                                : "text-blue-600"
                            }`}
                          >
                            {(pointsForm.type || "add") === "add"
                              ? (
                                  (pointsUser.points || 0) +
                                  (pointsForm.points || 0)
                                ).toLocaleString()
                              : (
                                  (pointsUser.points || 0) -
                                  (pointsForm.points || 0)
                                ).toLocaleString()}
                          </span>
                        </div>
                        {(pointsForm.type || "add") === "subtract" &&
                          (pointsUser.points || 0) - (pointsForm.points || 0) <
                            0 && (
                            <p className="mt-1 text-xs text-red-500">
                              警告：扣除后积分将为负数
                            </p>
                          )}
                      </div>
                    </div>
                    <div>
                      <label className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                        操作原因
                      </label>
                      <textarea
                        value={pointsForm.reason}
                        onChange={(e) =>
                          setPointsForm({
                            ...pointsForm,
                            reason: e.target.value,
                          })
                        }
                        rows={3}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-700 outline-none transition-all focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                        placeholder="请输入操作原因，如：优质内容奖励、违规扣除等..."
                      />
                    </div>
                  </div>
                </div>

                {/* 积分规则说明 */}
                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <div className="flex h-5 w-5 items-center justify-center rounded bg-amber-100">
                      <span className="text-xs text-amber-600">2</span>
                    </div>
                    积分规则说明
                  </h4>
                  <div className="space-y-3 text-xs text-slate-600">
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400"></span>
                      <span>
                        <strong className="text-slate-700">积分获取</strong>
                        用户可通过发布资源、每日签到、获得点赞评论等方式获取积分
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400"></span>
                      <span>
                        <strong className="text-slate-700">积分用户途：</strong>
                        积分可用户于下载资源、兑换特权、参与平台活动等
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400"></span>
                      <span>
                        <strong className="text-slate-700">管理员调整：</strong>
                        管理员可根据用户表现奖励或扣除积分，需填写操作原因
                      </span>
                    </div>
                  </div>
                </div>

                {/* 积分用户*/}
                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <div className="flex h-5 w-5 items-center justify-center rounded bg-purple-100">
                      <span className="text-xs text-purple-600">3</span>
                    </div>
                    积分用户
                  </h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100">
                        <svg
                          className="h-4 w-4 text-emerald-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                          />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-700">
                          下载资源
                        </p>
                        <p className="text-[10px] text-slate-500">
                          消耗积分下载
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100">
                        <svg
                          className="h-4 w-4 text-blue-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"
                          />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-700">
                          兑换礼品
                        </p>
                        <p className="text-[10px] text-slate-500">
                          积分商城兑换
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-100">
                        <svg
                          className="h-4 w-4 text-purple-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"
                          />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-700">
                          特权功能
                        </p>
                        <p className="text-[10px] text-slate-500">
                          解锁高风险级功能
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100">
                        <svg
                          className="h-4 w-4 text-amber-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                          />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-700">
                          提升等级
                        </p>
                        <p className="text-[10px] text-slate-500">
                          加速等级提升
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 注意事项 */}
                <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4">
                  <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-700">
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                    注意事项
                  </h4>
                  <ul className="space-y-1.5 text-xs text-amber-700">
                    <li className="flex items-start gap-1.5">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-amber-500"></span>
                      积分调整将立即生效，用户会收到通知
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-amber-500"></span>
                      扣除积分时，用户积分不能为负数
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-amber-500"></span>
                      请详细填写操作原因，便于后续审计
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* 底部按钮 */}
            <div className="flex shrink-0 items-center justify-between border-t border-slate-100 bg-slate-50/50 p-5">
              <button
                onClick={() => setShowPointsModal(false)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800"
              >
                取消
              </button>
              <button
                onClick={handleConfirmPoints}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-blue-200 transition-all hover:from-blue-600 hover:to-indigo-600 hover:shadow-xl hover:shadow-blue-300"
              >
                <CreditCard size={16} />
                确认操作
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 修改角色弹窗 */}
      {showRoleModal && roleUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* 头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-r from-cyan-50 to-blue-50 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500 shadow-lg shadow-cyan-200">
                  <ShieldCheck size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    修改用户角色
                  </h3>
                  <p className="text-xs text-slate-500">分配不同的角色权限</p>
                </div>
              </div>
              <button
                onClick={() => setShowRoleModal(false)}
                className="rounded-xl p-2 text-slate-400 transition-all hover:bg-white/80 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* 内容区*/}
            <div className="custom-scrollbar flex-1 overflow-y-auto p-6">
              {/* 用户信息卡片 */}
              <div className="mb-6 flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="relative">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white shadow-lg">
                    {roleUser.avatar ? (
                      <img
                        src={roleUser.avatar}
                        alt={roleUser.nickname}
                        className="h-full w-full rounded-full object-cover"
                      />
                    ) : (
                      <div
                        className={`flex h-full w-full items-center justify-center rounded-full text-lg font-bold text-white ${
                          roleUser.role === "super_admin"
                            ? "bg-gradient-to-br from-purple-500 to-indigo-600"
                            : roleUser.role === "admin"
                              ? "bg-gradient-to-br from-blue-500 to-cyan-400"
                              : roleUser.role === "creator"
                                ? "bg-gradient-to-br from-amber-500 to-orange-400"
                                : "bg-gradient-to-br from-indigo-400 to-violet-500"
                        }`}
                      >
                        {roleUser.username?.charAt(0).toUpperCase() || "?"}
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {roleUser.nickname}
                  </p>
                  <span
                    className={`mt-1 inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-medium ${getRoleBadgeStyle(roleUser.roleColor).bg} ${getRoleBadgeStyle(roleUser.roleColor).text}`}
                  >
                    {roleUser.roleName}
                  </span>
                </div>
              </div>

              <div className="space-y-5">
                {/* 角色选择 */}
                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <div className="flex h-5 w-5 items-center justify-center rounded bg-cyan-100">
                      <span className="text-xs text-cyan-600">1</span>
                    </div>
                    选择新角色
                  </h4>
                  <div className="space-y-2">
                    {isLoadingRoles ? (
                      <div className="flex items-center justify-center py-4">
                        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-cyan-500"></div>
                      </div>
                    ) : roles.length > 0 ? (
                      <>
                        {roles
                          .filter(
                            (role) => (role.roleId || role.role_id) !== "guest",
                          )
                          .map((role) => {
                            // 确保角色有 roleId 属性
                            const roleId =
                              role.roleId || role.role_id || role.id;
                            // 确保角色有颜色属性
                            const roleColor =
                              role.color || "from-gray-500 to-gray-600";
                            console.log(
                              `模态框角色 ${role.name} (${roleId}) 颜色:`,
                              roleColor,
                            );
                            // 提取颜色前缀用于边框和背景
                            const colorPrefix = roleColor
                              .split(" ")[0]
                              .replace("from-", "");
                            // 只调用一次 getRoleBadgeStyle 函数
                            const badgeStyle = getRoleBadgeStyle(roleColor);
                            console.log(
                              `模态框角色 ${role.name} (${roleId}) 颜色:`,
                              roleColor,
                            );
                            console.log(
                              `模态框角色 ${role.name} (${roleId}) badgeStyle:`,
                              badgeStyle,
                            );
                            // 调试：直接输出完整的 class 字符串
                            const fullClassName = `shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-base font-bold ${badgeStyle.bg} ${badgeStyle.text} shadow-lg ring-2 ring-white/30 transition-all hover:scale-105`;
                            console.log(`完整 class 名:`, fullClassName);
                            return (
                              <label
                                key={roleId}
                                className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-all ${
                                  roleForm.role === roleId
                                    ? `border-${colorPrefix}-400 bg-${colorPrefix}-50`
                                    : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="role"
                                  value={roleId}
                                  checked={roleForm.role === roleId}
                                  onChange={(e) =>
                                    setRoleForm({ role: e.target.value })
                                  }
                                  className="h-4 w-4 text-cyan-600 focus:ring-cyan-500"
                                />
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-bold ${badgeStyle.bg} ${badgeStyle.text} shadow-md ring-2 ring-white/30 transition-all hover:scale-105`}
                                    >
                                      {role.name}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-xs text-slate-500">
                                    {role.description || "无描述"}
                                  </p>
                                </div>
                              </label>
                            );
                          })}
                      </>
                    ) : (
                      <div className="py-4 text-center text-sm text-slate-500">
                        暂无可用户角色
                      </div>
                    )}
                  </div>
                </div>

                {/* 角色权限说明 */}
                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <div className="flex h-5 w-5 items-center justify-center rounded bg-indigo-100">
                      <span className="text-xs text-indigo-600">2</span>
                    </div>
                    角色权限说明
                  </h4>
                  {(() => {
                    // 获取当前选中风险的角色信息
                    const selectedRole = roles.find(
                      (r: any) => r.roleId === roleForm.role,
                    );
                    if (!selectedRole) return null;

                    // 为每个角色提供详细的权限说明
                    const getRolePermissions = (roleId: string) => {
                      switch (roleId) {
                        case "super_admin":
                          return [
                            "拥有系统所有权限",
                            "可以管理所有用户和角色",
                            "可以修改系统配置",
                            "可以查看所有数据和日志",
                            "可以执行所有管理操作",
                          ];
                        case "admin":
                          return [
                            "拥有后台管理权限",
                            "可以管理普通用户",
                            "可以查看系统统计数据",
                            "可以执行大部分管理操作",
                            "无法修改系统核心配置",
                          ];
                        case "creator":
                          return [
                            "内容创作者角色",
                            "可以上传和管理自己的资源",
                            "可以参与内容创作活动",
                            "可以获取创作收益",
                            "无法管理其他用户",
                          ];
                        case "vip":
                          return [
                            "VIP会员角色",
                            "享受下载资源优惠",
                            "可以访问VIP专属内容",
                            "拥有更高的下载限额",
                            "享受优先客服服务",
                          ];
                        case "user":
                          return [
                            "注册用户默认角色",
                            "可以浏览和下载资源",
                            "可以参与社区互动",
                            "可以积累积分和等级",
                            "基础用户权限",
                          ];
                        default:
                          return [
                            "该角色拥有相应的系统权限",
                            "具体权限根据角色配置而定",
                          ];
                      }
                    };

                    const permissions = getRolePermissions(selectedRole.roleId);

                    return (
                      <div className="space-y-3">
                        <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                          <div className="mb-2 flex items-center gap-2">
                            <span
                              className={`rounded-full bg-gradient-to-r px-3 py-1.5 text-sm font-bold ${selectedRole.color || "from-gray-500 to-gray-600"} transform text-white shadow-md transition-all hover:scale-105`}
                            >
                              {selectedRole.name}
                            </span>
                          </div>
                          <p className="mb-3 text-xs text-slate-600">
                            {selectedRole.description ||
                              "该角色拥有相应的系统权限"}
                          </p>
                          <div className="space-y-1">
                            <h5 className="text-xs font-semibold text-slate-700">
                              权限范围：
                            </h5>
                            <ul className="space-y-1 text-xs text-slate-600">
                              {permissions.map((permission, index) => (
                                <li
                                  key={index}
                                  className="flex items-start gap-1.5"
                                >
                                  <span className="mt-0.5 h-1 w-1 shrink-0 rounded-full bg-indigo-500"></span>
                                  {permission}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* 注意事项 */}
                <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4">
                  <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-700">
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                    注意事项
                  </h4>
                  <ul className="space-y-1.5 text-xs text-amber-700">
                    <li className="flex items-start gap-1.5">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-amber-500"></span>
                      修改角色后，用户权限将立即生效
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-amber-500"></span>
                      降级到低风险权限角色将失去当前权限
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-amber-500"></span>
                      请谨慎分配置高风险权限角色
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* 底部按钮 */}
            <div className="flex shrink-0 items-center justify-between border-t border-slate-100 bg-slate-50/50 p-5">
              <button
                onClick={() => setShowRoleModal(false)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800"
              >
                取消
              </button>
              <button
                onClick={handleConfirmRole}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-cyan-200 transition-all hover:from-cyan-600 hover:to-blue-600 hover:shadow-xl hover:shadow-cyan-300"
              >
                <ShieldCheck size={16} />
                确认修改
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText={confirmDialog.confirmText}
        cancelText={confirmDialog.cancelText}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() =>
          setConfirmDialog((prev) => ({ ...prev, isOpen: false }))
        }
        type={confirmDialog.type}
        inputField={confirmDialog.inputField}
      />
    </div>
  );
}
