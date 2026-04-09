"use client";

import React, { useState, useEffect } from "react";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import { useAdmin } from "@/app/admin/components/AdminContext";
import { ExportBuilder } from "@/lib/export-system";
import { toast } from "sonner";
import {
  Shield,
  ShieldCheck,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  User,
  Calendar,
  FileText,
  Eye,
  CheckSquare,
  Square,
  MoreHorizontal,
  ArrowUpRight,
  TrendingUp,
  BarChart3,
  Bell,
  MessageSquare,
  Filter,
  Download,
  X,
  Ban,
} from "lucide-react";

interface PermissionRequest {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  permissionId: string;
  permissionName: string;
  permissionModule: string;
  reason: string;
  duration: string;
  status: "pending" | "approved" | "rejected" | "cancelled" | "revoked";
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewNote?: string;
}

interface Pagination {
  page: number;
  pageSize: number;
  total: number;
}

export default function PermissionRequestsPage() {
  const { user } = useAdmin();
  const [requests, setRequests] = useState<PermissionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] =
    useState<PermissionRequest | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [reviewNote, setReviewNote] = useState("");
  const [reviewAction, setReviewAction] = useState<"approved" | "rejected">(
    "approved",
  );
  const [submitting, setSubmitting] = useState(false);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    pageSize: 10,
    total: 0,
  });
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRequests, setSelectedRequests] = useState<string[]>([]);
  const [isBatchDialogOpen, setIsBatchDialogOpen] = useState(false);
  const [batchAction, setBatchAction] = useState<"approved" | "rejected">(
    "approved",
  );
  const [batchReviewNote, setBatchReviewNote] = useState("");
  const [batchSubmitting, setBatchSubmitting] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
    revoked: 0,
  });
  const [filterDateRange, setFilterDateRange] = useState({
    start: "",
    end: "",
  });
  const [showAdvancedFilter, setShowAdvancedFilter] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date());
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [manageDialog, setManageDialog] = useState<{
    isOpen: boolean;
    action: "revoke" | "modify";
    title: string;
    message: string;
    confirmText: string;
    reason: string;
    newExpiresAt?: string;
  }>({
    isOpen: false,
    action: "revoke",
    title: "",
    message: "",
    confirmText: "",
    reason: "",
  });
  const [manageSubmitting, setManageSubmitting] = useState(false);

  useEffect(() => {
    loadRequests();
  }, [pagination.page, filterStatus, filterDateRange]);

  useEffect(() => {
    if (searchTerm) {
      const timer = setTimeout(() => {
        setPagination((prev) => ({ ...prev, page: 1 }));
        loadRequests();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [searchTerm]);

  const loadRequests = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();
      params.append("page", pagination.page.toString());
      params.append("pageSize", pagination.pageSize.toString());
      if (filterStatus !== "all") {
        params.append("status", filterStatus);
      }
      if (searchTerm) {
        params.append("search", searchTerm);
      }
      if (filterDateRange.start) {
        params.append("startDate", filterDateRange.start);
      }
      if (filterDateRange.end) {
        params.append("endDate", filterDateRange.end);
      }

      const res = await fetch(
        `/api/admin/permissions/requests?${params.toString()}`,
      );
      if (!res.ok) {
        throw new Error("获取权限申请记录失败");
      }

      const data = await res.json();

      if (data.success && data.requests) {
        setRequests(data.requests || []);
        setPagination((prev) => ({
          ...prev,
          total: data.pagination?.total || 0,
        }));
        setStats(
          data.stats || { total: 0, pending: 0, approved: 0, rejected: 0 },
        );
      } else if (data.success && data.data) {
        setRequests(data.data.requests || []);
        setPagination((prev) => ({
          ...prev,
          total: data.data.pagination?.total || 0,
        }));
        setStats(
          data.data.stats || { total: 0, pending: 0, approved: 0, rejected: 0 },
        );
      } else {
        throw new Error(data.message || "获取权限申请记录失败");
      }
    } catch (error) {
      console.error("加载权限申请记录失败:", error);
      toast.error("获取权限申请记录失败");
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async () => {
    if (!selectedRequest) return;
    if (!reviewNote.trim()) {
      toast.error("请输入审核意见");
      return;
    }

    try {
      setSubmitting(true);

      const res = await fetch(
        `/api/admin/permissions/requests/${selectedRequest.id}/review`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: reviewAction === "approved" ? "approve" : "reject",
            reviewNote: reviewNote.trim(),
          }),
        },
      );

      if (!res.ok) {
        throw new Error("审核权限申请失败");
      }

      const data = await res.json();
      if (data.success) {
        toast.success("审核完成");
        setIsDialogOpen(false);
        setReviewNote("");
        loadRequests();
      } else {
        throw new Error(data.message || "审核权限申请失败");
      }
    } catch (error) {
      console.error("审核权限申请失败:", error);
      toast.error("审核权限申请失败");
    } finally {
      setSubmitting(false);
    }
  };

  const handleBatchReview = async () => {
    if (selectedRequests.length === 0) {
      toast.error("请选择要审核的申请");
      return;
    }
    if (!batchReviewNote.trim()) {
      toast.error("请输入批量审核意见");
      return;
    }

    try {
      setBatchSubmitting(true);

      const res = await fetch("/api/admin/permissions/requests/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestIds: selectedRequests,
          status: batchAction,
          reviewNote: batchReviewNote.trim(),
        }),
      });

      if (!res.ok) {
        throw new Error("批量审核失败");
      }

      const data = await res.json();
      if (data.success) {
        toast.success(`批量审核完成，成功处理 ${data.data.processed} 条申请`);
        setIsBatchDialogOpen(false);
        setBatchReviewNote("");
        setSelectedRequests([]);
        loadRequests();
      } else {
        throw new Error(data.message || "批量审核失败");
      }
    } catch (error) {
      console.error("批量审核失败:", error);
      toast.error("批量审核失败");
    } finally {
      setBatchSubmitting(false);
    }
  };

  const handleSelectRequest = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedRequests((prev) => [...prev, id]);
    } else {
      setSelectedRequests((prev) => prev.filter((rid) => rid !== id));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const pendingIds = requests
        .filter((r) => r.status === "pending")
        .map((r) => r.id);
      setSelectedRequests(pendingIds);
    } else {
      setSelectedRequests([]);
    }
  };

  const handleExportData = async () => {
    try {
      // 准备导出数据（带序号）
      const exportData = requests.map((r, index) => ({
        index: index + 1,
        userName: r.userName,
        permissionName: r.permissionName,
        reason: r.reason,
        duration: getDurationLabel(r.duration),
        createdAt: format(new Date(r.createdAt), "yyyy-MM-dd HH:mm"),
        status:
          r.status === "approved"
            ? "已批准"
            : r.status === "rejected"
              ? "已拒绝"
              : "待审核",
        reviewedAt: r.reviewedAt
          ? format(new Date(r.reviewedAt), "yyyy-MM-dd HH:mm")
          : "-",
        reviewedBy: r.reviewedBy || "-",
        reviewNote: r.reviewNote || "-",
      }));

      // 使用全局导出系统
      await ExportBuilder.create("permission-requests", "权限申请记录")
        .columns([
          { key: "userName", header: "申请人", width: 15 },
          { key: "permissionName", header: "申请权限", width: 20 },
          { key: "reason", header: "申请原因", width: 30 },
          { key: "duration", header: "申请时长", width: 15 },
          { key: "createdAt", header: "申请时间", width: 20 },
          { key: "status", header: "状态", width: 10 },
          { key: "reviewedAt", header: "审核时间", width: 20 },
          { key: "reviewedBy", header: "审核人", width: 15 },
          { key: "reviewNote", header: "审核意见", width: 20 },
        ])
        .data(exportData)
        .operator(user?.username || "System")
        .export();

      toast.success("数据导出成功");
    } catch (error) {
      console.error("导出失败:", error);
      toast.error("导出失败，请联系管理员");
    }
  };

  // 处理权限管理操作（收回/修改）
  const handleManagePermission = async () => {
    if (!selectedRequest || !manageDialog.reason.trim()) return;

    setManageSubmitting(true);
    try {
      const response = await fetch(
        `/api/admin/permissions/requests/${selectedRequest.id}/manage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: manageDialog.action,
            reason: manageDialog.reason.trim(),
            newExpiresAt: manageDialog.newExpiresAt,
          }),
        },
      );

      const data = await response.json();

      if (data.success) {
        toast.success(data.message);
        setManageDialog((prev) => ({ ...prev, isOpen: false, reason: "" }));
        loadRequests();
      } else {
        toast.error(data.message || "操作失败");
      }
    } catch (error) {
      toast.error("操作失败，请重试");
    } finally {
      setManageSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return (
          <span className="inline-flex items-center gap-0.5 whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 size={10} />
            已批准
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-0.5 whitespace-nowrap rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700">
            <XCircle size={10} />
            已拒绝
          </span>
        );
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-0.5 whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-600">
            <X size={10} />
            已撤销
          </span>
        );
      case "revoked":
        return (
          <span className="inline-flex items-center gap-0.5 whitespace-nowrap rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">
            <Ban size={10} />
            已收回
          </span>
        );
      default:
        return (
          <span className="inline-flex animate-pulse items-center gap-0.5 whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
            <Clock size={10} />
            待审核
          </span>
        );
    }
  };

  const getDurationLabel = (duration: string) => {
    const labels: Record<string, string> = {
      "1month": "1个月",
      "1_month": "1个月",
      "3months": "3个月",
      "3_months": "3个月",
      "6months": "6个月",
      "6_months": "6个月",
      "1year": "1年",
      "1_year": "1年",
      permanent: "永久",
    };
    return labels[duration] || duration;
  };

  const getPermissionModuleName = (permissionId: string) => {
    const modules: Record<string, string> = {
      "upload-resource": "资源管理",
      "delete-resource": "资源管理",
      "manage-users": "用户中心",
      "manage-roles": "权限配置",
      "manage-permissions": "权限配置",
      "view-analytics": "数据看板",
      "manage-settings": "系统设置",
      "approve-requests": "权限审核",
    };
    return modules[permissionId] || "其他";
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl">
        {/* 页面标题 */}
        <div className="mb-6 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <ShieldCheck size={20} className="text-indigo-600" />
              <span className="text-sm font-medium text-slate-500">
                权限审核中心
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">权限申请审核</h1>
            <p className="mt-1 text-sm text-slate-500">
              审核用户权限申请，管理权限分配
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* 月份选择器 - 参考 AdminHeader 样式 */}
            <div className="relative">
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm">
                <Calendar size={16} className="text-slate-400" />

                {/* 切换模式按钮 */}
                <button
                  onClick={() => setShowMonthPicker(!showMonthPicker)}
                  className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  月份选择
                  <ChevronDown
                    size={12}
                    className={`transition-transform ${showMonthPicker ? "rotate-180" : ""}`}
                  />
                </button>

                <div className="border-l border-slate-200 pl-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const newMonth = new Date(
                          selectedMonth.getFullYear(),
                          selectedMonth.getMonth() - 1,
                          1,
                        );
                        setSelectedMonth(newMonth);
                        const start = new Date(
                          newMonth.getFullYear(),
                          newMonth.getMonth(),
                          1,
                        );
                        const end = new Date(
                          newMonth.getFullYear(),
                          newMonth.getMonth() + 1,
                          0,
                        );
                        setFilterDateRange({
                          start: start.toISOString().split("T")[0],
                          end: end.toISOString().split("T")[0],
                        });
                      }}
                      className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <span className="min-w-[100px] text-center text-sm font-medium text-slate-800">
                      {selectedMonth.getFullYear()}年
                      {String(selectedMonth.getMonth() + 1).padStart(2, "0")}月
                    </span>
                    <button
                      onClick={() => {
                        const newMonth = new Date(
                          selectedMonth.getFullYear(),
                          selectedMonth.getMonth() + 1,
                          1,
                        );
                        setSelectedMonth(newMonth);
                        const start = new Date(
                          newMonth.getFullYear(),
                          newMonth.getMonth(),
                          1,
                        );
                        const end = new Date(
                          newMonth.getFullYear(),
                          newMonth.getMonth() + 1,
                          0,
                        );
                        setFilterDateRange({
                          start: start.toISOString().split("T")[0],
                          end: end.toISOString().split("T")[0],
                        });
                      }}
                      className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1 border-l border-slate-200 pl-2">
                  <button
                    onClick={() => {
                      const now = new Date();
                      setSelectedMonth(now);
                      const start = new Date(
                        now.getFullYear(),
                        now.getMonth(),
                        1,
                      );
                      const end = new Date(
                        now.getFullYear(),
                        now.getMonth() + 1,
                        0,
                      );
                      setFilterDateRange({
                        start: start.toISOString().split("T")[0],
                        end: end.toISOString().split("T")[0],
                      });
                    }}
                    className="text-xs text-indigo-600 hover:underline"
                  >
                    当月
                  </button>
                  <button
                    onClick={() => {
                      const now = new Date();
                      const lastMonth = new Date(
                        now.getFullYear(),
                        now.getMonth() - 1,
                        1,
                      );
                      setSelectedMonth(lastMonth);
                      const start = new Date(
                        lastMonth.getFullYear(),
                        lastMonth.getMonth(),
                        1,
                      );
                      const end = new Date(
                        lastMonth.getFullYear(),
                        lastMonth.getMonth() + 1,
                        0,
                      );
                      setFilterDateRange({
                        start: start.toISOString().split("T")[0],
                        end: end.toISOString().split("T")[0],
                      });
                    }}
                    className="text-xs text-indigo-600 hover:underline"
                  >
                    上月
                  </button>
                </div>
              </div>

              {/* 月份选择下拉面板 */}
              {showMonthPicker && (
                <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-lg border border-slate-200 bg-white p-4 shadow-lg">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-medium text-slate-800">
                      选择月份
                    </h3>
                    <button
                      onClick={() => setShowMonthPicker(false)}
                      className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        年份
                      </label>
                      <select
                        value={selectedMonth.getFullYear()}
                        onChange={(e) => {
                          const newYear = Number(e.target.value);
                          const newMonth = new Date(
                            newYear,
                            selectedMonth.getMonth(),
                            1,
                          );
                          setSelectedMonth(newMonth);
                          const start = new Date(
                            newYear,
                            newMonth.getMonth(),
                            1,
                          );
                          const end = new Date(
                            newYear,
                            newMonth.getMonth() + 1,
                            0,
                          );
                          setFilterDateRange({
                            start: start.toISOString().split("T")[0],
                            end: end.toISOString().split("T")[0],
                          });
                        }}
                        className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      >
                        {Array.from(
                          { length: 5 },
                          (_, i) => selectedMonth.getFullYear() - 2 + i,
                        ).map((year) => (
                          <option key={year} value={year}>
                            {year}年
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        月份
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {Array.from({ length: 12 }, (_, i) => i + 1).map(
                          (month) => (
                            <button
                              key={month}
                              onClick={() => {
                                const newMonth = new Date(
                                  selectedMonth.getFullYear(),
                                  month - 1,
                                  1,
                                );
                                setSelectedMonth(newMonth);
                                setShowMonthPicker(false);
                                const start = new Date(
                                  selectedMonth.getFullYear(),
                                  month - 1,
                                  1,
                                );
                                const end = new Date(
                                  selectedMonth.getFullYear(),
                                  month,
                                  0,
                                );
                                setFilterDateRange({
                                  start: start.toISOString().split("T")[0],
                                  end: end.toISOString().split("T")[0],
                                });
                              }}
                              className={`rounded-md px-2 py-1.5 text-xs font-medium transition-all ${
                                selectedMonth.getMonth() + 1 === month
                                  ? "bg-indigo-600 text-white"
                                  : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                              }`}
                            >
                              {month}月
                            </button>
                          ),
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 导出报表 */}
            <button
              onClick={handleExportData}
              className="flex items-center gap-2 whitespace-nowrap rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
            >
              <Download size={16} />
              导出报表
            </button>

            <button
              onClick={loadRequests}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              刷新
            </button>
          </div>
        </div>

        {/* 统计卡片 */}
        <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">总申请</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {stats.total}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50">
                <BarChart3 size={24} className="text-indigo-600" />
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">待审核</p>
                <p className="mt-2 text-3xl font-bold text-amber-600">
                  {stats.pending}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50">
                <Clock size={24} className="text-amber-600" />
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">已批准</p>
                <p className="mt-2 text-3xl font-bold text-emerald-600">
                  {stats.approved}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50">
                <CheckCircle2 size={24} className="text-emerald-600" />
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">已拒绝</p>
                <p className="mt-2 text-3xl font-bold text-red-600">
                  {stats.rejected}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50">
                <XCircle size={24} className="text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* 筛选区域 */}
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: "all", label: "全部", count: stats.total },
              { key: "pending", label: "待审核", count: stats.pending },
              { key: "approved", label: "已批准", count: stats.approved },
              { key: "rejected", label: "已拒绝", count: stats.rejected },
              { key: "cancelled", label: "已撤销", count: stats.cancelled },
              { key: "revoked", label: "已收回", count: stats.revoked },
            ].map((status) => (
              <button
                key={status.key}
                onClick={() => {
                  setFilterStatus(status.key);
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                  filterStatus === status.key
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"
                }`}
              >
                {status.label}
                <span
                  className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs ${
                    filterStatus === status.key
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {status.count}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {/* 模糊搜索框 */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="搜索申请人、权限名称..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-56 rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <button
              onClick={() => setShowAdvancedFilter(!showAdvancedFilter)}
              className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Filter size={16} />
              高级筛选
            </button>
          </div>
        </div>

        {/* 高级筛选 */}
        {showAdvancedFilter && (
          <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  开始日期
                </label>
                <input
                  type="date"
                  value={filterDateRange.start}
                  onChange={(e) =>
                    setFilterDateRange((prev) => ({
                      ...prev,
                      start: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  结束日期
                </label>
                <input
                  type="date"
                  value={filterDateRange.end}
                  onChange={(e) =>
                    setFilterDateRange((prev) => ({
                      ...prev,
                      end: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setFilterDateRange({ start: "", end: "" });
                    setPagination((prev) => ({ ...prev, page: 1 }));
                  }}
                  className="whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  清除筛选
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 批量操作栏 */}
        {selectedRequests.length > 0 && (
          <div className="mb-4 flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="whitespace-nowrap text-sm font-medium text-indigo-900">
                已选择{" "}
                <span className="font-bold">{selectedRequests.length}</span>{" "}
                条申请
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setBatchAction("approved");
                  setIsBatchDialogOpen(true);
                }}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-emerald-700"
              >
                <CheckCircle2 size={16} />
                批量批准
              </button>
              <button
                onClick={() => {
                  setBatchAction("rejected");
                  setIsBatchDialogOpen(true);
                }}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-red-700"
              >
                <XCircle size={16} />
                批量拒绝
              </button>
              <button
                onClick={() => setSelectedRequests([])}
                className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                取消选择
              </button>
            </div>
          </div>
        )}

        {/* 数据表格 */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />
                <p className="text-sm text-slate-500">加载中...</p>
              </div>
            </div>
          ) : requests.length > 0 ? (
            <>
              <div className="w-full">
                <table className="w-full table-fixed">
                  <thead className="border-b border-slate-200 bg-slate-50">
                    <tr>
                      <th className="w-12 px-2 py-4 text-left">
                        <input
                          type="checkbox"
                          checked={
                            requests.filter((r) => r.status === "pending")
                              .length > 0 &&
                            requests
                              .filter((r) => r.status === "pending")
                              .every((r) => selectedRequests.includes(r.id))
                          }
                          onChange={(e) => handleSelectAll(e.target.checked)}
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                      </th>
                      <th className="w-20 whitespace-nowrap px-2 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-700">
                        申请人
                      </th>
                      <th className="w-24 whitespace-nowrap px-2 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-700">
                        申请权限
                      </th>
                      <th className="w-20 whitespace-nowrap px-2 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-700">
                        申请原因
                      </th>
                      <th className="w-20 whitespace-nowrap px-2 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-700">
                        申请时长
                      </th>
                      <th className="w-28 whitespace-nowrap px-2 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-700">
                        申请时间
                      </th>
                      <th className="w-20 whitespace-nowrap px-2 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-700">
                        状态
                      </th>
                      <th className="w-16 whitespace-nowrap px-2 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-700">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {requests.map((request) => (
                      <tr
                        key={request.id}
                        className="transition-colors hover:bg-slate-50"
                      >
                        <td className="px-2 py-3">
                          {request.status === "pending" && (
                            <input
                              type="checkbox"
                              checked={selectedRequests.includes(request.id)}
                              onChange={(e) =>
                                handleSelectRequest(
                                  request.id,
                                  e.target.checked,
                                )
                              }
                              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                          )}
                        </td>
                        <td className="px-2 py-3">
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50">
                              <User size={14} className="text-indigo-600" />
                            </div>
                            <div>
                              <div className="whitespace-nowrap text-sm font-semibold text-slate-900">
                                {request.userName}
                              </div>
                              <div className="whitespace-nowrap text-xs text-slate-500">
                                {request.userRole}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-2 py-3">
                          <div>
                            <div className="whitespace-nowrap text-sm font-medium text-slate-900">
                              {request.permissionName}
                            </div>
                            <div className="whitespace-nowrap text-xs text-slate-500">
                              {getPermissionModuleName(request.permissionId)}
                            </div>
                          </div>
                        </td>
                        <td className="px-2 py-3">
                          <div className="flex items-center gap-1">
                            <span
                              className="truncate text-sm text-slate-700"
                              style={{ maxWidth: "6em" }}
                            >
                              {request.reason}
                            </span>
                            {request.reason.length > 6 && (
                              <button
                                onClick={() => {
                                  setSelectedRequest(request);
                                  setIsDialogOpen(true);
                                }}
                                className="whitespace-nowrap text-xs font-medium text-indigo-600 hover:text-indigo-700"
                              >
                                ...
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="px-2 py-3">
                          <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700">
                            <Clock size={10} />
                            {getDurationLabel(request.duration)}
                          </span>
                        </td>
                        <td className="px-2 py-3 text-xs text-slate-700">
                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-1">
                              <Calendar size={12} className="text-slate-400" />
                              <span>
                                {format(
                                  new Date(request.createdAt),
                                  "yyyy-MM-dd",
                                  { locale: zhCN },
                                )}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 pl-5">
                              <span className="text-slate-500">
                                {format(
                                  new Date(request.createdAt),
                                  "HH:mm:ss",
                                  { locale: zhCN },
                                )}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-2 py-3">
                          {getStatusBadge(request.status)}
                        </td>
                        <td className="px-2 py-3 text-right">
                          {request.status === "pending" && (
                            <button
                              onClick={() => {
                                setSelectedRequest(request);
                                setIsDialogOpen(true);
                              }}
                              className="whitespace-nowrap rounded bg-indigo-600 px-2 py-1 text-xs font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
                            >
                              审核
                            </button>
                          )}
                          {request.status !== "pending" && (
                            <button
                              onClick={() => {
                                setSelectedRequest(request);
                                setIsDialogOpen(true);
                              }}
                              className="whitespace-nowrap rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                            >
                              详情
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 分页 */}
              <div className="flex items-center justify-between border-t border-slate-200 px-4 py-4">
                <div className="text-sm text-slate-500">
                  共{" "}
                  <span className="font-medium text-slate-900">
                    {pagination.total}
                  </span>{" "}
                  条记录
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setPagination((prev) => ({
                        ...prev,
                        page: Math.max(1, prev.page - 1),
                      }))
                    }
                    disabled={pagination.page === 1}
                    className="whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
                  >
                    上一页
                  </button>
                  <span className="text-sm text-slate-600">
                    第{" "}
                    <span className="font-medium text-slate-900">
                      {pagination.page}
                    </span>{" "}
                    /{" "}
                    <span className="font-medium text-slate-900">
                      {Math.ceil(pagination.total / pagination.pageSize)}
                    </span>{" "}
                    页
                  </span>
                  <button
                    onClick={() =>
                      setPagination((prev) => ({
                        ...prev,
                        page: Math.min(
                          Math.ceil(pagination.total / pagination.pageSize),
                          prev.page + 1,
                        ),
                      }))
                    }
                    disabled={
                      pagination.page >=
                      Math.ceil(pagination.total / pagination.pageSize)
                    }
                    className="whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
                  >
                    下一页
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex h-64 flex-col items-center justify-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                <FileText size={32} className="text-slate-400" />
              </div>
              <p className="text-lg font-medium text-slate-900">
                暂无权限申请记录
              </p>
              <p className="mt-1 text-sm text-slate-500">
                当前筛选条件下没有找到任何申请记录
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 审核对话框 */}
      {isDialogOpen && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="border-b border-slate-200 bg-slate-50/50 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">
                  {selectedRequest.status === "pending"
                    ? "审核权限申请"
                    : "申请详情"}
                </h3>
                <button
                  onClick={() => {
                    setIsDialogOpen(false);
                    setReviewNote("");
                  }}
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-6">
              {/* 申请人信息 */}
              <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100">
                    <User size={24} className="text-indigo-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">
                      {selectedRequest.userName}
                    </p>
                    <p className="text-sm text-slate-500">
                      {selectedRequest.userRole}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-500">申请权限：</span>
                    <span className="font-medium text-slate-900">
                      {selectedRequest.permissionName}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">权限模块：</span>
                    <span className="font-medium text-slate-900">
                      {getPermissionModuleName(selectedRequest.permissionId)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">申请时长：</span>
                    <span className="font-medium text-slate-900">
                      {getDurationLabel(selectedRequest.duration)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">申请时间：</span>
                    <span className="font-medium text-slate-900">
                      {format(
                        new Date(selectedRequest.createdAt),
                        "yyyy-MM-dd HH:mm",
                        { locale: zhCN },
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* 申请原因 */}
              <div className="mb-6">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  申请原因
                </label>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                  {selectedRequest.reason}
                </div>
              </div>

              {/* 审核结果 - 拒绝状态 */}
              {selectedRequest.status === "rejected" && (
                <div className="mb-6 rounded-xl border-2 border-red-200 bg-red-50/50 p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                      <XCircle size={24} className="text-red-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-red-900">
                        已拒绝该申请
                      </h4>
                      <p className="text-sm text-red-600">
                        该用户的权限申请已被拒绝
                      </p>
                    </div>
                  </div>

                  <div className="mb-4 rounded-lg border border-red-200 bg-white p-4">
                    <p className="mb-2 text-sm font-medium text-slate-700">
                      拒绝原因：
                    </p>
                    <p className="text-sm text-slate-600">
                      {selectedRequest.reviewNote || "未提供具体原因"}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      审核时间：
                      {selectedRequest.reviewedAt &&
                        format(
                          new Date(selectedRequest.reviewedAt),
                          "yyyy-MM-dd HH:mm:ss",
                          { locale: zhCN },
                        )}
                    </span>
                    <span>审核人：{selectedRequest.reviewedBy || "系统"}</span>
                  </div>
                </div>
              )}

              {/* 审核结果 - 通过状态 */}
              {selectedRequest.status === "approved" && (
                <div className="mb-6 rounded-xl border-2 border-emerald-200 bg-emerald-50/50 p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100">
                      <CheckCircle2 size={24} className="text-emerald-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-emerald-900">
                        已批准该申请
                      </h4>
                      <p className="text-sm text-emerald-700">
                        该用户的「{selectedRequest.permissionName}
                        」权限申请已通过审核
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-emerald-200 bg-white p-4">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-slate-500">权限名称：</span>
                        <span className="font-medium text-slate-900">
                          {selectedRequest.permissionName}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">有效期：</span>
                        <span className="font-medium text-slate-900">
                          {getDurationLabel(selectedRequest.duration)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">审核时间：</span>
                        <span className="font-medium text-slate-900">
                          {selectedRequest.reviewedAt &&
                            format(
                              new Date(selectedRequest.reviewedAt),
                              "yyyy-MM-dd HH:mm",
                              { locale: zhCN },
                            )}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">审核人：</span>
                        <span className="font-medium text-slate-900">
                          {selectedRequest.reviewedBy || "系统"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-center text-xs text-emerald-600">
                    该申请已处理完成
                  </p>

                  {/* 权限管理操作 */}
                  <div className="mt-4 border-t border-emerald-200 pt-4">
                    <p className="mb-3 text-xs font-medium text-slate-600">
                      权限管理操作
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setManageDialog({
                            isOpen: true,
                            action: "revoke",
                            title: "收回权限",
                            message: `确定要收回用户的「${selectedRequest.permissionName}」权限吗？收回后用户将无法使用该权限。`,
                            confirmText: "确认收回",
                            reason: "",
                          });
                        }}
                        className="flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 transition-all hover:bg-rose-100"
                      >
                        <Ban size={14} />
                        收回权限
                      </button>
                      <button
                        onClick={() => {
                          setManageDialog({
                            isOpen: true,
                            action: "modify",
                            title: "修改权限时间",
                            message: `修改用户的「${selectedRequest.permissionName}」权限有效期`,
                            confirmText: "确认修改",
                            reason: "",
                            newExpiresAt: selectedRequest.reviewedAt
                              ? new Date(
                                  new Date(
                                    selectedRequest.reviewedAt,
                                  ).getTime() +
                                    30 * 24 * 60 * 60 * 1000,
                                )
                                  .toISOString()
                                  .split("T")[0]
                              : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                                  .toISOString()
                                  .split("T")[0],
                          });
                        }}
                        className="flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-600 transition-all hover:bg-amber-100"
                      >
                        <Clock size={14} />
                        修改时间
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 审核结果 - 撤销状态 */}
              {selectedRequest.status === "cancelled" && (
                <div className="mb-6 rounded-xl border-2 border-slate-200 bg-slate-50/50 p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                      <X size={24} className="text-slate-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900">
                        申请已撤销
                      </h4>
                      <p className="text-sm text-slate-600">
                        该用户已主动撤销此权限申请
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-white p-4">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-slate-500">权限名称：</span>
                        <span className="font-medium text-slate-900">
                          {selectedRequest.permissionName}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">申请时长：</span>
                        <span className="font-medium text-slate-900">
                          {getDurationLabel(selectedRequest.duration)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">申请时间：</span>
                        <span className="font-medium text-slate-900">
                          {format(
                            new Date(selectedRequest.createdAt),
                            "yyyy-MM-dd HH:mm",
                            { locale: zhCN },
                          )}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">撤销时间：</span>
                        <span className="font-medium text-slate-900">
                          {selectedRequest.reviewedAt
                            ? format(
                                new Date(selectedRequest.reviewedAt),
                                "yyyy-MM-dd HH:mm",
                                { locale: zhCN },
                              )
                            : "未知"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-center text-xs text-slate-500">
                    该申请已被用户主动撤销，无需审核
                  </p>

                  {/* 重新开通权限按钮 */}
                  <div className="mt-4 border-t border-slate-200 pt-4">
                    <button
                      onClick={() => {
                        setManageDialog({
                          isOpen: true,
                          action: "revoke",
                          title: "重新开通权限",
                          message: `确定要重新开通用户的「${selectedRequest.permissionName}」权限吗？`,
                          confirmText: "确认开通",
                          reason: "",
                        });
                      }}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white shadow-sm transition-all hover:bg-emerald-700"
                    >
                      <CheckCircle2 size={14} />
                      重新开通权限
                    </button>
                  </div>
                </div>
              )}

              {/* 审核结果 - 已收回状态 */}
              {selectedRequest.status === "revoked" && (
                <div className="mb-6 rounded-xl border-2 border-rose-200 bg-rose-50/50 p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100">
                      <Ban size={24} className="text-rose-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900">
                        权限已被收回
                      </h4>
                      <p className="text-sm text-slate-600">
                        该用户的权限已被管理员收回
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-rose-200 bg-white p-4">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-slate-500">权限名称：</span>
                        <span className="font-medium text-slate-900">
                          {selectedRequest.permissionName}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">申请时长：</span>
                        <span className="font-medium text-slate-900">
                          {getDurationLabel(selectedRequest.duration)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">申请时间：</span>
                        <span className="font-medium text-slate-900">
                          {format(
                            new Date(selectedRequest.createdAt),
                            "yyyy-MM-dd HH:mm",
                            { locale: zhCN },
                          )}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">收回时间：</span>
                        <span className="font-medium text-slate-900">
                          {selectedRequest.reviewedAt
                            ? format(
                                new Date(selectedRequest.reviewedAt),
                                "yyyy-MM-dd HH:mm",
                                { locale: zhCN },
                              )
                            : "未知"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-center text-xs text-rose-600">
                    该用户的权限已被管理员收回
                  </p>

                  {/* 重新开通权限按钮 */}
                  <div className="mt-4 border-t border-rose-200 pt-4">
                    <button
                      onClick={() => {
                        setManageDialog({
                          isOpen: true,
                          action: "revoke",
                          title: "重新开通权限",
                          message: `确定要重新开通用户的「${selectedRequest.permissionName}」权限吗？`,
                          confirmText: "确认开通",
                          reason: "",
                        });
                      }}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white shadow-sm transition-all hover:bg-emerald-700"
                    >
                      <CheckCircle2 size={14} />
                      重新开通权限
                    </button>
                  </div>
                </div>
              )}

              {/* 审核操作（待审核） */}
              {selectedRequest.status === "pending" && (
                <>
                  <div className="mb-4">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      审核操作 <span className="text-red-500">*</span>
                    </label>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setReviewAction("approved")}
                        className={`flex flex-1 items-center justify-center gap-2 rounded-lg border-2 px-4 py-3 text-sm font-medium transition-all ${
                          reviewAction === "approved"
                            ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50"
                        }`}
                      >
                        <CheckCircle2 size={18} />
                        批准申请
                      </button>
                      <button
                        onClick={() => setReviewAction("rejected")}
                        className={`flex flex-1 items-center justify-center gap-2 rounded-lg border-2 px-4 py-3 text-sm font-medium transition-all ${
                          reviewAction === "rejected"
                            ? "border-red-500 bg-red-50 text-red-700"
                            : "border-slate-200 text-slate-700 hover:border-red-300 hover:bg-red-50/50"
                        }`}
                      >
                        <XCircle size={18} />
                        拒绝申请
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      审核意见 <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      className="w-full rounded-lg border border-slate-200 p-4 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      rows={4}
                      placeholder="请输入审核意见..."
                      value={reviewNote}
                      onChange={(e) => setReviewNote(e.target.value)}
                    />
                  </div>
                </>
              )}
            </div>

            <div className="border-t border-slate-200 bg-slate-50/50 px-6 py-4">
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setIsDialogOpen(false);
                    setReviewNote("");
                  }}
                  className="whitespace-nowrap rounded-lg border border-slate-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  {selectedRequest.status === "pending" ? "取消" : "关闭"}
                </button>
                {selectedRequest.status === "pending" && (
                  <button
                    onClick={handleReview}
                    disabled={submitting || !reviewNote.trim()}
                    className={`whitespace-nowrap rounded-lg px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:opacity-90 disabled:opacity-50 ${
                      reviewAction === "approved"
                        ? "bg-emerald-600"
                        : "bg-red-600"
                    }`}
                  >
                    {submitting
                      ? "处理中..."
                      : reviewAction === "approved"
                        ? "批准申请"
                        : "拒绝申请"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 权限管理对话框 */}
      {manageDialog.isOpen && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="border-b border-slate-200 bg-slate-50/50 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">
                  {manageDialog.title}
                </h3>
                <button
                  onClick={() =>
                    setManageDialog((prev) => ({
                      ...prev,
                      isOpen: false,
                      reason: "",
                    }))
                  }
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="p-6">
              <p className="mb-4 text-sm text-slate-600">
                {manageDialog.message}
              </p>

              {manageDialog.action === "modify" && (
                <div className="mb-4">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    新的过期日期 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={manageDialog.newExpiresAt}
                    onChange={(e) =>
                      setManageDialog((prev) => ({
                        ...prev,
                        newExpiresAt: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 p-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  操作原因 <span className="text-red-500">*</span>
                </label>
                <textarea
                  className="w-full rounded-lg border border-slate-200 p-4 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  rows={4}
                  placeholder="请输入操作原因..."
                  value={manageDialog.reason}
                  onChange={(e) =>
                    setManageDialog((prev) => ({
                      ...prev,
                      reason: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="border-t border-slate-200 bg-slate-50/50 px-6 py-4">
              <div className="flex justify-end gap-3">
                <button
                  onClick={() =>
                    setManageDialog((prev) => ({
                      ...prev,
                      isOpen: false,
                      reason: "",
                    }))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  onClick={handleManagePermission}
                  disabled={
                    manageSubmitting ||
                    !manageDialog.reason.trim() ||
                    (manageDialog.action === "modify" &&
                      !manageDialog.newExpiresAt)
                  }
                  className={`rounded-lg px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:opacity-90 disabled:opacity-50 ${
                    manageDialog.title === "重新开通权限"
                      ? "bg-emerald-600"
                      : manageDialog.action === "revoke"
                        ? "bg-rose-600"
                        : "bg-amber-600"
                  }`}
                >
                  {manageSubmitting ? "处理中..." : manageDialog.confirmText}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 批量审核对话框 */}
      {isBatchDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="shrink-0 border-b border-slate-200 bg-slate-50/50 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">
                  {batchAction === "approved" ? "批量批准" : "批量拒绝"}
                </h3>
                <button
                  onClick={() => {
                    setIsBatchDialogOpen(false);
                    setBatchReviewNote("");
                  }}
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="mb-6 rounded-lg border border-indigo-200 bg-indigo-50 p-4">
                <div className="flex items-center gap-2">
                  <CheckSquare size={18} className="text-indigo-600" />
                  <span className="whitespace-nowrap text-sm font-medium text-indigo-900">
                    已选择{" "}
                    <span className="font-bold">{selectedRequests.length}</span>{" "}
                    条申请
                  </span>
                </div>
              </div>

              <div>
                <label className="mb-2 block whitespace-nowrap text-sm font-semibold text-slate-700">
                  批量审核意见 <span className="text-red-500">*</span>
                </label>
                <textarea
                  className="w-full rounded-lg border border-slate-200 p-4 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  rows={4}
                  placeholder="请输入批量审核意见..."
                  value={batchReviewNote}
                  onChange={(e) => setBatchReviewNote(e.target.value)}
                />
              </div>
            </div>

            <div className="sticky bottom-0 shrink-0 border-t border-slate-200 bg-white p-6">
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setIsBatchDialogOpen(false)}
                  className="whitespace-nowrap rounded-lg border border-slate-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  onClick={handleBatchReview}
                  disabled={batchSubmitting || !batchReviewNote.trim()}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:opacity-90 disabled:opacity-50 ${
                    batchAction === "approved" ? "bg-emerald-600" : "bg-red-600"
                  }`}
                >
                  {batchAction === "approved" ? (
                    <CheckCircle2 size={16} />
                  ) : (
                    <XCircle size={16} />
                  )}
                  {batchSubmitting
                    ? "处理中..."
                    : batchAction === "approved"
                      ? "确认批准"
                      : "确认拒绝"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
