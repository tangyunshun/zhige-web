"use client";

import React, { useState, useEffect } from "react";
import { FolderOpen, Plus, Loader2, Search } from "lucide-react";
import { getUserResources } from "@/actions/resource";
import { toast } from "sonner";

export default function ResourcesPage() {
  const [loading, setLoading] = useState(true);
  const [resources, setResources] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      // 1. 获取当前用户 ID (假设存在 localStorage，实际项目应从 Session 获取)
      const userStr = localStorage.getItem('zhige_user');
      if (!userStr) return;
      const user = JSON.parse(userStr);

      // 2. 调用 Server Action
      const res = await getUserResources(user.id);
      
      if (res.success) {
        setResources(res.data);
      } else {
        toast.error("数据加载异常", { description: "请稍后重试" });
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
          <FolderOpen className="text-indigo-600"/> 资源管理
        </h1>
        <button className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-full text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200">
            <Plus size={16}/> 上传新资源
        </button>
      </div>

      {/* 筛选栏 */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex gap-4">
          <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16}/>
              <input type="text" placeholder="搜索资源名称..." className="w-full h-10 pl-10 bg-slate-50 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-100 transition-all"/>
          </div>
          <select className="h-10 px-4 bg-slate-50 rounded-xl text-sm text-slate-600 outline-none">
              <option value="all">全部状态</option>
              <option value="approved">已发布</option>
              <option value="pending">审核中</option>
          </select>
      </div>

      {/* 列表内容 (带加载状态) */}
      {loading ? (
          <div className="h-64 flex items-center justify-center text-slate-400">
              <Loader2 className="animate-spin mr-2"/> 加载数据中...
          </div>
      ) : resources.length === 0 ? (
          <div className="h-96 bg-white rounded-3xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400">
              <FolderOpen size={48} className="mb-4 text-slate-200"/>
              <p>暂无资源数据</p>
              <p className="text-xs mt-1">点击右上角上传您的第一个资源吧！</p>
          </div>
      ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* 这里后续遍历 resources 数组渲染卡片 */}
          </div>
      )}
    </div>
  );
}