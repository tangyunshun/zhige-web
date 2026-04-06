"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  TrendingUp,
  Users,
  Download,
  Eye,
  Heart,
  Share2,
  MessageSquare,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  PieChart,
  LineChart,
} from "lucide-react";
import { useAdmin } from '@/app/admin/components/AdminContext';
import AdminHeader from '@/app/admin/components/AdminHeader';

interface OperationStats {
  dailyActiveUsers: number;
  dailyActiveUsersTrend: number;
  newUsers: number;
  newUsersTrend: number;
  totalDownloads: number;
  downloadsTrend: number;
  totalUploads: number;
  uploadsTrend: number;
}

interface ChartData {
  labels: string[];
  values: number[];
}

export default function OperationsCenterPage() {
  const router = useRouter();
  const { user } = useAdmin();
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d">("7d");
  const [stats, setStats] = useState<OperationStats>({
    dailyActiveUsers: 12580,
    dailyActiveUsersTrend: 12.5,
    newUsers: 1256,
    newUsersTrend: 8.3,
    totalDownloads: 45680,
    downloadsTrend: 15.2,
    totalUploads: 3240,
    uploadsTrend: -2.1,
  });

  useEffect(() => {
    fetchStats();
  }, [timeRange]);

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      // 模拟API调用
      await new Promise((resolve) => setTimeout(resolve, 500));
      setIsLoading(false);
    } catch (error) {
      console.error("获取运营数据失败:", error);
      setIsLoading(false);
    }
  };

  // 模拟图表数据
  const userTrendData = {
    labels: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    values: [1200, 1350, 1280, 1420, 1380, 1650, 1580],
  };

  const downloadTrendData = {
    labels: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    values: [5200, 5800, 5600, 6200, 5900, 7200, 6800],
  };

  const userDistributionData = [
    { name: "普通用户", value: 65, color: "#6366f1" },
    { name: "会员用户", value: 25, color: "#8b5cf6" },
    { name: "创作者", value: 8, color: "#ec4899" },
    { name: "管理员", value: 2, color: "#10b981" },
  ];

  const topResources = [
    { id: 1, title: "React 18 完整教程", downloads: 1250, likes: 856, author: "张三" },
    { id: 2, title: "Vue 3 组件库设计", downloads: 980, likes: 642, author: "李四" },
    { id: 3, title: "Node.js 后端开发", downloads: 856, likes: 534, author: "王五" },
    { id: 4, title: "TypeScript 进阶", downloads: 742, likes: 498, author: "赵六" },
    { id: 5, title: "Next.js 全栈开发", downloads: 680, likes: 456, author: "钱七" },
  ];

  return (
    <div className="w-full space-y-6">
      <AdminHeader
        title="平台运营中心"
        subtitle="全面掌握平台运营数据，助力业务增长"
        isLoading={isLoading}
      />

      {/* 时间范围选择 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
          {[
            { key: "7d", label: "近7天" },
            { key: "30d", label: "近30天" },
            { key: "90d", label: "近90天" },
          ].map((range) => (
            <button
              key={range.key}
              onClick={() => setTimeRange(range.key as "7d" | "30d" | "90d")}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition-all ${
                timeRange === range.key
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
        <button className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
          <Download size={18} />
          导出报表
        </button>
      </div>

      {/* 核心指标 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">日活跃用户</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{stats.dailyActiveUsers.toLocaleString()}</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100">
              <Users className="text-indigo-600" size={24} />
            </div>
          </div>
          <div className={`mt-4 flex items-center gap-1 text-sm ${stats.dailyActiveUsersTrend >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
            {stats.dailyActiveUsersTrend >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
            <span>{Math.abs(stats.dailyActiveUsersTrend)}% 较上期</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">新增用户</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{stats.newUsers.toLocaleString()}</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100">
              <TrendingUp className="text-emerald-600" size={24} />
            </div>
          </div>
          <div className={`mt-4 flex items-center gap-1 text-sm ${stats.newUsersTrend >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
            {stats.newUsersTrend >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
            <span>{Math.abs(stats.newUsersTrend)}% 较上期</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">资源下载</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{stats.totalDownloads.toLocaleString()}</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
              <Download className="text-blue-600" size={24} />
            </div>
          </div>
          <div className={`mt-4 flex items-center gap-1 text-sm ${stats.downloadsTrend >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
            {stats.downloadsTrend >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
            <span>{Math.abs(stats.downloadsTrend)}% 较上期</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">资源上传</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{stats.totalUploads.toLocaleString()}</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
              <Activity className="text-purple-600" size={24} />
            </div>
          </div>
          <div className={`mt-4 flex items-center gap-1 text-sm ${stats.uploadsTrend >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
            {stats.uploadsTrend >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
            <span>{Math.abs(stats.uploadsTrend)}% 较上期</span>
          </div>
        </div>
      </div>

      {/* 图表区域 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 用户趋势图 */}
        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">用户活跃趋势</h3>
              <p className="text-sm text-slate-500">近7天用户活跃度变化</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50">
              <LineChart className="text-indigo-600" size={20} />
            </div>
          </div>
          <div className="h-64 rounded-lg bg-gradient-to-br from-slate-50 to-slate-100 p-4">
            <div className="flex h-full items-end justify-between gap-2">
              {userTrendData.values.map((value, index) => (
                <div key={index} className="flex flex-1 flex-col items-center">
                  <div
                    className="w-full rounded-t-md bg-indigo-400 transition-all hover:bg-indigo-500"
                    style={{
                      height: `${(value / Math.max(...userTrendData.values)) * 100}%`,
                      minHeight: "20px",
                    }}
                  />
                  <p className="mt-2 text-xs text-slate-500">{userTrendData.labels[index]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 下载趋势图 */}
        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">下载量趋势</h3>
              <p className="text-sm text-slate-500">近7天资源下载量变化</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
              <BarChart3 className="text-blue-600" size={20} />
            </div>
          </div>
          <div className="h-64 rounded-lg bg-gradient-to-br from-slate-50 to-slate-100 p-4">
            <div className="flex h-full items-end justify-between gap-2">
              {downloadTrendData.values.map((value, index) => (
                <div key={index} className="flex flex-1 flex-col items-center">
                  <div
                    className="w-full rounded-t-md bg-blue-400 transition-all hover:bg-blue-500"
                    style={{
                      height: `${(value / Math.max(...downloadTrendData.values)) * 100}%`,
                      minHeight: "20px",
                    }}
                  />
                  <p className="mt-2 text-xs text-slate-500">{downloadTrendData.labels[index]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 用户分布和热门资源 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 用户分布 */}
        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">用户分布</h3>
              <p className="text-sm text-slate-500">平台用户类型占比</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50">
              <PieChart className="text-purple-600" size={20} />
            </div>
          </div>
          <div className="space-y-4">
            {userDistributionData.map((item, index) => (
              <div key={index} className="flex items-center gap-4">
                <div
                  className="h-4 w-4 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="flex-1 text-sm text-slate-600">{item.name}</span>
                <div className="flex items-center gap-3">
                  <div className="h-2 w-32 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full transition-all"
                      style={{
                        backgroundColor: item.color,
                        width: `${item.value}%`,
                      }}
                    />
                  </div>
                  <span className="w-12 text-right text-sm font-medium text-slate-900">{item.value}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 热门资源 */}
        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">热门资源</h3>
              <p className="text-sm text-slate-500">下载量最高的资源排行</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50">
              <TrendingUp className="text-amber-600" size={20} />
            </div>
          </div>
          <div className="space-y-4">
            {topResources.map((resource, index) => (
              <div
                key={resource.id}
                className="flex items-center gap-4 rounded-lg bg-slate-50 p-3"
              >
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold ${
                  index < 3 ? "bg-amber-100 text-amber-700" : "bg-slate-200 text-slate-600"
                }`}>
                  {index + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">{resource.title}</p>
                  <p className="text-xs text-slate-500">by {resource.author}</p>
                </div>
                <div className="flex items-center gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-1">
                    <Download size={14} />
                    {resource.downloads}
                  </span>
                  <span className="flex items-center gap-1">
                    <Heart size={14} />
                    {resource.likes}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 快捷入口 */}
      <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-bold text-slate-900">运营工具</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            onClick={() => router.push("/admin/operations/announcements")}
            className="flex items-center gap-3 rounded-xl bg-gradient-to-br from-indigo-50 to-indigo-100 p-4 transition-all hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500 text-white">
              <MessageSquare size={24} />
            </div>
            <div className="text-left">
              <p className="font-medium text-slate-900">全局公告</p>
              <p className="text-xs text-slate-500">发布平台公告</p>
            </div>
          </button>

          <button
            onClick={() => router.push("/admin/operations/notifications")}
            className="flex items-center gap-3 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100 p-4 transition-all hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500 text-white">
              <Activity size={24} />
            </div>
            <div className="text-left">
              <p className="font-medium text-slate-900">消息推送</p>
              <p className="text-xs text-slate-500">管理消息推送</p>
            </div>
          </button>

          <button
            onClick={() => router.push("/admin/operations/banners")}
            className="flex items-center gap-3 rounded-xl bg-gradient-to-br from-purple-50 to-purple-100 p-4 transition-all hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500 text-white">
              <Calendar size={24} />
            </div>
            <div className="text-left">
              <p className="font-medium text-slate-900">轮播图管理</p>
              <p className="text-xs text-slate-500">配置首页轮播</p>
            </div>
          </button>

          <button
            onClick={() => router.push("/admin")}
            className="flex items-center gap-3 rounded-xl bg-gradient-to-br from-amber-50 to-amber-100 p-4 transition-all hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500 text-white">
              <BarChart3 size={24} />
            </div>
            <div className="text-left">
              <p className="font-medium text-slate-900">全站数据</p>
              <p className="text-xs text-slate-500">查看详细数据</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
