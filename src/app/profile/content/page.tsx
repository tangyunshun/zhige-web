"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Plus,
  UploadCloud,
  FileText,
  FileArchive,
  LayoutTemplate,
  Network,
  Download,
  Wallet,
  ThumbsUp,
  Eye,
  FileCheck2,
  AlertCircle,
  Edit3,
  MessageSquareText,
  FileCode2,
  BarChart3,
  TrendingUp,
  PieChart,
  Calendar,
} from "lucide-react";

// ================= 模拟数据 =================
const myResources = [
  {
    id: 1,
    title: "2026 互联网大厂面试知识图谱全集",
    type: "xmind",
    price: 50,
    status: "active",
    downloads: 342,
    earned: 17100,
    createdAt: "2026-03-01",
  },
  {
    id: 2,
    title: "B端后台管理系统 Figma 高级组件库 (包含亮色规范)",
    type: "figma",
    price: 200,
    status: "active",
    downloads: 89,
    earned: 17800,
    createdAt: "2026-02-28",
  },
  {
    id: 3,
    title: "字节跳动产品经理内部培训手册 V3",
    type: "pdf",
    price: 100,
    status: "reviewing",
    downloads: 0,
    earned: 0,
    createdAt: "2026-03-05",
  },
  {
    id: 4,
    title: "黑客帝国代码雨网页特效源码",
    type: "zip",
    price: 10,
    status: "rejected",
    rejectReason: "包含跨域脚本，请清理后重新上传",
    downloads: 0,
    earned: 0,
    createdAt: "2026-02-10",
  },
];

// ================= 极其通透的小徽章 =================
const FileIconBadge = ({ type }: { type: string }) => {
  const config: Record<string, { icon: any; color: string; bg: string }> = {
    pdf: { icon: FileText, color: "text-rose-500", bg: "bg-rose-50" },
    zip: { icon: FileArchive, color: "text-purple-500", bg: "bg-purple-50" },
    xmind: { icon: Network, color: "text-emerald-500", bg: "bg-emerald-50" },
    figma: { icon: LayoutTemplate, color: "text-pink-500", bg: "bg-pink-50" },
  };
  const ui = config[type] || {
    icon: FileCode2,
    color: "text-indigo-500",
    bg: "bg-indigo-50",
  };
  const Icon = ui.icon;

  return (
    <div
      className={`flex h-10 w-10 items-center justify-center rounded-xl ${ui.bg} shrink-0`}
    >
      <Icon size={18} className={ui.color} />
    </div>
  );
};

