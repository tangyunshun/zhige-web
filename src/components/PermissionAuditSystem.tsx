"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  Search,
  Filter,
  Calendar,
  User,
  Clock,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  PieChart,
  Activity,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

interface AuditLog {
  id: number;
  action: string;
  userId: string;
  roleId: string | null;
  permissionId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  description: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    email: string;
  };
}

interface AuditStats {
  summary: {
    totalLogs: number;
    uniqueActions: number;
    uniqueUsers: number;
  };
  actionStats: { action: string; count: number }[];
  topUsers: { userId: string; count: number; user: { name: string | null; email: string } }[];
  topRoles: { roleId: string | null; count: number; role: { name: string } | null }[];
}

export default function PermissionAuditSystem() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [stats, setStats] = useState<AuditStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [activeTab, setActiveTab] = useState<'logs' | 'stats'>('logs');
  
  // 筛选条件
  const [filters, setFilters] = useState({
    action: '',
    userId: '',
    roleId: '',
    startDate: '',
    endDate: '',
  });

  // 获取审计日志
  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('pageSize', pageSize.toString());
      if (filters.action) params.append('action', filters.action);
      if (filters.userId) params.append('userId', filters.userId);
      if (filters.roleId) params.append('roleId', filters.roleId);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await fetch(`/api/admin/permissions/audit?${params}`);
      const data = await response.json();
      if (data.success) {
        setLogs(data.data.logs);
        setTotalPages(data.data.pagination.totalPages);
      } else {
        toast.error(data.error || '获取审计日志失败');
      }
    } catch (error) {
      console.error('获取审计日志失败:', error);
      toast.error('获取审计日志失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取审计统计
  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const response = await fetch('/api/admin/permissions/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startDate: filters.startDate || undefined,
          endDate: filters.endDate || undefined,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setStats(data.data);
      } else {
        toast.error(data.error || '获取审计统计失败');
      }
    } catch (error) {
      console.error('获取审计统计失败:', error);
      toast.error('获取审计统计失败');
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page, filters]);

  useEffect(() => {
    if (activeTab === 'stats') {
      fetchStats();
    }
  }, [activeTab, filters.startDate, filters.endDate]);

  // 操作类型映射
  const actionTypeMap: Record<string, { label: string; color: string }> = {
    'grant': { label: '授予权限', color: 'bg-green-100 text-green-800' },
    'revoke': { label: '收回权限', color: 'bg-red-100 text-red-800' },
    'update': { label: '更新权限', color: 'bg-blue-100 text-blue-800' },
    'create': { label: '创建权限', color: 'bg-purple-100 text-purple-800' },
    'delete': { label: '删除权限', color: 'bg-orange-100 text-orange-800' },
    'batch_grant': { label: '批量授予', color: 'bg-green-100 text-green-800' },
    'batch_revoke': { label: '批量收回', color: 'bg-red-100 text-red-800' },
    'batch_replace': { label: '批量替换', color: 'bg-blue-100 text-blue-800' },
  };

  const getActionBadge = (action: string) => {
    const config = actionTypeMap[action] || { label: action, color: 'bg-slate-100 text-slate-800' };
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="h-6 w-6 text-indigo-600" />
          <h3 className="text-lg font-semibold text-slate-900">权限审计系统</h3>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => setActiveTab('logs')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'logs'
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
            }`}
          >
            操作日志
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'stats'
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
            }`}
          >
            统计分析
          </button>
        </div>
      </div>

      {/* 筛选栏 */}
      <div className="rounded-lg border border-slate-200 bg-white shadow-sm p-4">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
              操作类型
            </label>
            <select
              value={filters.action}
              onChange={(e) => setFilters({ ...filters, action: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="">全部</option>
              <option value="grant">授予权限</option>
              <option value="revoke">收回权限</option>
              <option value="update">更新权限</option>
              <option value="create">创建权限</option>
              <option value="delete">删除权限</option>
              <option value="batch_grant">批量授予</option>
              <option value="batch_revoke">批量收回</option>
              <option value="batch_replace">批量替换</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
              用户ID
            </label>
            <input
              type="text"
              value={filters.userId}
              onChange={(e) => setFilters({ ...filters, userId: e.target.value })}
              placeholder="输入用户ID"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
              角色ID
            </label>
            <input
              type="text"
              value={filters.roleId}
              onChange={(e) => setFilters({ ...filters, roleId: e.target.value })}
              placeholder="输入角色ID"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
              开始日期
            </label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
              结束日期
            </label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {activeTab === 'logs' ? (
        /* 操作日志 */
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">时间</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">操作人</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">操作类型</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">角色/权限</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">IP地址</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">描述</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center">
                      <Loader2 className="h-6 w-6 animate-spin text-indigo-600 mx-auto" />
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                      <AlertCircle className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                      暂无审计日志
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-sm font-medium text-slate-900">
                          {log.user?.name || '未知用户'}
                        </div>
                        <div className="text-xs text-slate-500">{log.user?.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        {getActionBadge(log.action)}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {log.roleId && <div>角色: {log.roleId}</div>}
                        {log.permissionId && <div>权限: {log.permissionId}</div>}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600 font-mono">
                        {log.ipAddress || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {log.description || '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* 分页 */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200">
            <div className="text-sm text-slate-600">
              第 {page} 页，共 {totalPages} 页
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1 || loading}
                className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-50"
              >
                <ChevronLeft size={16} />
                上一页
              </button>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages || loading}
                className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-50"
              >
                下一页
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* 统计分析 */
        <div className="space-y-6">
          {statsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            </div>
          ) : stats ? (
            <>
              {/* 概览卡片 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-lg border border-slate-200 bg-white p-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-lg bg-indigo-100">
                      <Activity className="h-6 w-6 text-indigo-600" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-slate-900">{stats.summary.totalLogs}</div>
                      <div className="text-sm text-slate-500">总操作数</div>
                    </div>
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-lg bg-green-100">
                      <BarChart3 className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-slate-900">{stats.summary.uniqueActions}</div>
                      <div className="text-sm text-slate-500">操作类型</div>
                    </div>
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-lg bg-purple-100">
                      <User className="h-6 w-6 text-purple-600" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-slate-900">{stats.summary.uniqueUsers}</div>
                      <div className="text-sm text-slate-500">操作用户</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 操作类型统计 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
                  <div className="p-4 border-b border-slate-200">
                    <h4 className="font-semibold text-slate-900">操作类型分布</h4>
                  </div>
                  <div className="p-4">
                    <div className="space-y-3">
                      {stats.actionStats.map((stat) => (
                        <div key={stat.action} className="flex items-center gap-3">
                          <div className="w-32 text-sm text-slate-600">
                            {actionTypeMap[stat.action]?.label || stat.action}
                          </div>
                          <div className="flex-1">
                            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-indigo-500 rounded-full"
                                style={{
                                  width: `${(stat.count / stats.summary.totalLogs) * 100}%`,
                                }}
                              />
                            </div>
                          </div>
                          <div className="w-16 text-right text-sm font-medium text-slate-900">
                            {stat.count}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 最活跃用户 */}
                <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
                  <div className="p-4 border-b border-slate-200">
                    <h4 className="font-semibold text-slate-900">最活跃用户</h4>
                  </div>
                  <div className="p-4">
                    <div className="space-y-3">
                      {stats.topUsers.map((user) => (
                        <div key={user.userId} className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                            <User className="h-4 w-4 text-indigo-600" />
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-medium text-slate-900">
                              {user.user?.name || '未知用户'}
                            </div>
                            <div className="text-xs text-slate-500">{user.user?.email}</div>
                          </div>
                          <div className="text-sm font-medium text-slate-900">
                            {user.count} 次
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-slate-500">
              <AlertCircle className="h-12 w-12 mx-auto mb-3 text-slate-300" />
              暂无统计数据
            </div>
          )}
        </div>
      )}
    </div>
  );
}
