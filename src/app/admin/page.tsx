"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getLocalDateString, getLocalDateParts } from "@/lib/utils";
import { toast } from "sonner";
import {
  Wallet,
  Users,
  Target,
  DownloadCloud,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  ShieldAlert,
  Activity,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Info,
  Zap,
  BarChart3,
  LineChart,
  PieChart,
  Search,
  Bell,
  User,
  Settings,
  LogOut,
  TrendingUp,
  TrendingDown,
  Coins,
  Gift,
  FileText,
  Award,
  Star,
  ThumbsUp,
  MessageSquare,
  Eye,
  Heart,
  Share2,
  Package,
} from "lucide-react";
import { useAdmin } from "@/app/admin/components/AdminContext";
import AdminHeader from "@/app/admin/components/AdminHeader";
import { getUserAvatar } from "@/lib/avatar-utils";
import { handleGlobalExport, ExportColumn } from "@/lib/export-utils";

interface KpiData {
  id: string;
  title: string;
  value: string;
  unit: string;
  trend: string;
  isUp: boolean;
  icon: string;
  color: string;
  bgColor: string;
  subValue?: string;
  subLabel?: string;
  tooltip?: string;
}

interface Alert {
  id: number;
  title: string;
  count: number;
  amount: string | null;
  type: string;
  time: string;
}

interface FeedItem {
  id: string;
  user: string;
  action: string;
  target: string;
  time: string;
  avatar: string;
}

interface BusinessOverview {
  revenue: number;
  creators: number;
  downloads: number;
  resources: number;
  vipMembers: number;
  trends?: {
    revenue?: string;
    creators?: string;
    downloads?: string;
    resources?: string;
    vipMembers?: string;
  };
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const {
    user,
    selectedYear,
    selectedMonth,
    timeRangeType,
    setTimeRangeType,
    isCustomDateRange,
    dateRange,
    refreshTrigger,
    exportTrigger,
    getQueryParams,
  } = useAdmin();

