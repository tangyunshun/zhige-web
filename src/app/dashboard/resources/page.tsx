"use client";

import React, { useState, useEffect } from "react";
import {
  FolderOpen,
  Plus,
  Loader2,
  Search,
  FileText,
  MoreVertical,
  Eye,
  Download,
  Edit,
  Trash2,
} from "lucide-react";
import { getUserResources } from "@/actions/resource";
import { getCurrentUser } from "@/actions/user";
import { toast } from "sonner";

export default function ResourcesPage() {
  const [loading, setLoading] = useState(true);
  const [resources, setResources] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      // 从后端获取正确的用户 ID
      const currentUserRes = await getCurrentUser();
      if (!currentUserRes.success || !currentUserRes.user) {
        toast.error("获取用户信息失败，请重新登录");
        setLoading(false);
        return;
      }
      const currentUserId = currentUserRes.user.id;

      const res = await getUserResources(currentUserId);

      if (res.success) {
        setResources(res.data || []);
      } else {
        toast.error("数据加载异常");
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  const getStatusBadge = (status: string) => {
    const map: Record<string, { text: string; class: string }> = {
      approved: { text: "已发布", class: "bg-emerald-50 text-emerald-600" },
      pending: { text: "审核中", class: "bg-amber-50 text-amber-600" },
      rejected: { text: "已驳回", class: "bg-rose-50 text-rose-600" },
    };
    return map[status] || { text: status, class: "bg-slate-50 text-slate-600" };
  };

  return (
    <div className="animate-fade-in-up space-y-4">
      {/* 页面标题 */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-5 text-white shadow-md">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black">资源管理</h1>
            <p className="mt-0.5 text-xs text-indigo-100">
              管理您上传的所有资源
            </p>
          </div>
          <FolderOpen className="h-12 w-12 text-white/20" />
        </div>
      </div>

      {/* 操作栏 */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-xs flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={14}
          />
          <input
            type="text"
            placeholder="搜索资源..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <select className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none">
            <option value="all">全部状态</option>
            <option value="approved">已发布</option>
            <option value="pending">审核中</option>
            <option value="rejected">已驳回</option>
          </select>
          <button className="flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-700">
            <Plus size={14} /> 上传
          </button>
        </div>
      </div>

      {/* 列表内容 */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        </div>
      ) : resources.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 text-slate-400">
          <FolderOpen size={40} className="mb-3 text-slate-200" />
          <p className="text-sm">暂无资源</p>
          <p className="text-xs text-slate-400">点击右上角上传您的第一个资源</p>
        </div>
      ) : (
        <div className="space-y-2">
          {resources.map((resource) => {
            const status = getStatusBadge(resource.status);
            return (
              <div
                key={resource.id}
                className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3 shadow-sm transition-all hover:shadow-md"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-500">
                  <FileText size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-bold text-slate-800">
                    {resource.title}
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    {resource.fileType} · {resource.fileSize} ·{" "}
                    {resource.downloads || 0} 次下载
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-bold ${status.class}`}
                >
                  {status.text}
                </span>
                <div className="flex items-center gap-1">
                  <button className="rounded p-1.5 text-slate-400 hover:bg-slate-50 hover:text-indigo-600">
                    <Eye size={14} />
                  </button>
                  <button className="rounded p-1.5 text-slate-400 hover:bg-slate-50 hover:text-indigo-600">
                    <Edit size={14} />
                  </button>
                  <button className="rounded p-1.5 text-slate-400 hover:bg-slate-50 hover:text-rose-600">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
