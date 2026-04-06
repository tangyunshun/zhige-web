"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Shield,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileText,
  Calendar,
  ChevronDown,
  ChevronUp,
  Loader2,
  Info,
  X,
  Star,
  PenTool,
  Lock,
  Unlock,
  TrendingUp,
  Award,
  Zap,
  RefreshCw,
  Filter,
  Search,
  ChevronRight,
} from "lucide-react";
import {
  permissionModules,
  isBasicPermission,
  isCreatorPermission,
} from "@/config/permission-modules";
import {
  DURATION_OPTIONS,
  getDurationLabel,
  getPermissionRequests,
  submitBatchPermissionRequest,
  cancelPermissionRequest,
} from "@/hooks/usePermission";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";

interface PermissionRequest {
  id: string;
  permissionId: string;
  permissionName: string;
  moduleName: string;
  reason: string;
  duration: string;
  durationLabel?: string;
  status:
    | "pending"
    | "approved"
    | "rejected"
    | "cancelled"
    | "expired"
    | "revoked";
  createdAt: string;
  reviewedAt?: string;
  reviewNote?: string;
  reviewedBy?: string;
  expiresAt?: string;
}

interface UserPermission {
  id: string;
  name: string;
  module: string;
  isTemporary: boolean;
  expiresAt: Date | null;
  grantedAt: Date | null;
  effectiveAt: Date | null;
  isRecurring: boolean;
  recurrenceRule: string | null;
}

interface SelectedPermission {
  permissionId: string;
  permissionName: string;
  moduleName: string;
  reason: string;
  duration: string;
}