  const [kpiData, setKpiData] = useState<KpiData[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [businessOverview, setBusinessOverview] = useState<BusinessOverview>({
    revenue: 0,
    creators: 0,
    downloads: 0,
    resources: 0,
    vipMembers: 0,
    trends: {
      revenue: "0.0%",
      creators: "0.0%",
      downloads: "0.0%",
      resources: "0.0%",
      vipMembers: "0.0%",
    },
  });
  const [hasMonthData, setHasMonthData] = useState(true);
  const [displayMonth, setDisplayMonth] = useState("");
  const [dataAvailability, setDataAvailability] = useState({
    hasRevenueData: true,
    hasCreatorsData: true,
    hasBountiesData: true,
    hasDownloadsData: true,
    hasPostsData: true,
    hasCommentsData: true,
    hasBusinessRevenueData: true,
    hasBusinessCreatorsData: true,
    hasBusinessDownloadsData: true,
    hasBusinessResourcesData: true,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [revenueTrend, setRevenueTrend] = useState<any[]>([]);
  const [userDistribution, setUserDistribution] = useState<any[]>([]);
  const [totalUserDistribution, setTotalUserDistribution] = useState<any[]>([]);
  const [ageRangeDistribution, setAgeRangeDistribution] = useState<any[]>([]);
  const [genderDistribution, setGenderDistribution] = useState<any[]>([]);
  const [totalUsersCount, setTotalUsersCount] = useState(0);
  const [monthUsersCount, setMonthUsersCount] = useState(0);

  // 监听日期、时间范围类型和刷新触发器的变化
  useEffect(() => {
    fetchStats();
  }, [
    selectedYear,
    selectedMonth,
    timeRangeType,
    isCustomDateRange,
    dateRange.startDate,
    dateRange.endDate,
    refreshTrigger,
  ]);

  // 监听导出触发器
  useEffect(() => {
    if (exportTrigger > 0) {
      handleExportReport();
    }
  }, [exportTrigger]);

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      const queryParams = getQueryParams();
      const queryString = new URLSearchParams({
        ...queryParams,
        timeRangeType,
      } as Record<string, string>).toString();

      const response = await fetch(`/api/admin/stats?${queryString}`);
      const data = await response.json();

      if (data.success) {
        setKpiData(data.data.kpi);
        setAlerts(data.data.alerts || []);
        setFeed(data.data.feed || []);
        setHasMonthData(data.data.hasMonthData ?? true);
        setDisplayMonth(data.data.selectedMonth || "");
        setDataAvailability({
          hasRevenueData: data.data.hasRevenueData ?? true,
          hasCreatorsData: data.data.hasCreatorsData ?? true,
          hasBountiesData: data.data.hasBountiesData ?? true,
          hasDownloadsData: data.data.hasDownloadsData ?? true,
          hasPostsData: data.data.hasPostsData ?? true,
          hasCommentsData: data.data.hasCommentsData ?? true,
          hasBusinessRevenueData: data.data.hasBusinessRevenueData ?? true,
          hasBusinessCreatorsData: data.data.hasBusinessCreatorsData ?? true,
          hasBusinessDownloadsData: data.data.hasBusinessDownloadsData ?? true,
          hasBusinessResourcesData: data.data.hasBusinessResourcesData ?? true,
        });
        setBusinessOverview(
          data.data.businessOverview || {
            revenue: 0,
            creators: 0,
            downloads: 0,
            resources: 0,
            vipMembers: 0,
            trends: {
              revenue: "0.0%",
              creators: "0.0%",
              downloads: "0.0%",
              resources: "0.0%",
              vipMembers: "0.0%",
            },
          },
        );
        setRevenueTrend(data.data.revenueTrend || []);
        setUserDistribution(data.data.userDistribution || []);
        setTotalUserDistribution(data.data.totalUserDistribution || []);
        setAgeRangeDistribution(data.data.ageRangeDistribution || []);
        setGenderDistribution(data.data.genderDistribution || []);
        setTotalUsersCount(data.data.totalUsersCount || 0);
        setMonthUsersCount(data.data.monthUsersCount || 0);
      } else {
        toast.error("数据获取失败: " + data.message);
      }
    } catch (error) {
      toast.error("发生错误: " + error);
    } finally {
      setIsLoading(false);
    }
  };

  const getIconComponent = (iconName: string) => {
    const icons: Record<string, any> = {
      Coins,
      Users,
      Gift,
      DownloadCloud,
      FileText,
      MessageSquare,
      Award,
    };
    return icons[iconName] || Activity;
  };

  const getExportData = () => {
    const beijingDateStr = getLocalDateString();
    const beijingTimeStr = new Date().toLocaleString("zh-CN", {
      timeZone: "Asia/Shanghai",
    });

    const data = [
      {
        index: 1,
        title: "本月总营收",
        value: kpiData.find((k) => k.id === "revenue")?.value || "0",
        unit: kpiData.find((k) => k.id === "revenue")?.unit || "积分 (PT)",
        trend: kpiData.find((k) => k.id === "revenue")?.trend || "",
      },
      {
        index: 2,
        title: "新增创作者",
        value: kpiData.find((k) => k.id === "creators")?.value || "0",
        unit: kpiData.find((k) => k.id === "creators")?.unit || "人",
        trend: kpiData.find((k) => k.id === "creators")?.trend || "",
      },
      {
        index: 3,
        title: "开通会员数",
        value: kpiData.find((k) => k.id === "vipMembers")?.value || "0",
        unit: kpiData.find((k) => k.id === "vipMembers")?.unit || "人",
        trend: kpiData.find((k) => k.id === "vipMembers")?.trend || "",
      },
      {
        index: 4,
        title: "内容发布量",
        value: kpiData.find((k) => k.id === "posts")?.value || "0",
        unit: kpiData.find((k) => k.id === "posts")?.unit || "篇",
        trend: kpiData.find((k) => k.id === "posts")?.trend || "",
      },
      {
        index: 5,
        title: "干货总下载",
        value: kpiData.find((k) => k.id === "downloads")?.value || "0",
        unit: kpiData.find((k) => k.id === "downloads")?.unit || "次",
        trend: kpiData.find((k) => k.id === "downloads")?.trend || "",
      },
      {
        index: 6,
        title: "流转悬赏金",
        value: kpiData.find((k) => k.id === "bounties")?.value || "0",
        unit: kpiData.find((k) => k.id === "bounties")?.unit || "积分 (PT)",
        trend: kpiData.find((k) => k.id === "bounties")?.trend || "",
      },
      {
        index: 7,
        title: "本月营收",
        value: businessOverview.revenue,
        unit: "积分 (PT)",
        trend: "",
      },
      {
        index: 8,
        title: "活跃创作者",
        value: businessOverview.creators,
        unit: "人",
        trend: "",
      },
      {
        index: 9,
        title: "本月下载",
        value: businessOverview.downloads,
        unit: "次",
        trend: "",
      },
      {
        index: 10,
        title: "本月资源",
        value: businessOverview.resources,
        unit: "个",
        trend: "",
      },
    ];

    return data;
  };

  const exportColumns: ExportColumn[] = [
    { key: "index", header: "序号", width: 10, alignment: "center" },
    { key: "title", header: "指标名称", width: 35 },
    { key: "value", header: "数值", width: 20, alignment: "right" },
    { key: "unit", header: "单位", width: 15, alignment: "center" },
    { key: "trend", header: "趋势", width: 15, alignment: "center" },
  ];

  const handleExportReport = async () => {
    const exportData = getExportData();

    // 使用正确的日期范围
    const exportDateRange = isCustomDateRange
      ? { start: dateRange.startDate, end: dateRange.endDate }
      : {
          start: `${selectedYear}-${String(selectedMonth).padStart(2, "0")}-01`,
          end: `${selectedYear}-${String(selectedMonth).padStart(2, "0")}-${new Date(selectedYear, selectedMonth, 0).getDate()}`,
        };

    await handleGlobalExport({
      module: "admin-dashboard",
      moduleName: "全站数据罗盘数据报表",
      columns: exportColumns,
      data: exportData,
      dateRange: exportDateRange,
      dateRangeType: isCustomDateRange ? "custom" : "month",
    });
  };

  return (
    <div className="w-full space-y-4">
      {/* 顶部功能区 - 使用共享组件 */}
      <AdminHeader
        title="全站数据罗盘"
        subtitle="实时监控平台运行状态与业务数据"
        isLoading={isLoading}
      />

      {/* 系统状态指示 */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500"></span>
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            系统状态 · 全部正常
          </span>
        </div>

        {/* 快捷操作 */}
        <div className="mt-5 border-t border-slate-100 pt-5">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <button
              onClick={() => router.push("/admin/users")}
              className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 transition-all hover:bg-slate-100 hover:shadow-sm"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100">
                <Users size={20} className="text-indigo-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700">用户管理</p>
                <p className="text-xs text-slate-500">查看用户列表</p>
              </div>
            </button>
            <button
              onClick={() => router.push("/admin/content/audit")}
              className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 transition-all hover:bg-slate-100 hover:shadow-sm"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100">
                <FileText size={20} className="text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700">内容审核</p>
                <p className="text-xs text-slate-500">待审核内容</p>
              </div>
            </button>
            <button
              onClick={() => router.push("/admin/finance/withdrawals")}
              className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 transition-all hover:bg-slate-100 hover:shadow-sm"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100">
                <Wallet size={20} className="text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700">财务审批</p>
                <p className="text-xs text-slate-500">提现申请</p>
              </div>
            </button>
            <button
              onClick={() => router.push("/admin/users/risk")}
              className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 transition-all hover:bg-slate-100 hover:shadow-sm"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100">
                <ShieldAlert size={20} className="text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700">风控管理</p>
                <p className="text-xs text-slate-500">异常检测</p>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* 业务概览 - 累计数据 */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">业务概览</h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
              累计数据
            </span>
          </div>
          <button
            onClick={() => router.push("/admin/analytics")}
            className="flex items-center gap-1 text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-700"
          >
            查看详情
            <ChevronRight size={16} />
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 p-5 transition-all hover:shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <Coins size={20} className="text-indigo-600" />
              <h3 className="text-sm font-semibold text-slate-700">累计营收</h3>
            </div>
            <p className="mb-2 text-2xl font-bold text-slate-900">
              {(businessOverview.revenue || 0).toFixed(2)} 积分(PT)
            </p>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 p-5 transition-all hover:shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <Users size={20} className="text-blue-600" />
              <h3 className="text-sm font-semibold text-slate-700">总创作者</h3>
            </div>
            <p className="mb-2 text-2xl font-bold text-slate-900">
              {businessOverview.creators}人
            </p>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 p-5 transition-all hover:shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <Award size={20} className="text-purple-600" />
              <h3 className="text-sm font-semibold text-slate-700">VIP 会员</h3>
            </div>
            <p className="mb-2 text-2xl font-bold text-slate-900">
              {typeof businessOverview.vipMembers === "number"
                ? businessOverview.vipMembers
                : 0}
              人
            </p>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 p-5 transition-all hover:shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <DownloadCloud size={20} className="text-emerald-600" />
              <h3 className="text-sm font-semibold text-slate-700">
                资源累计总下载
              </h3>
            </div>
            <p className="mb-2 text-2xl font-bold text-slate-900">
              {businessOverview.downloads}次
            </p>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 p-5 transition-all hover:shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <Package size={20} className="text-purple-600" />
              <h3 className="text-sm font-semibold text-slate-700">
                总累计发布资源
              </h3>
            </div>
            <p className="mb-2 text-2xl font-bold text-slate-900">
              {businessOverview.resources}条
            </p>
          </div>
        </div>
      </div>

      {/* 当月数据概览 - 6个KPI卡片 */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">当月数据概览</h2>
            {!hasMonthData && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-600">
                {displayMonth}暂无数据
              </span>
            )}
          </div>
          <span className="text-xs text-slate-500">{displayMonth}</span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {kpiData.map((kpi) => {
            const IconComponent = getIconComponent(kpi.icon);
            return (
              <div
                key={kpi.id}
                className="relative rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:translate-y-[-2px] hover:shadow-md"
              >
                {/* 悬停说明图标 */}
                {kpi.tooltip && (
                  <div className="group absolute right-2 top-2">
                    <Info
                      size={14}
                      className="cursor-help text-slate-400 hover:text-slate-600"
                    />
                    <div className="invisible absolute right-0 top-6 z-10 w-48 rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-600 shadow-lg group-hover:visible">
                      {kpi.tooltip}
                      <div className="absolute -top-1 right-1 h-2 w-2 rotate-45 border-l border-t border-slate-200 bg-white"></div>
                    </div>
                  </div>
                )}
                <div className="mb-4 flex items-center justify-between">
                  <div className={`${kpi.bgColor} rounded-xl p-3`}>
                    <IconComponent size={22} className={kpi.color} />
                  </div>
                  <div
                    className={`flex items-center gap-1 ${kpi.isUp ? "text-emerald-600" : "text-rose-600"}`}
                  >
                    {kpi.isUp ? (
                      <ArrowUpRight size={18} />
                    ) : (
                      <ArrowDownRight size={18} />
                    )}
                    <span className="text-xs font-bold">{kpi.trend}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-500">
                    {kpi.title}
                  </p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-slate-900">
                      {kpi.value}
                    </span>
                    <span className="text-xs font-medium text-slate-400">
                      {kpi.unit}
                    </span>
                  </div>
                  {kpi.subValue && (
                    <div className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                      <span>{kpi.subLabel}:</span>
                      <span className="font-medium text-slate-600">
                        {kpi.subValue}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 系统预警与实时动态 */}
      <div className="-mt-3 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* 系统预警 */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">系统预警</h2>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${alerts.length > 0 ? "bg-rose-50 text-rose-600" : "bg-slate-100 text-slate-500"}`}
            >
              {alerts.length > 0 ? `${alerts.length} 条待处理` : "暂无数据"}
            </span>
          </div>
          {alerts.length > 0 ? (
            <>
              <div className="space-y-3">
                {alerts.map((alert) => {
                  const getAlertUrl = () => {
                    if (alert.title.includes("创作者申请")) {
                      return "/admin/creators/applications";
                    } else if (alert.title.includes("内容审核")) {
                      return "/admin/content/audit";
                    } else if (alert.title.includes("举报内容")) {
                      return "/admin/reports";
                    } else if (alert.title.includes("申诉内容")) {
                      return "/admin/appeals";
                    } else if (alert.title.includes("提现申请")) {
                      return "/admin/finance/withdrawals";
                    }
                    return "/admin/system/security";
                  };

                  return (
                    <div
                      key={alert.id}
                      onClick={() => router.push(getAlertUrl())}
                      className={`cursor-pointer rounded-lg border p-4 ${alert.type === "critical" ? "border-rose-200 bg-rose-50" : alert.type === "warning" ? "border-amber-200 bg-amber-50" : "border-blue-200 bg-blue-50"} transition-all hover:border-indigo-300 hover:shadow-sm`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-sm font-semibold text-slate-800">
                            {alert.title}
                          </h4>
                          <p className="mt-1 text-xs text-slate-500">
                            {alert.amount ? alert.amount : `${alert.count} 项`}
                          </p>
                        </div>
                        <span className="text-xs text-slate-400">
                          {alert.time}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <button
                onClick={() => router.push("/admin/system/security")}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-slate-50 px-4 py-3 text-sm font-semibold text-indigo-600 transition-all hover:bg-slate-100 hover:text-indigo-700"
              >
                查看全部预警
                <ChevronRight size={16} />
              </button>
            </>
          ) : (
            <div className="flex h-40 items-center justify-center rounded-lg bg-slate-50">
              <div className="text-center">
                <AlertTriangle
                  size={32}
                  className="mx-auto mb-3 text-slate-300"
                />
                <p className="text-sm text-slate-400">暂无数据</p>
                <p className="mt-2 text-xs text-slate-300">当前没有系统预警</p>
              </div>
            </div>
          )}
        </div>

        {/* 实时动态 */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">实时动态</h2>
            <span className="text-xs font-medium text-slate-500">最近活动</span>
          </div>
          {feed.length > 0 ? (
            <>
              <div className="space-y-3">
                {feed.map((item) => (
                  <div
                    key={item.id}
                    onClick={() =>
                      router.push(`/admin/users/detail/${item.id}`)
                    }
                    className="flex cursor-pointer items-start gap-3 rounded-lg p-3 transition-all hover:bg-slate-50 hover:shadow-sm"
                  >
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-100 to-purple-100">
                      <img
                        src={getUserAvatar(item)}
                        alt={item.user}
                        className="h-full w-full rounded-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-slate-800">
                        <span className="font-semibold text-slate-900">
                          {item.user}
                        </span>
                        <span className="mx-1 text-slate-400">
                          {item.action}
                        </span>
                        <span className="font-semibold text-indigo-600">
                          {item.target}
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-slate-500">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => router.push("/admin/users")}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-slate-50 px-4 py-3 text-sm font-semibold text-indigo-600 transition-all hover:bg-slate-100 hover:text-indigo-700"
              >
                查看更多动态
                <ChevronRight size={16} />
              </button>
            </>
          ) : (
            <div className="flex h-40 items-center justify-center rounded-lg bg-slate-50">
              <div className="text-center">
                <Activity size={32} className="mx-auto mb-3 text-slate-300" />
                <p className="text-sm text-slate-400">暂无数据</p>
                <p className="mt-2 text-xs text-slate-300">当前没有实时动态</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 图表区域 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* 营收趋势图 */}
        <div className="rounded-md border border-slate-100 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">营收趋势</h2>
              <p className="text-xs text-slate-500">
                {timeRangeType === "monthly"
                  ? "近6个月"
                  : timeRangeType === "quarterly"
                    ? "近4个季度"
                    : "近5年"}
                营收变化
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-md border border-slate-200 bg-white p-1">
              {[
                { key: "monthly", label: "月度" },
                { key: "quarterly", label: "季度" },
                { key: "yearly", label: "年度" },
              ].map((type) => (
                <button
                  key={type.key}
                  onClick={() => setTimeRangeType(type.key)}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition-all ${
                    timeRangeType === type.key
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex h-48 items-center justify-center rounded-md bg-gradient-to-br from-slate-50 to-slate-100">
            {revenueTrend.length > 0 ? (
              <div className="w-full px-6">
                <div className="flex h-36 items-end justify-between gap-2">
                  {revenueTrend.map((item, index) => (
                    <div
                      key={index}
                      className="flex flex-1 flex-col items-center"
                    >
                      <div
                        className="w-full rounded-t-md bg-indigo-400 transition-all hover:bg-indigo-500"
                        style={{
                          height: `${Math.max(
                            40,
                            (item.value /
                              Math.max(
                                ...revenueTrend.map((r) => r.value || 1),
                              )) *
                              180,
                          )}px`,
                          minHeight: "40px",
                        }}
                      />
                      <p className="mt-1 text-xs text-slate-500">
                        {item.label}
                      </p>
                      <p className="text-xs text-slate-400">
                        {item.value} 积分(PT)
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center">
                <BarChart3 size={48} className="mx-auto mb-3 text-slate-300" />
                <p className="text-sm text-slate-400">暂无数据</p>
                <p className="mt-2 text-xs text-slate-300">暂无营收记录</p>
              </div>
            )}
          </div>
        </div>

        {/* 用户分布 */}
        <div className="rounded-md border border-slate-100 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">用户分布</h2>
              <p className="text-xs text-slate-500">平台用户类型占比</p>
            </div>
            <button
              onClick={() => router.push("/admin/users")}
              className="rounded-md bg-slate-50 p-2 transition-colors hover:bg-slate-100 hover:shadow-sm"
            >
              <ChevronRight size={18} className="text-slate-600" />
            </button>
          </div>

          {/* 总用户数和本月用户数统计 */}
          <div className="mb-4 grid grid-cols-2 gap-3">
            <div className="rounded-md bg-gradient-to-br from-indigo-50 to-indigo-100 p-3 text-center">
              <p className="text-xs text-indigo-600">系统总计</p>
              <p className="text-xl font-bold text-indigo-900">
                {totalUsersCount}
              </p>
              <p className="text-xs text-indigo-500">人</p>
            </div>
            <div className="rounded-md bg-gradient-to-br from-emerald-50 to-emerald-100 p-3 text-center">
              <p className="text-xs text-emerald-600">本月新增</p>
              <p className="text-xl font-bold text-emerald-900">
                {monthUsersCount}
              </p>
              <p className="text-xs text-emerald-500">人</p>
            </div>
          </div>

          {/* 角色分布 */}
          <div className="mb-6">
            <h3 className="mb-3 text-sm font-semibold text-slate-700">
              角色分布
            </h3>
            <div className="h-48 items-center justify-center rounded-md bg-gradient-to-br from-slate-50 to-slate-100 p-4">
              {userDistribution && userDistribution.length > 0 ? (
                <div className="w-full">
                  <div className="space-y-3">
                    {userDistribution.map((item, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="flex-1 text-sm text-slate-600">
                          {item.name}
                        </span>
                        <span className="text-sm font-medium text-slate-800">
                          {item.value}人
                        </span>
                        <div className="h-2 w-24 rounded-full bg-slate-200">
                          <div
                            className="h-2 rounded-full transition-all"
                            style={{
                              backgroundColor: item.color,
                              width: `${Math.max(5, (item.value / Math.max(1, ...userDistribution.map((u) => u.value))) * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center">
                  <div className="text-center">
                    <PieChart
                      size={48}
                      className="mx-auto mb-3 text-slate-300"
                    />
                    <p className="text-sm text-slate-400">暂无数据</p>
                    <p className="mt-2 text-xs text-slate-300">
                      本月暂无新增用户
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 年龄段分布 */}
          <div className="mb-6">
            <h3 className="mb-3 text-sm font-semibold text-slate-700">
              年龄段分布
            </h3>
            <div className="h-48 items-center justify-center rounded-md bg-gradient-to-br from-slate-50 to-slate-100 p-4">
              {ageRangeDistribution && ageRangeDistribution.length > 0 ? (
                <div className="w-full">
                  <div className="space-y-3">
                    {ageRangeDistribution.map((item, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="flex-1 text-sm text-slate-600">
                          {item.name}
                        </span>
                        <span className="text-sm font-medium text-slate-800">
                          {item.value}人
                        </span>
                        <div className="h-2 w-24 rounded-full bg-slate-200">
                          <div
                            className="h-2 rounded-full transition-all"
                            style={{
                              backgroundColor: item.color,
                              width: `${Math.max(5, (item.value / Math.max(1, ...ageRangeDistribution.map((u) => u.value))) * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center">
                  <div className="text-center">
                    <PieChart
                      size={48}
                      className="mx-auto mb-3 text-slate-300"
                    />
                    <p className="text-sm text-slate-400">暂无数据</p>
                    <p className="mt-2 text-xs text-slate-300">
                      暂无年龄段数据
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 性别分布 */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-slate-700">
              性别分布
            </h3>
            <div className="h-48 items-center justify-center rounded-md bg-gradient-to-br from-slate-50 to-slate-100 p-4">
              {genderDistribution && genderDistribution.length > 0 ? (
                <div className="w-full">
                  <div className="space-y-3">
                    {genderDistribution.map((item, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="flex-1 text-sm text-slate-600">
                          {item.name}
                        </span>
                        <span className="text-sm font-medium text-slate-800">
                          {item.value}人
                        </span>
                        <div className="h-2 w-24 rounded-full bg-slate-200">
                          <div
                            className="h-2 rounded-full transition-all"
                            style={{
                              backgroundColor: item.color,
                              width: `${Math.max(5, (item.value / Math.max(1, ...genderDistribution.map((u) => u.value))) * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center">
                  <div className="text-center">
                    <PieChart
                      size={48}
                      className="mx-auto mb-3 text-slate-300"
                    />
                    <p className="text-sm text-slate-400">暂无数据</p>
                    <p className="mt-2 text-xs text-slate-300">暂无性别数据</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
