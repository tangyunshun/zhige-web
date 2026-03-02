"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Heart,
  MessageCircle,
  Calendar,
  ChevronDown,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { getContents, deleteContent } from "@/actions/profile";

// 内容类型
type ContentType = "post" | "resource";
type ContentStatus = "published" | "draft" | "pending" | "rejected";

interface ContentItem {
  id: string;
  title: string;
  type: ContentType;
  status: ContentStatus;
  cover?: string;
  summary: string;
  views: number;
  likes: number;
  comments: number;
  createdAt: string;
  updatedAt: string;
  category: string;
  author: {
    name: string;
    avatar: string;
  };
}

// 模拟数据 - 新用户也能看到效果
const MOCK_CONTENTS: ContentItem[] = [
  {
    id: "1",
    title: "React 18 新特性详解：并发模式与自动批处理",
    type: "post",
    status: "published",
    summary:
      "深入解析 React 18 带来的重大更新，包括并发渲染、自动批处理、Suspense 改进等核心特性...",
    views: 2341,
    likes: 156,
    comments: 23,
    createdAt: "2024-03-15",
    updatedAt: "2024-03-20",
    category: "前端开发",
    author: {
      name: "张三",
      avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=1",
    },
  },
  {
    id: "2",
    title: "Vue3 + TypeScript 企业级项目实战教程",
    type: "resource",
    status: "published",
    summary:
      "从零搭建 Vue3 企业级项目，包含路由配置、状态管理、组件封装、权限控制等完整方案...",
    views: 1892,
    likes: 98,
    comments: 15,
    createdAt: "2024-03-10",
    updatedAt: "2024-03-18",
    category: "实战教程",
    author: {
      name: "李四",
      avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=2",
    },
  },
  {
    id: "3",
    title: "Node.js 性能优化指南：从入门到精通",
    type: "post",
    status: "pending",
    summary:
      "全面讲解 Node.js 应用性能优化技巧，包括内存管理、异步优化、缓存策略等...",
    views: 0,
    likes: 0,
    comments: 0,
    createdAt: "2024-03-21",
    updatedAt: "2024-03-21",
    category: "后端开发",
    author: {
      name: "王五",
      avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=3",
    },
  },
  {
    id: "4",
    title: "Docker 容器化部署最佳实践",
    type: "resource",
    status: "draft",
    summary:
      "Docker 容器化部署的完整流程，包含 Dockerfile 编写、镜像优化、多阶段构建等...",
    views: 0,
    likes: 0,
    comments: 0,
    createdAt: "2024-03-19",
    updatedAt: "2024-03-20",
    category: "运维部署",
    author: {
      name: "赵六",
      avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=4",
    },
  },
  {
    id: "5",
    title: "AI 辅助编程：Copilot 使用技巧分享",
    type: "post",
    status: "rejected",
    summary: "分享 GitHub Copilot 的高效使用技巧，提升编程效率的实用方法...",
    views: 0,
    likes: 0,
    comments: 0,
    createdAt: "2024-03-14",
    updatedAt: "2024-03-16",
    category: "AI工具",
    author: {
      name: "钱七",
      avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=5",
    },
  },
];

