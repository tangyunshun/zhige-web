"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FolderOpen,
  Search,
  Filter,
  ArrowRight,
  Heart,
  FileText,
  MessageSquareText,
  Target,
  LayoutTemplate,
  FileArchive,
  Clock,
  Star,
  Share2,
  ExternalLink,
  Sparkles,
  X,
  Edit3,
  Trash2,
} from "lucide-react";

// ================= 模拟数据 =================
const myFavorites = [
  {
    id: 1,
    type: "resource",
    title: "B端后台管理系统 Figma 高级组件库 (SaaS专版)",
    author: "UI设计喵",
    price: 150,
    originalPrice: 200,
    tag: "资源库",
    savedAt: "昨天 14:20",
    summary:
      "包含 500+ 高级 B 端组件，完美契合知阁当前设计规范，支持一键切换亮色主题与排版规范。",
    fileType: "figma",
  },
  {
    id: 2,
    type: "post",
    title: "2026 年前端架构师面试万字硬核指南",
    author: "架构老炮",
    price: 0,
    tag: "高赞好贴",
    savedAt: "3天前",
    summary:
      "万字长文解析 2026 年最新大厂前端考点，包含 React Server Components, Turbopack, 以及微前端架构演进。",
    fileType: null,
  },
  {
    id: 3,
    type: "bounty",
    title: "急求：微信支付V3完整对接封装类 (Node.js)",
    author: "全栈老李",
    price: 1500,
    tag: "高额悬赏",
    savedAt: "刚刚",
    summary:
      "业务线催得紧，需要一份已经在生产环境跑通的微信支付 V3 Node.js 源码，要求包含退款与回调校验逻辑。",
    fileType: null,
  },
  {
    id: 4,
    type: "resource",
    title: "小红书爆款文案生成器 Prompt 咒语全集",
    author: "运营大咖",
    price: 0,
    tag: "干货文档",
    savedAt: "上周",
    summary:
      "经测试可提升 300% 互动率的爆款 AI 提示词集合，直接复制到 ChatGPT 或 Claude 即可使用。",
    fileType: "pdf",
  },
  {
    id: 5,
    type: "post",
    title: "独立开发者如何通过知识付费月入过万？",
    author: "独立黑客",
    price: 0,
    tag: "精华探讨",
    savedAt: "上个月",
    summary:
      "复盘我从 0 到 1 做独立产品的全过程，流量获取、定价策略与售后社群运营避坑指南。",
    fileType: null,
  },
];

