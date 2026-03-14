"use client";

import { useState, useEffect } from "react";
import { Target, Plus, Upload, Calendar, Tag, Users } from "lucide-react";

export default function CreateBountyPage() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    reward: "",
    deadline: "",
    category: "",
    visibility: "public",
  });

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // 从 API 获取用户信息
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            // 用户已登录，继续显示页面
            return;
          }
        }
        // 用户未登录，重定向到首页
        const homeUrl = new URL(window.location.origin);
        homeUrl.searchParams.set("auth", "login");
        homeUrl.searchParams.set("redirect", "/bounty/create");
        window.location.href = homeUrl.toString();
      } catch (error) {
        console.error("获取用户信息失败:", error);
        // 发生错误，重定向到首页
        const homeUrl = new URL(window.location.origin);
        homeUrl.searchParams.set("auth", "login");
        homeUrl.searchParams.set("redirect", "/bounty/create");
        window.location.href = homeUrl.toString();
      }
    };

    checkAuth();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // 这里应该有提交逻辑
    console.log("提交悬赏:", formData);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* 页面标题 */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">发布悬赏</h1>
        <p className="mt-1 text-sm text-slate-500">
          描述您的需求，设置合理的奖励，吸引他人为您解决问题
        </p>
      </div>

      {/* 表单 */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 标题 */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            悬赏标题
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
            placeholder="请输入悬赏标题"
            className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            required
          />
        </div>

        {/* 描述 */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            需求描述
          </label>
          <textarea
            rows={6}
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            placeholder="请详细描述您的需求..."
            className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            required
          />
        </div>

        {/* 奖励金额 */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            奖励金额 (¥)
          </label>
          <input
            type="number"
            value={formData.reward}
            onChange={(e) =>
              setFormData({ ...formData, reward: e.target.value })
            }
            placeholder="请输入奖励金额"
            className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            required
          />
        </div>

        {/* 截止日期 */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            截止日期
          </label>
          <input
            type="date"
            value={formData.deadline}
            onChange={(e) =>
              setFormData({ ...formData, deadline: e.target.value })
            }
            className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            required
          />
        </div>

        {/* 分类 */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            分类
          </label>
          <select
            value={formData.category}
            onChange={(e) =>
              setFormData({ ...formData, category: e.target.value })
            }
            className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            required
          >
            <option value="">请选择分类</option>
            <option value="tech">技术开发</option>
            <option value="design">设计创意</option>
            <option value="writing">文案写作</option>
            <option value="other">其他</option>
          </select>
        </div>

        {/* 可见性 */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            可见性
          </label>
          <div className="flex gap-4">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="visibility"
                value="public"
                checked={formData.visibility === "public"}
                onChange={(e) =>
                  setFormData({ ...formData, visibility: e.target.value })
                }
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-sm text-slate-600">公开</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="visibility"
                value="private"
                checked={formData.visibility === "private"}
                onChange={(e) =>
                  setFormData({ ...formData, visibility: e.target.value })
                }
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-sm text-slate-600">私密</span>
            </label>
          </div>
        </div>

        {/* 附件上传 */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            附件
          </label>
          <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-slate-200 p-8">
            <div className="text-center">
              <Upload size={48} className="mx-auto text-slate-400" />
              <p className="mt-2 text-sm text-slate-500">
                点击或拖拽文件到此处上传
              </p>
              <p className="text-xs text-slate-400">
                支持 PDF, Word, Excel 等格式
              </p>
            </div>
          </div>
        </div>

        {/* 提交按钮 */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white shadow-md transition-all hover:bg-indigo-700 hover:shadow-lg"
          >
            <Plus size={18} />
            发布悬赏
          </button>
        </div>
      </form>
    </div>
  );
}
