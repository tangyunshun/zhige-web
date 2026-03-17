"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Heart,
  ExternalLink,
  Trash2,
  Search,
  Filter,
  Folder,
  Plus,
  Star,
  Share2,
  CheckSquare,
  Square,
  Clock,
  Download,
  MessageSquare,
  Eye,
  Sparkles,
  Zap,
  XCircle,
  ChevronRight,
  LayoutGrid,
  List,
  SortDesc,
  SortAsc,
  Archive,
  Bookmark,
  MoreHorizontal,
  Calendar,
  User,
} from "lucide-react";
import { toast } from "sonner";

const sortOptions = [
  { id: "savedAt-desc", label: "最新收藏", icon: SortDesc },
  { id: "savedAt-asc", label: "最早收藏", icon: SortAsc },
  { id: "views-desc", label: "最多浏览", icon: Eye },
  { id: "price-desc", label: "价格从高", icon: SortDesc },
  { id: "price-asc", label: "价格从低", icon: SortAsc },
];

export default function MyFavoritesPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("savedAt-desc");
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [showMoveMenu, setShowMoveMenu] = useState(false);
  const [loading, setLoading] = useState(true);

  const folders = [
    { id: "all", name: "全部收藏", icon: Heart, count: favorites.length },
    {
      id: "resource",
      name: "资源",
      icon: Sparkles,
      count: favorites.filter((f) => f.type === "resource").length,
    },
    {
      id: "post",
      name: "帖子",
      icon: Zap,
      count: favorites.filter((f) => f.type === "post").length,
    },
  ];

  // 获取收藏数据
  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/favorites", {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setFavorites(data.data);
          }
        }
      } catch (error) {
        console.error("获取收藏数据失败:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, []);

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
        homeUrl.searchParams.set("redirect", "/profile/favorites");
        window.location.href = homeUrl.toString();
      } catch (error) {
        console.error("获取用户信息失败:", error);
        // 发生错误，重定向到首页
        const homeUrl = new URL(window.location.origin);
        homeUrl.searchParams.set("auth", "login");
        homeUrl.searchParams.set("redirect", "/profile/favorites");
        window.location.href = homeUrl.toString();
      }
    };

    checkAuth();
  }, []);

  const filteredFavorites = favorites
    .filter((item) => {
      if (activeTab !== "all" && item.type !== activeTab) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(query) ||
          item.summary.toLowerCase().includes(query) ||
          item.tags.some((tag: string) => tag.toLowerCase().includes(query))
        );
      }
      return true;
    })
    .sort((a, b) => {
      const [field, order] = sortBy.split("-");
      const multiplier = order === "desc" ? -1 : 1;

      if (field === "savedAt") {
        return (
          multiplier *
          (new Date(a.savedAt).getTime() - new Date(b.savedAt).getTime())
        );
      }
      if (field === "views") {
        return multiplier * ((a.views || 0) - (b.views || 0));
      }
      if (field === "price") {
        return multiplier * (a.price - b.price);
      }
      return 0;
    });

  const toggleSelect = (id: number) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    if (selectedItems.length === filteredFavorites.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredFavorites.map((item) => item.id));
    }
  };

  const removeFavorite = (id: number) => {
    setFavorites((prev) => prev.filter((item) => item.id !== id));
    setSelectedItems((prev) => prev.filter((item) => item !== id));
    toast.success("已取消收藏");
  };

  const batchRemove = () => {
    setFavorites((prev) =>
      prev.filter((item) => !selectedItems.includes(item.id)),
    );
    setSelectedItems([]);
    setIsBatchMode(false);
    toast.success(`已删除 ${selectedItems.length} 个收藏`);
  };

  const toggleStar = (id: number) => {
    setFavorites((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isStarred: !item.isStarred } : item,
      ),
    );
  };

  const moveToFolder = (folderId: string) => {
    setFavorites((prev) =>
      prev.map((item) =>
        selectedItems.includes(item.id) ? { ...item, folderId } : item,
      ),
    );
    setSelectedItems([]);
    setIsBatchMode(false);
    setShowMoveMenu(false);
    toast.success("已移动到收藏夹");
  };

  const createFolder = () => {
    if (newFolderName.trim()) {
      toast.success(`收藏夹 "${newFolderName}" 创建成功`);
      setNewFolderName("");
      setShowCreateFolder(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return "今天";
    if (days === 1) return "昨天";
    if (days < 7) return `${days}天前`;
    return date.toLocaleDateString("zh-CN");
  };

  const getTypeStyle = (type: string) => {
    switch (type) {
      case "resource":
        return {
          bg: "bg-slate-50",
          text: "text-slate-600",
          border: "border-slate-100",
        };
      case "post":
        return {
          bg: "bg-slate-50",
          text: "text-slate-600",
          border: "border-slate-100",
        };
      case "bounty":
        return {
          bg: "bg-slate-50",
          text: "text-slate-600",
          border: "border-slate-100",
        };
      default:
        return {
          bg: "bg-slate-50",
          text: "text-slate-600",
          border: "border-slate-100",
        };
    }
  };

  const stats = {
    total: favorites.length,
    starred: favorites.filter((f) => f.isStarred).length,
    resources: favorites.filter((f) => f.type === "resource").length,
    posts: favorites.filter((f) => f.type === "post").length,
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">我的收藏</h1>
          <p className="mt-1 text-sm text-slate-500">
            构建专属知识库，管理您的资源、文章和悬赏
          </p>
        </div>
        <div className="flex items-center gap-3">
          {!isBatchMode && (
            <button
              onClick={() => setIsBatchMode(true)}
              className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition-all hover:border-slate-300 hover:bg-slate-50"
            >
              <CheckSquare size={18} />
              批量管理
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          {
            label: "总收藏",
            value: stats.total,
            icon: Heart,
            color: "bg-gradient-to-br from-slate-100 to-slate-200",
          },
          {
            label: "星标",
            value: stats.starred,
            icon: Star,
            color: "bg-gradient-to-br from-amber-100 to-amber-200",
          },
          {
            label: "资源",
            value: stats.resources,
            icon: Download,
            color: "bg-gradient-to-br from-blue-100 to-blue-200",
          },
          {
            label: "文章",
            value: stats.posts,
            icon: MessageSquare,
            color: "bg-gradient-to-br from-emerald-100 to-emerald-200",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className={`group relative overflow-hidden rounded-3xl p-5 shadow-sm transition-all hover:shadow-lg ${stat.color} text-slate-800`}
          >
            <div className="absolute right-0 top-0 h-24 w-24 -translate-y-8 translate-x-8 rounded-full bg-white/40 blur-2xl transition-transform group-hover:-translate-y-4 group-hover:translate-x-4" />
            <div className="relative z-10">
              <stat.icon size={28} className="mb-3 opacity-90" />
              <p className="text-sm font-medium opacity-90">{stat.label}</p>
              <p className="text-3xl font-bold leading-tight">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-8">
        <div className="hidden w-60 shrink-0 space-y-2 lg:block">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              收藏夹
            </h3>
            <button
              onClick={() => setShowCreateFolder(!showCreateFolder)}
              className="rounded-xl p-1.5 text-slate-400 transition-all hover:bg-slate-100 hover:text-slate-600"
            >
              <Plus size={18} />
            </button>
          </div>

          {showCreateFolder && (
            <div className="mb-4 space-y-2">
              <input
                type="text"
                placeholder="收藏夹名称"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && createFolder()}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm transition-all focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100"
              />
              <div className="flex gap-2">
                <button
                  onClick={createFolder}
                  className="flex-1 rounded-2xl bg-slate-800 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-slate-700"
                >
                  创建
                </button>
                <button
                  onClick={() => {
                    setShowCreateFolder(false);
                    setNewFolderName("");
                  }}
                  className="flex-1 rounded-2xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600 transition-all hover:bg-slate-200"
                >
                  取消
                </button>
              </div>
            </div>
          )}

          <div className="space-y-1">
            {folders.map((folder) => (
              <button
                key={folder.id}
                onClick={() => setActiveTab(folder.id)}
                className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all ${
                  activeTab === folder.id
                    ? "bg-slate-800 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <folder.icon size={18} />
                <span className="flex-1 truncate">{folder.name}</span>
                <span
                  className={`text-xs ${
                    activeTab === folder.id ? "text-white/70" : "text-slate-400"
                  }`}
                >
                  {folder.id === "all" ? stats.total : folder.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-2 lg:hidden">
              {folders.slice(0, 4).map((folder) => (
                <button
                  key={folder.id}
                  onClick={() => setActiveTab(folder.id)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                    activeTab === folder.id
                      ? "bg-slate-800 text-white"
                      : "bg-white text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {folder.name}
                </button>
              ))}
            </div>

            <div className="flex flex-1 items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="搜索标题、摘要或标签..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 transition-all placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100"
                />
              </div>

              <div className="flex rounded-2xl bg-slate-100 p-1">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`rounded-xl p-2.5 transition-all ${
                    viewMode === "grid"
                      ? "bg-white text-slate-700 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <LayoutGrid size={18} />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`rounded-xl p-2.5 transition-all ${
                    viewMode === "list"
                      ? "bg-white text-slate-700 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <List size={18} />
                </button>
              </div>

              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none rounded-2xl border border-slate-200 bg-white px-4 py-3 pr-10 text-sm text-slate-600 transition-all focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100"
                >
                  {sortOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronRight className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 rotate-90 text-slate-400" />
              </div>
            </div>
          </div>

          {isBatchMode && (
            <div className="flex items-center justify-between rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={toggleSelectAll}
                  className="flex items-center gap-2 text-sm font-medium text-slate-700"
                >
                  {selectedItems.length === filteredFavorites.length ? (
                    <CheckSquare size={20} />
                  ) : (
                    <Square size={20} />
                  )}
                  {selectedItems.length === filteredFavorites.length
                    ? "取消全选"
                    : "全选"}
                </button>
                <span className="text-sm text-slate-500">
                  已选择 {selectedItems.length} 项
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <button
                    onClick={() => setShowMoveMenu(!showMoveMenu)}
                    className="flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-all hover:bg-slate-50"
                  >
                    <Folder size={18} />
                    移动到
                    <ChevronRight size={18} className="rotate-90" />
                  </button>
                  {showMoveMenu && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setShowMoveMenu(false)}
                      />
                      <div className="absolute right-0 top-full z-20 mt-2 w-56 overflow-hidden rounded-3xl border border-slate-200 bg-white py-2 shadow-xl">
                        {folders
                          .filter((f) => f.id !== "all")
                          .map((folder) => (
                            <button
                              key={folder.id}
                              onClick={() => moveToFolder(folder.id)}
                              className="flex w-full items-center gap-3 px-5 py-3 text-left text-sm text-slate-600 transition-all hover:bg-slate-50"
                            >
                              <folder.icon size={18} />
                              {folder.name}
                            </button>
                          ))}
                      </div>
                    </>
                  )}
                </div>
                <button
                  onClick={batchRemove}
                  className="flex items-center gap-2 rounded-2xl bg-red-500 px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-red-600"
                >
                  <Trash2 size={18} />
                  删除
                </button>
                <button
                  onClick={() => {
                    setIsBatchMode(false);
                    setSelectedItems([]);
                  }}
                  className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 transition-all hover:bg-slate-50"
                >
                  <XCircle size={18} />
                  取消
                </button>
              </div>
            </div>
          )}

          {viewMode === "grid" ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredFavorites.map((item) => {
                const typeStyle = getTypeStyle(item.type);
                const isSelected = selectedItems.includes(item.id);

                return (
                  <div
                    key={item.id}
                    className={`group relative overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg ${
                      isSelected ? "ring-2 ring-slate-800 ring-offset-2" : ""
                    }`}
                  >
                    {isBatchMode && (
                      <button
                        onClick={() => toggleSelect(item.id)}
                        className="absolute left-4 top-4 z-10 rounded-2xl bg-white/95 p-2 shadow-md backdrop-blur-sm"
                      >
                        {isSelected ? (
                          <CheckSquare size={20} className="text-slate-700" />
                        ) : (
                          <Square size={20} className="text-slate-400" />
                        )}
                      </button>
                    )}

                    <div
                      className={`h-28 bg-gradient-to-br ${item.coverColor} relative overflow-hidden`}
                    >
                      <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/5" />
                      <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm backdrop-blur-sm">
                          {item.tag}
                        </span>
                        <button
                          onClick={() => toggleStar(item.id)}
                          className={`rounded-2xl p-2 transition-all ${
                            item.isStarred
                              ? "bg-white/95 text-amber-500 shadow-sm"
                              : "bg-white/15 text-white/80 hover:bg-white/25"
                          }`}
                        >
                          <Star
                            size={18}
                            fill={item.isStarred ? "currentColor" : "none"}
                          />
                        </button>
                      </div>
                    </div>

                    <div className="p-5">
                      <h3 className="mb-2 line-clamp-2 text-sm font-semibold leading-snug text-slate-800">
                        {item.title}
                      </h3>
                      <p className="mb-4 line-clamp-2 text-xs leading-relaxed text-slate-500">
                        {item.summary}
                      </p>

                      <div className="mb-4 flex flex-wrap gap-1.5">
                        {item.tags.slice(0, 2).map((tag: string) => (
                          <span
                            key={tag}
                            className="rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-50 pt-4">
                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                          <User size={14} />
                          <span className="truncate">{item.author}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1 text-[11px] text-slate-400">
                            <Calendar size={14} />
                            <span>{formatDate(item.savedAt)}</span>
                          </div>
                          {item.price > 0 && (
                            <span className="text-xs font-semibold text-amber-600">
                              {item.price} 积分
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="bg-white/98 absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-end gap-1.5 border-t border-slate-100 p-3 opacity-0 backdrop-blur-sm transition-all group-hover:translate-y-0 group-hover:opacity-100">
                      <button className="rounded-xl p-2 text-slate-400 transition-all hover:bg-slate-100 hover:text-slate-600">
                        <Share2 size={16} />
                      </button>
                      <button className="rounded-xl p-2 text-slate-400 transition-all hover:bg-slate-100 hover:text-slate-600">
                        <ExternalLink size={16} />
                      </button>
                      <button
                        onClick={() => removeFavorite(item.id)}
                        className="rounded-xl p-2 text-slate-400 transition-all hover:bg-red-50 hover:text-red-500"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredFavorites.map((item) => {
                const typeStyle = getTypeStyle(item.type);
                const isSelected = selectedItems.includes(item.id);

                return (
                  <div
                    key={item.id}
                    className={`group flex items-start gap-5 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:shadow-md ${
                      isSelected ? "ring-2 ring-slate-800 ring-offset-2" : ""
                    }`}
                  >
                    {isBatchMode && (
                      <button
                        onClick={() => toggleSelect(item.id)}
                        className="mt-1 shrink-0"
                      >
                        {isSelected ? (
                          <CheckSquare size={22} className="text-slate-700" />
                        ) : (
                          <Square size={22} className="text-slate-400" />
                        )}
                      </button>
                    )}

                    <div
                      className={`hidden h-24 w-32 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br sm:block ${item.coverColor}`}
                    />

                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-600">
                          {item.tag}
                        </span>
                        <h3 className="text-sm font-semibold text-slate-800">
                          {item.title}
                        </h3>
                      </div>
                      <p className="mb-3 line-clamp-2 text-xs text-slate-500">
                        {item.summary}
                      </p>
                      <div className="flex items-center gap-4 text-[11px] text-slate-400">
                        <div className="flex items-center gap-1">
                          <User size={14} />
                          <span>{item.author}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar size={14} />
                          <span>收藏于 {formatDate(item.savedAt)}</span>
                        </div>
                        {item.views && (
                          <div className="flex items-center gap-1">
                            <Eye size={14} />
                            <span>{item.views.toLocaleString()} 浏览</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {item.price > 0 && (
                        <span className="text-sm font-semibold text-amber-600">
                          {item.price} 积分
                        </span>
                      )}
                      <button
                        onClick={() => toggleStar(item.id)}
                        className={`rounded-xl p-2 transition-all ${
                          item.isStarred
                            ? "text-amber-500 hover:bg-amber-50"
                            : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        }`}
                      >
                        <Star
                          size={20}
                          fill={item.isStarred ? "currentColor" : "none"}
                        />
                      </button>
                      <button className="rounded-xl p-2 text-slate-400 transition-all hover:bg-slate-100 hover:text-slate-600">
                        <ExternalLink size={20} />
                      </button>
                      <button
                        onClick={() => removeFavorite(item.id)}
                        className="rounded-xl p-2 text-slate-400 transition-all hover:bg-red-50 hover:text-red-500"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {filteredFavorites.length === 0 && (
            <div className="flex h-96 flex-col items-center justify-center rounded-3xl border border-slate-100 bg-white">
              <div className="mb-6 rounded-full bg-slate-50 p-6">
                <Bookmark className="h-12 w-12 text-slate-300" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-slate-700">
                暂无收藏内容
              </h3>
              <p className="mb-6 max-w-xs text-center text-sm text-slate-500">
                {searchQuery
                  ? "没有找到匹配的收藏内容，试试其他关键词"
                  : "开始探索知阁，收藏您感兴趣的内容吧"}
              </p>
              <Link
                href="/market"
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-800 px-6 py-3 text-sm font-medium text-white transition-all hover:bg-slate-700"
              >
                去浏览资源
                <ChevronRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
