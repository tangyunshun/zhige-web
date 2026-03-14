"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  FileText,
  Heart,
  Star,
  Share2,
  Download,
  Package,
  Coins,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Eye,
} from "lucide-react";
import { useAdmin } from "../components/AdminContext";
import AdminHeader from "../components/AdminHeader";

interface DailyStats {
  newUsers: number;
  newPosts: number;
  newResources: number;
  newDownloads: number;
  newPurchases: number;
  revenue: number;
}

interface TrendData {
  period: string;
  label: string;
  users: number;
  posts: number;
  resources: number;
  likes: number;
  favorites: number;
  downloads: number;
  revenue: number;
  comments: number;
}

interface AnalyticsData {
  trends: TrendData[];
  dailyStats: {
    today: DailyStats;
    yesterday: DailyStats;
    lastWeek: DailyStats;
  };
  comparisons: {
    monthOverMonth: {
      users: string;
      posts: string;
      resources: string;
      revenue: string;
      downloads: string;
    };
    yearOverYear: {
      users: string;
      posts: string;
      resources: string;
      revenue: string;
      downloads: string;
    };
  };
  userBehavior: {
    roleDistribution: { role: string; count: number }[];
    activeUsersLast7Days: number;
  };
  contentAnalysis: {
    byType: { type: string; count: number }[];
    topResources: {
      id: number;
      title: string;
      downloads: number;
      views: number;
      likes: number;
    }[];
  };
  revenueAnalysis: {
    daily: { day: number; revenue: number }[];
    byResourceType: any[];
  };
}