export default function ContentPage() {
  const [contents, setContents] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<ContentType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<ContentStatus | "all">(
    "all",
  );
  const [viewMode, setViewMode] = useState<"list" | "card">("list");
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  // 分页状态
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // 删除确认弹窗状态
  const [deleteModal, setDeleteModal] = useState<{
    show: boolean;
    id?: string;
    isBatch: boolean;
  }>({ show: false, isBatch: false });

  // 加载数据
  useEffect(() => {
    loadContents();
  }, []);

  const loadContents = async () => {
    setLoading(true);
    try {
      const res = await getContents();
      if (res.success && res.data) {
        setContents(res.data);
      } else {
        toast.error("加载内容失败");
      }
    } catch (error) {
      toast.error("加载内容失败");
    } finally {
      setLoading(false);
    }
  };

  // 筛选内容
  const filteredContents = contents.filter((item) => {
    const matchSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.summary.toLowerCase().includes(searchQuery.toLowerCase());
    const matchType = typeFilter === "all" || item.type === typeFilter;
    const matchStatus = statusFilter === "all" || item.status === statusFilter;
    return matchSearch && matchType && matchStatus;
  });

  // 分页计算
  const totalItems = filteredContents.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedContents = filteredContents.slice(startIndex, endIndex);

  // 页码计算
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push("...");
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      }
    }
    return pages;
  };

  // 状态配置
  const statusConfig = {
    published: {
      label: "已发布",
      color: "bg-emerald-50 text-emerald-600 border-emerald-200",
      icon: CheckCircle2,
    },
    draft: {
      label: "草稿",
      color: "bg-slate-50 text-slate-600 border-slate-200",
      icon: Clock,
    },
    pending: {
      label: "审核中",
      color: "bg-amber-50 text-amber-600 border-amber-200",
      icon: AlertCircle,
    },
    rejected: {
      label: "已驳回",
      color: "bg-rose-50 text-rose-600 border-rose-200",
      icon: XCircle,
    },
  };

  // 类型配置
  const typeConfig = {
    post: { label: "文章", color: "bg-blue-50 text-blue-600" },
    resource: { label: "资源", color: "bg-purple-50 text-purple-600" },
  };

  // 打开删除确认弹窗
  const openDeleteModal = (id?: string) => {
    setDeleteModal({ show: true, id, isBatch: !id });
  };

  // 关闭删除确认弹窗
  const closeDeleteModal = () => {
    setDeleteModal({ show: false, isBatch: false });
  };

  // 确认删除
  const confirmDelete = async () => {
    try {
      if (deleteModal.isBatch) {
        // 批量删除
        let allSuccess = true;
        for (const id of selectedItems) {
          const result = await deleteContent(id);
          if (!result.success) {
            allSuccess = false;
            console.error("删除失败:", result.message);
          }
        }
        if (allSuccess) {
          setContents(contents.filter((c) => !selectedItems.includes(c.id)));
          setSelectedItems([]);
          toast.success("批量删除成功");
        } else {
          toast.error("部分内容删除失败");
        }
      } else if (deleteModal.id) {
        // 单个删除
        const result = await deleteContent(deleteModal.id);
        if (result.success) {
          setContents(contents.filter((c) => c.id !== deleteModal.id));
          toast.success("删除成功");
        } else {
          toast.error(`删除失败: ${result.message}`);
        }
      }
      closeDeleteModal();
    } catch (error) {
      console.error("删除操作异常:", error);
      toast.error("删除失败");
    }
  };

  // 删除内容（旧方法，保留兼容）
  const handleDelete = async (id: string) => {
    openDeleteModal(id);
  };

  // 批量删除（旧方法，保留兼容）
  const handleBatchDelete = async () => {
    openDeleteModal();
  };

  // 切换选中
  const toggleSelect = (id: string) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  // 全选
  const toggleSelectAll = () => {
    if (selectedItems.length === filteredContents.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredContents.map((c) => c.id));
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up space-y-4">
      {/* 页面标题 */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-5 text-white shadow-md">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black">内容管理</h1>
            <p className="mt-0.5 text-xs text-indigo-100">管理您的文章和资源</p>
          </div>
          <FileText className="h-12 w-12 text-white/20" />
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        <div className="rounded-xl border border-slate-100 bg-white p-2 text-center shadow-sm sm:p-3">
          <p className="text-base font-black text-slate-800 sm:text-lg">
            {contents.length}
          </p>
          <p className="text-[10px] text-slate-500">全部内容</p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-2 text-center shadow-sm sm:p-3">
          <p className="text-base font-black text-emerald-600 sm:text-lg">
            {contents.filter((c) => c.status === "published").length}
          </p>
          <p className="text-[10px] text-slate-500">已发布</p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-2 text-center shadow-sm sm:p-3">
          <p className="text-base font-black text-amber-600 sm:text-lg">
            {contents.filter((c) => c.status === "pending").length}
          </p>
          <p className="text-[10px] text-slate-500">审核中</p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-2 text-center shadow-sm sm:p-3">
          <p className="text-base font-black text-blue-600 sm:text-lg">
            {contents.filter((c) => c.type === "post").length}
          </p>
          <p className="text-[10px] text-slate-500">文章</p>
        </div>
      </div>

      {/* 工具栏 */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {/* 搜索 */}
          <div className="relative w-full sm:w-auto">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={14}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索内容..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-indigo-500 sm:w-48"
            />
          </div>

          {/* 类型筛选 */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none"
          >
            <option value="all">全部类型</option>
            <option value="post">文章</option>
            <option value="resource">资源</option>
          </select>

          {/* 状态筛选 */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none"
          >
            <option value="all">全部状态</option>
            <option value="published">已发布</option>
            <option value="draft">草稿</option>
            <option value="pending">审核中</option>
            <option value="rejected">已驳回</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          {/* 批量操作 */}
          {selectedItems.length > 0 && (
            <button
              onClick={handleBatchDelete}
              className="flex h-9 items-center gap-1.5 rounded-lg bg-rose-50 px-3 text-xs font-bold text-rose-600 hover:bg-rose-100"
            >
              <Trash2 size={14} /> 删除({selectedItems.length})
            </button>
          )}

          {/* 新建按钮 */}
          <a
            href="/upload"
            className="flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-700"
          >
            <Plus size={16} /> 新建
          </a>
        </div>
      </div>

      {/* 内容列表 */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* 表头 */}
        <div className="flex items-center border-b border-slate-100 bg-slate-50/50 px-3 py-3 sm:px-4">
          <input
            type="checkbox"
            checked={
              selectedItems.length === filteredContents.length &&
              filteredContents.length > 0
            }
            onChange={toggleSelectAll}
            className="h-4 w-4 shrink-0 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 mr-3"
          />
          <span className="text-xs font-bold text-slate-600 flex-1 min-w-0 mr-4">
            内容信息
          </span>
          <span className="w-16 sm:w-20 text-center text-xs font-bold text-slate-600 shrink-0 mr-4">
            状态
          </span>
          <span className="hidden sm:block w-20 lg:w-24 text-center text-xs font-bold text-slate-600 shrink-0 mr-4">
            数据
          </span>
          <span className="hidden md:block w-24 lg:w-28 text-center text-xs font-bold text-slate-600 shrink-0 mr-4">
            更新时间
          </span>
          <span className="w-12 text-center text-xs font-bold text-slate-600 shrink-0">
            操作
          </span>
        </div>

        {/* 列表内容 */}
        <div className="divide-y divide-slate-100">
          {filteredContents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <FileText size={48} className="mb-3 opacity-30" />
              <p className="text-sm">暂无内容</p>
              <p className="mt-1 text-xs">点击右上角"新建"创建您的第一条内容</p>
            </div>
          ) : (
            paginatedContents.map((item) => {
              const status = statusConfig[item.status];
              const type = typeConfig[item.type];
              const StatusIcon = status.icon;

              return (
                <div
                  key={item.id}
                  className="group flex items-center px-3 py-3 hover:bg-slate-50/50 sm:px-4"
                >
                  <input
                    type="checkbox"
                    checked={selectedItems.includes(item.id)}
                    onChange={() => toggleSelect(item.id)}
                    className="h-4 w-4 shrink-0 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 mr-3"
                  />

                  {/* 内容信息 - 固定最大宽度 */}
                  <div className="flex items-center gap-2 flex-1 min-w-0 max-w-[280px] sm:max-w-[360px] md:max-w-[420px] lg:max-w-[480px] mr-4">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                      <FileText size={16} className="text-slate-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3
                          className="truncate text-sm font-bold text-slate-800 group-hover:text-indigo-600"
                          title={item.title}
                        >
                          {item.title}
                        </h3>
                      </div>
                      <p
                        className="mt-0.5 truncate text-xs text-slate-500"
                        title={item.summary}
                      >
                        {item.summary}
                      </p>
                    </div>
                  </div>

                  {/* 状态 */}
                  <div className="w-16 sm:w-20 shrink-0 text-center mr-4">
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${status.color}`}
                    >
                      <StatusIcon size={10} />
                      {status.label}
                    </span>
                  </div>

                  {/* 数据 */}
                  <div className="hidden sm:block w-20 lg:w-24 shrink-0 text-center mr-4">
                    {item.status === "published" ? (
                      <div className="flex items-center justify-center gap-3 text-xs text-slate-500">
                        <span
                          className="flex items-center gap-0.5"
                          title="浏览"
                        >
                          <Eye size={12} /> {item.views}
                        </span>
                        <span
                          className="flex items-center gap-0.5"
                          title="点赞"
                        >
                          <Heart size={12} /> {item.likes}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">-</span>
                    )}
                  </div>

                  {/* 更新时间 */}
                  <div className="hidden md:block w-24 lg:w-28 shrink-0 text-center mr-4">
                    <span className="text-xs text-slate-500">
                      {item.updatedAt}
                    </span>
                  </div>

                  {/* 操作 */}
                  <div className="w-12 shrink-0 text-center">
                    <div className="flex items-center justify-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <button
                        className="rounded p-1 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                        title="编辑"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="删除"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 分页 */}
      {filteredContents.length > 0 && (
        <div className="mt-6 flex items-center justify-center gap-3 pb-4">
          <div className="text-xs text-slate-500">共 {totalItems} 条</div>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium outline-none focus:border-indigo-500"
          >
            <option value={10}>10条/页</option>
            <option value={20}>20条/页</option>
            <option value={50}>50条/页</option>
          </select>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-xs text-slate-500 transition-all hover:border-indigo-300 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              &lt;
            </button>
            {getPageNumbers().map((page, index) => (
              <button
                key={index}
                onClick={() => typeof page === "number" && setCurrentPage(page)}
                disabled={page === "..."}
                className={`flex h-7 w-7 items-center justify-center rounded-md text-xs font-medium transition-all ${
                  page === currentPage
                    ? "bg-indigo-500 text-white"
                    : page === "..."
                      ? "cursor-default text-slate-400"
                      : "border border-slate-200 bg-white text-slate-500 hover:border-indigo-300 hover:text-indigo-600"
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              disabled={currentPage === totalPages}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-xs text-slate-500 transition-all hover:border-indigo-300 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              &gt;
            </button>
          </div>
          <div className="text-xs text-slate-500">
            第 {currentPage}/{totalPages} 页
          </div>
        </div>
      )}

      {/* 删除确认弹窗 */}
      {deleteModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100">
                <Trash2 size={24} className="text-rose-600" />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                {deleteModal.isBatch ? "确认批量删除" : "确认删除"}
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                {deleteModal.isBatch
                  ? `确定要删除选中的 ${selectedItems.length} 条内容吗？此操作不可恢复。`
                  : "确定要删除这条内容吗？此操作不可恢复。"}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={closeDeleteModal}
                className="flex-1 rounded-lg border border-slate-200 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 rounded-lg bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