export default function PermissionsPage() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "apply" | "history" | "myPermissions"
  >("overview");
  const [requests, setRequests] = useState<PermissionRequest[]>([]);
  const [userPermissions, setUserPermissions] = useState<string[]>([]);
  const [userPermissionsDetail, setUserPermissionsDetail] = useState<
    UserPermission[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [selectedPermissions, setSelectedPermissions] = useState<
    SelectedPermission[]
  >([]);
  const [expandedModules, setExpandedModules] = useState<string[]>([]);
  const [commonReason, setCommonReason] = useState("");
  const [commonDuration, setCommonDuration] = useState("1_month");
  const [showBatchForm, setShowBatchForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<
    "all" | "basic" | "creator" | "special"
  >("all");

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      setError(null);

      const permissionsRes = await fetch("/api/user/permissions");
      if (permissionsRes.ok) {
        const permissionsData = await permissionsRes.json();
        const permissions = permissionsData.permissions || [];
        setUserPermissions(permissions.map((p: UserPermission) => p.id));
        setUserPermissionsDetail(permissions);
      }

      const requestsData = await getPermissionRequests();
      if (requestsData.success && requestsData.requests) {
        setRequests(requestsData.requests);
      }
    } catch (err) {
      setError("加载数据失败，请刷新页面重试");
      console.error("加载用户数据失败:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleModule = (moduleId: string) => {
    setExpandedModules((prev) =>
      prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId],
    );
  };

  const isPermissionSelected = (permissionId: string) => {
    return selectedPermissions.some((p) => p.permissionId === permissionId);
  };

  const hasPermission = (permissionId: string) => {
    if (isBasicPermission(permissionId)) return true;
    if (isCreatorPermission(permissionId))
      return userPermissions.includes(permissionId);
    return userPermissions.includes(permissionId);
  };

  const isPending = (permissionId: string) => {
    return requests.some(
      (r) => r.permissionId === permissionId && r.status === "pending",
    );
  };

  const togglePermission = (
    permissionId: string,
    permissionName: string,
    moduleName: string,
    isBasic: boolean,
  ) => {
    if (isBasic) return;

    if (isPermissionSelected(permissionId)) {
      setSelectedPermissions((prev) =>
        prev.filter((p) => p.permissionId !== permissionId),
      );
    } else {
      setSelectedPermissions((prev) => [
        ...prev,
        {
          permissionId,
          permissionName,
          moduleName,
          reason: "",
          duration: commonDuration,
        },
      ]);
    }
  };

  const updatePermissionReason = (permissionId: string, reason: string) => {
    setSelectedPermissions((prev) =>
      prev.map((p) => (p.permissionId === permissionId ? { ...p, reason } : p)),
    );
  };

  const updatePermissionDuration = (permissionId: string, duration: string) => {
    setSelectedPermissions((prev) =>
      prev.map((p) =>
        p.permissionId === permissionId ? { ...p, duration } : p,
      ),
    );
  };

  const applyCommonSettings = () => {
    if (!commonReason.trim()) {
      setError("请先填写统一申请理由");
      return;
    }
    setSelectedPermissions((prev) =>
      prev.map((p) => ({
        ...p,
        reason: commonReason,
        duration: commonDuration,
      })),
    );
    setSuccess("已应用到所有选中的权限");
    setTimeout(() => setSuccess(null), 2000);
  };

  const handleSubmitBatch = async () => {
    const invalidPermissions = selectedPermissions.filter(
      (p) => !p.reason.trim() || p.reason.trim().length < 10,
    );
    if (invalidPermissions.length > 0) {
      setError(
        `有 ${invalidPermissions.length} 个权限的申请理由不完整（至少10个字符）`,
      );
      return;
    }

    setSubmitting(true);
    setError(null);

    const result = await submitBatchPermissionRequest(
      selectedPermissions.map((p) => ({
        permissionId: p.permissionId,
        permissionName: p.permissionName,
        reason: p.reason,
        duration: p.duration as any,
      })),
    );

    if (result.success) {
      setSuccess(
        result.requestIds
          ? `申请已提交，共 ${result.requestIds.length} 项`
          : "申请提交成功",
      );
      setSelectedPermissions([]);
      setShowBatchForm(false);
      setCommonReason("");
      await loadUserData();
    } else {
      setError(result.error || "申请提交失败");
    }

    setSubmitting(false);
  };

  const handleCancel = async (requestId: string) => {
    setCancellingId(requestId);
    const result = await cancelPermissionRequest(requestId);

    if (result.success) {
      setSuccess("申请已撤销");
      await loadUserData();
    } else {
      setError(result.error || "撤销失败");
    }

    setCancellingId(null);
  };

  const getStatusDisplay = (status: string) => {
    const statusMap: Record<
      string,
      { label: string; color: string; icon: React.ReactNode }
    > = {
      pending: {
        label: "审核中",
        color: "bg-amber-100 text-amber-700",
        icon: <Clock size={14} />,
      },
      approved: {
        label: "已通过",
        color: "bg-emerald-100 text-emerald-700",
        icon: <CheckCircle size={14} />,
      },
      rejected: {
        label: "已驳回",
        color: "bg-rose-100 text-rose-700",
        icon: <XCircle size={14} />,
      },
      cancelled: {
        label: "已撤销",
        color: "bg-slate-100 text-slate-700",
        icon: <X size={14} />,
      },
      expired: {
        label: "已过期",
        color: "bg-gray-100 text-gray-700",
        icon: <AlertCircle size={14} />,
      },
    };
    return (
      statusMap[status] || { label: status, color: "bg-slate-100", icon: null }
    );
  };

  const permissionStats = useMemo(() => {
    let basicCount = 0;
    let creatorCount = 0;
    let specialCount = 0;
    let userBasicCount = 0;
    let userCreatorCount = 0;
    let userSpecialCount = 0;

    permissionModules.forEach((module) => {
      module.permissions.forEach((perm) => {
        if (perm.isBasic) {
          basicCount++;
          userBasicCount++;
        } else if (perm.isCreator) {
          creatorCount++;
          if (userPermissions.includes(perm.id)) userCreatorCount++;
        } else {
          specialCount++;
          if (userPermissions.includes(perm.id)) userSpecialCount++;
        }
      });
    });

    const pendingCount = requests.filter((r) => r.status === "pending").length;
    const approvedCount = requests.filter(
      (r) => r.status === "approved",
    ).length;

    return {
      basicCount,
      creatorCount,
      specialCount,
      userBasicCount,
      userCreatorCount,
      userSpecialCount,
      totalGranted: userBasicCount + userCreatorCount + userSpecialCount,
      pendingCount,
      approvedCount,
      totalPermissions: basicCount + creatorCount + specialCount,
    };
  }, [userPermissions, requests]);

  const userPermissionList = useMemo(() => {
    const list: {
      module: string;
      name: string;
      desc: string;
      type: string;
      id: string;
      isTemporary: boolean;
      expiresAt: Date | null;
      grantedAt: Date | null;
      effectiveAt: Date | null;
      isRecurring: boolean;
      recurrenceRule: string | null;
    }[] = [];

    const permissionDetailMap = new Map(
      userPermissionsDetail.map((p) => [p.id, p]),
    );

    permissionModules.forEach((module) => {
      module.permissions.forEach((perm) => {
        if (hasPermission(perm.id)) {
          const detail = permissionDetailMap.get(perm.id);
          list.push({
            module: module.name,
            name: perm.name,
            desc: perm.desc || "",
            type: perm.isBasic
              ? "basic"
              : perm.isCreator
                ? "creator"
                : "special",
            id: perm.id,
            isTemporary: detail?.isTemporary || false,
            expiresAt: detail?.expiresAt || null,
            grantedAt: detail?.grantedAt || null,
            effectiveAt: detail?.effectiveAt || null,
            isRecurring: detail?.isRecurring || false,
            recurrenceRule: detail?.recurrenceRule || null,
          });
        }
      });
    });
    return list;
  }, [userPermissions, userPermissionsDetail]);

  const filteredModules = useMemo(() => {
    return permissionModules.filter((module) => {
      const isAdminModule = [
        "user",
        "content",
        "finance",
        "operation",
        "report",
        "system",
      ].includes(module.id);
      if (isAdminModule) return false;

      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const hasMatch =
          module.name.toLowerCase().includes(query) ||
          module.permissions.some(
            (p) =>
              p.name.toLowerCase().includes(query) ||
              (p.desc || "").toLowerCase().includes(query),
          );
        if (!hasMatch) return false;
      }

      if (filterType !== "all") {
        const hasType = module.permissions.some((p) => {
          if (filterType === "basic") return p.isBasic;
          if (filterType === "creator") return p.isCreator && !p.isBasic;
          if (filterType === "special") return !p.isBasic && !p.isCreator;
          return true;
        });
        if (!hasType) return false;
      }

      return true;
    });
  }, [searchQuery, filterType]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up space-y-4">
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-5 text-white shadow-lg">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIwOS0xLjc5MS00LTQtNHMtNCAxLjc5MS00IDQgMS43OTEgNCA0IDQgNC0xLjc5MSA0LTR6bTAtMTRjMC0yLjIwOS0xLjc5MS00LTQtNHMtNCAxLjc5MS00IDQgMS43OTEgNCA0IDQgNC0xLjc5MSA0LTR6bTE0IDE0YzAtMi4yMDktMS43OTEtNC00LTRzLTQgMS43OTEtNCA0IDEuNzkxIDQgNCA0IDQtMS43OTEgNC00em0wLTE0YzAtMi4yMDktMS43OTEtNC00LTRzLTQgMS43OTEtNCA0IDEuNzkxIDQgNCA0IDQtMS43OTEgNC00em0tMjggMTRjMC0yLjIwOS0xLjc5MS00LTQtNHMtNCAxLjc5MS00IDQgMS43OTEgNCA0IDQgNC0xLjc5MSA0LTR6bTAtMTRjMC0yLjIwOS0xLjc5MS00LTQtNHMtNCAxLjc5MS00IDQgMS43OTEgNCA0IDQgNC0xLjc5MSA0LTR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="flex items-center gap-2 text-xl font-bold">
                <Shield size={24} /> 权限管理中心
              </h1>
              <p className="mt-1 text-sm text-white/80">
                管理您的功能权限，申请特殊权限解锁更多功能
              </p>
            </div>
            <button
              onClick={loadUserData}
              className="flex items-center gap-1.5 rounded-lg bg-white/20 px-3 py-1.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/30"
            >
              <RefreshCw size={14} />
              刷新
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg bg-white/15 p-3 backdrop-blur-sm">
              <div className="flex items-center gap-2">
                <Star size={16} className="text-yellow-300" />
                <span className="text-xs text-white/70">基础权限</span>
              </div>
              <p className="mt-1 text-xl font-bold">
                {permissionStats.basicCount}
              </p>
            </div>
            <div className="rounded-lg bg-white/15 p-3 backdrop-blur-sm">
              <div className="flex items-center gap-2">
                <PenTool size={16} className="text-blue-300" />
                <span className="text-xs text-white/70">创作者权限</span>
              </div>
              <p className="mt-1 text-xl font-bold">
                {permissionStats.creatorCount}
              </p>
            </div>
            <div className="rounded-lg bg-white/15 p-3 backdrop-blur-sm">
              <div className="flex items-center gap-2">
                <Shield size={16} className="text-purple-300" />
                <span className="text-xs text-white/70">特殊权限</span>
              </div>
              <p className="mt-1 text-xl font-bold">
                {permissionStats.specialCount}
              </p>
            </div>
            <div className="rounded-lg bg-white/15 p-3 backdrop-blur-sm">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-amber-300" />
                <span className="text-xs text-white/70">审核中</span>
              </div>
              <p className="mt-1 text-xl font-bold">
                {permissionStats.pendingCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
              <Unlock size={20} />
            </div>
            <div>
              <p className="text-sm text-slate-500">已获得权限</p>
              <p className="text-xl font-bold text-slate-800">
                {permissionStats.totalGranted}
              </p>
            </div>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all"
              style={{
                width: `${(permissionStats.totalGranted / permissionStats.totalPermissions) * 100}%`,
              }}
            ></div>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            占总权限{" "}
            {(
              (permissionStats.totalGranted /
                permissionStats.totalPermissions) *
              100
            ).toFixed(1)}
            %
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
              <Clock size={20} />
            </div>
            <div>
              <p className="text-sm text-slate-500">待审核申请</p>
              <p className="text-xl font-bold text-slate-800">
                {permissionStats.pendingCount}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {permissionStats.pendingCount > 0
              ? "您有申请正在审核中，请耐心等待"
              : "暂无待审核的申请"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
              <TrendingUp size={20} />
            </div>
            <div>
              <p className="text-sm text-slate-500">已通过申请</p>
              <p className="text-xl font-bold text-slate-800">
                {permissionStats.approvedCount}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {permissionStats.approvedCount > 0
              ? "累计成功申请权限数"
              : "暂无已通过的申请"}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50 to-purple-50 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
            <Info size={16} />
          </div>
          <div className="flex-1 text-sm">
            <p className="font-medium text-indigo-700">权限体系说明</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              <div className="flex items-start gap-2 rounded-lg bg-white/60 p-2">
                <Star size={14} className="mt-0.5 shrink-0 text-emerald-500" />
                <div>
                  <span className="font-medium text-slate-700">基础权限</span>
                  <p className="text-xs text-slate-500">
                    注册用户自动拥有，无需申请
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2 rounded-lg bg-white/60 p-2">
                <PenTool size={14} className="mt-0.5 shrink-0 text-blue-500" />
                <div>
                  <span className="font-medium text-slate-700">创作者权限</span>
                  <p className="text-xs text-slate-500">创作者角色自动拥有</p>
                </div>
              </div>
              <div className="flex items-start gap-2 rounded-lg bg-white/60 p-2">
                <Shield size={14} className="mt-0.5 shrink-0 text-purple-500" />
                <div>
                  <span className="font-medium text-slate-700">特殊权限</span>
                  <p className="text-xs text-slate-500">需申请并经管理员审核</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600">
          <AlertCircle size={16} />
          {error}
          <button onClick={() => setError(null)} className="ml-auto">
            <X size={14} />
          </button>
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-600">
          <CheckCircle size={16} />
          {success}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex overflow-x-auto border-b border-slate-100">
          <button
            onClick={() => setActiveTab("overview")}
            className={`flex items-center gap-2 whitespace-nowrap px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === "overview"
                ? "border-b-2 border-indigo-500 text-indigo-600"
                : "text-slate-600 hover:text-slate-800"
            }`}
          >
            <Zap size={16} />
            权限概览
          </button>
          <button
            onClick={() => setActiveTab("apply")}
            className={`flex items-center gap-2 whitespace-nowrap px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === "apply"
                ? "border-b-2 border-indigo-500 text-indigo-600"
                : "text-slate-600 hover:text-slate-800"
            }`}
          >
            <Shield size={16} />
            申请权限
            {selectedPermissions.length > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500 text-xs text-white">
                {selectedPermissions.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("myPermissions")}
            className={`flex items-center gap-2 whitespace-nowrap px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === "myPermissions"
                ? "border-b-2 border-indigo-500 text-indigo-600"
                : "text-slate-600 hover:text-slate-800"
            }`}
          >
            <Unlock size={16} />
            我的权限
            <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">
              {permissionStats.totalGranted}
            </span>
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`flex items-center gap-2 whitespace-nowrap px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === "history"
                ? "border-b-2 border-indigo-500 text-indigo-600"
                : "text-slate-600 hover:text-slate-800"
            }`}
          >
            <FileText size={16} />
            申请历史
            {requests.length > 0 && (
              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">
                {requests.length}
              </span>
            )}
          </button>
        </div>

        <div className="p-4">
          {activeTab === "overview" && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {permissionModules
                  .filter(
                    (m) =>
                      ![
                        "user",
                        "content",
                        "finance",
                        "operation",
                        "report",
                        "system",
                      ].includes(m.id),
                  )
                  .slice(0, 6)
                  .map((module) => {
                    const grantedCount = module.permissions.filter((p) =>
                      hasPermission(p.id),
                    ).length;
                    const totalCount = module.permissions.length;
                    const percentage = (grantedCount / totalCount) * 100;

                    return (
                      <div
                        key={module.id}
                        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:shadow-md"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                            {module.icon && <module.icon size={20} />}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-medium text-slate-800">
                              {module.name}
                            </h3>
                            <p className="text-xs text-slate-500">
                              {grantedCount}/{totalCount} 权限已获得
                            </p>
                          </div>
                        </div>
                        <div className="mt-3">
                          <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full transition-all ${
                                percentage === 100
                                  ? "bg-emerald-400"
                                  : percentage >= 50
                                    ? "bg-indigo-400"
                                    : "bg-amber-400"
                              }`}
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {module.permissions.slice(0, 3).map((perm) => (
                            <span
                              key={perm.id}
                              className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                                hasPermission(perm.id)
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {perm.name}
                            </span>
                          ))}
                          {module.permissions.length > 3 && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                              +{module.permissions.length - 3}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                    <Award size={20} />
                  </div>
                  <div>
                    <h3 className="font-medium text-amber-800">解锁更多功能</h3>
                    <p className="text-sm text-amber-600">
                      您还有{" "}
                      {permissionStats.specialCount -
                        permissionStats.userSpecialCount}{" "}
                      个特殊权限可以申请
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("apply")}
                    className="ml-auto flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-amber-600"
                  >
                    立即申请
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "apply" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-[200px] flex-1">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="搜索权限名称或描述..."
                    className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Filter size={14} className="text-slate-400" />
                  <select
                    value={filterType}
                    onChange={(e) =>
                      setFilterType(e.target.value as typeof filterType)
                    }
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="all">全部类型</option>
                    <option value="basic">基础权限</option>
                    <option value="creator">创作者权限</option>
                    <option value="special">特殊权限</option>
                  </select>
                </div>
              </div>

              {selectedPermissions.length > 0 && (
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-medium text-slate-800">
                      已选择 {selectedPermissions.length} 个权限待申请
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedPermissions([])}
                        className="text-xs text-slate-500 hover:text-slate-700"
                      >
                        清空选择
                      </button>
                      <button
                        onClick={() => setShowBatchForm(!showBatchForm)}
                        className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        {showBatchForm ? "收起表单" : "填写申请信息"}
                      </button>
                    </div>
                  </div>

                  {showBatchForm && (
                    <div className="space-y-4">
                      <div className="rounded-lg bg-white p-4">
                        <h4 className="mb-3 text-sm font-medium text-slate-700">
                          统一设置（可选）
                        </h4>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="mb-1 flex items-center gap-1 text-xs text-slate-600">
                              申请理由
                              <span className="text-red-500">*</span>
                            </label>
                            <textarea
                              value={commonReason}
                              onChange={(e) => setCommonReason(e.target.value)}
                              placeholder="填写统一理由，应用到所有选中的权限"
                              className="h-20 w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="mb-1 flex items-center gap-1 text-xs text-slate-600">
                              使用时长
                              <span className="text-red-500">*</span>
                            </label>
                            <select
                              value={commonDuration}
                              onChange={(e) =>
                                setCommonDuration(e.target.value)
                              }
                              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                            >
                              {DURATION_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={applyCommonSettings}
                              className="mt-2 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                            >
                              应用到所有权限
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="max-h-60 space-y-2 overflow-y-auto">
                        {selectedPermissions.map((p) => (
                          <div
                            key={p.permissionId}
                            className="rounded-lg bg-white p-3"
                          >
                            <div className="mb-2 flex items-center justify-between">
                              <span className="font-medium text-slate-800">
                                {p.moduleName} - {p.permissionName}
                              </span>
                              <button
                                onClick={() =>
                                  togglePermission(
                                    p.permissionId,
                                    p.permissionName,
                                    p.moduleName,
                                    false,
                                  )
                                }
                                className="text-rose-500 hover:text-rose-600"
                              >
                                <X size={16} />
                              </button>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                              <input
                                type="text"
                                value={p.reason}
                                onChange={(e) =>
                                  updatePermissionReason(
                                    p.permissionId,
                                    e.target.value,
                                  )
                                }
                                placeholder="申请理由（至少10个字符）"
                                className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                              />
                              <select
                                value={p.duration}
                                onChange={(e) =>
                                  updatePermissionDuration(
                                    p.permissionId,
                                    e.target.value,
                                  )
                                }
                                className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                              >
                                {DURATION_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={handleSubmitBatch}
                        disabled={submitting}
                        className="w-full rounded-lg bg-indigo-500 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-600 disabled:opacity-50"
                      >
                        {submitting ? (
                          <span className="flex items-center justify-center gap-2">
                            <Loader2 size={16} className="animate-spin" />
                            提交中...
                          </span>
                        ) : (
                          `提交 ${selectedPermissions.length} 个权限申请`
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-3">
                {filteredModules.length === 0 ? (
                  <div className="py-12 text-center">
                    <Search size={48} className="mx-auto text-slate-300" />
                    <p className="mt-3 text-sm text-slate-500">
                      未找到匹配的权限
                    </p>
                  </div>
                ) : (
                  filteredModules.map((module) => (
                    <div
                      key={module.id}
                      className="rounded-xl border border-slate-200 bg-white shadow-sm"
                    >
                      <button
                        onClick={() => toggleModule(module.id)}
                        className="flex w-full items-center justify-between p-4"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                            {module.icon && <module.icon size={20} />}
                          </div>
                          <div className="text-left">
                            <h3 className="font-medium text-slate-800">
                              {module.name}
                            </h3>
                            <p className="text-xs text-slate-500">
                              {
                                module.permissions.filter((p) => p.isBasic)
                                  .length
                              }{" "}
                              基础 ·{" "}
                              {
                                module.permissions.filter(
                                  (p) => p.isCreator && !p.isBasic,
                                ).length
                              }{" "}
                              创作者 ·{" "}
                              {
                                module.permissions.filter(
                                  (p) => !p.isBasic && !p.isCreator,
                                ).length
                              }{" "}
                              特殊
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-400">
                            {
                              module.permissions.filter((p) =>
                                hasPermission(p.id),
                              ).length
                            }
                            /{module.permissions.length}
                          </span>
                          {expandedModules.includes(module.id) ? (
                            <ChevronUp size={20} className="text-slate-400" />
                          ) : (
                            <ChevronDown size={20} className="text-slate-400" />
                          )}
                        </div>
                      </button>

                      {expandedModules.includes(module.id) && (
                        <div className="border-t border-slate-100 p-4">
                          <div className="grid gap-3 sm:grid-cols-2">
                            {module.permissions.map((permission) => {
                              const has = hasPermission(permission.id);
                              const pending = isPending(permission.id);
                              const selected = isPermissionSelected(
                                permission.id,
                              );

                              return (
                                <div
                                  key={permission.id}
                                  onClick={() =>
                                    !has &&
                                    !pending &&
                                    togglePermission(
                                      permission.id,
                                      permission.name,
                                      module.name,
                                      permission.isBasic || false,
                                    )
                                  }
                                  className={`rounded-lg border p-3 transition-all ${
                                    has && permission.isBasic
                                      ? "cursor-default border-emerald-200 bg-emerald-50/50"
                                      : has && permission.isCreator
                                        ? "cursor-default border-blue-200 bg-blue-50/50"
                                        : has
                                          ? "cursor-default border-emerald-200 bg-emerald-50/50"
                                          : pending
                                            ? "cursor-not-allowed border-amber-200 bg-amber-50/50"
                                            : selected
                                              ? "cursor-pointer border-indigo-500 bg-indigo-50"
                                              : "cursor-pointer border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30"
                                  }`}
                                >
                                  <div className="flex items-start gap-3">
                                    <div
                                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                                        has
                                          ? "border-emerald-500 bg-emerald-500"
                                          : pending
                                            ? "border-amber-500 bg-amber-500"
                                            : selected
                                              ? "border-indigo-500 bg-indigo-500"
                                              : "border-slate-300"
                                      }`}
                                    >
                                      {(has || pending || selected) && (
                                        <CheckCircle
                                          size={12}
                                          className="text-white"
                                        />
                                      )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <p className="font-medium text-slate-800">
                                          {permission.name}
                                        </p>
                                        {permission.isBasic && (
                                          <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">
                                            <Star size={10} />
                                            基础
                                          </span>
                                        )}
                                        {permission.isCreator &&
                                          !permission.isBasic && (
                                            <span className="inline-flex items-center gap-0.5 rounded-full bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-700">
                                              <PenTool size={10} />
                                              创作者
                                            </span>
                                          )}
                                      </div>
                                      <p className="text-xs text-slate-500">
                                        {permission.desc}
                                      </p>
                                      {has && permission.isBasic && (
                                        <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                                          <Star size={12} />
                                          注册用户自动拥有
                                        </span>
                                      )}
                                      {has &&
                                        permission.isCreator &&
                                        !permission.isBasic && (
                                          <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-blue-600">
                                            <PenTool size={12} />
                                            创作者自动拥有
                                          </span>
                                        )}
                                      {has &&
                                        !permission.isBasic &&
                                        !permission.isCreator && (
                                          <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                                            <CheckCircle size={12} />
                                            已授权
                                          </span>
                                        )}
                                      {pending && (
                                        <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-amber-600">
                                          <Clock size={12} />
                                          审核中
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === "myPermissions" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-500">按类型筛选：</span>
                <div className="flex gap-2">
                  {["all", "basic", "creator", "special"].map((type) => (
                    <button
                      key={type}
                      onClick={() => setFilterType(type as typeof filterType)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        filterType === type
                          ? "bg-indigo-500 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {type === "all"
                        ? "全部"
                        : type === "basic"
                          ? "基础权限"
                          : type === "creator"
                            ? "创作者权限"
                            : "特殊权限"}
                    </button>
                  ))}
                </div>
              </div>

              {userPermissionList.length === 0 ? (
                <div className="py-12 text-center">
                  <Lock size={48} className="mx-auto text-slate-300" />
                  <p className="mt-3 text-sm text-slate-500">
                    暂无已获得的权限
                  </p>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {userPermissionList
                    .filter(
                      (p) => filterType === "all" || p.type === filterType,
                    )
                    .map((perm) => {
                      const isExpiringSoon =
                        perm.expiresAt &&
                        new Date(perm.expiresAt).getTime() - Date.now() <
                          7 * 24 * 60 * 60 * 1000;

                      return (
                        <div
                          key={perm.id}
                          className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm"
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                perm.type === "basic"
                                  ? "bg-emerald-100 text-emerald-600"
                                  : perm.type === "creator"
                                    ? "bg-blue-100 text-blue-600"
                                    : "bg-purple-100 text-purple-600"
                              }`}
                            >
                              {perm.type === "basic" ? (
                                <Star size={16} />
                              ) : perm.type === "creator" ? (
                                <PenTool size={16} />
                              ) : (
                                <Shield size={16} />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <p className="font-medium text-slate-800">
                                  {perm.name}
                                </p>
                                <span
                                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                                    perm.type === "basic"
                                      ? "bg-emerald-100 text-emerald-700"
                                      : perm.type === "creator"
                                        ? "bg-blue-100 text-blue-700"
                                        : "bg-purple-100 text-purple-700"
                                  }`}
                                >
                                  {perm.type === "basic"
                                    ? "基础"
                                    : perm.type === "creator"
                                      ? "创作者"
                                      : "特殊"}
                                </span>
                                {perm.isTemporary && (
                                  <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                                    临时
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500">
                                {perm.module}
                              </p>
                              {perm.desc && (
                                <p className="mt-1 text-xs text-slate-400">
                                  {perm.desc}
                                </p>
                              )}
                              {perm.effectiveAt &&
                                new Date(perm.effectiveAt) > new Date() && (
                                  <div className="mt-2 flex items-center gap-1 text-xs text-blue-600">
                                    <Clock size={12} />
                                    <span>
                                      待生效:{" "}
                                      {format(
                                        new Date(perm.effectiveAt),
                                        "yyyy-MM-dd HH:mm",
                                        { locale: zhCN },
                                      )}
                                    </span>
                                  </div>
                                )}
                              {perm.isRecurring && (
                                <div className="mt-2 flex items-center gap-1 text-xs text-purple-600">
                                  <RefreshCw size={12} />
                                  <span>周期性权限</span>
                                </div>
                              )}
                              {perm.isTemporary && perm.expiresAt && (
                                <div
                                  className={`mt-2 flex items-center gap-1 text-xs ${isExpiringSoon ? "text-red-600" : "text-amber-600"}`}
                                >
                                  <Clock size={12} />
                                  <span>
                                    {isExpiringSoon
                                      ? "即将到期: "
                                      : "有效期至: "}
                                    {format(
                                      new Date(perm.expiresAt),
                                      "yyyy-MM-dd",
                                      { locale: zhCN },
                                    )}
                                  </span>
                                </div>
                              )}
                              {perm.grantedAt && (
                                <p className="mt-1 text-xs text-slate-400">
                                  获得时间:{" "}
                                  {format(
                                    new Date(perm.grantedAt),
                                    "yyyy-MM-dd",
                                    { locale: zhCN },
                                  )}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}

          {activeTab === "history" && (
            <div className="space-y-3">
              {requests.length === 0 ? (
                <div className="py-12 text-center">
                  <FileText size={48} className="mx-auto text-slate-300" />
                  <p className="mt-3 text-sm text-slate-500">暂无申请记录</p>
                  <button
                    onClick={() => setActiveTab("apply")}
                    className="mt-3 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    去申请权限
                  </button>
                </div>
              ) : (
                requests.map((request) => {
                  const status = getStatusDisplay(request.status);
                  const isExpiringSoon =
                    request.expiresAt &&
                    new Date(request.expiresAt).getTime() - Date.now() <
                      7 * 24 * 60 * 60 * 1000;

                  return (
                    <div
                      key={request.id}
                      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex items-start justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-800">
                              {request.moduleName} - {request.permissionName}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${status.color}`}
                            >
                              {status.icon}
                              {status.label}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-slate-600">
                            {request.reason}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              <Calendar size={12} />
                              申请时长:{" "}
                              {request.durationLabel ||
                                getDurationLabel(request.duration)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock size={12} />
                              申请时间:{" "}
                              {format(
                                new Date(request.createdAt),
                                "yyyy-MM-dd HH:mm",
                                { locale: zhCN },
                              )}
                            </span>
                            {request.status === "approved" &&
                              request.expiresAt && (
                                <span
                                  className={`flex items-center gap-1 ${isExpiringSoon ? "text-red-600" : "text-amber-600"}`}
                                >
                                  <AlertCircle size={12} />
                                  {isExpiringSoon ? "即将到期: " : "到期时间: "}
                                  {format(
                                    new Date(request.expiresAt),
                                    "yyyy-MM-dd",
                                    { locale: zhCN },
                                  )}
                                </span>
                              )}
                          </div>
                          {request.reviewNote && (
                            <div className="mt-2 rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
                              <span className="font-medium">审核备注:</span>{" "}
                              {request.reviewNote}
                            </div>
                          )}
                        </div>
                        {request.status === "pending" && (
                          <button
                            onClick={() => handleCancel(request.id)}
                            disabled={cancellingId === request.id}
                            className="ml-4 flex shrink-0 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-100 disabled:opacity-50"
                          >
                            {cancellingId === request.id ? (
                              <>
                                <Loader2 size={12} className="animate-spin" />
                                撤销中...
                              </>
                            ) : (
                              <>
                                <X size={12} />
                                撤销
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