export default function ContentManagementPage() {
  const [activeTab, setActiveTab] = useState<"resources" | "posts">(
    "resources",
  );
  const [selectedResources, setSelectedResources] = useState<Set<number>>(
    new Set(),
  );

  // 检查用户是否已登录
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
        homeUrl.searchParams.set("redirect", "/profile/content");
        window.location.href = homeUrl.toString();
      } catch (error) {
        console.error("获取用户信息失败:", error);
        // 发生错误，重定向到首页
        const homeUrl = new URL(window.location.origin);
        homeUrl.searchParams.set("auth", "login");
        homeUrl.searchParams.set("redirect", "/profile/content");
        window.location.href = homeUrl.toString();
      }
    };

    checkAuth();
  }, []);

  // 切换资源选择状态
  const toggleResourceSelection = (id: number) => {
    setSelectedResources((prev) => {
      const newSelected = new Set(prev);
      if (newSelected.has(id)) {
        newSelected.delete(id);
      } else {
        newSelected.add(id);
      }
      return newSelected;
    });
  };

  // 全选/取消全选
  const toggleSelectAll = () => {
    if (selectedResources.size > 0) {
      setSelectedResources(new Set());
    } else {
      const allIds = myResources.map((r) => r.id);
      setSelectedResources(new Set(allIds));
    }
  };

  // 批量操作
  const handleBulkAction = (action: string) => {
    console.log(
      `执行批量操作: ${action}，选中的资源:`,
      Array.from(selectedResources),
    );
    // 这里可以添加具体的批量操作逻辑
    setSelectedResources(new Set());
  };

  // 标签管理
  const [tags, setTags] = useState<string[]>([
    "前端开发",
    "后端开发",
    "设计",
    "产品经理",
    "AI",
    "数据分析",
  ]);
  const [showTagsModal, setShowTagsModal] = useState(false);

  // 草稿与计划管理
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleTime, setScheduleTime] = useState("2026-03-06T00:00");

  // 智能建议
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState({
    title: "建议优化标题，增加关键词",
    tags: ["前端开发", "React", "TypeScript"],
    price: "建议定价 99 积分(PT)，与同类资源相比更具竞争力",
    description: "建议增加详细的资源描述，提高转化率",
  });

  // 批量导入/导出
  const [showImportExportModal, setShowImportExportModal] = useState(false);

  return (
    <div className="animate-fade-in-up space-y-4">
      {/* 页面标题 */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-4 text-white shadow-md">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-lg font-bold">
              <FileText size={20} className="text-white" /> 创作管理
            </h1>
            <p className="mt-0.5 text-xs text-indigo-100">
              管理您的干货资源与社区帖子，让每一次分享都产生价值。
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button className="rounded-full bg-white p-1.5 text-indigo-600 transition hover:bg-indigo-100">
              <UploadCloud size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* 经营大盘 */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
            <FileCheck2 size={16} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">上架中资源</p>
            <p className="text-xl font-bold text-slate-800">128</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <Download size={16} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">全网累计下载</p>
            <p className="text-xl font-bold text-slate-800">856</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <Wallet size={16} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              累计创收 (积分(PT))
            </p>
            <p className="text-xl font-bold text-amber-600">34,900</p>
          </div>
        </div>
      </div>

      {/* 4. 数据可视化分析 */}
      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* 下载趋势 */}
        <div className="rounded-[1.25rem] border border-slate-100 bg-white p-6 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.02)]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-slate-700">下载趋势</p>
              <p className="text-xs text-slate-400">最近7天</p>
            </div>
            <BarChart3 size={20} className="text-indigo-500" />
          </div>
          <div className="flex h-40 w-full items-end justify-around rounded-lg bg-slate-50 p-4">
            {[12, 19, 15, 25, 22, 30, 28].map((value, index) => (
              <div key={index} className="flex flex-col items-center">
                <div
                  className="w-6 rounded-t-md bg-indigo-500 transition-all"
                  style={{ height: `${(value / 30) * 100}%` }}
                ></div>
                <span className="mt-2 text-[10px] text-slate-500">
                  {index + 1}日
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 收入分析 */}
        <div className="rounded-[1.25rem] border border-slate-100 bg-white p-6 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.02)]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-slate-700">收入分析</p>
              <p className="text-xs text-slate-400">本月</p>
            </div>
            <TrendingUp size={20} className="text-amber-500" />
          </div>
          <div className="flex h-40 w-full items-end justify-around rounded-lg bg-slate-50 p-4">
            {[500, 800, 650, 900, 750, 1200, 1000].map((value, index) => (
              <div key={index} className="flex flex-col items-center">
                <div
                  className="w-6 rounded-t-md bg-amber-500 transition-all"
                  style={{ height: `${(value / 1200) * 100}%` }}
                ></div>
                <span className="mt-2 text-[10px] text-slate-500">
                  {index + 1}周
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 资源类型分布 */}
        <div className="rounded-[1.25rem] border border-slate-100 bg-white p-6 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.02)]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-slate-700">资源类型分布</p>
              <p className="text-xs text-slate-400">全部资源</p>
            </div>
            <PieChart size={20} className="text-emerald-500" />
          </div>
          <div className="flex h-40 w-full items-center justify-center">
            <div className="flex w-full flex-col gap-3">
              {[
                { type: "PDF文档", percentage: 35, color: "bg-rose-500" },
                { type: "Figma设计", percentage: 25, color: "bg-pink-500" },
                {
                  type: "XMind思维导图",
                  percentage: 20,
                  color: "bg-emerald-500",
                },
                { type: "压缩文件", percentage: 20, color: "bg-purple-500" },
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`h-3 w-3 rounded-full ${item.color}`}></div>
                    <span className="text-xs text-slate-600">{item.type}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full ${item.color} transition-all`}
                        style={{ width: `${item.percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-xs font-bold text-slate-700">
                      {item.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. 功能操作栏 */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowImportExportModal(true)}
            className="flex items-center gap-2 rounded-lg border border-slate-200/60 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
          >
            <FileArchive size={16} />
            导入/导出
          </button>
          <button
            onClick={() => setShowSuggestions(true)}
            className="flex items-center gap-2 rounded-lg border border-slate-200/60 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
          >
            <MessageSquareText size={16} />
            智能建议
          </button>
          <button
            onClick={() => setShowScheduleModal(true)}
            className="flex items-center gap-2 rounded-lg border border-slate-200/60 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
          >
            <Calendar size={16} />
            计划管理
          </button>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 rounded-lg border border-slate-200/60 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600">
            <UploadCloud size={16} />
            上传资源
          </button>
          <button className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700">
            <Plus size={16} />
            发布新资源
          </button>
        </div>
      </div>

      {/* 4. 胶囊 Tab & 极简搜索 */}
      <div className="mb-4 flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex w-full rounded-full border border-slate-100 bg-white p-1.5 shadow-sm sm:w-auto">
          {[
            { id: "resources", title: "我的资源库", icon: FileText },
            { id: "posts", title: "社区发帖", icon: MessageSquareText },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              // 亮色高亮：不用深色，用纯粹的 indigo-500
              className={`flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-black transition-all sm:w-36 ${activeTab === tab.id ? "bg-indigo-500 text-white shadow-md shadow-indigo-500/20" : "text-slate-500 hover:bg-indigo-50/50 hover:text-indigo-600"}`}
            >
              <tab.icon size={14} /> {tab.title}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"
            size={16}
          />
          <input
            type="text"
            placeholder="搜索资源标题..."
            className="w-full rounded-full border border-slate-200/60 bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm outline-none transition-all placeholder:text-slate-300 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50"
          />
        </div>
      </div>

      {/* 4. 高级筛选与排序 */}
      <div className="mb-6 rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          {/* 资源类型筛选 */}
          <select className="rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50">
            <option value="all">全部类型</option>
            <option value="pdf">PDF文档</option>
            <option value="figma">Figma设计</option>
            <option value="xmind">XMind思维导图</option>
            <option value="zip">压缩文件</option>
          </select>

          {/* 状态筛选 */}
          <select className="rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50">
            <option value="all">全部状态</option>
            <option value="active">已上架</option>
            <option value="reviewing">审核中</option>
            <option value="rejected">被驳回</option>
          </select>

          {/* 时间筛选 */}
          <select className="rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50">
            <option value="all">全部时间</option>
            <option value="today">今天</option>
            <option value="week">本周</option>
            <option value="month">本月</option>
            <option value="year">今年</option>
          </select>

          {/* 标签筛选 */}
          <select className="rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50">
            <option value="all">全部标签</option>
            {tags.map((tag, index) => (
              <option key={index} value={tag}>
                {tag}
              </option>
            ))}
          </select>

          {/* 排序 */}
          <select className="rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50">
            <option value="createdAt-desc">最新上传</option>
            <option value="createdAt-asc">最早上传</option>
            <option value="downloads-desc">下载量从高到低</option>
            <option value="earned-desc">收入从高到低</option>
            <option value="price-desc">价格从高到低</option>
            <option value="price-asc">价格从低到高</option>
          </select>

          {/* 标签管理按钮 */}
          <button
            onClick={() => setShowTagsModal(true)}
            className="rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm font-bold text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
          >
            管理标签
          </button>

          {/* 重置按钮 */}
          <button className="rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm font-bold text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600">
            重置
          </button>
        </div>
      </div>

      {/* 5. 批量操作工具栏 */}
      {selectedResources.size > 0 && (
        <div className="mb-6 rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={selectedResources.size === myResources.length}
                onChange={toggleSelectAll}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-sm font-bold text-slate-700">
                已选择 {selectedResources.size} 个资源
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleBulkAction("edit")}
                className="rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm font-bold text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
              >
                批量编辑
              </button>
              <button
                onClick={() => handleBulkAction("deactivate")}
                className="rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm font-bold text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
              >
                批量下架
              </button>
              <button
                onClick={() => handleBulkAction("delete")}
                className="rounded-lg border border-rose-200/60 bg-rose-50 px-3 py-2 text-sm font-bold text-rose-600 transition-colors hover:bg-rose-100"
              >
                批量删除
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. 无边框通透数据流 (Linear Style Clean List) */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)]">
        {/* 表头 (极浅灰底色，极度克制) */}
        <div className="hidden grid-cols-12 gap-4 border-b border-slate-100 bg-slate-50/50 px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 lg:grid">
          <div className="col-span-1">
            <input
              type="checkbox"
              checked={
                selectedResources.size === myResources.length &&
                myResources.length > 0
              }
              onChange={toggleSelectAll}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </div>
          <div className="col-span-4">资源信息</div>
          <div className="col-span-2">状态</div>
          <div className="col-span-2">定价 (积分(PT))</div>
          <div className="col-span-1 text-center">下载量</div>
          <div className="col-span-2 text-right">操作</div>
        </div>

        {/* 列表内容区 */}
        <div className="divide-y divide-slate-100/80">
          {activeTab === "resources" &&
            myResources.map((resource) => (
              <div
                key={resource.id}
                className="group flex flex-col items-start gap-4 px-6 py-5 transition-colors hover:bg-slate-50/60 lg:grid lg:grid-cols-12 lg:items-center"
              >
                {/* 选择框 */}
                <div className="col-span-1 flex items-start pt-0.5 lg:pt-0">
                  <input
                    type="checkbox"
                    checked={selectedResources.has(resource.id)}
                    onChange={() => toggleResourceSelection(resource.id)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </div>

                {/* 信息列 */}
                <div className="col-span-4 flex w-full items-start gap-4">
                  <FileIconBadge type={resource.type} />
                  <div className="relative">
                    <h3 className="line-clamp-1 text-sm font-black tracking-tight text-slate-800 transition-colors group-hover:text-indigo-600">
                      {resource.title}
                    </h3>
                    <div className="mt-1.5 flex items-center gap-3 text-[11px] font-medium text-slate-400">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-bold uppercase tracking-widest text-slate-500">
                        {resource.type}
                      </span>
                      <span>{resource.createdAt} 上传</span>
                    </div>

                    {/* 资源快速预览 */}
                    <div className="absolute left-0 right-0 top-full z-10 hidden w-full max-w-md translate-y-2 rounded-xl border border-slate-100 bg-white p-4 shadow-lg group-hover:block">
                      <div className="flex flex-col gap-3">
                        <h4 className="font-bold text-slate-800">资源详情</h4>
                        <p className="text-sm text-slate-600">
                          {resource.title}
                        </p>
                        <div className="flex flex-col gap-1.5 text-xs text-slate-500">
                          <div className="flex justify-between">
                            <span>资源类型：</span>
                            <span className="font-medium">
                              {resource.type.toUpperCase()}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>定价：</span>
                            <span className="font-medium text-amber-500">
                              {resource.price} 积分(PT)
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>状态：</span>
                            <span className="font-medium">
                              {resource.status === "active"
                                ? "已上架"
                                : resource.status === "reviewing"
                                  ? "审核中"
                                  : "被驳回"}
                            </span>
                          </div>
                          {resource.status === "active" && (
                            <>
                              <div className="flex justify-between">
                                <span>下载量：</span>
                                <span className="font-medium">
                                  {resource.downloads} 次
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span>累计收入：</span>
                                <span className="font-medium text-amber-500">
                                  {resource.earned} 积分(PT)
                                </span>
                              </div>
                            </>
                          )}
                          <div className="flex justify-between">
                            <span>上传时间：</span>
                            <span className="font-medium">
                              {resource.createdAt}
                            </span>
                          </div>
                        </div>
                        <div className="mt-2 flex justify-end">
                          <button className="text-xs font-bold text-indigo-600 hover:underline">
                            查看完整详情
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 状态列 */}
                <div className="col-span-2 mt-2 flex w-full items-center justify-between lg:mt-0 lg:block">
                  <span className="text-xs font-bold text-slate-400 lg:hidden">
                    状态：
                  </span>
                  {resource.status === "active" && (
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-600">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                      已上架
                    </span>
                  )}
                  {resource.status === "reviewing" && (
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-600">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-500"></span>
                      审核中
                    </span>
                  )}
                  {resource.status === "rejected" && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-600">
                      <AlertCircle size={12} />
                      被驳回
                    </span>
                  )}
                </div>

                {/* 定价列 */}
                <div className="col-span-2 flex w-full items-center justify-between lg:block">
                  <span className="text-xs font-bold text-slate-400 lg:hidden">
                    定价：
                  </span>
                  <span className="text-base font-black text-amber-500">
                    {resource.price === 0 ? "免费" : resource.price}{" "}
                    <span className="text-[10px] text-amber-400">积分(PT)</span>
                  </span>
                </div>

                {/* 下载量列 */}
                <div className="col-span-1 flex w-full items-center justify-between lg:justify-center">
                  <span className="text-xs font-bold text-slate-400 lg:hidden">
                    下载量：
                  </span>
                  {resource.status === "active" ? (
                    <span className="text-sm font-bold text-slate-600">
                      {resource.downloads}
                    </span>
                  ) : (
                    <span className="text-slate-300">-</span>
                  )}
                </div>

                {/* 亮色行动按钮 (拒绝暗色) */}
                <div className="col-span-2 mt-3 flex w-full justify-end gap-2 border-t border-slate-100 pt-3 lg:mt-0 lg:border-none lg:pt-0">
                  {resource.status === "rejected" ? (
                    <button className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-black text-rose-600 transition-colors hover:bg-rose-100 lg:flex-none">
                      <Edit3 size={14} /> 查阅并修改
                    </button>
                  ) : (
                    <>
                      <button className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 lg:flex-none">
                        编辑
                      </button>
                      {/* 新增功能闭环：下架按钮 */}
                      {resource.status === "active" && (
                        <button className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500">
                          下架
                        </button>
                      )}
                    </>
                  )}
                </div>

                {/* 被驳回时的独占一行警告 (纯亮色系警报) */}
                {resource.status === "rejected" && (
                  <div className="col-span-12 mt-2 flex items-start gap-2 rounded-lg border border-rose-100 bg-rose-50/50 p-3 lg:ml-[3.5rem] lg:mt-0">
                    <AlertCircle
                      size={14}
                      className="mt-0.5 shrink-0 text-rose-500"
                    />
                    <p className="text-xs font-medium text-rose-600">
                      <span className="font-bold">平台风控拦截：</span>
                      {resource.rejectReason}
                    </p>
                  </div>
                )}
              </div>
            ))}

          {/* 列表底部快速引导区 (纯白底色) */}
          <div className="flex flex-col items-center justify-center bg-white px-6 py-6 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-400">
              <Plus size={24} />
            </div>
            <p className="text-sm font-black text-slate-800">
              准备好上架下一个爆款了吗？
            </p>
            <p className="mb-4 mt-1 text-xs font-medium text-slate-400">
              平台目前最紧缺 AI 与 Figma 相关的资源模板
            </p>
            <button className="rounded-lg bg-indigo-50 px-5 py-2.5 text-xs font-black text-indigo-600 transition-colors hover:text-indigo-700">
              立即发布新资源
            </button>
          </div>
        </div>
      </div>

      {/* 标签管理弹窗 */}
      {showTagsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg">
            {/* 弹窗头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-800">管理标签</h3>
              <button
                onClick={() => setShowTagsModal(false)}
                className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="mb-6">
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  添加新标签
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="输入标签名称"
                    className="flex-1 rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50"
                  />
                  <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700">
                    添加
                  </button>
                </div>
              </div>

              <div>
                <h4 className="mb-3 text-sm font-bold text-slate-700">
                  现有标签
                </h4>
                <div className="space-y-2">
                  {tags.map((tag, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-3"
                    >
                      <span className="text-sm text-slate-700">{tag}</span>
                      <div className="flex gap-2">
                        <button className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-600">
                          <Edit3 size={16} />
                        </button>
                        <button className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-rose-100 hover:text-rose-600">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="shrink-0 border-t border-slate-100 p-6">
              <button
                onClick={() => setShowTagsModal(false)}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
              >
                保存并关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 计划管理弹窗 */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg">
            {/* 弹窗头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-800">计划管理</h3>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                <div>
                  <h4 className="mb-3 text-sm font-bold text-slate-700">
                    草稿管理
                  </h4>
                  <div className="space-y-2">
                    <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                      <div className="flex justify-between">
                        <h5 className="text-sm font-bold text-slate-800">
                          React 组件库设计方案
                        </h5>
                        <span className="text-xs font-medium text-slate-400">
                          2026-03-04
                        </span>
                      </div>
                      <div className="mt-2 flex justify-end gap-2">
                        <button className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600">
                          编辑
                        </button>
                        <button className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-bold text-white transition-colors hover:bg-indigo-700">
                          发布
                        </button>
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                      <div className="flex justify-between">
                        <h5 className="text-sm font-bold text-slate-800">
                          Figma 设计系统模板
                        </h5>
                        <span className="text-xs font-medium text-slate-400">
                          2026-03-03
                        </span>
                      </div>
                      <div className="mt-2 flex justify-end gap-2">
                        <button className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600">
                          编辑
                        </button>
                        <button className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-bold text-white transition-colors hover:bg-indigo-700">
                          发布
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="mb-3 text-sm font-bold text-slate-700">
                    定时发布
                  </h4>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                    <div className="mb-4">
                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        选择资源
                      </label>
                      <select className="w-full rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50">
                        <option value="">选择要定时发布的资源</option>
                        <option value="1">React 组件库设计方案</option>
                        <option value="2">Figma 设计系统模板</option>
                      </select>
                    </div>
                    <div className="mb-4">
                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        发布时间
                      </label>
                      <input
                        type="datetime-local"
                        value={scheduleTime}
                        onChange={(e) => setScheduleTime(e.target.value)}
                        className="w-full rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50"
                      />
                    </div>
                    <button className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700">
                      设置定时发布
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="flex shrink-0 border-t border-slate-100 p-6">
              <button
                onClick={() => setShowScheduleModal(false)}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 智能建议弹窗 */}
      {showSuggestions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg">
            {/* 弹窗头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-800">智能建议</h3>
              <button
                onClick={() => setShowSuggestions(false)}
                className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-indigo-500">
                      <FileText size={16} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">
                        标题优化
                      </h4>
                      <p className="mt-1 text-sm text-slate-600">
                        {suggestions.title}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-indigo-500">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
                        <line x1="7" y1="7" x2="7.01" y2="7"></line>
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">
                        标签建议
                      </h4>
                      <div className="mt-1 flex flex-wrap gap-2">
                        {suggestions.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-indigo-500">
                      <Wallet size={16} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">
                        定价建议
                      </h4>
                      <p className="mt-1 text-sm text-slate-600">
                        {suggestions.price}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-indigo-500">
                      <MessageSquareText size={16} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">
                        描述优化
                      </h4>
                      <p className="mt-1 text-sm text-slate-600">
                        {suggestions.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="flex shrink-0 border-t border-slate-100 p-6">
              <div className="flex gap-3">
                <button
                  onClick={() => setShowSuggestions(false)}
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                >
                  忽略
                </button>
                <button
                  onClick={() => setShowSuggestions(false)}
                  className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
                >
                  应用建议
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 导入/导出弹窗 */}
      {showImportExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg">
            {/* 弹窗头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-800">导入/导出</h3>
              <button
                onClick={() => setShowImportExportModal(false)}
                className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                <div>
                  <h4 className="mb-3 text-sm font-bold text-slate-700">
                    导出资源
                  </h4>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                    <div className="mb-4">
                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        导出格式
                      </label>
                      <select className="w-full rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50">
                        <option value="csv">CSV 格式</option>
                        <option value="json">JSON 格式</option>
                      </select>
                    </div>
                    <div className="mb-4">
                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        导出范围
                      </label>
                      <div className="space-y-2">
                        <label className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="exportScope"
                            value="all"
                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="text-sm text-slate-700">
                            全部资源
                          </span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="exportScope"
                            value="selected"
                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="text-sm text-slate-700">
                            已选择的资源 ({selectedResources.size})
                          </span>
                        </label>
                      </div>
                    </div>
                    <button className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700">
                      导出资源
                    </button>
                  </div>
                </div>

                <div>
                  <h4 className="mb-3 text-sm font-bold text-slate-700">
                    导入资源
                  </h4>
                  <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-500">
                      <UploadCloud size={24} />
                    </div>
                    <p className="mb-2 text-sm font-bold text-slate-800">
                      拖放文件到此处
                    </p>
                    <p className="mb-4 text-xs text-slate-400">
                      支持 CSV 或 JSON 格式
                    </p>
                    <button className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600">
                      选择文件
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="flex shrink-0 border-t border-slate-100 p-6">
              <button
                onClick={() => setShowImportExportModal(false)}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
