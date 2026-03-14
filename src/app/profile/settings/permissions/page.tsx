"use client";

import React, { useState, useEffect } from "react";
import { permissionModules } from "@/config/permission-modules";
import { getRoleLabel } from "@/config/permissions";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";

interface PermissionRequest {
  id: string;
  permissionId: string;
  permissionName: string;
  reason: string;
  status: string;
  createdAt: Date;
  reviewedAt: Date | null;
  reviewNote: string | null;
}

export default function PermissionsPage() {
  const [activeTab, setActiveTab] = useState("apply");
  const [selectedPermission, setSelectedPermission] = useState("");
  const [reason, setReason] = useState("");
  const [requests, setRequests] = useState<PermissionRequest[]>([]);
  const [userRole, setUserRole] = useState("");
  const [userPermissions, setUserPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);

      // 获取用户信息
      const res = await fetch("/api/auth/me");
      if (!res.ok) {
        throw new Error("获取用户信息失败");
      }
      const userData = await res.json();
      setUserRole(userData.role);

      // 获取用户权限
      const permissionsRes = await fetch("/api/user/permissions");
      if (!permissionsRes.ok) {
        throw new Error("获取用户权限失败");
      }
      const permissionsData = await permissionsRes.json();
      setUserPermissions(permissionsData.permissions || []);

      // 获取用户的权限申请记录
      const requestsRes = await fetch("/api/user/permissions/requests");
      if (!requestsRes.ok) {
        throw new Error("获取权限申请记录失败");
      }
      const requestsData = await requestsRes.json();
      setRequests(requestsData.requests || []);
    } catch (err) {
      setError("加载数据失败，请刷新页面重试");
      console.error("加载用户数据失败:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedPermission || !reason) {
      setError("请选择权限并填写申请原因");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/user/permissions/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          permissionId: selectedPermission,
          reason,
        }),
      });

      if (!res.ok) {
        throw new Error("提交申请失败");
      }

      setSuccess("权限申请提交成功，等待管理员审核");
      setSelectedPermission("");
      setReason("");

      // 重新加载申请记录
      await loadUserData();
    } catch (err) {
      setError("提交申请失败，请重试");
      console.error("提交权限申请失败:", err);
    } finally {
      setLoading(false);
    }
  };

  // 获取权限名称
  const getPermissionName = (permissionId: string): string => {
    for (const module of permissionModules) {
      for (const permission of module.permissions) {
        if (permission.id === permissionId) {
          return permission.name;
        }
      }
    }
    return permissionId;
  };

  // 获取权限模块名称
  const getPermissionModuleName = (permissionId: string): string => {
    for (const module of permissionModules) {
      for (const permission of module.permissions) {
        if (permission.id === permissionId) {
          return module.name;
        }
      }
    }
    return "未知模块";
  };

  // 过滤出用户尚未拥有的权限
  const availablePermissions = permissionModules.flatMap((module) => {
    return module.permissions
      .filter((permission) => !userPermissions.includes(permission.id))
      .map((permission) => ({
        id: permission.id,
        name: `${module.name} - ${permission.name}`,
        desc: permission.desc,
      }));
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-6 text-2xl font-bold">权限管理</h1>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-600">
            <div className="mb-1 font-bold">错误</div>
            <div className="text-sm">{error}</div>
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-4 text-blue-600">
            <div className="mb-1 font-bold">成功</div>
            <div className="text-sm">{success}</div>
          </div>
        )}

        <div className="mb-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4">
            <h2 className="text-lg font-bold">当前权限状态</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">用户角色:</span>
              <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium">
                {getRoleLabel(userRole as any)}
              </span>
            </div>
            <div>
              <span className="mb-2 block text-sm font-medium">
                拥有的权限:
              </span>
              <div className="flex flex-wrap gap-2">
                {userPermissions.length > 0 ? (
                  userPermissions.map((permissionId) => (
                    <span
                      key={permissionId}
                      className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-600"
                    >
                      {getPermissionName(permissionId)}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-slate-500">暂无权限</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex border-b border-slate-200">
            <button
              className={`px-4 py-2 font-medium ${activeTab === "apply" ? "border-b-2 border-indigo-500 text-indigo-600" : "text-slate-500"}`}
              onClick={() => setActiveTab("apply")}
            >
              申请权限
            </button>
            <button
              className={`px-4 py-2 font-medium ${activeTab === "history" ? "border-b-2 border-indigo-500 text-indigo-600" : "text-slate-500"}`}
              onClick={() => setActiveTab("history")}
            >
              申请历史
            </button>
          </div>

          {activeTab === "apply" && (
            <div className="mt-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4">
                <h2 className="text-lg font-bold">申请权限</h2>
              </div>
              <form onSubmit={handleSubmitRequest} className="space-y-4">
                <div className="space-y-2">
                  <label
                    htmlFor="permission"
                    className="block text-sm font-medium text-slate-700"
                  >
                    选择权限
                  </label>
                  <select
                    id="permission"
                    value={selectedPermission}
                    onChange={(e) => setSelectedPermission(e.target.value)}
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">请选择权限</option>
                    {availablePermissions.map((permission) => (
                      <option key={permission.id} value={permission.id}>
                        {permission.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="reason"
                    className="block text-sm font-medium text-slate-700"
                  >
                    申请原因
                  </label>
                  <textarea
                    id="reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="请详细说明您需要此权限的原因..."
                    rows={4}
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:bg-indigo-400"
                >
                  {loading ? "提交中..." : "提交申请"}
                </button>
              </form>
            </div>
          )}

          {activeTab === "history" && (
            <div className="mt-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4">
                <h2 className="text-lg font-bold">申请历史</h2>
              </div>
              {loading ? (
                <div className="py-8 text-center">加载中...</div>
              ) : requests.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">
                          权限
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">
                          申请原因
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">
                          申请时间
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">
                          状态
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">
                          审核时间
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.map((request) => (
                        <tr
                          key={request.id}
                          className="border-b border-slate-200"
                        >
                          <td className="px-4 py-3 text-sm">
                            <div>
                              <div className="font-medium">
                                {request.permissionName}
                              </div>
                              <div className="text-xs text-slate-500">
                                {getPermissionModuleName(request.permissionId)}
                              </div>
                            </div>
                          </td>
                          <td className="max-w-[200px] truncate px-4 py-3 text-sm">
                            {request.reason}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {format(
                              new Date(request.createdAt),
                              "yyyy-MM-dd HH:mm",
                              { locale: zhCN },
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-medium ${request.status === "approved" ? "bg-green-100 text-green-600" : request.status === "rejected" ? "bg-red-100 text-red-600" : "bg-slate-100 text-slate-600"}`}
                            >
                              {request.status === "approved"
                                ? "已批准"
                                : request.status === "rejected"
                                  ? "已拒绝"
                                  : "待审核"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {request.reviewedAt
                              ? format(
                                  new Date(request.reviewedAt),
                                  "yyyy-MM-dd HH:mm",
                                  { locale: zhCN },
                                )
                              : "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-8 text-center">
                  <p className="text-slate-500">暂无权限申请记录</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
