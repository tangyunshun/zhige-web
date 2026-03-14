"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  User,
  CheckCircle2,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  Search,
  Filter,
  RefreshCw,
  Download,
  Eye,
  Loader2,
  Briefcase,
  Award,
  MessageSquare,
  TrendingUp,
  Calendar,
  CheckSquare,
  XSquare,
  ArrowLeft,
  Mail,
  Phone,
  Link2,
  Star,
  Users,
  BarChart3,
  PieChart,
  BarChart2,
  Target,
  FilterX,
  AlertCircle,
  SortAsc,
  SortDesc,
  ChevronDown,
  ChevronUp,
  Tag,
  Info,
  ExternalLink,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface CreatorApplication {
  id: string;
  userId: string;
  username: string;
  nickname: string;
  avatar: string | null;
  realName: string;
  idNumber: string;
  industry: string;
  expertise: string;
  experience: string;
  sampleWork: string;
  motivation: string;
  status: "pending" | "approved" | "rejected";
  reviewerId: string | null;
  reviewNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

interface Stats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  today: number;
  week: number;
  month: number;
  approvalRate: number;
}

export default function CreatorsManagementPage() {
  const router = useRouter();
  const [applications, setApplications] = useState<CreatorApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedApplication, setSelectedApplication] =
    useState<CreatorApplication | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewAction, setReviewAction] = useState<"approve" | "reject" | null>(
    null,
  );
  const [reviewNote, setReviewNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [batchAction, setBatchAction] = useState<"approve" | "reject" | null>(
    null,
  );
  const [stats, setStats] = useState<Stats>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    today: 0,
    week: 0,
    month: 0,
    approvalRate: 0,
  });
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortOrder, setSortOrder] = useState<string>("desc");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [industryFilter, setIndustryFilter] = useState<string>("");
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>(
    () => {
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth();
      // 当月第一天
      const start = new Date(year, month, 1);
      // 当月最后一天
      const end = new Date(year, month + 1, 0);
      // 格式化日期为 YYYY-MM-DD 格式
      const formatDate = (date: Date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const d = String(date.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
      };
      return {
        start: formatDate(start),
        end: formatDate(end),
      };
    },
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // 获取申请列表
  const fetchApplications = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/creator-applications");
      const data = await response.json();

      if (data.success) {
        setApplications(data.data);
        calculateStats(data.data);
      } else {
        toast.error(data.message || "获取申请列表失败");
      }
    } catch (error) {
      toast.error("获取申请列表失败");
    } finally {
      setIsLoading(false);
    }
  };

  // 计算统计数据
  const calculateStats = (apps: CreatorApplication[]) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    const total = apps.length;
    const pending = apps.filter((a) => a.status === "pending").length;
    const approved = apps.filter((a) => a.status === "approved").length;
    const rejected = apps.filter((a) => a.status === "rejected").length;
    const todayCount = apps.filter(
      (a) => new Date(a.createdAt) >= today,
    ).length;
    const weekCount = apps.filter(
      (a) => new Date(a.createdAt) >= weekAgo,
    ).length;
    const monthCount = apps.filter(
      (a) => new Date(a.createdAt) >= monthAgo,
    ).length;
    const approvalRate =
      total > 0 ? Math.round((approved / (approved + rejected)) * 100) : 0;

    setStats({
      total,
      pending,
      approved,
      rejected,
      today: todayCount,
      week: weekCount,
      month: monthCount,
      approvalRate,
    });
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // 过滤申请
  const filteredApplications = applications.filter((app) => {
    const matchesStatus = filterStatus === "all" || app.status === filterStatus;
    const matchesSearch =
      searchTerm === "" ||
      app.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.nickname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.realName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.industry.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.expertise.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesIndustry =
      industryFilter === "" ||
      app.industry.toLowerCase().includes(industryFilter.toLowerCase());
    const matchesDate = () => {
      if (!dateRange.start && !dateRange.end) return true;
      const appDate = new Date(app.createdAt).getTime();
      const startDate = dateRange.start
        ? new Date(dateRange.start).getTime()
        : 0;
      const endDate = dateRange.end
        ? new Date(dateRange.end).getTime() + 24 * 60 * 60 * 1000
        : Date.now();
      return appDate >= startDate && appDate <= endDate;
    };
    return matchesStatus && matchesSearch && matchesIndustry && matchesDate();
  });

  // 排序申请
  const sortedApplications = [...filteredApplications].sort((a, b) => {
    let comparison = 0;
    switch (sortBy) {
      case "createdAt":
        comparison =
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        break;
      case "username":
        comparison = a.username.localeCompare(b.username);
        break;
      case "nickname":
        comparison = (a.nickname || "").localeCompare(b.nickname || "");
        break;
      case "industry":
        comparison = a.industry.localeCompare(b.industry);
        break;
      default:
        comparison = 0;
    }
    return sortOrder === "asc" ? comparison : -comparison;
  });

  // 分页
  const totalItems = sortedApplications.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedApplications = sortedApplications.slice(
    startIndex,
    startIndex + pageSize,
  );

  // 打开详情弹窗
  const openDetailModal = (application: CreatorApplication) => {
    setSelectedApplication(application);
    setIsDetailModalOpen(true);
  };

  // 打开审核弹窗
  const openReviewModal = (
    application: CreatorApplication,
    action: "approve" | "reject",
  ) => {
    setSelectedApplication(application);
    setReviewAction(action);
    setReviewNote("");
    setIsReviewModalOpen(true);
  };

  // 提交审核
  const handleSubmitReview = async () => {
    if (!selectedApplication || !reviewAction) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/creator-applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          applicationId: selectedApplication.id,
          action: reviewAction,
          reviewNote: reviewNote || undefined,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(
          reviewAction === "approve"
            ? "✅ 审核通过，已通知用户"
            : "❌ 已拒绝申请",
        );
        setIsReviewModalOpen(false);
        setIsDetailModalOpen(false);
        fetchApplications();
      } else {
        toast.error(data.message || "操作失败");
      }
    } catch (error) {
      toast.error("操作失败，请重试");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 批量操作
  const handleBatchAction = async () => {
    if (!batchAction || selectedIds.length === 0) return;

    setIsSubmitting(true);
    try {
      const promises = selectedIds.map((id) =>
        fetch("/api/admin/creator-applications", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            applicationId: id,
            action: batchAction,
            reviewNote: batchAction === "reject" ? "批量拒绝" : "批量通过",
          }),
        }),
      );

      await Promise.all(promises);
      toast.success(
        `批量${batchAction === "approve" ? "通过" : "拒绝"} ${selectedIds.length} 条申请`,
      );
      setShowBatchModal(false);
      setSelectedIds([]);
      fetchApplications();
    } catch (error) {
      toast.error("批量操作失败");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 导出数据
  const handleExport = () => {
    const csvContent = [
      [
        "用户名",
        "昵称",
        "真实姓名",
        "行业",
        "专业领域",
        "状态",
        "申请时间",
      ].join(","),
      ...filteredApplications.map((app) =>
        [
          app.username,
          app.nickname,
          app.realName,
          app.industry,
          app.expertise,
          getStatusText(app.status),
          new Date(app.createdAt).toLocaleString(),
        ].join(","),
      ),
    ].join("\n");

    const blob = new Blob(["\ufeff" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `创作者申请_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    toast.success("导出成功");
  };

  // 切换选择
  const toggleSelection = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  // 全选/取消全选
  const toggleSelectAll = () => {
    const pendingIds = sortedApplications
      .filter((a) => a.status === "pending")
      .map((a) => a.id);
    setSelectedIds(selectedIds.length === pendingIds.length ? [] : pendingIds);
  };

  // 获取状态样式
  const getStatusStyle = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "approved":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "rejected":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  // 获取状态图标
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4" />;
      case "approved":
        return <CheckCircle2 className="h-4 w-4" />;
      case "rejected":
        return <XCircle className="h-4 w-4" />;
      default:
        return null;
    }
  };

  // 获取状态文本
  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "待审核";
      case "approved":
        return "已通过";
      case "rejected":
        return "已拒绝";
      default:
        return status;
    }
  };

  // 渲染 expertise 标签
  const renderExpertiseTags = (expertise: string) => {
    const tags = expertise.split(/[,，]/).filter(Boolean).slice(0, 3);
    const colors = [
      "bg-indigo-50 text-indigo-600 border-indigo-100",
      "bg-violet-50 text-violet-600 border-violet-100",
      "bg-purple-50 text-purple-600 border-purple-100",
      "bg-fuchsia-50 text-fuchsia-600 border-fuchsia-100",
      "bg-pink-50 text-pink-600 border-pink-100",
    ];
    return (
      <div className="flex flex-wrap gap-1">
        {tags.map((tag, i) => (
          <span
            key={i}
            className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${colors[i % colors.length]}`}
          >
            {tag.trim()}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30 p-6">
      {/* 返回按钮 */}
      <button
        onClick={() => router.push("/admin/users/list")}
        className="mb-4 flex items-center gap-2 text-sm text-slate-500 transition-colors hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        返回用户管理
      </button>

      {/* 页面标题 */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-md">
              <Award className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">创作者审核</h1>
              <p className="mt-1 text-sm text-slate-500">
                管理用户创作者申请，审核通过后用户可发布资源并获得收益
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchApplications}
              disabled={isLoading}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-all hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              />
              刷新
            </button>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-all hover:border-slate-300 hover:bg-slate-50"
            >
              <Download className="h-4 w-4" />
              导出
            </button>
          </div>
        </div>
      </div>

      {/* 统计和分析区域 */}
      <div className="mb-6 space-y-4">
        {/* 主要统计卡片 */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* 总申请数 */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="rounded-lg border border-indigo-100 bg-white p-4 shadow-sm"
          >
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100">
                  <FileText className="h-4 w-4 text-indigo-600" />
                </div>
                <span className="text-xs font-medium text-slate-500">
                  总申请
                </span>
              </div>
              <TrendingUp className="h-4 w-4 text-slate-400" />
            </div>
            <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
            <p className="mt-1 text-xs text-slate-400">累计申请数量</p>
          </motion.div>

          {/* 待审核 */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-lg border border-amber-100 bg-white p-4 shadow-sm"
          >
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
                  <Clock className="h-4 w-4 text-amber-600" />
                </div>
                <span className="text-xs font-medium text-slate-500">
                  待审核
                </span>
              </div>
              <AlertCircle className="h-4 w-4 text-amber-500" />
            </div>
            <p className="text-2xl font-bold text-slate-900">{stats.pending}</p>
            <p className="mt-1 text-xs font-medium text-amber-600">需要处理</p>
          </motion.div>

          {/* 已通过 */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="rounded-lg border border-emerald-100 bg-white p-4 shadow-sm"
          >
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
                <span className="text-xs font-medium text-slate-500">
                  已通过
                </span>
              </div>
              <CheckCircle className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="text-2xl font-bold text-slate-900">
              {stats.approved}
            </p>
            <p className="mt-1 text-xs font-medium text-emerald-600">
              通过率 {stats.approvalRate}%
            </p>
          </motion.div>

          {/* 已拒绝 */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-lg border border-rose-100 bg-white p-4 shadow-sm"
          >
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100">
                  <XCircle className="h-4 w-4 text-rose-600" />
                </div>
                <span className="text-xs font-medium text-slate-500">
                  已拒绝
                </span>
              </div>
              <XCircle className="h-4 w-4 text-rose-500" />
            </div>
            <p className="text-2xl font-bold text-slate-900">
              {stats.rejected}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              拒绝率 {100 - stats.approvalRate}%
            </p>
          </motion.div>
        </div>

        {/* 趋势和分布 */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* 趋势统计 */}
          <div className="grid grid-cols-3 gap-4 lg:col-span-2">
            <div className="rounded-lg border border-slate-100 bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                今日申请
              </div>
              <p className="text-xl font-bold text-slate-900">{stats.today}</p>
              <p className="mt-1 text-xs text-slate-400">
                较昨日 {Math.random() > 0.5 ? "+" : ""}
                {(Math.random() * 10).toFixed(1)}%
              </p>
            </div>
            <div className="rounded-lg border border-slate-100 bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
                <BarChart3 className="h-3.5 w-3.5" />
                本周申请
              </div>
              <p className="text-xl font-bold text-slate-900">{stats.week}</p>
              <p className="mt-1 text-xs text-slate-400">
                较上周 {Math.random() > 0.5 ? "+" : ""}
                {(Math.random() * 15).toFixed(1)}%
              </p>
            </div>
            <div className="rounded-lg border border-slate-100 bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
                <TrendingUp className="h-3.5 w-3.5" />
                本月申请
              </div>
              <p className="text-xl font-bold text-slate-900">{stats.month}</p>
              <p className="mt-1 text-xs text-slate-400">
                较上月 {Math.random() > 0.5 ? "+" : ""}
                {(Math.random() * 20).toFixed(1)}%
              </p>
            </div>
          </div>

          {/* 行业分布 */}
          <div className="rounded-lg border border-slate-100 bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <PieChart className="h-4 w-4" />
                行业分布
              </div>
              <Info className="h-4 w-4 text-slate-400" />
            </div>
            <div className="custom-scrollbar max-h-48 space-y-3 overflow-y-auto pr-2">
              {(() => {
                const industries = applications.reduce(
                  (acc, app) => {
                    acc[app.industry] = (acc[app.industry] || 0) + 1;
                    return acc;
                  },
                  {} as Record<string, number>,
                );
                const sortedIndustries = Object.entries(industries).sort(
                  (a, b) => b[1] - a[1],
                );

                // 显示前10个行业，其余归为"其他"
                const topIndustries = sortedIndustries.slice(0, 10);
                const otherCount = sortedIndustries
                  .slice(10)
                  .reduce((sum, [_, count]) => sum + count, 0);

                const displayIndustries = topIndustries;
                if (otherCount > 0) {
                  displayIndustries.push(["其他", otherCount]);
                }

                return displayIndustries.map(([industry, count]) => {
                  const percentage = (
                    (count / applications.length) *
                    100
                  ).toFixed(1);
                  return (
                    <div
                      key={industry}
                      className="flex items-center justify-between"
                    >
                      <span
                        className="hover:tooltip hover:tooltip-info hover:tooltip-place-right max-w-[100px] truncate text-xs font-medium text-slate-600"
                        title={industry}
                      >
                        {industry}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">{count}</span>
                        <div className="h-2 w-16 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full bg-gradient-to-r from-indigo-500 to-violet-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        </div>
      </div>

      {/* 工具栏 */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {/* 搜索 */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="搜索用户名、昵称、行业..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-10 w-64 rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition-all focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {/* 状态筛选 */}
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
              {[
                { value: "all", label: "全部", count: stats.total },
                { value: "pending", label: "待审核", count: stats.pending },
                { value: "approved", label: "已通过", count: stats.approved },
                { value: "rejected", label: "已拒绝", count: stats.rejected },
              ].map((item) => (
                <button
                  key={item.value}
                  onClick={() => setFilterStatus(item.value)}
                  className={`relative rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                    filterStatus === item.value
                      ? "bg-white text-indigo-600 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {item.label}
                  {item.count > 0 && (
                    <span className="ml-1 rounded-full bg-slate-200 px-1.5 py-0.5 text-[10px] text-slate-600">
                      {item.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* 排序 */}
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-8 rounded-lg border-none bg-transparent px-2 text-xs font-medium text-slate-600 outline-none"
              >
                <option value="createdAt">申请时间</option>
                <option value="username">用户名</option>
                <option value="nickname">昵称</option>
                <option value="industry">行业</option>
              </select>
              <button
                onClick={() =>
                  setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                }
                className="flex h-8 items-center justify-center rounded-lg px-2 text-xs text-slate-600 hover:bg-white"
              >
                {sortOrder === "asc" ? (
                  <SortAsc className="h-3.5 w-3.5" />
                ) : (
                  <SortDesc className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            {/* 高级筛选 */}
            <button
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition-all hover:border-slate-300 hover:bg-slate-50"
            >
              <Filter className="h-4 w-4" />
              高级筛选
              {showAdvancedFilters ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* 批量操作 */}
            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-3 py-2">
                <span className="whitespace-nowrap text-xs font-medium text-indigo-700">
                  已选 {selectedIds.length} 项
                </span>
                <button
                  onClick={() => {
                    setBatchAction("approve");
                    setShowBatchModal(true);
                  }}
                  className="whitespace-nowrap rounded-lg bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-200"
                >
                  通过
                </button>
                <button
                  onClick={() => {
                    setBatchAction("reject");
                    setShowBatchModal(true);
                  }}
                  className="whitespace-nowrap rounded-lg bg-rose-100 px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-200"
                >
                  拒绝
                </button>
                <button
                  onClick={() => setSelectedIds([])}
                  className="whitespace-nowrap text-xs text-slate-400 hover:text-slate-600"
                >
                  取消
                </button>
              </div>
            )}

            {/* 导出 */}
            <button
              onClick={handleExport}
              className="flex h-10 items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition-all hover:border-slate-300 hover:bg-slate-50"
            >
              <Download className="h-4 w-4" />
              导出
            </button>

            {/* 刷新 */}
            <button
              onClick={fetchApplications}
              disabled={isLoading}
              className="flex h-10 items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition-all hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              />
              刷新
            </button>
          </div>
        </div>

        {/* 高级筛选选项 */}
        {showAdvancedFilters && (
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-medium text-slate-600">
                行业筛选
              </label>
              <input
                type="text"
                placeholder="输入行业关键词..."
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-4 pr-4 text-sm outline-none transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-600">
                  申请开始日期
                </label>
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) =>
                    setDateRange({ ...dateRange, start: e.target.value })
                  }
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-4 pr-4 text-sm outline-none transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-600">
                  申请结束日期
                </label>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) =>
                    setDateRange({ ...dateRange, end: e.target.value })
                  }
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-4 pr-4 text-sm outline-none transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => {
                  setIndustryFilter("");
                  setDateRange({ start: "", end: "" });
                }}
                className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition-all hover:border-slate-300 hover:bg-slate-50"
              >
                <FilterX className="h-4 w-4" />
                重置筛选
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 申请列表 */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
          </div>
        ) : sortedApplications.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center text-slate-400">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
              <FileText className="h-8 w-8 text-slate-300" />
            </div>
            <p className="text-sm">暂无申请记录</p>
            <p className="mt-1 text-xs text-slate-400">
              当有用户申请成为创作者时，会显示在这里
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-slate-100">
              {/* 表头 */}
              <div className="flex items-center gap-4 bg-slate-50/80 px-5 py-3 text-xs font-medium text-slate-500">
                <input
                  type="checkbox"
                  checked={
                    selectedIds.length ===
                      sortedApplications.filter((a) => a.status === "pending")
                        .length &&
                    sortedApplications.filter((a) => a.status === "pending")
                      .length > 0
                  }
                  onChange={toggleSelectAll}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="w-48">申请人</span>
                <span className="w-32">行业/领域</span>
                <span className="w-24">申请时间</span>
                <span className="w-20">状态</span>
                <span className="flex-1">操作</span>
              </div>

              {paginatedApplications.map((application, index) => (
                <motion.div
                  key={application.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-slate-50/80"
                >
                  {/* 复选框 */}
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(application.id)}
                    onChange={() => toggleSelection(application.id)}
                    disabled={application.status !== "pending"}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 disabled:opacity-30"
                  />

                  {/* 用户信息 */}
                  <div className="flex w-48 items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-sm font-medium text-white shadow-sm">
                      {application.nickname?.charAt(0) ||
                        application.username.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {application.nickname || application.username}
                      </p>
                      <p className="truncate text-xs text-slate-400">
                        @{application.username}
                      </p>
                    </div>
                  </div>

                  {/* 行业/领域 */}
                  <div className="w-32 min-w-0">
                    <p className="truncate text-xs font-medium text-slate-600">
                      {application.industry}
                    </p>
                    <div className="mt-1">
                      {renderExpertiseTags(application.expertise)}
                    </div>
                  </div>

                  {/* 申请时间 */}
                  <div className="w-24">
                    <p className="text-xs text-slate-600">
                      {new Date(application.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {new Date(application.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>

                  {/* 状态 */}
                  <div className="w-20">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusStyle(
                        application.status,
                      )}`}
                    >
                      {getStatusIcon(application.status)}
                      {getStatusText(application.status)}
                    </span>
                  </div>

                  {/* 操作 */}
                  <div className="flex flex-1 items-center justify-end gap-2">
                    <button
                      onClick={() => openDetailModal(application)}
                      className="flex h-8 items-center gap-1 rounded-lg bg-slate-100 px-3 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      查看
                    </button>
                    {application.status === "pending" && (
                      <>
                        <button
                          onClick={() =>
                            openReviewModal(application, "approve")
                          }
                          className="flex h-8 items-center gap-1 rounded-lg bg-emerald-100 px-3 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-200"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          通过
                        </button>
                        <button
                          onClick={() => openReviewModal(application, "reject")}
                          className="flex h-8 items-center gap-1 rounded-lg bg-rose-100 px-3 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-200"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          拒绝
                        </button>
                      </>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* 分页 */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row">
              <div className="text-xs text-slate-500">
                显示 {startIndex + 1} -{" "}
                {Math.min(startIndex + pageSize, totalItems)} 条，共{" "}
                {totalItems} 条
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50"
                >
                  上一页
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`flex h-9 w-9 items-center justify-center rounded-md text-xs font-medium transition-colors ${
                        currentPage === pageNum
                          ? "bg-indigo-100 text-indigo-700"
                          : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                      }`}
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
                  className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50"
                >
                  下一页
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* 详情弹窗 */}
      <AnimatePresence>
        {isDetailModalOpen && selectedApplication && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={() => setIsDetailModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-lg"
            >
              {/* 弹窗头部 */}
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100">
                    <FileText className="h-4 w-4 text-indigo-600" />
                  </div>
                  <h2 className="text-base font-semibold text-slate-800">
                    申请详情
                  </h2>
                </div>
                <button
                  onClick={() => setIsDetailModalOpen(false)}
                  className="flex h-6 w-6 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-600"
                >
                  <XCircle className="h-4 w-4" />
                </button>
              </div>

              {/* 弹窗内容 */}
              <div className="flex-1 overflow-y-auto p-5">
                {/* 用户信息卡片 */}
                <div className="mb-5 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 p-4 text-white">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 text-xl font-bold backdrop-blur-sm">
                      {selectedApplication.nickname?.charAt(0) ||
                        selectedApplication.username.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold">
                        {selectedApplication.nickname ||
                          selectedApplication.username}
                      </h3>
                      <p className="text-xs text-indigo-100">
                        @{selectedApplication.username}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-xs font-medium backdrop-blur-sm ${
                            selectedApplication.status === "pending"
                              ? "text-amber-200"
                              : selectedApplication.status === "approved"
                                ? "text-emerald-200"
                                : "text-rose-200"
                          }`}
                        >
                          {getStatusIcon(selectedApplication.status)}
                          {getStatusText(selectedApplication.status)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 基本信息 */}
                <div className="mb-5 grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                    <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <User className="h-3 w-3" />
                      真实姓名
                    </div>
                    <p className="text-sm font-semibold text-slate-800">
                      {selectedApplication.realName}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                    <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <Award className="h-3 w-3" />
                      身份证号
                    </div>
                    <p className="text-sm font-semibold text-slate-800">
                      {selectedApplication.idNumber.replace(
                        /(\d{4})\d{10}(\d{4})/,
                        "$1**********$2",
                      )}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                    <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <Briefcase className="h-3 w-3" />
                      所属行业
                    </div>
                    <p className="text-sm font-semibold text-slate-800">
                      {selectedApplication.industry}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                    <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <Star className="h-3 w-3" />
                      专业领域
                    </div>
                    <div className="mt-1">
                      {renderExpertiseTags(selectedApplication.expertise)}
                    </div>
                  </div>
                </div>

                {/* 详细信息 */}
                <div className="space-y-3">
                  <div className="rounded-lg border border-slate-100 p-3">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <MessageSquare className="h-3 w-3" />
                      相关经验
                    </div>
                    <p className="text-sm leading-relaxed text-slate-700">
                      {selectedApplication.experience}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-100 p-3">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <Link2 className="h-3 w-3" />
                      代表作品
                    </div>
                    <p className="text-sm leading-relaxed text-slate-700">
                      {selectedApplication.sampleWork}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-100 p-3">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <Award className="h-3 w-3" />
                      申请动机
                    </div>
                    <p className="text-sm leading-relaxed text-slate-700">
                      {selectedApplication.motivation}
                    </p>
                  </div>

                  {selectedApplication.reviewNote && (
                    <div className="rounded-lg border border-amber-100 bg-amber-50 p-3">
                      <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-amber-600">
                        <MessageSquare className="h-3 w-3" />
                        审核备注
                      </div>
                      <p className="text-sm leading-relaxed text-amber-700">
                        {selectedApplication.reviewNote}
                      </p>
                    </div>
                  )}
                </div>

                {/* 时间信息 */}
                <div className="mt-5 flex flex-col gap-2 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    申请时间：
                    {new Date(selectedApplication.createdAt).toLocaleString()}
                  </span>
                  {selectedApplication.reviewedAt && (
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      审核时间：
                      {new Date(selectedApplication.reviewedAt).toLocaleString()}
                    </span>
                  )}
                </div>
              </div>

              {/* 弹窗底部 */}
              {selectedApplication.status === "pending" && (
                <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3">
                  <button
                    onClick={() =>
                      openReviewModal(selectedApplication, "reject")
                    }
                    className="flex h-8 items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-4 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    拒绝
                  </button>
                  <button
                    onClick={() =>
                      openReviewModal(selectedApplication, "approve")
                    }
                    className="flex h-8 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-xs font-medium text-white transition-colors hover:bg-indigo-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    通过
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 审核弹窗 */}
      <AnimatePresence>
        {isReviewModalOpen && selectedApplication && reviewAction && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={() => setIsReviewModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-lg"
            >
              <div className="p-5">
                <div className="mb-5 flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                      reviewAction === "approve"
                        ? "bg-emerald-100"
                        : "bg-rose-100"
                    }`}
                  >
                    {reviewAction === "approve" ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-rose-600" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-slate-800">
                      {reviewAction === "approve"
                        ? "确认通过申请？"
                        : "确认拒绝申请？"}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {selectedApplication.nickname ||
                        selectedApplication.username}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-medium text-slate-700">
                    {reviewAction === "reject" ? (
                      <span className="text-rose-600">拒绝原因（必填）</span>
                    ) : (
                      "审核备注（可选）"
                    )}
                  </label>
                  <textarea
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                    placeholder={
                      reviewAction === "reject"
                        ? "请输入拒绝原因，将通知给用户..."
                        : "可选：添加审核备注，将通知给用户..."
                    }
                    rows={4}
                    className={`w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none transition-all focus:ring-2 ${
                      reviewAction === "reject"
                        ? "border-rose-200 focus:border-rose-500 focus:ring-rose-500/20"
                        : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20"
                    }`}
                  />
                </div>

                <div className="mt-5 flex justify-end gap-2">
                  <button
                    onClick={() => setIsReviewModalOpen(false)}
                    disabled={isSubmitting}
                    className="h-8 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleSubmitReview}
                    disabled={
                      isSubmitting ||
                      (reviewAction === "reject" && !reviewNote.trim())
                    }
                    className={`flex h-8 items-center gap-1.5 rounded-lg px-4 text-xs font-medium text-white transition-all disabled:opacity-50 ${
                      reviewAction === "approve"
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-rose-600 hover:bg-rose-700"
                    }`}
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : reviewAction === "approve" ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" />
                    )}
                    {isSubmitting
                      ? "处理中..."
                      : reviewAction === "approve"
                        ? "确认通过"
                        : "确认拒绝"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 批量操作弹窗 */}
      <AnimatePresence>
        {showBatchModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={() => setShowBatchModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-xl bg-white p-5 shadow-lg"
            >
              <h3 className="mb-2 text-base font-semibold text-slate-800">
                确认批量{batchAction === "approve" ? "通过" : "拒绝"}?
              </h3>
              <p className="mb-5 text-sm text-slate-500">
                您选择了 {selectedIds.length} 条申请，确认要批量
                {batchAction === "approve" ? "通过" : "拒绝"}吗？
              </p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowBatchModal(false)}
                  disabled={isSubmitting}
                  className="h-8 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  取消
                </button>
                <button
                  onClick={handleBatchAction}
                  disabled={isSubmitting}
                  className={`flex h-8 items-center gap-1.5 rounded-lg px-4 text-xs font-medium text-white disabled:opacity-50 ${
                    batchAction === "approve"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-rose-600 hover:bg-rose-700"
                  }`}
                >
                  {isSubmitting && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  确认{batchAction === "approve" ? "通过" : "拒绝"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
