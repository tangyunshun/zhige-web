"use client";

import React, { useState, useEffect } from "react";
import { permissionModules } from "@/config/permission-modules";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";

interface PermissionRequest {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  permissionId: string;
  permissionName: string;
  reason: string;
  status: string;
  createdAt: Date;
  reviewedAt: Date | null;
  reviewerId: string | null;
  reviewNote: string | null;
}

export default function PermissionRequestsPage() {
  const [requests, setRequests] = useState<PermissionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] =
    useState<PermissionRequest | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    loadRequests();
  }, [filterStatus]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/admin/permissions/requests");
      if (!res.ok) {
        throw new Error("获取权限申请记录失败");
      }
      const data = await res.json();

      if (filterStatus !== "all") {
        setRequests(
          data.requests.filter(
            (req: PermissionRequest) => req.status === filterStatus,
          ),
        );
      } else {
        setRequests(data.requests);
      }
    } catch (err) {
      setError("加载数据失败，请刷新页面重试");
      console.error("加载权限申请记录失败:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (
    requestId: string,
    status: "approved" | "rejected",
  ) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/admin/permissions/requests/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          requestId,
          status,
          reviewNote,
        }),
      });

      if (!res.ok) {
        throw new Error("审核权限申请失败");
      }

      setSuccess(`权限申请已${status === "approved" ? "批准" : "拒绝"}`);
      setSelectedRequest(null);
      setReviewNote("");
      setIsDialogOpen(false);

      // 重新加载申请记录
      await loadRequests();
    } catch (err) {
      setError("审核失败，请重试");
      console.error("审核权限申请失败:", err);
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

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-6 text-2xl font-bold">权限申请审核</h1>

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
            <h2 className="text-lg font-bold">权限申请管理</h2>
          </div>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center">
              <label
                htmlFor="filter-status"
                className="mr-2 text-sm font-medium text-slate-700"
              >
                筛选状态
              </label>
              <select
                id="filter-status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                <option value="all">全部</option>
                <option value="pending">待审核</option>
                <option value="approved">已批准</option>
                <option value="rejected">已拒绝</option>
              </select>
            </div>
            <button
              onClick={loadRequests}
              disabled={loading}
              className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:bg-indigo-400"
            >
              {loading ? "刷新中..." : "刷新"}
            </button>
          </div>

          {loading ? (
            <div className="py-8 text-center">加载中...</div>
          ) : requests.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">
                      申请人
                    </th>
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
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((request) => (
                    <tr key={request.id} className="border-b border-slate-200">
                      <td className="px-4 py-3 text-sm">
                        <div>
                          <div className="font-medium">{request.userName}</div>
                          <div className="text-xs text-slate-500">
                            {request.userRole}
                          </div>
                        </div>
                      </td>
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
                        {request.status === "pending" && (
                          <button
                            onClick={() => {
                              setSelectedRequest(request);
                              setIsDialogOpen(true);
                            }}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1 font-medium text-slate-700 hover:bg-slate-50"
                          >
                            审核
                          </button>
                        )}
                        {request.status !== "pending" && (
                          <button
                            disabled
                            className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-1 font-medium text-slate-500"
                          >
                            已处理
                          </button>
                        )}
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

        {/* 审核对话框 */}
        {isDialogOpen && selectedRequest && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="w-full max-w-md rounded-lg bg-white p-6">
              <div className="mb-4">
                <h3 className="text-lg font-bold">审核权限申请</h3>
                <p className="mt-1 text-sm text-slate-500">
                  申请人：{selectedRequest.userName} ({selectedRequest.userRole}
                  )
                  <br />
                  申请权限：{selectedRequest.permissionName}
                </p>
              </div>
              <div className="space-y-4 py-4">
                <div>
                  <label
                    htmlFor="reason"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    申请原因
                  </label>
                  <textarea
                    id="reason"
                    value={selectedRequest.reason}
                    readOnly
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    rows={3}
                  />
                </div>
                <div>
                  <label
                    htmlFor="review-note"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    审核意见
                  </label>
                  <textarea
                    id="review-note"
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                    placeholder="请输入审核意见..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    rows={3}
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  onClick={() => {
                    setIsDialogOpen(false);
                    setReviewNote("");
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700 hover:bg-slate-50"
                >
                  取消
                </button>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleReview(selectedRequest.id, "rejected")}
                    disabled={loading}
                    className="rounded-lg border border-red-300 bg-red-50 px-4 py-2 font-medium text-red-600 hover:bg-red-100 disabled:bg-red-50 disabled:text-red-400"
                  >
                    拒绝
                  </button>
                  <button
                    onClick={() => handleReview(selectedRequest.id, "approved")}
                    disabled={loading}
                    className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:bg-indigo-400"
                  >
                    批准
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
