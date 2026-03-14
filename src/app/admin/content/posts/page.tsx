"use client";

import React, { useState, useEffect } from "react";
import {
  MessageSquare,
  Search,
  Filter,
  Clock,
  User,
  Eye,
  ThumbsUp,
  MessageCircle,
  CheckCircle2,
  XCircle,
  Pin,
  Trash2,
  Edit3,
  TrendingUp,
  Ban,
  ChevronRight,
  Crown,
  MoreHorizontal,
  Flag,
  BarChart3,
} from "lucide-react";

interface Post {
  id: string;
  title: string;
  content: string;
  category: string;
  status: string;
  isPinned: boolean;
  views: number;
  likes: number;
  comments: number;
  createdAt: string;
  updatedAt: string;
  author: {
    id: string;
    username: string;
    nickname: string;
    avatar: string;
    level: number;
  };
  hideReason?: string;
  banReason?: string;
}

const categories = [
  "全部",
  "技术趋势",
  "求职经验",
  "技术问答",
  "职场八卦",
  "副业分享",
  "学习笔记",
];

export default function PostsManagePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [activeCategory, setActiveCategory] = useState("全部");
  const [activeStatus, setActiveStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [showDetailPanel, setShowDetailPanel] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, msg: "", type: "success" });

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/admin/posts");
      const data = await response.json();

      if (data.success) {
        setPosts(data.data.posts);
      } else {
        setToast({
          show: true,
          msg: data.message || "获取内容列表失败",
          type: "error",
        });
      }
    } catch (error) {
      setToast({ show: true, msg: "获取内容列表失败", type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  const [selectedPosts, setSelectedPosts] = useState<string[]>([]);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3000);
  };

  const publishedCount = posts.filter((p) => p.status === "published").length;
  const hiddenCount = posts.filter((p) => p.status === "hidden").length;
  const bannedCount = posts.filter((p) => p.status === "banned").length;
  const totalViews = posts.reduce((sum, p) => sum + p.views, 0);

  const filteredPosts = posts.filter((p) => {
    const matchCategory =
      activeCategory === "全部" || p.category === activeCategory;
    const matchStatus = activeStatus === "all" || p.status === activeStatus;
    const matchSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.author.nickname.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.author.username.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchStatus && matchSearch;
  });

  const handleSelectAll = () => {
    if (selectedPosts.length === filteredPosts.length) {
      setSelectedPosts([]);
    } else {
      setSelectedPosts(filteredPosts.map((p) => p.id));
    }
  };

  const handleSelectPost = (id: string) => {
    if (selectedPosts.includes(id)) {
      setSelectedPosts(selectedPosts.filter((p) => p !== id));
    } else {
      setSelectedPosts([...selectedPosts, id]);
    }
  };

  const handleBatchAction = (action: string) => {
    showToast(`已对 ${selectedPosts.length} 篇帖子执行: ${action}`);
    setSelectedPosts([]);
  };

  const handlePin = (id: string) => {
    setPosts(
      posts.map((p) => (p.id === id ? { ...p, isPinned: !p.isPinned } : p)),
    );
    showToast("置顶状态已更新");
  };

  const handleHide = (id: string) => {
    setPosts(
      posts.map((p) =>
        p.id === id
          ? { ...p, status: p.status === "hidden" ? "published" : "hidden" }
          : p,
      ),
    );
    showToast("帖子可见状态已更新");
  };

  const handleBan = (id: string) => {
    setPosts(posts.map((p) => (p.id === id ? { ...p, status: "banned" } : p)));
    showToast("帖子已被封禁", "error");
    setShowDetailModal(false);
  };

  const handleDelete = (id: string) => {
    setPosts(posts.filter((p) => p.id !== id));
    showToast("帖子已删除", "error");
    setShowDetailModal(false);
  };

  const openDetail = (post: Post) => {
    setSelectedPost(post);
    setShowDetailModal(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "published":
        return {
          label: "已发布",
          bg: "bg-emerald-100",
          text: "text-emerald-600",
        };
      case "hidden":
        return { label: "已隐藏", bg: "bg-amber-100", text: "text-amber-600" };
      case "banned":
        return { label: "已封禁", bg: "bg-rose-100", text: "text-rose-600" };
      default:
        return { label: status, bg: "bg-slate-100", text: "text-slate-600" };
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#F8FAFC] p-4 pb-24 font-sans text-slate-800 md:p-6 lg:p-8">
      {/* Toast */}
      {toast.show && (
        <div
          className={`fixed right-4 top-4 z-50 flex items-center gap-2 rounded-lg px-4 py-3 shadow-lg ${
            toast.type === "success" ? "bg-emerald-500" : "bg-red-500"
          } text-white`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={16} />
          ) : (
            <XCircle size={16} />
          )}
          <span className="text-sm font-medium">{toast.msg}</span>
        </div>
      )}

      {/* 页面头部 */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-xl font-bold text-slate-800">帖子管理</h1>
          <p className="mt-1 text-sm text-slate-500">
            管理社区帖子内容，维护健康的讨论环境
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <BarChart3 size={16} /> 数据分析
          </button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
              <MessageSquare size={20} className="text-indigo-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {posts.length}
              </div>
              <div className="text-xs text-slate-500">总帖子数</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
              <CheckCircle2 size={20} className="text-emerald-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {publishedCount}
              </div>
              <div className="text-xs text-slate-500">已发布</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
              <Eye size={20} className="text-amber-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {hiddenCount}
              </div>
              <div className="text-xs text-slate-500">已隐藏</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100">
              <Ban size={20} className="text-rose-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {bannedCount}
              </div>
              <div className="text-xs text-slate-500">已封禁</div>
            </div>
          </div>
        </div>
      </div>

      {/* 批量操作工具栏 */}
      {selectedPosts.length > 0 && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50 p-3">
          <span className="text-sm font-medium text-indigo-700">
            已选择 {selectedPosts.length} 篇帖子
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleBatchAction("批量隐藏")}
              className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-amber-600 hover:bg-amber-50"
            >
              批量隐藏
            </button>
            <button
              onClick={() => handleBatchAction("批量封禁")}
              className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-rose-600 hover:bg-rose-50"
            >
              批量封禁
            </button>
            <button
              onClick={() => setSelectedPosts([])}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-600"
            >
              <XCircle size={18} />
            </button>
          </div>
        </div>
      )}

      {/* 筛选和搜索 */}
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-2">
          {["all", "published", "hidden", "banned"].map((status) => (
            <button
              key={status}
              onClick={() => setActiveStatus(status)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                activeStatus === status
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {status === "all"
                ? "全部"
                : status === "published"
                  ? "已发布"
                  : status === "hidden"
                    ? "已隐藏"
                    : "已封禁"}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-48">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索标题、作者..."
              className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <select
            value={activeCategory}
            onChange={(e) => setActiveCategory(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 帖子列表 */}
      <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* 表头 */}
        <div className="flex items-center gap-4 border-b border-slate-100 bg-slate-50/50 px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          <button
            onClick={handleSelectAll}
            className="flex h-4 w-4 items-center justify-center rounded border border-slate-300"
          >
            {selectedPosts.length === filteredPosts.length &&
            filteredPosts.length > 0 ? (
              <CheckCircle2 size={12} className="text-indigo-600" />
            ) : null}
          </button>
          <span className="flex-1">帖子信息</span>
          <span className="w-20 text-center">互动数据</span>
          <span className="w-20 text-center">状态</span>
          <span className="w-24 text-right">操作</span>
        </div>

        {/* 列表内容 */}
        <div className="divide-y divide-slate-50">
          {filteredPosts.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <MessageSquare size={32} className="mb-2 text-slate-300" />
              <p className="text-sm text-slate-400">暂无帖子</p>
            </div>
          ) : (
            filteredPosts.map((post) => {
              const statusBadge = getStatusBadge(post.status);
              return (
                <div
                  key={post.id}
                  className={`group flex items-center gap-4 px-4 py-3 transition-colors hover:bg-slate-50/60 ${selectedPosts.includes(post.id) ? "bg-indigo-50/30" : ""}`}
                >
                  <button
                    onClick={() => handleSelectPost(post.id)}
                    className="flex h-4 w-4 shrink-0 items-center justify-center rounded border border-slate-300"
                  >
                    {selectedPosts.includes(post.id) ? (
                      <CheckCircle2 size={12} className="text-indigo-600" />
                    ) : null}
                  </button>

                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-xs font-bold text-indigo-600`}
                    >
                      {post.author.avatar ||
                        post.author.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="mb-1 flex items-center gap-2">
                        {post.isPinned && (
                          <Pin size={12} className="text-amber-500" />
                        )}
                        <h3 className="truncate text-sm font-medium text-slate-800 group-hover:text-indigo-600">
                          {post.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-500">
                        <span className="flex items-center gap-1">
                          <User size={10} /> {post.author.nickname}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px]">
                          {post.category}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock size={10} /> {post.createdAt}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex w-20 shrink-0 items-center justify-center gap-3 text-[11px] text-slate-500">
                    <span className="flex items-center gap-0.5">
                      <Eye size={10} /> {(post.views / 1000).toFixed(1)}k
                    </span>
                    <span className="flex items-center gap-0.5">
                      <ThumbsUp size={10} /> {post.likes}
                    </span>
                  </div>

                  <div className="w-20 shrink-0 text-center">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${statusBadge.bg} ${statusBadge.text}`}
                    >
                      {statusBadge.label}
                    </span>
                  </div>

                  <div className="flex w-24 shrink-0 items-center justify-end gap-1">
                    <button
                      onClick={() => openDetail(post)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                      title="查看详情"
                    >
                      <ChevronRight size={14} />
                    </button>
                    <button
                      onClick={() => handlePin(post.id)}
                      className={`rounded-lg p-1.5 ${post.isPinned ? "bg-amber-50 text-amber-500" : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"}`}
                      title="置顶"
                    >
                      <Pin size={14} />
                    </button>
                    <button
                      onClick={() => handleHide(post.id)}
                      className={`rounded-lg p-1.5 ${post.status === "hidden" ? "bg-amber-50 text-amber-500" : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"}`}
                      title="隐藏"
                    >
                      <Eye size={14} />
                    </button>
                    {post.status !== "banned" && (
                      <button
                        onClick={() => handleBan(post.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                        title="封禁"
                      >
                        <Ban size={14} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 详情弹窗 */}
      {showDetailModal && selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            {/* 弹窗头部 */}
            <div className="shrink-0 border-b border-slate-100 bg-slate-50 px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600`}
                  >
                    {selectedPost.author.nickname?.charAt(0) ||
                      selectedPost.author.username?.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-800">
                      {selectedPost.author.nickname ||
                        selectedPost.author.username}
                    </h3>
                    <p className="text-xs text-slate-500">
                      ID: {selectedPost.author.id}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
                >
                  <XCircle size={18} />
                </button>
              </div>
            </div>

            {/* 弹窗内容 */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="mb-4">
                <div className="mb-2 flex items-center gap-2">
                  {selectedPost.isPinned && (
                    <span className="flex items-center gap-1 text-xs font-medium text-amber-600">
                      <Pin size={12} /> 置顶
                    </span>
                  )}
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                    {selectedPost.category}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-800">
                  {selectedPost.title}
                </h2>
              </div>

              <div className="mb-4 rounded-lg border border-slate-100 bg-slate-50 p-3">
                <p className="text-sm text-slate-600">{selectedPost.content}</p>
              </div>

              <div className="mb-4 grid grid-cols-4 gap-3">
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <p className="mb-1 text-[10px] text-slate-400">浏览量</p>
                  <p className="text-lg font-bold text-indigo-600">
                    {selectedPost.views.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <p className="mb-1 text-[10px] text-slate-400">点赞数</p>
                  <p className="text-lg font-bold text-amber-600">
                    {selectedPost.likes}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <p className="mb-1 text-[10px] text-slate-400">评论数</p>
                  <p className="text-lg font-bold text-slate-800">
                    {selectedPost.comments}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <p className="mb-1 text-[10px] text-slate-400">发布时间</p>
                  <p className="text-xs font-medium text-slate-800">
                    {selectedPost.createdAt}
                  </p>
                </div>
              </div>

              {selectedPost.hideReason && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                  <p className="mb-1 flex items-center gap-1 text-xs font-medium text-amber-600">
                    <Eye size={14} /> 隐藏原因
                  </p>
                  <p className="text-xs text-amber-600">
                    {selectedPost.hideReason}
                  </p>
                </div>
              )}
              {selectedPost.banReason && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-3">
                  <p className="mb-1 flex items-center gap-1 text-xs font-medium text-rose-600">
                    <Ban size={14} /> 封禁原因
                  </p>
                  <p className="text-xs text-rose-600">
                    {selectedPost.banReason}
                  </p>
                </div>
              )}
            </div>

            {/* 弹窗底部 */}
            <div className="shrink-0 border-t border-slate-100 bg-slate-50 px-4 py-3">
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  关闭
                </button>
                {selectedPost.status !== "banned" && (
                  <>
                    <button
                      onClick={() => handleHide(selectedPost.id)}
                      className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-amber-600 hover:bg-amber-50"
                    >
                      {selectedPost.status === "hidden"
                        ? "取消隐藏"
                        : "隐藏帖子"}
                    </button>
                    <button
                      onClick={() => handleBan(selectedPost.id)}
                      className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
                    >
                      封禁帖子
                    </button>
                  </>
                )}
                <button
                  onClick={() => handleDelete(selectedPost.id)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 size={14} className="mr-1 inline" /> 删除
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