export default function AnalyticsPage() {
  const router = useRouter();
  const {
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

  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);

  // 监听日期、时间范围类型和刷新触发器的变化
  useEffect(() => {
    fetchAnalyticsData();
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
      handleExport();
    }
  }, [exportTrigger]);

  const fetchAnalyticsData = async () => {
    try {
      setIsLoading(true);
      const queryParams = getQueryParams();
      const queryString = new URLSearchParams({
        ...queryParams,
        timeRangeType,
      } as Record<string, string>).toString();
      const response = await fetch(`/api/admin/analytics?${queryString}`);
      const data = await response.json();
      if (data.success) {
        setAnalyticsData(data.data);
      }
    } catch (error) {
      console.error("获取分析数据失败:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = () => {
    if (!analyticsData) return;

    const csvContent = [
      ["指标", "今日", "昨日", "上周", "环比", "同比"],
      [
        "新增用户",
        analyticsData.dailyStats.today.newUsers,
        analyticsData.dailyStats.yesterday.newUsers,
        analyticsData.dailyStats.lastWeek.newUsers,
        analyticsData.comparisons.monthOverMonth.users,
        analyticsData.comparisons.yearOverYear.users,
      ],
      [
        "新增帖子",
        analyticsData.dailyStats.today.newPosts,
        analyticsData.dailyStats.yesterday.newPosts,
        analyticsData.dailyStats.lastWeek.newPosts,
        analyticsData.comparisons.monthOverMonth.posts,
        analyticsData.comparisons.yearOverYear.posts,
      ],
      [
        "新增资源",
        analyticsData.dailyStats.today.newResources,
        analyticsData.dailyStats.yesterday.newResources,
        analyticsData.dailyStats.lastWeek.newResources,
        analyticsData.comparisons.monthOverMonth.resources,
        analyticsData.comparisons.yearOverYear.resources,
      ],
      [
        "新增下载",
        analyticsData.dailyStats.today.newDownloads,
        analyticsData.dailyStats.yesterday.newDownloads,
        analyticsData.dailyStats.lastWeek.newDownloads,
        analyticsData.comparisons.monthOverMonth.downloads,
        analyticsData.comparisons.yearOverYear.downloads,
      ],
      [
        "营收",
        analyticsData.dailyStats.today.revenue,
        analyticsData.dailyStats.yesterday.revenue,
        analyticsData.dailyStats.lastWeek.revenue,
        analyticsData.comparisons.monthOverMonth.revenue,
        analyticsData.comparisons.yearOverYear.revenue,
      ],
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob(["\ufeff" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `数据分析报表_${selectedYear}-${String(selectedMonth).padStart(2, "0")}.csv`;
    link.click();
  };

  const getTrendIcon = (value: string) => {
    if (value.includes("+")) {
      return <TrendingUp size={16} className="text-emerald-600" />;
    } else if (value.includes("-")) {
      return <TrendingDown size={16} className="text-rose-600" />;
    }
    return <Minus size={16} className="text-slate-400" />;
  };

  const getTrendColor = (value: string) => {
    if (value.includes("+")) return "text-emerald-600";
    if (value.includes("-")) return "text-rose-600";
    return "text-slate-500";
  };

  return (
    <div className="w-full space-y-6">
      {/* 顶部导航 - 使用共享组件 */}
      <AdminHeader
        title="数据分析"
        subtitle="详细的业务数据分析报表"
        showBackButton={true}
        backButtonText="返回大盘"
        backButtonHref="/admin"
        isLoading={isLoading}
      />

      {/* 今日/昨日/上周对比 */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
        {[
          {
            label: "新增用户",
            today: analyticsData?.dailyStats.today.newUsers || 0,
            yesterday: analyticsData?.dailyStats.yesterday.newUsers || 0,
            lastWeek: analyticsData?.dailyStats.lastWeek.newUsers || 0,
            icon: Users,
            color: "bg-indigo-100 text-indigo-600",
          },
          {
            label: "新增帖子",
            today: analyticsData?.dailyStats.today.newPosts || 0,
            yesterday: analyticsData?.dailyStats.yesterday.newPosts || 0,
            lastWeek: analyticsData?.dailyStats.lastWeek.newPosts || 0,
            icon: FileText,
            color: "bg-blue-100 text-blue-600",
          },
          {
            label: "新增资源",
            today: analyticsData?.dailyStats.today.newResources || 0,
            yesterday: analyticsData?.dailyStats.yesterday.newResources || 0,
            lastWeek: analyticsData?.dailyStats.lastWeek.newResources || 0,
            icon: Package,
            color: "bg-amber-100 text-amber-600",
          },
          {
            label: "新增下载",
            today: analyticsData?.dailyStats.today.newDownloads || 0,
            yesterday: analyticsData?.dailyStats.yesterday.newDownloads || 0,
            lastWeek: analyticsData?.dailyStats.lastWeek.newDownloads || 0,
            icon: Download,
            color: "bg-emerald-100 text-emerald-600",
          },
          {
            label: "今日营收",
            today: analyticsData?.dailyStats.today.revenue || 0,
            yesterday: analyticsData?.dailyStats.yesterday.revenue || 0,
            lastWeek: analyticsData?.dailyStats.lastWeek.revenue || 0,
            icon: Coins,
            color: "bg-purple-100 text-purple-600",
            isCurrency: true,
          },
        ].map((item, index) => (
          <div
            key={index}
            className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm"
          >
            <div className="mb-3 flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${item.color}`}
              >
                <item.icon size={20} />
              </div>
              <span className="text-sm text-slate-500">{item.label}</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">今日</span>
                <span className="text-lg font-bold text-slate-900">
                  {isLoading
                    ? "-"
                    : item.isCurrency
                      ? `${item.today} 积分`
                      : item.today}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">昨日</span>
                <span className="text-sm text-slate-600">
                  {isLoading
                    ? "-"
                    : item.isCurrency
                      ? `${item.yesterday} 积分`
                      : item.yesterday}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">上周</span>
                <span className="text-sm text-slate-600">
                  {isLoading
                    ? "-"
                    : item.isCurrency
                      ? `${item.lastWeek} 积分`
                      : item.lastWeek}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 环比同比 */}
      <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-slate-900">环比同比分析</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
          {[
            {
              label: "用户增长",
              mom: analyticsData?.comparisons.monthOverMonth.users,
              yoy: analyticsData?.comparisons.yearOverYear.users,
            },
            {
              label: "帖子增长",
              mom: analyticsData?.comparisons.monthOverMonth.posts,
              yoy: analyticsData?.comparisons.yearOverYear.posts,
            },
            {
              label: "资源增长",
              mom: analyticsData?.comparisons.monthOverMonth.resources,
              yoy: analyticsData?.comparisons.yearOverYear.resources,
            },
            {
              label: "营收增长",
              mom: analyticsData?.comparisons.monthOverMonth.revenue,
              yoy: analyticsData?.comparisons.yearOverYear.revenue,
            },
            {
              label: "下载增长",
              mom: analyticsData?.comparisons.monthOverMonth.downloads,
              yoy: analyticsData?.comparisons.yearOverYear.downloads,
            },
          ].map((item, index) => (
            <div key={index} className="rounded-lg bg-slate-50 p-4">
              <p className="mb-2 text-sm text-slate-500">{item.label}</p>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">环比</span>
                  <div
                    className={`flex items-center gap-1 ${getTrendColor(item.mom || "0%")}`}
                  >
                    {getTrendIcon(item.mom || "0%")}
                    <span className="text-sm font-medium">
                      {item.mom || "0.0%"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">同比</span>
                  <div
                    className={`flex items-center gap-1 ${getTrendColor(item.yoy || "0%")}`}
                  >
                    {getTrendIcon(item.yoy || "0%")}
                    <span className="text-sm font-medium">
                      {item.yoy || "0.0%"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 趋势图表 */}
      <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">趋势分析</h2>
            <p className="text-xs text-slate-500">
              {timeRangeType === "monthly" && "近6个月数据变化趋势"}
              {timeRangeType === "quarterly" && "近4个季度数据变化趋势"}
              {timeRangeType === "yearly" && "近5年数据变化趋势"}
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
            <button
              onClick={() => setTimeRangeType("monthly")}
              className={`px-4 py-2 text-sm font-medium transition-all ${timeRangeType === "monthly" ? "rounded-md bg-indigo-600 text-white shadow-sm" : "text-slate-700 hover:bg-slate-50"}`}
            >
              月度
            </button>
            <button
              onClick={() => setTimeRangeType("quarterly")}
              className={`px-4 py-2 text-sm font-medium transition-all ${timeRangeType === "quarterly" ? "rounded-md bg-indigo-600 text-white shadow-sm" : "text-slate-700 hover:bg-slate-50"}`}
            >
              季度
            </button>
            <button
              onClick={() => setTimeRangeType("yearly")}
              className={`px-4 py-2 text-sm font-medium transition-all ${timeRangeType === "yearly" ? "rounded-md bg-indigo-600 text-white shadow-sm" : "text-slate-700 hover:bg-slate-50"}`}
            >
              年度
            </button>
          </div>
        </div>
        {analyticsData?.trends && analyticsData.trends.length > 0 ? (
          <div className="space-y-6">
            {/* 用户趋势 */}
            <div>
              <h3 className="mb-3 text-sm font-medium text-slate-700">
                新增用户趋势
              </h3>
              <div className="flex h-32 items-end gap-2">
                {analyticsData.trends.map((item, index) => (
                  <div
                    key={index}
                    className="flex flex-1 flex-col items-center"
                  >
                    <div
                      className="w-full rounded-t-md bg-indigo-400 transition-all hover:bg-indigo-500"
                      style={{
                        height: `${Math.max(20, (item.users / Math.max(...analyticsData.trends.map((t) => t.users || 1))) * 100)}px`,
                      }}
                    />
                    <p className="mt-1 text-xs text-slate-500">{item.label}</p>
                    <p className="text-xs text-slate-400">{item.users}人</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 营收趋势 */}
            <div>
              <h3 className="mb-3 text-sm font-medium text-slate-700">
                营收趋势
              </h3>
              <div className="flex h-32 items-end gap-2">
                {analyticsData.trends.map((item, index) => (
                  <div
                    key={index}
                    className="flex flex-1 flex-col items-center"
                  >
                    <div
                      className="w-full rounded-t-md bg-emerald-400 transition-all hover:bg-emerald-500"
                      style={{
                        height: `${Math.max(20, (item.revenue / Math.max(...analyticsData.trends.map((t) => t.revenue || 1))) * 100)}px`,
                      }}
                    />
                    <p className="mt-1 text-xs text-slate-500">{item.label}</p>
                    <p className="text-xs text-slate-400">
                      {item.revenue}积分(PT)
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 资源趋势 */}
            <div>
              <h3 className="mb-3 text-sm font-medium text-slate-700">
                资源发布趋势
              </h3>
              <div className="flex h-32 items-end gap-2">
                {analyticsData.trends.map((item, index) => (
                  <div
                    key={index}
                    className="flex flex-1 flex-col items-center"
                  >
                    <div
                      className="w-full rounded-t-md bg-amber-400 transition-all hover:bg-amber-500"
                      style={{
                        height: `${Math.max(20, (item.resources / Math.max(...analyticsData.trends.map((t) => t.resources || 1))) * 100)}px`,
                      }}
                    />
                    <p className="mt-1 text-xs text-slate-500">{item.label}</p>
                    <p className="text-xs text-slate-400">{item.resources}个</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-80 items-center justify-center rounded-lg bg-gradient-to-br from-slate-50 to-slate-100">
            <div className="text-center">
              <BarChart3 size={64} className="mx-auto mb-4 text-indigo-300" />
              <p className="text-sm text-slate-500">暂无数据</p>
            </div>
          </div>
        )}
      </div>

      {/* 内容分析和用户分布 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 内容类型分布 */}
        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-900">
            资源类型分布
          </h2>
          {analyticsData?.contentAnalysis?.byType &&
          analyticsData.contentAnalysis.byType.length > 0 ? (
            <div className="space-y-4">
              {analyticsData.contentAnalysis.byType.map((item, index) => {
                const percentage =
                  (item.count /
                    Math.max(
                      ...analyticsData.contentAnalysis.byType.map(
                        (t) => t.count,
                      ),
                    )) *
                  100;
                return (
                  <div key={index} className="flex flex-col space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-700">
                        {item.type}
                      </span>
                      <span className="text-sm font-bold text-slate-900">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-300 transition-all duration-500 ease-out"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <div className="flex justify-end">
                      <span className="text-xs text-slate-500">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex h-40 items-center justify-center">
              <p className="text-sm text-slate-400">暂无数据</p>
            </div>
          )}
        </div>

        {/* 用户角色分布 */}
        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-900">
            用户角色分布
          </h2>
          {analyticsData?.userBehavior?.roleDistribution &&
          analyticsData.userBehavior.roleDistribution.length > 0 ? (
            <div className="space-y-3">
              {analyticsData.userBehavior.roleDistribution.map(
                (item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between"
                  >
                    <span className="text-sm text-slate-600">
                      {item.role === "user"
                        ? "普通用户"
                        : item.role === "creator"
                          ? "创作者"
                          : item.role === "admin"
                            ? "管理员"
                            : item.role === "super_admin"
                              ? "超级管理员"
                              : item.role}
                    </span>
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-400"
                          style={{
                            width: `${(item.count / Math.max(...analyticsData.userBehavior.roleDistribution.map((t) => t.count))) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="w-12 text-right text-sm font-medium text-slate-900">
                        {item.count}人
                      </span>
                    </div>
                  </div>
                ),
              )}
            </div>
          ) : (
            <div className="flex h-40 items-center justify-center">
              <p className="text-sm text-slate-400">暂无数据</p>
            </div>
          )}
        </div>
      </div>

      {/* 热门资源 */}
      <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          热门资源 TOP10
        </h2>
        {analyticsData?.contentAnalysis?.topResources &&
        analyticsData.contentAnalysis.topResources.length > 0 ? (
          <div className="overflow-x-auto rounded-lg border border-slate-100">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                    排名
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                    资源名称
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">
                    下载量
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">
                    浏览量
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">
                    点赞数
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {analyticsData.contentAnalysis.topResources.map(
                  (resource, index) => (
                    <tr
                      key={resource.id}
                      onClick={() =>
                        router.push(`/admin/resources/detail/${resource.id}`)
                      }
                      className="cursor-pointer transition-all duration-200 hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-6 py-4">
                        <span
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                            index < 3
                              ? index === 0
                                ? "bg-amber-100 text-amber-600"
                                : index === 1
                                  ? "bg-slate-100 text-slate-600"
                                  : "bg-orange-50 text-orange-600"
                              : "bg-slate-50 text-slate-500"
                          }`}
                        >
                          {index + 1}
                        </span>
                      </td>
                      <td className="max-w-xs truncate px-6 py-4">
                        <div className="flex items-center">
                          <div className="text-sm font-medium text-slate-900">
                            {resource.title}
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right text-sm text-slate-700">
                        <div className="flex items-center justify-end gap-1">
                          <Download size={14} className="text-slate-400" />
                          <span>{resource.downloads}</span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right text-sm text-slate-700">
                        <div className="flex items-center justify-end gap-1">
                          <Eye size={14} className="text-slate-400" />
                          <span>{resource.views}</span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right text-sm text-slate-700">
                        <div className="flex items-center justify-end gap-1">
                          <Heart size={14} className="text-slate-400" />
                          <span>{resource.likes}</span>
                        </div>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex h-40 items-center justify-center">
            <p className="text-sm text-slate-400">暂无数据</p>
          </div>
        )}
      </div>
    </div>
  );
}