export default function MyFavoritesPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [selectedId, setSelectedId] = useState(myFavorites[0].id);
  const [selectedItems, setSelectedItems] = useState<Set<number>>(new Set());
  const [sortBy, setSortBy] = useState("savedAt");
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showFolderManager, setShowFolderManager] = useState(false);
  const [activeFolder, setActiveFolder] = useState("all");
  const [showExportModal, setShowExportModal] = useState(false);

  // 模拟文件夹数据
  const folders = [
    { id: "all", name: "全部收藏", count: 5 },
    { id: "tech", name: "技术资料", count: 2 },
    { id: "product", name: "产品灵感", count: 1 },
    { id: "reading", name: "待阅读", count: 2 },
  ];

  // 切换单个选择
  const toggleItemSelection = (id: number) => {
    setSelectedItems((prev) => {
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
    const filteredItems = myFavorites.filter(
      (f) => activeTab === "all" || f.type === activeTab,
    );
    if (selectedItems.size > 0) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(filteredItems.map((item) => item.id)));
    }
  };

  // 批量操作
  const handleBulkAction = (action: string) => {
    console.log(
      `执行批量操作: ${action}，选中的项目:`,
      Array.from(selectedItems),
    );
    setSelectedItems(new Set());
  };

  const selectedItem =
    myFavorites.find((item) => item.id === selectedId) || myFavorites[0];

  // 渲染极简小图标
  const renderMiniIcon = (type: string, fileType?: string | null) => {
    if (type === "post")
      return <MessageSquareText size={16} className="text-blue-500" />;
    if (type === "bounty")
      return <Target size={16} className="text-amber-500" />;
    if (fileType === "figma")
      return <LayoutTemplate size={16} className="text-pink-500" />;
    if (fileType === "pdf")
      return <FileText size={16} className="text-rose-500" />;
    return <FileArchive size={16} className="text-purple-500" />;
  };

  // 生成右侧大尺寸虚拟封面
  const renderCoverGlow = (type: string) => {
    if (type === "post") return "from-blue-50 via-cyan-50 to-white";
    if (type === "bounty") return "from-amber-50 via-orange-50 to-white";
    return "from-indigo-50 via-purple-50 to-white";
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#F8FAFC] font-sans text-slate-800 selection:bg-indigo-200 selection:text-indigo-900">
      {/* 1. 顶部极简全局控制台 */}
      <div className="z-10 flex flex-none items-center justify-between border-b border-slate-100 bg-white px-6 py-5 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-100 bg-rose-50">
            <Heart size={20} className="text-rose-500" fill="currentColor" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-slate-800">
              知识收藏库
            </h1>
            <p className="mt-0.5 text-[11px] font-bold text-slate-400">
              沉浸式阅读与资产管理
            </p>
          </div>
        </div>

        {/* 顶部搜索与过滤 */}
        <div className="flex items-center gap-3">
          <div className="relative hidden w-64 md:block">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300"
              size={14}
            />
            <input
              type="text"
              placeholder="检索收藏..."
              className="w-full rounded-lg border border-transparent bg-slate-50 py-2 pl-9 pr-4 text-sm outline-none transition-all placeholder:text-slate-400 focus:border-indigo-200 focus:bg-white focus:ring-2 focus:ring-indigo-50"
            />
          </div>

          {/* 排序按钮 */}
          <div className="relative">
            <button
              onClick={() => setShowSortMenu(!showSortMenu)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-500 transition-colors hover:bg-slate-50 hover:text-indigo-600"
            >
              排序
            </button>
            {showSortMenu && (
              <div className="absolute right-0 top-full z-50 mt-2 w-48 rounded-xl border border-slate-100 bg-white py-2 shadow-lg">
                {[
                  { id: "savedAt", label: "收藏时间" },
                  { id: "price-desc", label: "价格从高到低" },
                  { id: "price-asc", label: "价格从低到高" },
                  { id: "title", label: "标题字母" },
                ].map((option) => (
                  <button
                    key={option.id}
                    onClick={() => {
                      setSortBy(option.id);
                      setShowSortMenu(false);
                    }}
                    className={`w-full px-4 py-2 text-left text-xs font-bold transition-colors hover:bg-indigo-50 ${sortBy === option.id ? "text-indigo-600" : "text-slate-600"}`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 导出按钮 */}
          <button
            onClick={() => setShowExportModal(true)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-500 transition-colors hover:bg-slate-50 hover:text-indigo-600"
          >
            导出与备份
          </button>

          {/* 分类筛选 */}
          <button className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-500 transition-colors hover:bg-slate-50 hover:text-indigo-600">
            分类筛选
          </button>
        </div>
      </div>

      {/* 2. 核心大厂布局：左右双栏分屏 (Master-Detail) */}
      <div className="flex flex-1 overflow-hidden">
        {/* ================= 左侧：引索流列表 (Master) ================= */}
        <div className="relative z-0 flex w-full flex-none flex-col border-r border-slate-100 bg-[#F8FAFC] lg:w-[400px]">
          {/* 左侧 Tab 胶囊 */}
          <div className="sticky top-0 z-10 border-b border-slate-100/50 bg-white/50 p-4 backdrop-blur-sm">
            {/* 文件夹导航 */}
            <div className="mb-3 flex items-center justify-between">
              <div className="hide-scrollbar flex gap-1 overflow-x-auto">
                {folders.map((folder) => (
                  <button
                    key={folder.id}
                    onClick={() => setActiveFolder(folder.id)}
                    className={`whitespace-nowrap rounded-md px-2 py-1 text-[10px] font-bold transition-colors ${activeFolder === folder.id ? "bg-indigo-100 text-indigo-600" : "text-slate-400 hover:text-indigo-500"}`}
                  >
                    {folder.name}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setShowFolderManager(true)}
                className="shrink-0 text-[10px] font-bold text-indigo-500 hover:underline"
              >
                管理
              </button>
            </div>

            <div className="flex rounded-xl bg-slate-100/80 p-1">
              {[
                { id: "all", title: "全部" },
                { id: "resource", title: "资源" },
                { id: "post", title: "帖子" },
                { id: "bounty", title: "悬赏" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 rounded-lg py-1.5 text-[11px] font-black transition-all ${activeTab === tab.id ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                >
                  {tab.title}
                </button>
              ))}
            </div>
          </div>

          {/* 左侧条目列表 (极致精简排版，Hover 效果极其丝滑) */}
          <div className="hide-scrollbar flex-1 space-y-1.5 overflow-y-auto p-3">
            {/* 全选操作栏 */}
            <div className="mb-2 flex items-center justify-between rounded-lg border border-slate-100 bg-white px-3 py-2">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedItems.size > 0}
                  onChange={toggleSelectAll}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-[10px] font-bold text-slate-600">
                  {selectedItems.size > 0
                    ? `已选 ${selectedItems.size} 项`
                    : "全选"}
                </span>
              </label>
              {selectedItems.size > 0 && (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleBulkAction("move")}
                    className="text-[10px] font-bold text-indigo-500 hover:underline"
                  >
                    移动到
                  </button>
                  <button
                    onClick={() => handleBulkAction("delete")}
                    className="text-[10px] font-bold text-rose-500 hover:underline"
                  >
                    取消收藏
                  </button>
                </div>
              )}
            </div>

            {myFavorites
              .filter((f) => activeTab === "all" || f.type === activeTab)
              .map((item) => {
                const isActive = selectedId === item.id;
                const isSelected = selectedItems.has(item.id);
                return (
                  <div
                    key={item.id}
                    className={`cursor-pointer rounded-xl border p-4 transition-all duration-200 ${isActive ? "border-indigo-100 bg-white shadow-[0_4px_15px_-3px_rgba(79,70,229,0.05)] ring-1 ring-indigo-50" : "border-transparent bg-transparent hover:border-slate-100 hover:bg-white/60"}`}
                  >
                    <div className="flex items-start gap-3">
                      {/* 选择框 */}
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleItemSelection(item.id)}
                        onClick={(e) => e.stopPropagation()}
                        className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <div
                        className="flex-1 overflow-hidden"
                        onClick={() => setSelectedId(item.id)}
                      >
                        <h3
                          className={`mb-1.5 line-clamp-2 text-sm font-black leading-snug ${isActive ? "text-indigo-600" : "text-slate-700"}`}
                        >
                          {item.title}
                        </h3>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                            <Clock size={10} /> {item.savedAt}
                          </span>
                          {/* 左侧金额小标签 (高亮商业价值) */}
                          {item.type !== "post" && (
                            <span
                              className={`text-[10px] font-black ${item.price === 0 ? "text-emerald-500" : "text-amber-500"}`}
                            >
                              {item.price === 0 ? "免费" : `${item.price} PT`}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* ================= 右侧：全景预览舱 (Detail) ================= */}
        <div className="hide-scrollbar relative hidden flex-1 flex-col overflow-y-auto bg-white lg:flex">
          {/* 右侧极其温柔的光晕头部背景 */}
          <div
            className={`absolute left-0 right-0 top-0 h-64 bg-gradient-to-b ${renderCoverGlow(selectedItem.type)} z-0 opacity-60`}
          ></div>

          <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col p-10">
            {/* 预览舱：元数据区域 */}
            <div className="mb-6 flex items-center gap-3">
              <span
                className={`rounded-lg border px-3 py-1 text-[10px] font-black uppercase tracking-widest ${selectedItem.type === "resource" ? "border-indigo-100 bg-indigo-50 text-indigo-500" : selectedItem.type === "bounty" ? "border-amber-100 bg-amber-50 text-amber-500" : "border-blue-100 bg-blue-50 text-blue-500"}`}
              >
                {selectedItem.tag}
              </span>
              <span className="flex items-center gap-1 text-[11px] font-bold text-slate-400">
                <Sparkles size={12} /> 收藏于 {selectedItem.savedAt}
              </span>
            </div>

            {/* 预览舱：巨大标题，极具视觉冲击力 */}
            <h2 className="mb-6 text-3xl font-black leading-tight tracking-tighter text-slate-900 md:text-4xl">
              {selectedItem.title}
            </h2>

            {/* 预览舱：作者与价格大区块 (SaaS级设计) */}
            <div className="mb-8 flex items-center justify-between rounded-2xl border border-slate-100 bg-white/80 p-6 shadow-sm backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-slate-400 shadow-sm">
                  <Star size={20} fill="currentColor" />
                </div>
                <div>
                  <p className="mb-0.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    创作者
                  </p>
                  <p className="text-sm font-black text-slate-800">
                    {selectedItem.author}
                  </p>
                </div>
              </div>

              <div className="text-right">
                {selectedItem.type !== "post" ? (
                  <>
                    <p className="mb-0.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      标价
                    </p>
                    <p
                      className={`text-3xl font-black leading-none tracking-tighter ${selectedItem.price === 0 ? "text-emerald-500" : "text-amber-500"}`}
                    >
                      {selectedItem.price === 0 ? "免费" : selectedItem.price}{" "}
                      <span className="text-sm text-amber-400">PT</span>
                    </p>
                  </>
                ) : (
                  <p className="text-sm font-black text-slate-400">
                    社区免费阅读
                  </p>
                )}
              </div>
            </div>

            {/* 预览舱：AI 摘要内容区 (模拟预览功能) */}
            <div className="mb-10">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-black text-slate-800">
                <FileText size={16} className="text-indigo-400" /> 内容速览摘要
              </h3>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-6 text-sm font-medium leading-relaxed text-slate-600">
                {selectedItem.summary}
              </div>
            </div>

            {/* 预览舱：底部操作闭环悬浮条 (永远亮色) */}
            <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-6">
              <div className="flex items-center gap-3">
                <button className="flex items-center gap-2 rounded-xl border border-rose-100 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-500 transition-colors hover:bg-rose-100">
                  <Heart size={14} fill="currentColor" /> 取消收藏
                </button>
                <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-500 transition-colors hover:bg-slate-50">
                  <Share2 size={14} /> 分享
                </button>
              </div>

              <Link
                href={`/detail/${selectedItem.id}`}
                className="flex transform items-center gap-2 rounded-xl bg-indigo-500 px-8 py-3 text-sm font-black text-white shadow-md shadow-indigo-500/20 transition-all hover:scale-105 hover:bg-indigo-600"
              >
                {selectedItem.type === "resource"
                  ? "立即获取完整资源"
                  : selectedItem.type === "bounty"
                    ? "前去接单揭榜"
                    : "阅读全文"}
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 文件夹管理弹窗 */}
      {showFolderManager && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg">
            {/* 弹窗头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-800">管理文件夹</h3>
              <button
                onClick={() => setShowFolderManager(false)}
                className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="mb-6">
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  添加新文件夹
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="输入文件夹名称"
                    className="flex-1 rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50"
                  />
                  <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700">
                    添加
                  </button>
                </div>
              </div>

              <div>
                <h4 className="mb-3 text-sm font-bold text-slate-700">
                  现有文件夹
                </h4>
                <div className="space-y-2">
                  {folders.map((folder, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-3"
                    >
                      <div className="flex items-center gap-2">
                        <FolderOpen size={16} className="text-indigo-500" />
                        <div>
                          <span className="text-sm font-bold text-slate-700">
                            {folder.name}
                          </span>
                          <span className="ml-2 text-xs text-slate-400">
                            ({folder.count})
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-600">
                          <Edit3 size={16} />
                        </button>
                        {folder.id !== "all" && (
                          <button className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-rose-100 hover:text-rose-600">
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="shrink-0 border-t border-slate-100 p-6">
              <button
                onClick={() => setShowFolderManager(false)}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
              >
                保存并关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 导出与备份弹窗 */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg">
            {/* 弹窗头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-800">导出与备份</h3>
              <button
                onClick={() => setShowExportModal(false)}
                className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* 数据统计 */}
              <div className="mb-6 grid grid-cols-3 gap-4">
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 text-center">
                  <p className="text-2xl font-black text-indigo-600">5</p>
                  <p className="text-[10px] font-bold text-slate-400">总收藏</p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 text-center">
                  <p className="text-2xl font-black text-amber-600">1650</p>
                  <p className="text-[10px] font-bold text-slate-400">
                    累计价值(PT)
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 text-center">
                  <p className="text-2xl font-black text-emerald-600">3</p>
                  <p className="text-[10px] font-bold text-slate-400">
                    免费资源
                  </p>
                </div>
              </div>

              {/* 导出功能 */}
              <div className="mb-6">
                <h4 className="mb-3 text-sm font-bold text-slate-700">
                  导出收藏
                </h4>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                  <div className="mb-4">
                    <label className="mb-2 block text-xs font-bold text-slate-700">
                      导出格式
                    </label>
                    <select className="w-full rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50">
                      <option value="csv">CSV 格式</option>
                      <option value="json">JSON 格式</option>
                      <option value="markdown">Markdown 格式</option>
                    </select>
                  </div>
                  <div className="mb-4">
                    <label className="mb-2 block text-xs font-bold text-slate-700">
                      导出范围
                    </label>
                    <div className="space-y-2">
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="exportScope"
                          value="all"
                          defaultChecked
                          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="text-sm text-slate-700">全部收藏</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="exportScope"
                          value="selected"
                          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="text-sm text-slate-700">
                          已选择的 ({selectedItems.size})
                        </span>
                      </label>
                    </div>
                  </div>
                  <button className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700">
                    导出收藏
                  </button>
                </div>
              </div>

              {/* 自动备份 */}
              <div>
                <h4 className="mb-3 text-sm font-bold text-slate-700">
                  自动备份
                </h4>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-700">
                        定期自动备份
                      </p>
                      <p className="text-xs text-slate-400">
                        每周自动备份到云端
                      </p>
                    </div>
                    <button className="relative h-6 w-11 cursor-pointer rounded-full bg-slate-200 transition-colors">
                      <span className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform"></span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="shrink-0 border-t border-slate-100 p-6">
              <button
                onClick={() => setShowExportModal(false)}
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
