"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Crown,
  Search,
  ChevronLeft,
  ChevronRight,
  Calendar,
  CreditCard,
  CheckCircle,
  XCircle,
  MoreHorizontal,
  TrendingUp,
  Users,
  Star,
  Plus,
  Edit3,
  Settings,
  X,
  Download,
  Check,
} from "lucide-react";
import { useAdmin } from "../components/AdminContext";
import AdminHeader from "../components/AdminHeader";
import { getLocalDateParts } from "@/lib/utils";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ConfirmDialog";

interface VipMember {
  id: string;
  userId: string;
  username: string;
  avatar?: string;
  level: number;
  levelName: string;
  startDate: string;
  endDate: string;
  status: string;
  autoRenew: boolean;
  totalSpent: number;
  privileges: string[];
  userJoinedAt: string;
}

interface VipLevel {
  id: number;
  name: string;
  level: number;
  price: number;
  duration: number;
  privileges: string[];
  discount: number;
  memberCount: number;
  isActive?: boolean;
}

interface VipStats {
  totalMembers: number;
  newMembersThisMonth: number;
  totalRevenue: number;
  autoRenewCount: number;
  renewalRate: string;
}

interface DateRange {
  startDate: string;
  endDate: string;
}

export default function VipManagementPage() {
  const router = useRouter();
  const { user, hasRole } = useAdmin();
  const [members, setMembers] = useState<VipMember[]>([]);
  const [levels, setLevels] = useState<VipLevel[]>([]);
  const [statusConfigs, setStatusConfigs] = useState<
    { key: string; label: string; color: string; description?: string }[]
  >([]);
  const [stats, setStats] = useState<VipStats>({
    totalMembers: 0,
    newMembersThisMonth: 0,
    totalRevenue: 0,
    autoRenewCount: 0,
    renewalRate: "0",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterLevel, setFilterLevel] = useState<string>("all");
  const [filterAutoRenew, setFilterAutoRenew] = useState<string>("all");
  const [filterDateRange, setFilterDateRange] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedMember, setSelectedMember] = useState<VipMember | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [showRenewModal, setShowRenewModal] = useState(false);
  const [showLevelChangeModal, setShowLevelChangeModal] = useState(false);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [editingLevel, setEditingLevel] = useState<VipLevel | null>(null);
  const [renewalMember, setRenewalMember] = useState<VipMember | null>(null);
  const [levelChangeMember, setLevelChangeMember] = useState<VipMember | null>(
    null,
  );
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(
    new Set(),
  );
  const [batchAction, setBatchAction] = useState<
    "renew" | "changeLevel" | "toggleAutoRenew"
  >("renew");
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type?: "danger" | "warning" | "info";
  } | null>(null);

  const [privilegeDictionary, setPrivilegeDictionary] = useState<string[]>([]);
  const [isLoadingPrivileges, setIsLoadingPrivileges] = useState(false);

  // 独立的日期筛选状态
  const { year: localYear, month: localMonth } = getLocalDateParts();
  const [selectedYear, setSelectedYear] = useState(localYear);
  const [selectedMonth, setSelectedMonth] = useState(localMonth);
  const [isCustomDateRange, setIsCustomDateRange] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30))
      .toISOString()
      .split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
  });
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [exportTrigger, setExportTrigger] = useState(0);

  const showNotification = (
    type: "success" | "error" | "info",
    message: string,
  ) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const triggerRefresh = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const triggerExport = () => {
    setExportTrigger((prev) => prev + 1);
  };

  useEffect(() => {
    const fetchPrivileges = async () => {
      setIsLoadingPrivileges(true);
      try {
        // 尝试从权限API获取
        console.log("从权限API获取会员权益");
        const permResponse = await fetch(
          "/api/admin/permissions?includeInactive=true",
        );

        if (permResponse.ok) {
          const permData = await permResponse.json();
          console.log("权限API返回数据:", permData);

          let allPermissions: {
            module: string;
            name: string;
            permissionId: string;
          }[] = [];
          if (permData.allPermissions) {
            allPermissions = permData.allPermissions;
          } else if (permData.data) {
            Object.values(permData.data).forEach((modulePermissions) => {
              if (Array.isArray(modulePermissions)) {
                allPermissions = [...allPermissions, ...modulePermissions];
              }
            });
          }

          console.log("所有权限:", allPermissions);

          // 获取当前角色的权限列表
          const userRole = user?.role || "user";
          const rolePermissions = await fetch(
            `/api/admin/roles/${userRole}/permissions`,
          );
          let assignedPermissionIds = new Set<string>();

          if (rolePermissions.ok) {
            const rolePermData = await rolePermissions.json();
            if (rolePermData.permissions) {
              assignedPermissionIds = new Set(rolePermData.permissions);
            }
          }

          const vipPrivileges = allPermissions
            .filter(
              (p) =>
                p.module === "vip_privilege" &&
                assignedPermissionIds.has(p.permissionId),
            )
            .map((p) => p.name);

          console.log("会员权益字典:", vipPrivileges);

          if (vipPrivileges.length > 0) {
            setPrivilegeDictionary(vipPrivileges);
          } else {
            // 如果权限API没有返回会员权益，尝试从会员权益API获取
            console.log("权限API没有返回会员权益，尝试从会员权益API获取");
            const response = await fetch("/api/admin/vip/privileges");
            if (response.ok) {
              const data = await response.json();
              console.log("会员权益API返回数据:", data);

              if (data.privileges) {
                const vipPrivilegesFromApi = data.privileges.map(
                  (p: { name: string }) => p.name,
                );
                console.log(
                  "会员权益字典(从会员权益API):",
                  vipPrivilegesFromApi,
                );
                setPrivilegeDictionary(vipPrivilegesFromApi);
              }
            } else {
              console.error("获取会员权益失败:", response.status);
            }
          }
        } else {
          console.error("获取权限失败:", permResponse.status);
          // 如果权限API失败，尝试从会员权益API获取
          console.log("权限API失败，尝试从会员权益API获取");
          const response = await fetch("/api/admin/vip/privileges");
          if (response.ok) {
            const data = await response.json();
            console.log("会员权益API返回数据:", data);

            if (data.privileges) {
              const vipPrivileges = data.privileges.map(
                (p: { name: string }) => p.name,
              );
              console.log("会员权益字典:", vipPrivileges);
              setPrivilegeDictionary(vipPrivileges);
            }
          } else {
            console.error("获取会员权益失败:", response.status);
          }
        }
      } catch (error) {
        console.error("获取权益字典失败:", error);
        setPrivilegeDictionary([]);
      } finally {
        setIsLoadingPrivileges(false);
      }
    };
    fetchPrivileges();
  }, []);

  useEffect(() => {
    if (user) {
      fetchMembers();
      fetchLevels();
    }
  }, [
    currentPage,
    filterStatus,
    filterLevel,
    filterAutoRenew,
    filterDateRange,
    searchQuery,
    user,
    selectedYear,
    selectedMonth,
    isCustomDateRange,
    dateRange,
    refreshTrigger,
  ]);

  const fetchMembers = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      params.append("page", currentPage.toString());
      params.append("pageSize", "10");
      if (filterStatus !== "all") params.append("status", filterStatus);
      if (filterLevel !== "all") params.append("levelId", filterLevel);
      if (filterAutoRenew !== "all")
        params.append("autoRenew", filterAutoRenew);
      if (filterDateRange !== "all")
        params.append("dateRange", filterDateRange);
      if (searchQuery) params.append("search", searchQuery);
      params.append("year", selectedYear.toString());
      params.append("month", selectedMonth.toString());

      const response = await fetch(`/api/admin/vip?${params}`);
      if (!response.ok) throw new Error("获取数据失败");

      const data = await response.json();
      setMembers(data.members || []);
      setTotalPages(data.totalPages || 1);
      setStats(data.stats || stats);
    } catch (error) {
      console.error("获取会员列表失败:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLevels = async () => {
    try {
      const params = new URLSearchParams({
        year: selectedYear.toString(),
        month: selectedMonth.toString(),
      });
      const [levelsRes, statusesRes] = await Promise.all([
        fetch(`/api/admin/vip/levels?${params}`),
        fetch("/api/admin/vip-statuses"),
      ]);

      if (levelsRes.ok) {
        const data = await levelsRes.json();
        setLevels(data.levels || []);
      }

      if (statusesRes.ok) {
        const statusesData = await statusesRes.json();
        if (statusesData.success && Array.isArray(statusesData.data)) {
          setStatusConfigs(statusesData.data);
        }
      }
    } catch (error) {
      console.error("获取配置失败:", error);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = statusConfigs.find((s) => s.key === status);
    if (statusConfig) {
      return (
        <span
          className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium"
          style={{
            backgroundColor: `${statusConfig.color}20`,
            color: statusConfig.color,
          }}
        >
          {status === "active" && <CheckCircle size={12} />}
          {status === "expired" && <XCircle size={12} />}
          {status === "pending" && <Calendar size={12} />}
          {statusConfig.label}
        </span>
      );
    }
    return (
      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
        {status}
      </span>
    );
  };

  const getLevelBadge = (levelName: string) => {
    // 从数据库查询的等级名称，直接显示
    return (
      <span className="inline-flex items-center rounded-full bg-gradient-to-r from-indigo-100 to-purple-100 px-3 py-1 text-xs font-medium text-indigo-700 shadow-sm">
        <Crown size={12} className="mr-1 text-indigo-700" />
        {levelName}
      </span>
    );
  };

  const handleSaveLevel = async (levelData: Partial<VipLevel>) => {
    try {
      if (!levelData.name || levelData.name.trim() === "") {
        showNotification("error", "请输入等级名称");
        return;
      }
      if (!levelData.level || levelData.level < 1) {
        showNotification("error", "请输入有效的等级序号");
        return;
      }
      if (!levelData.price || levelData.price < 0) {
        showNotification("error", "请输入有效的价格");
        return;
      }
      if (!levelData.duration || levelData.duration < 1) {
        showNotification("error", "请输入有效的有效期");
        return;
      }

      const url = "/api/admin/vip/levels";
      const method = editingLevel ? "PUT" : "POST";
      const body = editingLevel
        ? { ...levelData, id: editingLevel.id }
        : levelData;

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) throw new Error("保存失败");

      fetchLevels();
      setShowLevelModal(false);
      setEditingLevel(null);
      showNotification("success", "等级保存成功");
    } catch (error) {
      console.error("保存等级失败:", error);
      showNotification("error", "保存等级失败，请重试");
    }
  };

  const handleDeleteLevel = async (levelId: number) => {
    setConfirmDialog({
      isOpen: true,
      title: "删除VIP等级",
      message: "确定要删除这个VIP等级吗？删除后无法恢复。",
      onConfirm: async () => {
        try {
          const response = await fetch(`/api/admin/vip/levels?id=${levelId}`, {
            method: "DELETE",
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || "删除失败");
          }

          fetchLevels();
          showNotification("success", "等级删除成功");
        } catch (error) {
          showNotification(
            "error",
            error instanceof Error ? error.message : "删除失败，请重试",
          );
          console.error("删除等级失败:", error);
        }
        setConfirmDialog(null);
      },
      type: "danger",
    });
  };

  const handleToggleLevelStatus = async (
    levelId: number,
    isActive: boolean,
  ) => {
    try {
      const response = await fetch("/api/admin/vip/levels", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: levelId, isActive }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "更新失败");
      }

      fetchLevels();
      showNotification("success", `等级已${isActive ? "启用" : "禁用"}`);
    } catch (error) {
      showNotification(
        "error",
        error instanceof Error ? error.message : "更新失败，请重试",
      );
      console.error("更新等级状态失败:", error);
    }
  };

  const handleCancelMember = (member: VipMember) => {
    setConfirmDialog({
      isOpen: true,
      title: "取消会员",
      message:
        "确定要取消该会员吗？取消后已支付的费用将不予退还，会员权益将立即失效。",
      onConfirm: async () => {
        try {
          const response = await fetch("/api/admin/vip", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: member.id,
              status: "cancelled",
            }),
          });

          const data = await response.json();
          if (data.success) {
            toast.success("会员已成功取消");
            setShowDetailModal(false);
            setSelectedMember(null);
            // 刷新会员列表
            window.location.reload();
          } else {
            toast.error("取消会员失败: " + (data.error || "操作失败"));
          }
        } catch (error) {
          console.error("取消会员失败:", error);
          toast.error("取消会员失败，请重试");
        }
        setConfirmDialog(null);
      },
      type: "danger",
    });
  };

  const handleRenewMembership = (member: VipMember) => {
    setRenewalMember(member);
    setShowRenewModal(true);
  };

  const handleSubmitRenewal = async (duration: number, autoRenew: boolean) => {
    if (!renewalMember) return;

    if (!duration || duration < 1) {
      showNotification("error", "请选择有效的续费时长");
      return;
    }

    try {
      const response = await fetch("/api/admin/vip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          membershipId: renewalMember.id,
          duration,
          autoRenew,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "续费失败");
      }

      setShowRenewModal(false);
      setRenewalMember(null);
      fetchMembers();
      showNotification("success", "续费成功");
    } catch (error) {
      showNotification(
        "error",
        error instanceof Error ? error.message : "续费失败，请重试",
      );
      console.error("会员续费失败:", error);
    }
  };

  const handleChangeLevel = (member: VipMember) => {
    setLevelChangeMember(member);
    setShowLevelChangeModal(true);
  };

  const handleSubmitLevelChange = async (levelId: number) => {
    if (!levelChangeMember) return;

    if (!levelId || levelId < 1) {
      showNotification("error", "请选择有效的等级");
      return;
    }

    try {
      const response = await fetch("/api/admin/vip", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          membershipId: levelChangeMember.id,
          levelId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "等级变更失败");
      }

      setShowLevelChangeModal(false);
      setLevelChangeMember(null);
      fetchMembers();
      showNotification("success", "等级变更成功");
    } catch (error: any) {
      showNotification("error", error.message || "等级变更失败，请重试");
      console.error("会员等级变更失败:", error);
    }
  };

  const handleExportData = async () => {
    try {
      const params = new URLSearchParams({
        ...(filterStatus !== "all" && { status: filterStatus }),
        ...(filterLevel !== "all" && { levelId: filterLevel }),
        ...(searchQuery && { search: searchQuery }),
      });

      const response = await fetch(`/api/admin/vip?${params}`);
      if (!response.ok) throw new Error("获取数据失败");

      const data = await response.json();
      const members = data.members || [];

      if (members.length === 0) {
        showNotification("info", "暂无数据可导出");
        return;
      }

      const csvContent = [
        [
          "用户名",
          "用户ID",
          "会员等级",
          "开始日期",
          "到期日期",
          "状态",
          "累计消费",
          "自动续费",
        ].join(","),
        ...members.map((member: VipMember) =>
          [
            member.username,
            member.userId,
            member.levelName,
            member.startDate,
            member.endDate,
            statusConfigs.find((s) => s.key === member.status)?.label ||
              member.status,
            member.totalSpent,
            member.autoRenew ? "是" : "否",
          ].join(","),
        ),
      ].join("\n");

      const blob = new Blob(["\ufeff" + csvContent], {
        type: "text/csv;charset=utf-8;",
      });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `vip_members_${new Date().toISOString().split("T")[0]}.csv`,
      );
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showNotification("success", "数据导出成功");
    } catch (error) {
      console.error("导出数据失败:", error);
      showNotification("error", "导出数据失败");
    }
  };

  const handleSelectMember = (memberId: string) => {
    setSelectedMembers((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(memberId)) {
        newSet.delete(memberId);
      } else {
        newSet.add(memberId);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    if (selectedMembers.size === members.length) {
      setSelectedMembers(new Set());
    } else {
      setSelectedMembers(new Set(members.map((m) => String(m.id))));
    }
  };

  const handleBatchOperation = async (data?: any) => {
    if (selectedMembers.size === 0) {
      showNotification("error", "请先选择会员");
      return;
    }

    const operationData = data || {
      duration: 30,
      levelId: levels[0]?.id,
      autoRenew: true,
    };

    try {
      const response = await fetch("/api/admin/vip", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          membershipIds: Array.from(selectedMembers).map((id) => parseInt(id)),
          action: batchAction,
          data: operationData,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "批量操作失败");
      }

      setShowBatchModal(false);
      setSelectedMembers(new Set());
      fetchMembers();
      showNotification("success", "批量操作成功");
    } catch (error) {
      showNotification(
        "error",
        error instanceof Error ? error.message : "批量操作失败，请重试",
      );
      console.error("批量操作失败:", error);
    }
  };

  return (
    <div className="w-full space-y-6">
      <AdminHeader
        title="会员管理"
        subtitle="管理平台会员等级、权益及会员信息"
        isLoading={isLoading}
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        setSelectedYear={setSelectedYear}
        setSelectedMonth={setSelectedMonth}
        dateRange={dateRange}
        setDateRange={setDateRange}
        isCustomDateRange={isCustomDateRange}
        setIsCustomDateRange={setIsCustomDateRange}
        triggerRefresh={triggerRefresh}
        triggerExport={triggerExport}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">总会员数</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {stats.totalMembers.toLocaleString()}
              </p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100">
              <Crown className="text-indigo-600" size={16} />
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1 text-xs text-emerald-600">
            <TrendingUp size={12} />
            <span>+{stats.newMembersThisMonth}</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">本月新增</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {stats.newMembersThisMonth}
              </p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
              <Users className="text-emerald-600" size={16} />
            </div>
          </div>
          <div className="mt-2 text-xs text-slate-400">新注册会员</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">会员收入</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                ¥{stats.totalRevenue.toLocaleString()}
              </p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
              <CreditCard className="text-amber-600" size={16} />
            </div>
          </div>
          <div className="mt-2 text-xs text-slate-400">累计收入</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">续费率</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {stats.renewalRate}%
              </p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100">
              <Star className="text-purple-600" size={16} />
            </div>
          </div>
          <div className="mt-2 text-xs text-slate-400">自动续费</div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
          <h3 className="mb-4 text-base font-bold text-slate-900 sm:text-lg">
            会员等级分布
          </h3>
          <div className="space-y-4">
            {levels.map((level) => {
              const percentage =
                stats.totalMembers > 0
                  ? ((level.memberCount / stats.totalMembers) * 100).toFixed(1)
                  : "0";
              return (
                <div key={level.id}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-700 sm:text-sm">
                      {level.name}
                    </span>
                    <span className="text-xs text-slate-500 sm:text-sm">
                      {level.memberCount}人 ({percentage}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
          <h3 className="mb-4 text-base font-bold text-slate-900 sm:text-lg">
            会员状态分布
          </h3>
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            {[
              ...statusConfigs.filter((s) => s.key !== "cancelled"),
              { key: "cancelled", label: "已取消", color: "#94a3b8" },
            ].map((statusConfig) => (
              <div
                key={statusConfig.key}
                className={`rounded-lg p-2 text-center sm:p-4`}
                style={{
                  backgroundColor: `${statusConfig.color}10`,
                }}
              >
                <p
                  className="text-lg font-bold sm:text-2xl"
                  style={{ color: statusConfig.color }}
                >
                  {members.filter((m) => m.status === statusConfig.key).length}
                </p>
                <p
                  className="text-xs sm:text-sm"
                  style={{ color: statusConfig.color }}
                >
                  {statusConfig.label}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2 sm:space-y-3">
            {[
              ...statusConfigs.filter((s) => s.key !== "cancelled"),
              { key: "cancelled", label: "已取消", color: "#94a3b8" },
            ].map((statusConfig) => (
              <div
                key={statusConfig.key}
                className="flex items-center justify-between text-xs sm:text-sm"
              >
                <span className="flex items-center gap-2 text-slate-600">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: statusConfig.color }}
                  />
                  {statusConfig.label}
                </span>
                <span className="font-medium text-slate-900">
                  {members.filter((m) => m.status === statusConfig.key).length}
                  人
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">会员等级配置</h2>
            <p className="text-sm text-slate-500">
              配置不同等级的会员权益和价格
            </p>
          </div>
          <button
            onClick={() => {
              setEditingLevel(null);
              setShowLevelModal(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus size={16} />
            添加等级
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {levels.map((level, index) => {
            // 定义每个等级的配色方案
            const colorSchemes = [
              {
                // 普通会员 - 青绿色系
                gradient: "from-teal-400 to-teal-600",
                bg: "bg-teal-50",
                text: "text-teal-600",
                border: "border-teal-200",
                lightBg: "bg-teal-100",
                iconBg: "bg-gradient-to-br from-teal-400 to-teal-500",
                priceColor: "text-teal-700",
                memberBg: "bg-teal-50/80",
                hoverBorder: "hover:border-teal-300",
                shadow: "shadow-teal-100",
              },
              {
                // 高级会员 - 琥珀色系
                gradient: "from-amber-400 to-amber-600",
                bg: "bg-amber-50",
                text: "text-amber-600",
                border: "border-amber-200",
                lightBg: "bg-amber-100",
                iconBg: "bg-gradient-to-br from-amber-400 to-amber-500",
                priceColor: "text-amber-700",
                memberBg: "bg-amber-50/80",
                hoverBorder: "hover:border-amber-300",
                shadow: "shadow-amber-100",
              },
              {
                // 超级会员 - 紫粉色系
                gradient: "from-purple-400 to-pink-500",
                bg: "bg-purple-50",
                text: "text-purple-600",
                border: "border-purple-200",
                lightBg: "bg-purple-100",
                iconBg: "bg-gradient-to-br from-purple-400 to-pink-500",
                priceColor: "text-purple-700",
                memberBg: "bg-purple-50/80",
                hoverBorder: "hover:border-purple-300",
                shadow: "shadow-purple-100",
              },
            ];
            const colors = colorSchemes[index % colorSchemes.length];

            return (
              <div
                key={level.id}
                className={`group relative overflow-hidden rounded-2xl border ${colors.border} bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg ${colors.shadow} ${colors.hoverBorder}`}
              >
                {/* 顶部渐变装饰条 */}
                <div
                  className={`absolute left-0 top-0 h-1.5 w-full bg-gradient-to-r ${colors.gradient}`}
                />

                {/* 背景装饰 */}
                <div
                  className={`absolute -right-8 -top-8 h-24 w-24 rounded-full ${colors.bg} opacity-50 transition-transform group-hover:scale-150`}
                />

                {/* 头部 */}
                <div className="relative flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${colors.iconBg} text-white shadow-md`}
                    >
                      <Crown size={18} />
                    </div>
                    <div>
                      <h3 className={`text-base font-bold ${colors.text}`}>
                        {level.name}
                      </h3>
                      <span className="text-[10px] font-medium text-slate-400">
                        等级 {level.level}
                      </span>
                    </div>
                  </div>
                  <div className={`rounded-full ${colors.lightBg} px-2 py-0.5`}>
                    <span className={`text-[10px] font-bold ${colors.text}`}>
                      Lv.{level.level}
                    </span>
                  </div>
                </div>

                {/* 价格 */}
                <div className="relative mt-4 flex items-baseline gap-1">
                  <span className={`text-xs font-medium ${colors.text}`}>
                    ¥
                  </span>
                  <span className={`text-3xl font-black ${colors.priceColor}`}>
                    {level.price}
                  </span>
                  <span className="text-xs text-slate-400">
                    /{level.duration}天
                  </span>
                </div>

                {/* 权益列表 */}
                <div className="relative mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {level.privileges.map((privilege, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 text-xs text-slate-600"
                    >
                      <div
                        className={`flex h-4 w-4 items-center justify-center rounded-full ${colors.lightBg}`}
                      >
                        <CheckCircle size={10} className={colors.text} />
                      </div>
                      <span className="truncate">{privilege}</span>
                    </div>
                  ))}
                </div>

                {/* 会员人数 */}
                <div
                  className={`relative mt-4 flex items-center justify-between rounded-xl ${colors.memberBg} px-4 py-2.5`}
                >
                  <div className="flex items-center gap-2">
                    <Users size={14} className={colors.text} />
                    <span className="text-xs text-slate-500">会员人数</span>
                  </div>
                  <span className="text-base font-bold text-slate-900">
                    {level.memberCount}
                    <span className="ml-0.5 text-xs font-normal text-slate-400">
                      人
                    </span>
                  </span>
                </div>

                {/* 操作按钮 */}
                <div className="relative mt-4 space-y-2">
                  {/* 启用/禁用开关 */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-600">
                      状态
                    </span>
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        checked={level.isActive}
                        onChange={(e) =>
                          handleToggleLevelStatus(level.id, e.target.checked)
                        }
                        className="peer sr-only"
                      />
                      <div className="peer h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none"></div>
                      <span
                        className={`ml-2 text-xs font-medium ${level.isActive ? "text-emerald-600" : "text-slate-500"}`}
                      >
                        {level.isActive ? "启用" : "禁用"}
                      </span>
                    </label>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingLevel(level);
                        setShowLevelModal(true);
                      }}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border ${colors.border} ${colors.bg} px-4 py-2 text-xs font-semibold ${colors.text} transition-all hover:bg-white hover:shadow-sm`}
                    >
                      <Edit3 size={13} />
                      编辑
                    </button>
                    <button
                      onClick={() => handleDeleteLevel(level.id)}
                      className="flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-600 transition-all hover:bg-rose-100 hover:shadow-sm"
                    >
                      <X size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">会员列表</h2>
          <p className="text-sm text-slate-500">查看和管理所有会员信息</p>
        </div>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="搜索用户名/ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-md border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <button
              onClick={handleExportData}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download size={16} />
              导出数据
            </button>
            {selectedMembers.size > 0 && (
              <button
                onClick={() => setShowBatchModal(true)}
                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <Settings size={16} />
                批量操作 ({selectedMembers.size})
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-indigo-100 bg-indigo-50">
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={
                      selectedMembers.size === members.length &&
                      members.length > 0
                    }
                    onChange={handleSelectAll}
                    className="h-4 w-4 rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-indigo-700">
                  会员信息
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-indigo-700">
                  等级
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-indigo-700">
                  有效期
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-indigo-700">
                  状态
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-indigo-700">
                  累计消费
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-indigo-700">
                  自动续费
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-indigo-700">
                  操作
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-sm text-slate-500"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                      <span>加载中...</span>
                    </div>
                  </td>
                </tr>
              ) : members.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-sm text-slate-500"
                  >
                    暂无会员数据
                  </td>
                </tr>
              ) : (
                members.map((member) => (
                  <tr
                    key={member.id}
                    className="border-b border-slate-100 transition-all duration-200 hover:bg-indigo-50 hover:shadow-sm"
                  >
                    <td className="px-4 py-4">
                      <input
                        type="checkbox"
                        checked={selectedMembers.has(member.id)}
                        onChange={() => handleSelectMember(member.id)}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        {member.avatar ? (
                          <img
                            src={member.avatar}
                            alt={member.username}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                            {member.username.charAt(0)}
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-slate-900">
                            {member.username}
                          </p>
                          <p className="text-xs text-slate-500">
                            注册时间:{" "}
                            {new Date(member.userJoinedAt).toLocaleDateString(
                              "zh-CN",
                            )}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {member.status === "cancelled" ? (
                        <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                          已取消
                        </span>
                      ) : (
                        getLevelBadge(member.levelName)
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm text-slate-600">
                        <p>
                          {new Date(member.startDate).toLocaleDateString(
                            "zh-CN",
                          )}
                        </p>
                        <p className="text-slate-400">
                          至{" "}
                          {new Date(member.endDate).toLocaleDateString("zh-CN")}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {getStatusBadge(member.status)}
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-medium text-slate-900">
                        ¥{member.totalSpent}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      {member.autoRenew ? (
                        <span className="inline-flex items-center rounded-full bg-gradient-to-r from-emerald-100 to-green-100 px-3 py-1 text-xs font-medium text-emerald-700 shadow-sm">
                          <Check size={12} className="mr-1" />
                          已开启
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-gradient-to-r from-slate-100 to-gray-100 px-3 py-1 text-xs font-medium text-slate-700 shadow-sm">
                          <X size={12} className="mr-1" />
                          未开启
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedMember(member);
                            setShowDetailModal(true);
                          }}
                          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-400 transition-all duration-200 hover:bg-slate-100 hover:text-slate-600 hover:shadow-sm"
                          title="查看详情"
                        >
                          <MoreHorizontal size={18} />
                        </button>
                        {member.status !== "cancelled" && (
                          <>
                            <button
                              onClick={() => {
                                setRenewalMember(member);
                                setShowRenewModal(true);
                              }}
                              className="inline-flex items-center justify-center rounded-lg p-2 text-emerald-500 transition-all duration-200 hover:bg-emerald-50 hover:shadow-sm"
                              title="续费"
                            >
                              <CreditCard size={18} />
                            </button>
                            <button
                              onClick={() => {
                                setLevelChangeMember(member);
                                setShowLevelChangeModal(true);
                              }}
                              className="inline-flex items-center justify-center rounded-lg p-2 text-indigo-500 transition-all duration-200 hover:bg-indigo-50 hover:shadow-sm"
                              title="变更等级"
                            >
                              <Crown size={18} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500 sm:text-sm">
            共 {members.length} 条记录，第 {currentPage}/{totalPages} 页
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 sm:text-sm"
            >
              <ChevronLeft size={14} />
              上一页
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 sm:text-sm"
            >
              下一页
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {showLevelModal && (
        <LevelModal
          level={editingLevel}
          onClose={() => {
            setShowLevelModal(false);
            setEditingLevel(null);
          }}
          onSave={handleSaveLevel}
          privilegeDictionary={privilegeDictionary}
          isLoadingPrivileges={isLoadingPrivileges}
        />
      )}

      {showDetailModal && selectedMember && (
        <DetailModal
          member={selectedMember}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedMember(null);
          }}
          onChangeLevel={handleChangeLevel}
          onRenewMembership={handleRenewMembership}
          statusConfigs={statusConfigs}
          onCancelMember={handleCancelMember}
        />
      )}

      {showRenewModal && renewalMember && (
        <RenewModal
          member={renewalMember}
          onClose={() => {
            setShowRenewModal(false);
            setRenewalMember(null);
          }}
          onSubmit={handleSubmitRenewal}
        />
      )}

      {showLevelChangeModal && levelChangeMember && (
        <LevelChangeModal
          member={levelChangeMember}
          levels={levels}
          onClose={() => {
            setShowLevelChangeModal(false);
            setLevelChangeMember(null);
          }}
          onSubmit={handleSubmitLevelChange}
        />
      )}

      {showBatchModal && (
        <BatchModal
          selectedCount={selectedMembers.size}
          levels={levels}
          action={batchAction}
          setAction={setBatchAction}
          onClose={() => {
            setShowBatchModal(false);
            setSelectedMembers(new Set());
          }}
          onSubmit={handleBatchOperation}
        />
      )}

      {notification && (
        <div
          className={`z-9999 fixed bottom-4 right-4 flex items-center gap-3 rounded-lg px-4 py-3 shadow-lg ${
            notification.type === "success"
              ? "bg-emerald-500 text-white"
              : notification.type === "error"
                ? "bg-rose-500 text-white"
                : "bg-blue-500 text-white"
          }`}
          style={{ zIndex: 9999 }}
        >
          {notification.type === "success" && (
            <CheckCircle size={20} className="flex-shrink-0" />
          )}
          {notification.type === "error" && (
            <XCircle size={20} className="flex-shrink-0" />
          )}
          {notification.type === "info" && (
            <MoreHorizontal size={20} className="flex-shrink-0" />
          )}
          <span className="text-sm font-medium">{notification.message}</span>
        </div>
      )}

      {confirmDialog && (
        <ConfirmDialog
          isOpen={confirmDialog.isOpen}
          title={confirmDialog.title}
          message={confirmDialog.message}
          onConfirm={confirmDialog.onConfirm}
          onCancel={() => setConfirmDialog(null)}
          type={confirmDialog.type}
        />
      )}
    </div>
  );
}

function LevelModal({
  level,
  onClose,
  onSave,
  privilegeDictionary,
  isLoadingPrivileges,
}: {
  level: VipLevel | null;
  onClose: () => void;
  onSave: (data: Partial<VipLevel>) => void;
  privilegeDictionary: string[];
  isLoadingPrivileges: boolean;
}) {
  const [name, setName] = useState(level?.name || "");
  const [levelNum, setLevelNum] = useState(level?.level || 1);
  const [price, setPrice] = useState(level?.price || 0);
  const [duration, setDuration] = useState(level?.duration || 30);
  const [privileges, setPrivileges] = useState<string[]>(
    level?.privileges || [],
  );
  const [newPrivilege, setNewPrivilege] = useState("");

  const handleAddPrivilege = () => {
    if (newPrivilege.trim()) {
      setPrivileges([...privileges, newPrivilege.trim()]);
      setNewPrivilege("");
    }
  };

  const handleAddFromDictionary = (privilege: string) => {
    if (!privileges.includes(privilege)) {
      setPrivileges([...privileges, privilege]);
    }
  };

  const handleRemovePrivilege = (index: number) => {
    setPrivileges(privileges.filter((_, i) => i !== index));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-purple-50 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 shadow-lg shadow-indigo-200">
              <Crown size={20} className="text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">
                {level ? "编辑等级" : "添加等级"}
              </h3>
              <p className="text-xs text-slate-500">配置会员等级信息</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                等级名称 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="请输入等级名称"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  等级序号 <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={levelNum}
                  onChange={(e) => setLevelNum(parseInt(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  min={1}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  价格（元） <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(parseFloat(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  min={0}
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                有效期（天） <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                min={1}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                会员权益
              </label>

              {isLoadingPrivileges ? (
                <div className="mb-3 flex items-center gap-2 text-sm text-slate-500">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                  <span>加载权益字典中...</span>
                </div>
              ) : privilegeDictionary.length > 0 ? (
                <div className="mb-3">
                  <p className="mb-2 text-xs text-slate-500">
                    从权益字典选择：
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {privilegeDictionary.map((privilege, index) => {
                      const isSelected = privileges.includes(privilege);
                      return (
                        <button
                          key={index}
                          onClick={() => handleAddFromDictionary(privilege)}
                          disabled={isSelected}
                          className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                            isSelected
                              ? "cursor-not-allowed bg-slate-100 text-slate-400"
                              : "cursor-pointer bg-green-50 text-green-700 hover:bg-green-100"
                          }`}
                        >
                          {privilege}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="mb-3 text-sm text-slate-500">
                  权益字典为空，请先在权限配置页面添加会员权益
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newPrivilege}
                  onChange={(e) => setNewPrivilege(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="或输入自定义权益名称"
                  onKeyPress={(e) => e.key === "Enter" && handleAddPrivilege()}
                />
                <button
                  onClick={handleAddPrivilege}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  添加
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {privileges.map((privilege, index) => (
                  <span
                    key={index}
                    className="flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
                  >
                    {privilege}
                    <button
                      onClick={() => handleRemovePrivilege(index)}
                      className="hover:text-indigo-900"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-100 bg-slate-50 p-4">
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              取消
            </button>
            <button
              onClick={() =>
                onSave({ name, level: levelNum, price, duration, privileges })
              }
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              保存
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailModal({
  member,
  onClose,
  onChangeLevel,
  onRenewMembership,
  statusConfigs,
  onCancelMember,
}: {
  member: VipMember;
  onClose: () => void;
  onChangeLevel: (member: VipMember) => void;
  onRenewMembership: (member: VipMember) => void;
  statusConfigs: {
    key: string;
    label: string;
    color: string;
    description?: string;
  }[];
  onCancelMember?: (member: VipMember) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-purple-50 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 shadow-lg shadow-indigo-200">
              <Users size={20} className="text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">会员详情</h3>
              <p className="text-xs text-slate-500">查看会员详细信息</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              {member.avatar ? (
                <img
                  src={member.avatar}
                  alt={member.username}
                  className="h-16 w-16 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-2xl font-bold text-indigo-600">
                  {member.username.charAt(0)}
                </div>
              )}
              <div>
                <h4 className="text-lg font-bold text-slate-900">
                  {member.username}
                </h4>
                <p className="text-sm text-slate-500">
                  注册时间:{" "}
                  {new Date(member.userJoinedAt).toLocaleString("zh-CN")}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 rounded-lg bg-slate-50 p-4">
              <div>
                <p className="text-xs text-slate-500">会员等级</p>
                <p className="mt-1 font-medium text-slate-900">
                  {member.status === "cancelled" ? "已取消" : member.levelName}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">累计消费</p>
                <p className="mt-1 font-medium text-slate-900">
                  ¥{member.totalSpent}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">会员状态</p>
                <p className="mt-1 font-medium text-slate-900">
                  {statusConfigs.find((s) => s.key === member.status)?.label ||
                    member.status}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">开始日期</p>
                <p className="mt-1 font-medium text-slate-900">
                  {new Date(member.startDate).toLocaleString("zh-CN")}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">到期日期</p>
                <p className="mt-1 font-medium text-slate-900">
                  {new Date(member.endDate).toLocaleString("zh-CN")}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">自动续费</p>
                <p className="mt-1 font-medium text-slate-900">
                  {member.autoRenew ? "已开启" : "未开启"}
                </p>
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">
                会员权益
              </p>
              <div className="flex flex-wrap gap-2">
                {member.status !== "cancelled" &&
                  member.privileges.map((privilege, index) => (
                    <span
                      key={index}
                      className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
                    >
                      {privilege}
                    </span>
                  ))}
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-100 bg-slate-50 p-4">
          <div className="flex justify-end gap-3">
            {member.status !== "cancelled" && (
              <button
                onClick={() => onCancelMember?.(member)}
                className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100"
              >
                取消会员
              </button>
            )}
            <button
              onClick={onClose}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function RenewModal({
  member,
  onClose,
  onSubmit,
}: {
  member: VipMember;
  onClose: () => void;
  onSubmit: (duration: number, autoRenew: boolean) => void;
}) {
  const [duration, setDuration] = useState(30);
  const [autoRenew, setAutoRenew] = useState(member.autoRenew);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-purple-50 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 shadow-lg shadow-indigo-200">
              <Calendar size={20} className="text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">会员续费</h3>
              <p className="text-xs text-slate-500">为会员延长有效期</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">
                会员信息
              </p>
              <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-3">
                {member.avatar ? (
                  <img
                    src={member.avatar}
                    alt={member.username}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                    {member.username.charAt(0)}
                  </div>
                )}
                <div>
                  <p className="font-medium text-slate-900">
                    {member.username}
                  </p>
                  <p className="text-xs text-slate-500">{member.levelName}</p>
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                续费时长（天） <span className="text-red-500">*</span>
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value={7}>7天</option>
                <option value={30}>30天</option>
                <option value={90}>90天</option>
                <option value={180}>180天</option>
                <option value={365}>365天</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={autoRenew}
                onChange={(e) => setAutoRenew(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <label className="text-sm text-slate-700">自动续费</label>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-100 bg-slate-50 p-4">
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              取消
            </button>
            <button
              onClick={() => onSubmit(duration, autoRenew)}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              确认续费
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function LevelChangeModal({
  member,
  levels,
  onClose,
  onSubmit,
}: {
  member: VipMember;
  levels: VipLevel[];
  onClose: () => void;
  onSubmit: (levelId: number) => void;
}) {
  const [selectedLevelId, setSelectedLevelId] = useState(member.level);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-purple-50 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 shadow-lg shadow-indigo-200">
              <Crown size={20} className="text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">变更会员等级</h3>
              <p className="text-xs text-slate-500">为会员选择新的等级</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">
                会员信息
              </p>
              <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-3">
                {member.avatar ? (
                  <img
                    src={member.avatar}
                    alt={member.username}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                    {member.username.charAt(0)}
                  </div>
                )}
                <div>
                  <p className="font-medium text-slate-900">
                    {member.username}
                  </p>
                  <p className="text-xs text-slate-500">
                    当前等级：{member.levelName}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                选择新等级 <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedLevelId}
                onChange={(e) => setSelectedLevelId(parseInt(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {levels.map((level) => (
                  <option key={level.id} value={level.id}>
                    {level.name} (¥{level.price}/{level.duration}天)
                  </option>
                ))}
              </select>
            </div>

            {selectedLevelId && (
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="mb-2 text-sm font-medium text-slate-700">
                  等级权益
                </p>
                <div className="flex flex-wrap gap-2">
                  {levels
                    .find((level) => level.id === selectedLevelId)
                    ?.privileges.map((privilege, index) => (
                      <span
                        key={index}
                        className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
                      >
                        {privilege}
                      </span>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-100 bg-slate-50 p-4">
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              取消
            </button>
            <button
              onClick={() => onSubmit(selectedLevelId)}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              确认变更
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface BatchModalProps {
  selectedCount: number;
  levels: VipLevel[];
  action: "renew" | "changeLevel" | "toggleAutoRenew";
  setAction: (action: "renew" | "changeLevel" | "toggleAutoRenew") => void;
  onClose: () => void;
  onSubmit: (data: {
    duration?: number;
    levelId?: number;
    autoRenew?: boolean;
  }) => void;
}

function BatchModal({
  selectedCount,
  levels,
  action,
  setAction,
  onClose,
  onSubmit,
}: BatchModalProps) {
  const [renewDuration, setRenewDuration] = useState(30);
  const [targetLevelId, setTargetLevelId] = useState(levels[0]?.id || 1);

  const handleSubmit = () => {
    if (action === "renew") {
      onSubmit({ duration: renewDuration });
    } else if (action === "changeLevel") {
      onSubmit({ levelId: targetLevelId });
    } else {
      onSubmit({ autoRenew: true });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-purple-50 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 shadow-lg shadow-indigo-200">
              <Settings size={20} className="text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">批量操作</h3>
              <p className="text-xs text-slate-500">
                已选择 {selectedCount} 个会员
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                操作类型 <span className="text-red-500">*</span>
              </label>
              <select
                value={action}
                onChange={(e) => setAction(e.target.value as any)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="renew">批量续费</option>
                <option value="changeLevel">批量变更等级</option>
                <option value="toggleAutoRenew">批量开启自动续费</option>
              </select>
            </div>

            {action === "renew" && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  续费时长（天） <span className="text-red-500">*</span>
                </label>
                <select
                  value={renewDuration}
                  onChange={(e) => setRenewDuration(parseInt(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value={7}>7天</option>
                  <option value={30}>30天</option>
                  <option value={90}>90天</option>
                  <option value={180}>180天</option>
                  <option value={365}>365天</option>
                </select>
              </div>
            )}

            {action === "changeLevel" && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  目标等级 <span className="text-red-500">*</span>
                </label>
                <select
                  value={targetLevelId}
                  onChange={(e) => setTargetLevelId(parseInt(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  {levels.map((level) => (
                    <option key={level.id} value={level.id}>
                      {level.name} (¥{level.price}/{level.duration}天)
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm text-amber-800">
                <strong>提示：</strong>
                此操作将影响所有选中的会员，请确认操作无误后再提交。
              </p>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-100 bg-slate-50 p-4">
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              取消
            </button>
            <button
              onClick={handleSubmit}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              确认操作
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
