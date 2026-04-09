"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/lib/use-auth";
import { handleGlobalExport } from "@/lib/export-utils";
import { createReportData, createReportColumns, formatDateChinese } from "@/lib/export-template";
import {
  CheckCircle2,
  XCircle,
  XSquare,
  Clock,
  Search,
  RefreshCw,
  Eye,
  Loader2,
  Users,
  FilterX,
  ChevronLeft,
  ChevronRight,
  CheckSquare,
  UserCheck,
  UserX,
  Calendar,
  Mail,
  Phone,
  Link2,
  ExternalLink,
  Activity,
  Briefcase,
  DownloadCloud,
  ChevronDown,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import AdminHeader from '@/app/admin/components/AdminHeader';

interface CreatorApplication {
  id: string;
  userId: string;
  username: string;
  nickname: string;
  avatar: string | null;
  realName: string;
  idCard: string;
  phone: string;
  email: string;
  introduction: string;
  portfolio: string | null;
  status: "pending" | "approved" | "rejected";
  reviewedBy: string | null;
  reviewerName: string | null;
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
  approvalRate: number;
}

export default function CreatorsManagementPage() {
  const router = useRouter();
  const { isLoading: authLoading, isAdmin, isSuperAdmin, role } = useAuth();
  const [applications, setApplications] = useState<CreatorApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>("all");
  const [filterDateRange, setFilterDateRange] = useState<string>("all");
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toISOString().slice(0, 7),
  ); // YYYY-MM 格式

  // 获取当前日期
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const currentMonthStart = `${currentYear}-${String(currentMonth).padStart(2, "0")}-01`;
  const currentMonthEnd = `${currentYear}-${String(currentMonth).padStart(2, "0")}-${new Date(currentYear, currentMonth, 0).getDate()}`;

  // 独立的月份筛选状态（不与AdminContext同步）
  const [localSelectedYear, setLocalSelectedYear] =
    useState<number>(currentYear);
  const [localSelectedMonth, setLocalSelectedMonth] =
    useState<number>(currentMonth);

  // 自定义日期范围筛选状态 - 默认显示当月1-31日但不激活
  const [customStartDate, setCustomStartDate] =
    useState<string>(currentMonthStart);
  const [customEndDate, setCustomEndDate] = useState<string>(currentMonthEnd);
  const [isCustomDateRangeActive, setIsCustomDateRangeActive] =
    useState<boolean>(false); // 默认不激活自定义日期筛选
  const [isMonthFilterActive, setIsMonthFilterActive] = useState<boolean>(true); // 默认启用月份筛选（显示当月数据）

  // 月份选择下拉面板状态
  const [showMonthPicker, setShowMonthPicker] = useState<boolean>(false);

  // 是否使用自定义日期范围（用于下拉面板切换）
  const [isCustomDateRange, setIsCustomDateRange] = useState<boolean>(false);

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
    approvalRate: 0,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchApplications();
    
    // 监听导出事件
    const handleExportEvent = () => {
      handleExportCreators();
    };
    
    window.addEventListener("export-creator-data", handleExportEvent);
    
    return () => {
      window.removeEventListener("export-creator-data", handleExportEvent);
    };
  }, []);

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

  const calculateStats = (apps: CreatorApplication[]) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const total = apps.length;
    const pending = apps.filter((a) => a.status === "pending").length;
    const approved = apps.filter((a) => a.status === "approved").length;
    const rejected = apps.filter((a) => a.status === "rejected").length;
    const todayCount = apps.filter(
      (a) => new Date(a.createdAt) >= today,
    ).length;
    const approvalRate =
      total > 0 ? Math.round((approved / (approved + rejected)) * 100) : 0;

    setStats({
      total,
      pending,
      approved,
      rejected,
      today: todayCount,
      approvalRate,
    });
  };

  // 月份筛选处理函数
  const handlePrevMonth = () => {
    setLocalSelectedMonth((prevMonth) => {
      if (prevMonth === 1) {
        setLocalSelectedYear((prevYear) => prevYear - 1);
        return 12;
      } else {
        return prevMonth - 1;
      }
    });
    setIsMonthFilterActive(true);
    setIsCustomDateRangeActive(false);
    setIsCustomDateRange(false); // 重置下拉面板模式为月份选择
    setFilterDateRange("all");
  };

  const handleNextMonth = () => {
    setLocalSelectedMonth((prevMonth) => {
      if (prevMonth === 12) {
        setLocalSelectedYear((prevYear) => prevYear + 1);
        return 1;
      } else {
        return prevMonth + 1;
      }
    });
    setIsMonthFilterActive(true);
    setIsCustomDateRangeActive(false);
    setIsCustomDateRange(false); // 重置下拉面板模式为月份选择
    setFilterDateRange("all");
  };

  const handleCurrentMonth = () => {
    const now = new Date();
    setLocalSelectedYear(now.getFullYear());
    setLocalSelectedMonth(now.getMonth() + 1);
    setIsMonthFilterActive(true);
    setIsCustomDateRangeActive(false);
    setIsCustomDateRange(false); // 重置下拉面板模式为月份选择
    setFilterDateRange("all");
  };

  const handleLastMonth = () => {
    const now = new Date();
    if (now.getMonth() === 0) {
      setLocalSelectedYear(now.getFullYear() - 1);
      setLocalSelectedMonth(12);
    } else {
      setLocalSelectedYear(now.getFullYear());
      setLocalSelectedMonth(now.getMonth());
    }
    setIsMonthFilterActive(true);
    setIsCustomDateRangeActive(false);
    setIsCustomDateRange(false); // 重置下拉面板模式为月份选择
    setFilterDateRange("all");
  };

  const filteredApplications = applications.filter((app) => {
    const matchesStatus = activeTab === "all" || app.status === activeTab;
    const matchesSearch =
      searchTerm === "" ||
      app.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.nickname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.realName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.phone.includes(searchTerm);

    // 自定义日期范围筛选（优先级最高）
    if (isCustomDateRangeActive && customStartDate && customEndDate) {
      const appDate = new Date(app.createdAt);
      const startDate = new Date(customStartDate);
      const endDate = new Date(customEndDate);
      endDate.setHours(23, 59, 59, 999); // 包含结束日期的全天
      return (
        matchesStatus &&
        matchesSearch &&
        appDate >= startDate &&
        appDate <= endDate
      );
    }

    // 独立的月份筛选
    if (isMonthFilterActive) {
      const appDate = new Date(app.createdAt);
      const appYear = appDate.getFullYear();
      const appMonth = appDate.getMonth() + 1;
      return (
        matchesStatus &&
        matchesSearch &&
        appYear === localSelectedYear &&
        appMonth === localSelectedMonth
      );
    }

    // 快捷日期范围筛选
    if (filterDateRange !== "all") {
      const appDate = new Date(app.createdAt);
      const now = new Date();
      const days = parseInt(filterDateRange);
      const thresholdDate = new Date(
        now.getTime() - days * 24 * 60 * 60 * 1000,
      );
      return matchesStatus && matchesSearch && appDate >= thresholdDate;
    }

    return matchesStatus && matchesSearch;
  });

  const sortedApplications = [...filteredApplications].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const totalItems = sortedApplications.length;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedApplications = sortedApplications.slice(
    startIndex,
    startIndex + pageSize,
  );

  // 使用一个对象来包装所有筛选条件，避免依赖项数组大小变化
  const filterDeps = React.useMemo(
    () => ({
      activeTab,
      filterDateRange,
      searchTerm,
      localSelectedYear,
      localSelectedMonth,
      isMonthFilterActive,
      isCustomDateRangeActive,
      customStartDate,
      customEndDate,
    }),
    [
      activeTab,
      filterDateRange,
      searchTerm,
      localSelectedYear,
      localSelectedMonth,
      isMonthFilterActive,
      isCustomDateRangeActive,
      customStartDate,
      customEndDate,
    ],
  );

  useEffect(() => {
    const newTotalPages = Math.ceil(totalItems / pageSize);
    setTotalPages(newTotalPages);
    setCurrentPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalItems, pageSize, filterDeps]);

  const openDetailModal = (application: CreatorApplication) => {
    setSelectedApplication(application);
    setIsDetailModalOpen(true);
  };

  const openReviewModal = (
    application: CreatorApplication,
    action: "approve" | "reject",
  ) => {
    setSelectedApplication(application);
    setReviewAction(action);
    setReviewNote("");
    setIsReviewModalOpen(true);
  };

  const handleSubmitReview = async () => {
    if (!selectedApplication || !reviewAction) return;
    if (reviewAction === "reject" && !reviewNote.trim()) {
      toast.error("请填写拒绝原因");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/creator-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId: selectedApplication.id,
          action: reviewAction,
          reviewNote: reviewNote || undefined,
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success(reviewAction === "approve" ? "已通过申请" : "已拒绝申请");
        setIsReviewModalOpen(false);
        fetchApplications();
      } else {
        toast.error(data.message || "审核失败");
      }
    } catch (error) {
      toast.error("审核失败");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 导出创作者数据
  const handleExportCreators = async () => {
    try {
      // 准备导出数据 - 使用统一的数据转换
      const exportData = applications.map((app, index) => ({
        index: index + 1,
        username: app.username || "-",
        nickname: app.nickname || "-",
        realName: app.realName || "-",
        phone: app.phone || "-",
        email: app.email || "-",
        status:
          app.status === "pending"
            ? "待审核"
            : app.status === "approved"
              ? "已通过"
              : "已拒绝",
        createdAt: app.createdAt ? formatDateChinese(app.createdAt) : "-",
        reviewedAt: app.reviewedAt ? formatDateChinese(app.reviewedAt) : "-",
        introduction: app.introduction || "-",
      }));

      // 检查数据是否为空
      if (!exportData || exportData.length === 0) {
        toast.error("当前筛选条件下未查询到任何记录，无法导出");
        return;
      }

      // 使用全局导出函数
      await handleGlobalExport({
        module: "creator-management",
        moduleName: "创作者管理",
        columns: createReportColumns([
          { key: "username", header: "用户名", width: 15 },
          { key: "nickname", header: "昵称", width: 15 },
          { key: "realName", header: "真实姓名", width: 15 },
          { key: "phone", header: "手机号", width: 15 },
          { key: "email", header: "邮箱", width: 20 },
          { key: "status", header: "状态", width: 10 },
          { key: "createdAt", header: "申请时间", width: 20 },
          { key: "reviewedAt", header: "审核时间", width: 20 },
          { key: "introduction", header: "简介", width: 30 },
        ]),
        data: exportData,
        dateRange: {
          start: new Date().toISOString().slice(0, 10),
          end: new Date().toISOString().slice(0, 10),
        },
        dateRangeType: "custom",
      });
    } catch (error) {
      console.error("导出失败:", error);
      toast.error("导出失败，请联系管理员");
    }
  };

  const handleBatchReview = async () => {
    if (!batchAction || selectedIds.length === 0) return;
    if (batchAction === "reject") {
      toast.error("批量操作暂不支持拒绝");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/creator-applications/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationIds: selectedIds,
          action: batchAction,
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success(`已批量通过 ${selectedIds.length} 条申请`);
        setShowBatchModal(false);
        setSelectedIds([]);
        fetchApplications();
      } else {
        toast.error(data.message || "批量审核失败");
      }
    } catch (error) {
      toast.error("批量审核失败");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSelection = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    const pendingApps = paginatedApplications.filter(
      (a) => a.status === "pending",
    );
    const allSelected = pendingApps.every((app) =>
      selectedIds.includes(app.id),
    );
    if (allSelected) {
      setSelectedIds((prev) =>
        prev.filter((id) => !pendingApps.some((app) => app.id === id)),
      );
    } else {
      setSelectedIds((prev) => [
        ...prev,
        ...pendingApps
          .filter((app) => !prev.includes(app.id))
          .map((app) => app.id),
      ]);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <span className="inline-flex items-center rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-800">
            <Clock className="mr-1 h-3 w-3" />
            待审核
          </span>
        );
      case "approved":
        return (
          <span className="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
            <CheckCircle2 className="mr-1 h-3 w-3" />
            已通过
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-800">
            <XCircle className="mr-1 h-3 w-3" />
            已拒绝
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-800">
            未知
          </span>
        );
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) {
      const hours = Math.floor(diff / (1000 * 60 * 60));
      if (hours === 0) {
        const minutes = Math.floor(diff / (1000 * 60));
        return minutes < 1 ? "刚刚" : `${minutes}分钟前`;
      }
      return `${hours}小时前`;
    } else if (days === 1) return "昨天";
    else if (days < 7) return `${days}天前`;
    else return date.toLocaleDateString("zh-CN");
  };

  const getInitials = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-sky-50 to-indigo-50">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-sky-200 border-t-indigo-600"></div>
          </div>
          <p className="text-sm text-gray-600">加载创作者数据中...</p>
        </div>
      </div>
    );
  }

  // 权限检查 - 管理员或超级管理员都可以访问
  if (!isAdmin && !isSuperAdmin) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-sky-50 to-indigo-50">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <XCircle className="h-8 w-8 text-red-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">权限不足</h3>
          <p className="text-sm text-gray-600">没有权限访问此页面</p>
          <button
            onClick={() => router.push("/admin")}
            className="mt-4 h-10 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white shadow-md shadow-indigo-200 transition-all hover:bg-indigo-700"
          >
            返回管理首页
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-indigo-50/30">
      {/* 自定义标题栏 - 包含月份选择和导出报表 */}
      <div className="m-5 mb-0 rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">创作者申请管理</h1>
            <p className="text-sm text-slate-500">审核和管理创作者入驻申请</p>
          </div>
          <div className="z-10 flex items-center gap-3">
            {/* 月份筛选控件 - 复用AdminHeader代码 */}
            <div className="relative z-20">
              <div className="relative z-30 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm">
                <Calendar size={16} className="text-slate-400" />

                {/* 切换模式按钮 */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowMonthPicker(!showMonthPicker);
                  }}
                  className="pointer-events-auto relative z-40 flex cursor-pointer items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  {isCustomDateRange ? "自定义区间" : "月份选择"}
                  <ChevronDown
                    size={12}
                    className={`transition-transform ${showMonthPicker ? "rotate-180" : ""}`}
                  />
                </button>

                <div className="border-l border-slate-200 pl-2">
                  {!isCustomDateRange ? (
                    // 月份选择模式
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handlePrevMonth();
                        }}
                        className="pointer-events-auto relative z-40 cursor-pointer rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="m15 18-6-6 6-6" />
                        </svg>
                      </button>
                      <span className="min-w-[100px] text-center text-sm font-medium text-slate-800">
                        {localSelectedYear}年
                        {String(localSelectedMonth).padStart(2, "0")}月
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleNextMonth();
                        }}
                        className="pointer-events-auto relative z-40 cursor-pointer rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="m9 18 6-6-6-6" />
                        </svg>
                      </button>
                    </div>
                  ) : (
                    // 自定义区间模式 - 显示当前选择的区间
                    <span className="text-sm font-medium text-slate-800">
                      {customStartDate} 至 {customEndDate}
                    </span>
                  )}
                </div>

                {!isCustomDateRange && (
                  <div className="flex flex-col gap-1 border-l border-slate-200 pl-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleCurrentMonth();
                      }}
                      className="pointer-events-auto relative z-40 cursor-pointer text-xs text-indigo-600 hover:underline"
                    >
                      当月
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleLastMonth();
                      }}
                      className="pointer-events-auto relative z-40 cursor-pointer text-xs text-indigo-600 hover:underline"
                    >
                      上月
                    </button>
                  </div>
                )}
              </div>

              {/* 日期选择器下拉面板 - 与AdminHeader一致 */}
              {showMonthPicker && (
                <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-lg border border-slate-200 bg-white p-4 shadow-lg">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-medium text-slate-800">
                      选择日期范围
                    </h3>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setShowMonthPicker(false);
                      }}
                      className="pointer-events-auto cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {/* 模式切换 */}
                  <div className="mb-4 flex rounded-lg border border-slate-200 p-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsCustomDateRange(false);
                      }}
                      className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                        !isCustomDateRange
                          ? "bg-indigo-600 text-white"
                          : "text-slate-600 hover:bg-slate-50"
                      } pointer-events-auto cursor-pointer`}
                    >
                      按月份
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsCustomDateRange(true);
                      }}
                      className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                        isCustomDateRange
                          ? "bg-indigo-600 text-white"
                          : "text-slate-600 hover:bg-slate-50"
                      } pointer-events-auto cursor-pointer`}
                    >
                      自定义区间
                    </button>
                  </div>

                  {!isCustomDateRange ? (
                    // 月份选择器
                    <div className="space-y-3">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">
                          年份
                        </label>
                        <select
                          value={localSelectedYear}
                          onChange={(e) =>
                            setLocalSelectedYear(Number(e.target.value))
                          }
                          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        >
                          {Array.from(
                            { length: 5 },
                            (_, i) => localSelectedYear - 2 + i,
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
                                type="button"
                                key={month}
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setLocalSelectedMonth(month);
                                  setIsMonthFilterActive(true);
                                  setIsCustomDateRangeActive(false);
                                  setIsCustomDateRange(false); // 重置下拉面板模式为月份选择
                                  setFilterDateRange("all");
                                  setShowMonthPicker(false); // 选择月份后关闭下拉面板
                                }}
                                className={`rounded-md px-2 py-1.5 text-xs font-medium transition-all ${
                                  localSelectedMonth === month
                                    ? "bg-indigo-600 text-white"
                                    : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                                } pointer-events-auto cursor-pointer`}
                              >
                                {month}月
                              </button>
                            ),
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    // 自定义日期区间选择器
                    <div className="space-y-3">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">
                          开始日期
                        </label>
                        <input
                          type="date"
                          value={customStartDate}
                          onChange={(e) => {
                            setCustomStartDate(e.target.value);
                            if (e.target.value && customEndDate) {
                              setIsCustomDateRangeActive(true);
                              setIsMonthFilterActive(false);
                              setFilterDateRange("all");
                            }
                          }}
                          className="pointer-events-auto w-full cursor-pointer rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">
                          结束日期
                        </label>
                        <input
                          type="date"
                          value={customEndDate}
                          onChange={(e) => {
                            setCustomEndDate(e.target.value);
                            if (customStartDate && e.target.value) {
                              setIsCustomDateRangeActive(true);
                              setIsMonthFilterActive(false);
                              setFilterDateRange("all");
                            }
                          }}
                          className="pointer-events-auto w-full cursor-pointer rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                      {/* 快捷选项 */}
                      <div className="border-t border-slate-100 pt-2">
                        <p className="mb-2 text-xs text-slate-500">快捷选项</p>
                        <div className="flex flex-wrap gap-2">
                          {[
                            { label: "最近7天", days: 7 },
                            { label: "最近30天", days: 30 },
                            { label: "最近90天", days: 90 },
                          ].map((option) => (
                            <button
                              type="button"
                              key={option.days}
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                const end = new Date();
                                const start = new Date();
                                start.setDate(end.getDate() - option.days);
                                setCustomEndDate(
                                  end.toISOString().split("T")[0],
                                );
                                setCustomStartDate(
                                  start.toISOString().split("T")[0],
                                );
                                setIsCustomDateRangeActive(true);
                                setIsMonthFilterActive(false);
                                setFilterDateRange("all");
                              }}
                              className="pointer-events-auto cursor-pointer rounded-md bg-slate-50 px-2 py-1 text-xs text-slate-600 hover:bg-slate-100"
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setShowMonthPicker(false);
                    }}
                    className="pointer-events-auto mt-4 w-full cursor-pointer rounded-md bg-indigo-600 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                  >
                    确定
                  </button>
                </div>
              )}
            </div>

            {/* 导出报表按钮 */}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                // 触发导出
                const event = new CustomEvent("export-creator-data");
                window.dispatchEvent(event);
              }}
              className="pointer-events-auto relative z-40 flex cursor-pointer items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white shadow-sm transition-all hover:bg-indigo-700"
            >
              <DownloadCloud size={14} />
              导出报表
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                fetchApplications();
              }}
              disabled={isLoading}
              className="pointer-events-auto relative z-40 flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-medium text-gray-600 transition-all hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
              />
              刷新数据
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-5 p-5 pt-5">
        {/* 统计卡片 */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-white p-4 shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">总申请</p>
                <p className="mt-1.5 text-2xl font-bold text-gray-900">
                  {stats.total}
                </p>
                <p className="mt-1 text-xs text-gray-400">全部申请记录</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-100">
                <Users className="h-5 w-5 text-sky-600" />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white p-4 shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">待审核</p>
                <p className="mt-1.5 text-2xl font-bold text-gray-900">
                  {stats.pending}
                </p>
                <p className="mt-1 text-xs text-gray-400">需要审核的申请</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-100">
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white p-4 shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">已通过</p>
                <p className="mt-1.5 text-2xl font-bold text-gray-900">
                  {stats.approved}
                </p>
                <p className="mt-1 text-xs text-gray-400">审核通过的申请</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                <UserCheck className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white p-4 shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">通过率</p>
                <p className="mt-1.5 text-2xl font-bold text-gray-900">
                  {stats.approvalRate}%
                </p>
                <p className="mt-1 text-xs text-gray-400">审核通过的比例</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
                <Activity className="h-5 w-5 text-indigo-600" />
              </div>
            </div>
            <div className="mt-3 h-1.5 w-full rounded-full bg-gray-100">
              <div
                className="h-1.5 rounded-full bg-gradient-to-r from-sky-500 to-indigo-600 transition-all"
                style={{ width: `${stats.approvalRate}%` }}
              />
            </div>
          </div>
        </div>

        {/* 搜索和筛选工具栏 */}
        <div className="rounded-xl bg-white p-4 shadow-md">
          <div className="space-y-4">
            {/* 搜索框 */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="搜索用户名、昵称、真实姓名、手机号..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-10 w-full rounded-lg border border-gray-200 pl-10 pr-4 text-sm outline-none transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {/* 筛选选项 */}
            <div className="flex flex-col gap-4">
              {/* 第一行：状态筛选 */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-medium text-gray-500">状态</span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    {
                      key: "all",
                      label: "全部",
                      color: "bg-indigo-600",
                      textColor: "text-indigo-600",
                    },
                    {
                      key: "pending",
                      label: "待审核",
                      color: "bg-yellow-500",
                      textColor: "text-yellow-600",
                    },
                    {
                      key: "approved",
                      label: "已通过",
                      color: "bg-green-500",
                      textColor: "text-green-600",
                    },
                    {
                      key: "rejected",
                      label: "已拒绝",
                      color: "bg-red-500",
                      textColor: "text-red-600",
                    },
                  ].map((item) => (
                    <button
                      key={item.key}
                      onClick={() => setActiveTab(item.key)}
                      className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                        activeTab === item.key
                          ? `${item.color} text-white shadow-md`
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 第二行：时间筛选和日期自定义筛选 */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-medium text-gray-500">
                    时间
                  </span>

                  {/* 快捷时间筛选 */}
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { key: "all", label: "全部" },
                      { key: "7", label: "近7天" },
                      { key: "30", label: "近30天" },
                      { key: "90", label: "近90天" },
                    ].map((item) => (
                      <button
                        key={item.key}
                        onClick={() => {
                          setFilterDateRange(item.key);
                          setIsMonthFilterActive(false);
                        }}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                          filterDateRange === item.key && !isMonthFilterActive
                            ? "border border-indigo-200 bg-indigo-50 text-indigo-600"
                            : "border border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  {/* 日期自定义筛选控件 */}
                  <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <div className="flex items-center gap-1">
                      <input
                        type="date"
                        value={customStartDate}
                        onChange={(e) => {
                          setCustomStartDate(e.target.value);
                          if (e.target.value && customEndDate) {
                            setIsCustomDateRangeActive(true);
                            setFilterDateRange("all");
                            setIsMonthFilterActive(false);
                          }
                        }}
                        className="h-7 w-28 rounded border border-gray-200 px-2 text-xs outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                      />
                      <span className="text-xs text-gray-400">至</span>
                      <input
                        type="date"
                        value={customEndDate}
                        onChange={(e) => {
                          setCustomEndDate(e.target.value);
                          if (customStartDate && e.target.value) {
                            setIsCustomDateRangeActive(true);
                            setFilterDateRange("all");
                            setIsMonthFilterActive(false);
                          }
                        }}
                        className="h-7 w-28 rounded border border-gray-200 px-2 text-xs outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                      />
                    </div>
                    {(customStartDate || customEndDate) && (
                      <button
                        onClick={() => {
                          setCustomStartDate("");
                          setCustomEndDate("");
                          setIsCustomDateRangeActive(false);
                        }}
                        className="ml-1 rounded p-0.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* 操作按钮 */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setActiveTab("all");
                      setFilterDateRange("all");
                      setIsMonthFilterActive(false);
                      setIsCustomDateRangeActive(false);
                      setCustomStartDate("");
                      setCustomEndDate("");
                      setSearchTerm("");
                    }}
                    className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition-all hover:bg-gray-50"
                  >
                    <FilterX className="h-3.5 w-3.5" />
                    重置
                  </button>
                  {selectedIds.length > 0 && (
                    <button
                      onClick={() => {
                        setBatchAction("approve");
                        setShowBatchModal(true);
                      }}
                      className="flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white transition-all hover:bg-green-700"
                    >
                      <CheckSquare className="h-3.5 w-3.5" />
                      批量通过 ({selectedIds.length})
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 数据列表 */}
        <div className="overflow-hidden rounded-xl bg-white shadow-md">
          {paginatedApplications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-gray-100 to-gray-200 shadow-sm">
                <Briefcase className="h-8 w-8 text-gray-400" />
              </div>
              <p className="text-base font-medium text-gray-600">
                暂无申请记录
              </p>
              <p className="mt-1.5 text-xs text-gray-400">
                当有用户申请成为创作者时，会显示在这里
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-4 py-3 text-left">
                        <input
                          type="checkbox"
                          checked={
                            paginatedApplications.filter(
                              (a) => a.status === "pending",
                            ).length > 0 &&
                            paginatedApplications
                              .filter((a) => a.status === "pending")
                              .every((app) => selectedIds.includes(app.id))
                          }
                          onChange={toggleSelectAll}
                          className="h-3.5 w-3.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        />
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">
                        申请人
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">
                        联系方式
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">
                        申请时间
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">
                        状态
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {paginatedApplications.map((application, index) => (
                      <motion.tr
                        key={application.id}
                        className="transition-colors hover:bg-gray-50"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03 }}
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(application.id)}
                            onChange={() => toggleSelection(application.id)}
                            disabled={application.status !== "pending"}
                            className="h-3.5 w-3.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 disabled:opacity-30"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 overflow-hidden rounded-full shadow-sm">
                              {application.avatar ? (
                                <img
                                  src={application.avatar}
                                  alt=""
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-400 to-indigo-500 text-xs font-bold text-white">
                                  {getInitials(
                                    application.nickname ||
                                      application.username,
                                  )}
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {application.nickname || application.username}
                              </p>
                              <p className="text-xs text-gray-500">
                                {application.realName}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-1.5 text-xs text-gray-600">
                              <Phone className="h-3.5 w-3.5 text-gray-400" />
                              {application.phone}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-gray-600">
                              <Mail className="h-3.5 w-3.5 text-gray-400" />
                              <span className="max-w-[180px] truncate">
                                {application.email}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5 text-xs text-gray-600">
                            <Calendar className="h-3.5 w-3.5 text-gray-400" />
                            {formatDate(application.createdAt)}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {getStatusBadge(application.status)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            <button
                              onClick={() => openDetailModal(application)}
                              className="flex h-7 items-center gap-1.5 rounded-lg border border-gray-200 px-2.5 text-xs font-medium text-gray-700 transition-all hover:bg-gray-50"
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
                                  className="flex h-7 items-center gap-1.5 rounded-lg bg-green-500 px-2.5 text-xs font-medium text-white shadow-md shadow-green-200 transition-all hover:bg-green-600"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  通过
                                </button>
                                <button
                                  onClick={() =>
                                    openReviewModal(application, "reject")
                                  }
                                  className="flex h-7 items-center gap-1.5 rounded-lg bg-red-500 px-2.5 text-xs font-medium text-white shadow-md shadow-red-200 transition-all hover:bg-red-600"
                                >
                                  <XCircle className="h-3.5 w-3.5" />
                                  拒绝
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 分页 */}
              {totalPages >= 1 && (
                <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3">
                  <div className="text-xs text-gray-500">
                    显示{" "}
                    <span className="font-medium text-gray-900">
                      {startIndex + 1}
                    </span>{" "}
                    -{" "}
                    <span className="font-medium text-gray-900">
                      {Math.min(startIndex + pageSize, totalItems)}
                    </span>{" "}
                    条，共{" "}
                    <span className="font-medium text-gray-900">
                      {totalItems}
                    </span>{" "}
                    条
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="flex h-7 items-center gap-1 rounded-lg border border-gray-200 px-2.5 text-xs font-medium text-gray-700 transition-all hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      上一页
                    </button>
                    <div className="flex gap-1">
                      {Array.from(
                        { length: Math.min(5, totalPages) },
                        (_, i) => {
                          let pageNum;
                          if (totalPages <= 5) pageNum = i + 1;
                          else if (currentPage <= 3) pageNum = i + 1;
                          else if (currentPage >= totalPages - 2)
                            pageNum = totalPages - 4 + i;
                          else pageNum = currentPage - 2 + i;
                          return (
                            <button
                              key={pageNum}
                              onClick={() => setCurrentPage(pageNum)}
                              className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-medium transition-all ${currentPage === pageNum ? "bg-indigo-600 text-white shadow-md" : "border border-gray-200 text-gray-700 hover:bg-gray-50"}`}
                            >
                              {pageNum}
                            </button>
                          );
                        },
                      )}
                    </div>
                    <button
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={currentPage === totalPages}
                      className="flex h-7 items-center gap-1 rounded-lg border border-gray-200 px-2.5 text-xs font-medium text-gray-700 transition-all hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      下一页
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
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
              className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex shrink-0 items-start justify-between border-b border-gray-100 p-5">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 overflow-hidden rounded-full shadow-sm">
                    {selectedApplication.avatar ? (
                      <img
                        src={selectedApplication.avatar}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-400 to-indigo-500 text-lg font-bold text-white">
                        {getInitials(
                          selectedApplication.nickname ||
                            selectedApplication.username,
                        )}
                      </div>
                    )}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      {selectedApplication.nickname ||
                        selectedApplication.username}
                    </h2>
                    <p className="text-xs text-gray-500">
                      @{selectedApplication.username}
                    </p>
                    <div className="mt-1.5">
                      {getStatusBadge(selectedApplication.status)}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setIsDetailModalOpen(false)}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100"
                >
                  <XSquare className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-lg bg-gray-50 p-4 shadow-sm">
                      <p className="text-xs font-medium text-gray-500">
                        真实姓名
                      </p>
                      <p className="mt-1.5 font-medium text-gray-900">
                        {selectedApplication.realName}
                      </p>
                    </div>
                    <div className="rounded-lg bg-gray-50 p-4 shadow-sm">
                      <p className="text-xs font-medium text-gray-500">
                        手机号
                      </p>
                      <p className="mt-1.5 flex items-center gap-1.5 font-medium text-gray-900">
                        <Phone className="h-3.5 w-3.5 text-gray-400" />
                        {selectedApplication.phone}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-4 shadow-sm">
                    <p className="text-xs font-medium text-gray-500">邮箱</p>
                    <p className="mt-1.5 flex items-center gap-1.5 font-medium text-gray-900">
                      <Mail className="h-3.5 w-3.5 text-gray-400" />
                      {selectedApplication.email}
                    </p>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-4 shadow-sm">
                    <p className="text-xs font-medium text-gray-500">
                      个人介绍
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-gray-700">
                      {selectedApplication.introduction}
                    </p>
                  </div>

                  {selectedApplication.portfolio && (
                    <div className="rounded-lg bg-indigo-50 p-4 shadow-sm">
                      <p className="text-xs font-medium text-indigo-600">
                        作品集链接
                      </p>
                      <a
                        href={selectedApplication.portfolio}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700"
                      >
                        <Link2 className="h-3.5 w-3.5" />
                        {selectedApplication.portfolio}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}

                  <div className="rounded-lg bg-gray-50 p-4 shadow-sm">
                    <p className="text-xs font-medium text-gray-500">
                      申请时间
                    </p>
                    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-gray-700">
                      <Calendar className="h-3.5 w-3.5 text-gray-400" />
                      {new Date(selectedApplication.createdAt).toLocaleString(
                        "zh-CN",
                      )}
                    </p>
                  </div>

                  {selectedApplication.reviewerName && (
                    <>
                      <div className="border-t border-gray-200 pt-4">
                        <p className="mb-3 text-sm font-medium text-gray-700">
                          审核信息
                        </p>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500">
                              审核人
                            </span>
                            <span className="text-sm font-medium text-gray-900">
                              {selectedApplication.reviewerName}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500">
                              审核时间
                            </span>
                            <span className="text-sm text-gray-900">
                              {selectedApplication.reviewedAt
                                ? new Date(
                                    selectedApplication.reviewedAt,
                                  ).toLocaleString("zh-CN")
                                : "-"}
                            </span>
                          </div>
                          {selectedApplication.reviewNote && (
                            <div className="rounded-lg bg-white p-3 shadow-sm">
                              <span className="text-xs text-gray-500">
                                审核备注
                              </span>
                              <p className="mt-1.5 text-sm text-gray-700">
                                {selectedApplication.reviewNote}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="shrink-0 border-t border-gray-100 p-4 text-right">
                <button
                  onClick={() => setIsDetailModalOpen(false)}
                  className="h-8 rounded-lg border border-gray-200 px-4 text-sm font-medium text-gray-700 transition-all hover:bg-gray-50"
                >
                  关闭
                </button>
              </div>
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
              className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex shrink-0 items-start justify-between border-b border-gray-100 p-4">
                <h2 className="text-lg font-bold text-gray-900">
                  {reviewAction === "approve" ? "通过申请" : "拒绝申请"}
                </h2>
                <button
                  onClick={() => setIsReviewModalOpen(false)}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100"
                >
                  <XSquare className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 overflow-hidden rounded-full shadow-sm">
                      {selectedApplication.avatar ? (
                        <img
                          src={selectedApplication.avatar}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-400 to-indigo-500 text-sm font-bold text-white">
                          {getInitials(
                            selectedApplication.nickname ||
                              selectedApplication.username,
                          )}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {selectedApplication.nickname ||
                          selectedApplication.username}
                      </p>
                      <p className="text-xs text-gray-500">
                        {selectedApplication.realName}
                      </p>
                    </div>
                  </div>

                  {/* 增加更多申请信息 */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-lg bg-gray-50 p-3 shadow-sm">
                      <p className="text-xs font-medium text-gray-500">
                        手机号
                      </p>
                      <p className="mt-1 text-sm text-gray-900">
                        {selectedApplication.phone}
                      </p>
                    </div>
                    <div className="rounded-lg bg-gray-50 p-3 shadow-sm">
                      <p className="text-xs font-medium text-gray-500">邮箱</p>
                      <p className="mt-1 truncate text-sm text-gray-900">
                        {selectedApplication.email}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-3 shadow-sm">
                    <p className="text-xs font-medium text-gray-500">
                      个人介绍
                    </p>
                    <p className="mt-1 text-sm text-gray-700">
                      {selectedApplication.introduction}
                    </p>
                  </div>

                  {selectedApplication.portfolio && (
                    <div className="rounded-lg bg-indigo-50 p-3 shadow-sm">
                      <p className="text-xs font-medium text-indigo-600">
                        作品集链接
                      </p>
                      <a
                        href={selectedApplication.portfolio}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-700"
                      >
                        <Link2 className="h-3.5 w-3.5" />
                        {selectedApplication.portfolio}
                      </a>
                    </div>
                  )}

                  <div className="rounded-lg bg-gray-50 p-3 shadow-sm">
                    <p className="text-xs font-medium text-gray-500">
                      申请时间
                    </p>
                    <p className="mt-1 text-sm text-gray-700">
                      {new Date(selectedApplication.createdAt).toLocaleString(
                        "zh-CN",
                      )}
                    </p>
                  </div>

                  {reviewAction === "reject" && (
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        拒绝原因
                      </label>
                      <textarea
                        value={reviewNote}
                        onChange={(e) => setReviewNote(e.target.value)}
                        placeholder="请输入拒绝原因..."
                        className="w-full rounded-lg border border-gray-200 p-3 text-sm outline-none transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                        rows={4}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-end gap-3 border-t border-gray-100 p-4">
                <button
                  onClick={() => setIsReviewModalOpen(false)}
                  className="h-8 rounded-lg border border-gray-200 px-4 text-sm font-medium text-gray-700 transition-all hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  onClick={handleSubmitReview}
                  disabled={isSubmitting}
                  className={`h-8 rounded-lg px-4 text-sm font-medium transition-all ${reviewAction === "approve" ? "bg-green-500 text-white shadow-md shadow-green-200 hover:bg-green-600" : "bg-red-500 text-white shadow-md shadow-red-200 hover:bg-red-600"} disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  {isSubmitting ? (
                    <div className="flex items-center gap-1.5">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      处理中...
                    </div>
                  ) : reviewAction === "approve" ? (
                    "确认通过"
                  ) : (
                    "确认拒绝"
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 批量操作弹窗 */}
      <AnimatePresence>
        {showBatchModal && batchAction && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={() => setShowBatchModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex shrink-0 items-start justify-between border-b border-gray-100 p-4">
                <h2 className="text-lg font-bold text-gray-900">批量操作</h2>
                <button
                  onClick={() => setShowBatchModal(false)}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100"
                >
                  <XSquare className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                <div className="space-y-4">
                  <p className="text-sm text-gray-700">
                    确定要批量{batchAction === "approve" ? "通过" : "拒绝"}
                    选中的 {selectedIds.length} 条申请吗？
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-end gap-3 border-t border-gray-100 p-4">
                <button
                  onClick={() => setShowBatchModal(false)}
                  className="h-8 rounded-lg border border-gray-200 px-4 text-sm font-medium text-gray-700 transition-all hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  onClick={handleBatchReview}
                  disabled={isSubmitting}
                  className={`h-8 rounded-lg px-4 text-sm font-medium transition-all ${batchAction === "approve" ? "bg-indigo-600 text-white shadow-md shadow-indigo-200 hover:bg-indigo-700" : "bg-red-500 text-white shadow-md shadow-red-200 hover:bg-red-600"} disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  {isSubmitting ? (
                    <div className="flex items-center gap-1.5">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      处理中...
                    </div>
                  ) : (
                    `确认${batchAction === "approve" ? "通过" : "拒绝"}`
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
