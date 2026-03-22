"use client";

import React, { useState, useEffect } from "react";
import {
  BarChart3,
  TrendingUp,
  Users,
  Shield,
  Clock,
  AlertCircle,
  Loader2,
  Calendar,
  ChevronDown,
  PieChart,
  Activity,
} from "lucide-react";
import { toast } from "sonner";

interface AnalyticsData {
  period: string;
  summary: {
    totalRequests: number;
    approvalRate: number;
    totalGrants: number;
    totalRevokes: number;
    expiringPermissions: number;
    netChange: number;
  };
  requestStats: {
    pending: number;
    approved: number;
    rejected: number;
    revoked: number;
  };
  dailyActiveUsers: {
    date: string;
    activeUsers: number;
    totalOperations: number;
  }[];
  permissionDistribution: {
    permissionId: string;
    count: number;
    permission: {
      name: string;
      module: string;
    } | null;
  }[];
  rolePermissionStats: {
    roleId: string;
    count: number;
    role: {
      name: string;
    } | null;
  }[];
  userPermissionStats: {
    userId: string;
    count: number;
    user: {
      name: string | null;
      email: string;
    } | null;
  }[];
}

export default function PermissionAnalytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState("30d");
  const [activeTab, setActiveTab] = useState<
    "overview" | "distribution" | "trends"
  >("overview");

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/permissions/analytics?period=${period}`);
      const result = await response.json();
      alert(`API返回: ${JSON.stringify(result, null, 2)}`);
      if (result.success) {
        setData(result.data);
      } else {
        setError(result.error || '获取分析数据失败');
        toast.error(result.error || '获取分析数据失败');
      }
    } catch (error) {
      console.error('获取分析数据失败:', error);
      alert(`请求错误: ${error}`);
      setError('获取分析数据失败');
      toast.error('获取分析数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const periodOptions = [
    { value: "7d", label: "最近7天" },
    { value: "30d", label: "最近30天" },
    { value: "90d", label: "最近90天" },
    { value: "1y", label: "最近1年" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center text-slate-500">
        <AlertCircle className="mx-auto mb-3 h-12 w-12 text-red-300" />
        <p className="text-red-500">{error}</p>
        <button
          onClick={fetchAnalytics}
          className="mt-4 rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
        >
          重试
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="py-12 text-center text-slate-500">
        <AlertCircle className="mx-auto mb-3 h-12 w-12 text-slate-300" />
        暂无分析数据
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 标题和筛选 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-indigo-600" />
          <h3 className="text-lg font-semibold text-slate-900">权限使用分析</h3>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            {periodOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <div className="flex space-x-2">
            <button
              onClick={() => setActiveTab("overview")}
              className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === "overview"
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              概览
            </button>
            <button
              onClick={() => setActiveTab("distribution")}
              className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === "distribution"
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              分布
            </button>
            <button
              onClick={() => setActiveTab("trends")}
              className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === "trends"
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              趋势
            </button>
          </div>
        </div>
      </div>

      {activeTab === "overview" && (
        <>
          {/* 关键指标卡片 */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    权限申请总数
                  </p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {data.summary.totalRequests}
                  </p>
                </div>
                <div className="rounded-lg bg-blue-100 p-3">
                  <Shield className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="font-medium text-green-600">
                  {data.summary.approvalRate}%
                </span>
                <span className="ml-1 text-slate-500">通过率</span>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">权限分配</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {data.summary.totalGrants}
                  </p>
                </div>
                <div className="rounded-lg bg-green-100 p-3">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-slate-500">收回: </span>
                <span className="ml-1 font-medium text-red-600">
                  {data.summary.totalRevokes}
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">净增长</p>
                  <p
                    className={`mt-1 text-2xl font-bold ${
                      data.summary.netChange >= 0
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {data.summary.netChange >= 0 ? "+" : ""}
                    {data.summary.netChange}
                  </p>
                </div>
                <div className="rounded-lg bg-indigo-100 p-3">
                  <Activity className="h-6 w-6 text-indigo-600" />
                </div>
              </div>
              <div className="mt-4 text-sm text-slate-500">分配 - 收回</div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">即将过期</p>
                  <p className="mt-1 text-2xl font-bold text-amber-600">
                    {data.summary.expiringPermissions}
                  </p>
                </div>
                <div className="rounded-lg bg-amber-100 p-3">
                  <Clock className="h-6 w-6 text-amber-600" />
                </div>
              </div>
              <div className="mt-4 text-sm text-slate-500">7天内过期</div>
            </div>
          </div>

          {/* 申请状态分布 */}
          <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-4">
              <h4 className="font-semibold text-slate-900">申请状态分布</h4>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                <div className="rounded-lg bg-blue-50 p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {data.requestStats.pending}
                  </div>
                  <div className="mt-1 text-sm text-blue-700">待处理</div>
                </div>
                <div className="rounded-lg bg-green-50 p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {data.requestStats.approved}
                  </div>
                  <div className="mt-1 text-sm text-green-700">已通过</div>
                </div>
                <div className="rounded-lg bg-red-50 p-4 text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {data.requestStats.rejected}
                  </div>
                  <div className="mt-1 text-sm text-red-700">已拒绝</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-4 text-center">
                  <div className="text-2xl font-bold text-slate-600">
                    {data.requestStats.revoked}
                  </div>
                  <div className="mt-1 text-sm text-slate-700">已收回</div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === "distribution" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* 权限分布 */}
          <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-4">
              <h4 className="font-semibold text-slate-900">热门权限分布</h4>
            </div>
            <div className="max-h-[400px] overflow-y-auto p-4">
              {data.permissionDistribution.length === 0 ? (
                <div className="py-8 text-center text-slate-500">
                  暂无权限分布数据
                </div>
              ) : (
                <div className="space-y-3">
                  {data.permissionDistribution.map((item, index) => (
                    <div
                      key={item.permissionId}
                      className="flex items-center gap-3"
                    >
                      <div className="w-6 text-center text-sm text-slate-400">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="mb-1 flex items-center justify-between">
                          <span className="text-sm font-medium text-slate-700">
                            {item.permission?.name || item.permissionId}
                          </span>
                          <span className="text-sm text-slate-500">
                            {item.count}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-indigo-500"
                            style={{
                              width: `${(item.count / (data.permissionDistribution[0]?.count || 1)) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 角色权限分布 */}
          <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-4">
              <h4 className="font-semibold text-slate-900">角色权限数量</h4>
            </div>
            <div className="p-4">
              {data.rolePermissionStats.length === 0 ? (
                <div className="py-8 text-center text-slate-500">
                  暂无角色权限数据
                </div>
              ) : (
                <div className="space-y-3">
                  {data.rolePermissionStats.map((item) => (
                    <div key={item.roleId} className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100">
                        <Shield className="h-4 w-4 text-indigo-600" />
                      </div>
                      <div className="flex-1">
                        <div className="mb-1 flex items-center justify-between">
                          <span className="text-sm font-medium text-slate-700">
                            {item.role?.name || item.roleId}
                          </span>
                          <span className="text-sm text-slate-500">
                            {item.count} 个权限
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-green-500"
                            style={{
                              width: `${(item.count / Math.max(...data.rolePermissionStats.map((r) => r.count), 1)) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 用户权限排行 */}
          <div className="rounded-lg border border-slate-200 bg-white shadow-sm lg:col-span-2">
            <div className="border-b border-slate-200 p-4">
              <h4 className="font-semibold text-slate-900">用户权限数量排行</h4>
            </div>
            <div className="p-4">
              {data.userPermissionStats.length === 0 ? (
                <div className="py-8 text-center text-slate-500">
                  暂无用户权限数据
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {data.userPermissionStats.map((item, index) => (
                    <div
                      key={item.userId}
                      className="flex items-center gap-3 rounded-lg bg-slate-50 p-3"
                    >
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                          index < 3
                            ? "bg-amber-100 text-amber-700"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {index + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium text-slate-900">
                          {item.user?.name || item.user?.email || item.userId}
                        </div>
                        <div className="truncate text-xs text-slate-500">
                          {item.user?.email || ""}
                        </div>
                      </div>
                      <div className="text-lg font-bold text-indigo-600">
                        {item.count}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "trends" && (
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-4">
            <h4 className="font-semibold text-slate-900">活跃用户趋势</h4>
          </div>
          <div className="p-4">
            {data.dailyActiveUsers.length === 0 ? (
              <div className="py-8 text-center text-slate-500">
                暂无趋势数据
              </div>
            ) : (
              <div className="space-y-4">
                {data.dailyActiveUsers.map((day) => (
                  <div key={day.date} className="flex items-center gap-4">
                    <div className="w-24 text-sm text-slate-600">
                      {new Date(day.date).toLocaleDateString()}
                    </div>
                    <div className="flex-1">
                      <div className="mb-1 flex items-center gap-4">
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4 text-indigo-500" />
                          <span className="text-sm font-medium text-slate-700">
                            {day.activeUsers} 活跃用户
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Activity className="h-4 w-4 text-green-500" />
                          <span className="text-sm font-medium text-slate-700">
                            {day.totalOperations} 操作
                          </span>
                        </div>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-indigo-500"
                          style={{
                            width: `${Math.min((day.totalOperations / Math.max(...data.dailyActiveUsers.map((d) => d.totalOperations), 1)) * 100, 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
