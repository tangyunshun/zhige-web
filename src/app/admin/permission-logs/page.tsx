"use client";

import React, { useState, useEffect } from "react";
import {
  Shield,
  Clock,
  User,
  Key,
  AlertCircle,
  RefreshCw,
  Search,
  Filter,
  Download,
} from "lucide-react";
import { useAdmin } from "../components/AdminContext";

interface PermissionLog {
  id: number;
  action: string;
  userId: string;
  roleId?: string;
  permissionId?: string;
  ipAddress?: string;
  userAgent?: string;
  description?: string;
  createdAt: Date;
  user?: {
    id: string;
    username: string;
  };
}

export default function PermissionLogsPage() {
  const { checkPermission, hasRole } = useAdmin();
  const [logs, setLogs] = useState<PermissionLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasAccess, setHasAccess] = useState(false);
  const [filter, setFilter] = useState({
    action: "",
    userId: "",
    roleId: "",
    permissionId: "",
    startDate: "",
    endDate: "",
  });

  const fetchLogs = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/permission-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(filter),
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setLogs(data.data.logs || []);
        } else {
          setError(data.error || "获取权限日志失败");
        }
      } else {
        const errorData = await response.json();
        setError(errorData.error || "获取权限日志失败");
      }
    } catch (error) {
      console.error("获取权限日志失败:", error);
      setError("网络错误，请稍后重试");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const checkAccess = async () => {
      // 检查用户是否拥有查看权限日志的权限
      const canAccess =
        (await checkPermission("system:security")) ||
        hasRole("super_admin") ||
        hasRole("admin");
      setHasAccess(canAccess);
      if (canAccess) {
        fetchLogs();
      }
    };
    checkAccess();
  }, [checkPermission, hasRole]);

  const handleFilterChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFilter((prev) => ({ ...prev, [name]: value }));
  };

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchLogs();
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case "assign":
        return "分配权限";
      case "revoke":
        return "撤销权限";
      case "check":
        return "权限检查";
      case "update":
        return "更新权限";
      default:
        return action;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case "assign":
        return "bg-emerald-100 text-emerald-800";
      case "revoke":
        return "bg-rose-100 text-rose-800";
      case "check":
        return "bg-blue-100 text-blue-800";
      case "update":
        return "bg-amber-100 text-amber-800";
      default:
        return "bg-slate-100 text-slate-800";
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex items-center gap-2 text-slate-400">
          <RefreshCw size={20} className="animate-spin" />
          加载中...
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-6 text-white shadow-lg">
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold">权限日志</h1>
              <p className="mt-1 text-sm text-indigo-100">
                查看权限变更和访问情况的日志
              </p>
            </div>
            <Shield className="h-12 w-12 text-white/20" />
          </div>
        </div>

        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-600">
          <div className="flex items-center gap-2">
            <AlertCircle size={20} />
            <span>您没有权限访问此页面</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-6 text-white shadow-lg">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">权限日志</h1>
            <p className="mt-1 text-sm text-indigo-100">
              查看权限变更和访问情况的日志
            </p>
          </div>
          <Shield className="h-12 w-12 text-white/20" />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-slate-700">筛选日志</h2>
        <form
          onSubmit={handleFilterSubmit}
          className="grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              操作类型
            </label>
            <select
              name="action"
              value={filter.action}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">全部操作</option>
              <option value="assign">分配权限</option>
              <option value="revoke">撤销权限</option>
              <option value="check">权限检查</option>
              <option value="update">更新权限</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              用户ID
            </label>
            <input
              type="text"
              name="userId"
              value={filter.userId}
              onChange={handleFilterChange}
              placeholder="输入用户ID"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              角色ID
            </label>
            <input
              type="text"
              name="roleId"
              value={filter.roleId}
              onChange={handleFilterChange}
              placeholder="输入角色ID"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              权限ID
            </label>
            <input
              type="text"
              name="permissionId"
              value={filter.permissionId}
              onChange={handleFilterChange}
              placeholder="输入权限ID"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              开始日期
            </label>
            <input
              type="date"
              name="startDate"
              value={filter.startDate}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              结束日期
            </label>
            <input
              type="date"
              name="endDate"
              value={filter.endDate}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex justify-end gap-2 md:col-span-3">
            <button
              type="button"
              onClick={() =>
                setFilter({
                  action: "",
                  userId: "",
                  roleId: "",
                  permissionId: "",
                  startDate: "",
                  endDate: "",
                })
              }
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Filter size={16} />
              重置
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-600"
            >
              <Search size={16} />
              筛选
            </button>
          </div>
        </form>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500"
                >
                  时间
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500"
                >
                  操作
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500"
                >
                  用户
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500"
                >
                  角色
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500"
                >
                  权限
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500"
                >
                  IP地址
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500"
                >
                  描述
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {logs.length > 0 ? (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-slate-400" />
                        <span>{new Date(log.createdAt).toLocaleString()}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${getActionColor(log.action)}`}
                      >
                        {getActionLabel(log.action)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <User size={14} className="text-slate-400" />
                        <span>{log.user?.username || log.userId}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                      {log.roleId || "-"}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <Key size={14} className="text-slate-400" />
                        <span>{log.permissionId || "-"}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                      {log.ipAddress || "-"}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {log.description || "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-sm text-slate-500"
                  >
                    暂无权限日志
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-600">
          <div className="flex items-center gap-2">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        </div>
      )}
    </div>
  );
}
