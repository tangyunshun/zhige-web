"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import {
  Search,
  FileText,
  Image as ImageIcon,
  FileArchive,
  Headphones,
  Video,
  Bot,
  Eye,
  Download,
  Sparkles,
  BookOpen,
  Loader2,
  UploadCloud,
  LayoutDashboard,
  Package,
  Settings,
  LogOut,
  Crown,
  Heart,
  Share2,
  Clock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Grid3X3,
  List,
  Flame,
  SlidersHorizontal,
  ArrowRight,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { getResourcesAction } from "@/actions/market";
import { getUserProfile } from "@/actions/profile";
import { logoutAction } from "@/actions/auth";

// 资源类型定义
interface Resource {
  id: number;
  title: string;
  description: string | null;
  fileDescription: string | null;
  price: number;
  views: number;
  downloads: number;
  purchases: number;
  authorName: string;
  fileType: string;
  fileSize: string;
  currencyType: string;
  uiColor: string;
  createdAt: string;
  user: {
    username: string;
    userProfile: { nickname: string | null; avatar: string | null } | null;
  } | null;
}

// 用户类型
interface UserType {
  id: string;
  username: string;
  nickname: string | null;
  avatar: string | null;
  role: string;
  avatarColor?: string;
}

// 分类与排序配置
const categories = [
  { id: "all", label: "全部精选", desc: "探索所有资源" },
  { id: "free", label: "免费专区", desc: "零门槛获取" },
  { id: "premium", label: "高客单精品", icon: Crown, desc: "优质付费内容" },
  {
    id: "hot",
    label: "热门推荐",
    icon: Flame,
    desc: "高阅读高下载 + 官方推荐",
  },
];

// 标签图标映射
const tagIcons = {
  free: "💎",
  paid: "💰",
  premium: "👑",
  hot: "🔥",
  new: "✨",
};

const sortOptions = [
  { id: "newest", label: "最新发布" },
  { id: "popular", label: "最多浏览" },
  { id: "downloads", label: "下载最多" },
];

// 工具函数：获取文件图标
const getFileIcon = (fileType: string) => {
  const type = (fileType || "").toLowerCase();
  if (type.includes("pdf"))
    return <FileText className="h-6 w-6 text-rose-500" />;
  if (type.includes("image") || type.match(/(jpg|jpeg|png)/))
    return <ImageIcon className="h-6 w-6 text-blue-500" />;
  if (type.includes("audio") || type.includes("mp3"))
    return <Headphones className="h-6 w-6 text-emerald-500" />;
  if (type.includes("video") || type.includes("mp4"))
    return <Video className="h-6 w-6 text-purple-500" />;
  if (type.includes("zip") || type.includes("rar"))
    return <FileArchive className="h-6 w-6 text-amber-500" />;
  return <FileText className="h-6 w-6 text-indigo-500" />;
};

// 工具函数：格式化文件后缀显示
const formatFileType = (mimeType: string) => {
  if (!mimeType) return "DOC";
  const type = mimeType.toLowerCase();
  if (type.includes("pdf")) return "PDF";
  if (type.includes("word") || type.includes("document")) return "WORD";
  if (type.includes("excel") || type.includes("sheet")) return "EXCEL";
  if (type.includes("powerpoint") || type.includes("presentation"))
    return "PPT";
  if (type.includes("image")) return "IMG";
  if (type.includes("zip") || type.includes("rar")) return "ZIP";
  return mimeType.split("/")[1]?.toUpperCase().substring(0, 4) || "FILE";
};

// 工具函数：获取UI颜色类名
const getUIColorStyle = (color: string) => {
  const map: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    purple: "bg-purple-50 text-purple-600 border-purple-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    rose: "bg-rose-50 text-rose-600 border-rose-100",
  };
  return map[color] || map.blue;
};

// 工具函数：格式化时间
const formatTime = (dateString: string) => {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function MarketPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  // 状态管理
  const [user, setUser] = useState<UserType | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [allResources, setAllResources] = useState<Resource[]>([]); // 存储所有资源，用于判断系统是否有资源
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeSort, setActiveSort] = useState("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(24); // 卡片模式24个，列表模式10个

  // 初始化：滚动监听与用户鉴权
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);

    const fetchUser = async () => {
      try {
        const res = await getUserProfile();
        if (res.success && res.data) {
          setUser({
            id: res.data.id || "",
            username: "",
            nickname: res.data.nickname || "",
            avatar: res.data.avatar || "",
            role: "user",
            avatarColor: "",
          });
        }
      } catch (e) {}
    };
    fetchUser();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // 当视图模式改变时更新每页数量
  useEffect(() => {
    setPageSize(viewMode === "grid" ? 16 : 10);
    setCurrentPage(1); // 切换视图模式时重置到第一页
  }, [viewMode]);

  // 当分类或搜索关键词改变时重置到第一页
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, searchKeyword]);

  // 数据拉取与防抖
  useEffect(() => {
    const loadResources = async () => {
      setLoading(true);
      try {
        const res = await getResourcesAction(
          searchKeyword || undefined,
          activeCategory === "all" ? undefined : activeCategory,
        );
        if (res.success && res.data) {
          // 存储所有原始资源，用于判断系统是否有资源
          setAllResources(
            res.data.map((resource: any) => ({
              ...resource,
              createdAt: resource.createdAt?.toISOString() || "",
            })),
          );

          let sortedData = [...res.data];

          // 分类过滤
          if (activeCategory === "hot") {
            // 热门推荐：阅读量或下载量较高的 + 推荐资源
            sortedData = sortedData.filter(
              (r) =>
                (r.views || 0) > 100 ||
                (r.downloads || 0) > 50 ||
                // 模拟推荐：取前12个作为推荐
                sortedData.indexOf(r) < 12,
            );
            // 去重
            sortedData = [...new Set(sortedData)];
          }

          // 排序
          if (activeSort === "newest")
            sortedData.sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime(),
            );
          if (activeSort === "popular")
            sortedData.sort((a, b) => b.views - a.views);
          if (activeSort === "downloads")
            sortedData.sort((a, b) => b.downloads - a.downloads);

          setResources(
            sortedData.map((resource: any) => ({
              ...resource,
              createdAt: resource.createdAt?.toISOString() || "",
            })),
          );
        } else {
          toast.error(res.message || "加载资源失败");
        }
      } catch (error) {
        toast.error("加载资源失败");
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => loadResources(), 300);
    return () => clearTimeout(timer);
  }, [searchKeyword, activeCategory, activeSort]);

  const handleLogout = async () => {
    await logoutAction();
    setUser(null);
    toast.success("已退出登录");
    router.push("/");
  };

  // 分页计算
  const totalPages = Math.ceil(resources.length / pageSize);
  const paginatedResources = resources.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  // 处理分页变化
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navItems = [
    { name: "首页", path: "/" },
    { name: "数据仪表", path: "/data-board" },
    { name: "灵感文库", path: "/market" },
    { name: "互动社区", path: "/community" },
    { name: "悬赏大厅", path: "/bounty" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-indigo-200 via-purple-200 to-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      {/* ================= 全局导航栏 (Header) ================= */}
      <Navbar variant="white" />

      <main className="animate-fade-in-up flex-1 pb-20 pt-[72px]">
        {/* ================= 极美 Hero 区域 ================= */}
        <div className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-br from-indigo-300 via-purple-200 to-indigo-200 pb-8 pt-8">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -left-20 top-0 h-64 w-64 rounded-full bg-indigo-500/30 blur-3xl" />
            <div className="absolute -right-20 top-10 h-48 w-48 rounded-full bg-purple-500/30 blur-3xl" />
            <div className="absolute bottom-0 left-1/3 h-32 w-32 rounded-full bg-emerald-400/20 blur-2xl" />
          </div>

          <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-white/80 px-4 py-1.5 shadow-sm backdrop-blur-sm">
              <Bot className="h-4 w-4 text-indigo-500" />
              <span className="text-xs font-bold tracking-wide text-indigo-600">
                AI 驱动的沉浸式知识库
              </span>
            </div>

            <p className="mx-auto mt-3 max-w-3xl text-sm font-medium leading-relaxed text-slate-500">
              发现、剪藏、重塑你的知识体系。这里所有的文档均已接入 AI
              伴读大模型，随时随地开启智能对话与精华提取。
            </p>

            {/* 数据统计 */}
            <div className="mx-auto mt-6 flex w-full max-w-2xl items-center justify-center gap-6">
              <div className="flex flex-col items-center gap-1">
                <div className="text-2xl font-black text-indigo-600">
                  {resources.length}
                </div>
                <div className="text-xs text-slate-400">精选资源</div>
              </div>
              <div className="h-8 w-px bg-slate-200"></div>
              <div className="flex flex-col items-center gap-1">
                <div className="text-2xl font-black text-emerald-600">
                  {resources.reduce((sum, r) => sum + (r.views || 0), 0)}
                </div>
                <div className="text-xs text-slate-400">总阅读量</div>
              </div>
              <div className="h-8 w-px bg-slate-200"></div>
              <div className="flex flex-col items-center gap-1">
                <div className="text-2xl font-black text-amber-600">
                  {resources.reduce((sum, r) => sum + (r.downloads || 0), 0)}
                </div>
                <div className="text-xs text-slate-400">总下载量</div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= 上传资源 CTA 区 ================= */}
        <div className="sticky top-[72px] z-30 border-b border-slate-100 bg-white/95 backdrop-blur-md">
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <UploadCloud className="h-5 w-5 text-indigo-600" />
                <span className="text-sm font-medium text-slate-700">
                  分享你的知识结晶，赋能他人成长，收获应有的价值回报
                </span>
              </div>
              <button
                onClick={() => router.push("/upload")}
                className="flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition-all hover:bg-indigo-700 hover:shadow-md"
              >
                立即上传资源
              </button>
            </div>
          </div>
        </div>

        {/* ================= 悬浮筛选与搜索栏 (Sticky) ================= */}
        <div className="sticky top-[120px] z-40 border-b border-slate-100 bg-white/80 shadow-sm backdrop-blur-xl transition-all">
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              {/* 胶囊过滤器 */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:'none'] [scrollbar-width:'none'] lg:pb-0 [&::-webkit-scrollbar]:hidden">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold transition-all ${
                      activeCategory === cat.id
                        ? "bg-slate-900 text-white shadow-md"
                        : "border border-slate-200/50 bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {cat.icon && (
                      <cat.icon
                        size={14}
                        className={
                          activeCategory === cat.id
                            ? "text-amber-400"
                            : "text-amber-500"
                        }
                      />
                    )}
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* 搜索与视图控制 */}
              <div className="flex w-full items-center gap-3 lg:w-auto">
                <div className="relative hidden shrink-0 sm:block">
                  <select
                    value={activeSort}
                    onChange={(e) => setActiveSort(e.target.value)}
                    className="h-10 cursor-pointer appearance-none rounded-full border border-slate-200 bg-slate-50 pl-4 pr-8 text-xs font-bold text-slate-600 outline-none hover:bg-slate-100"
                  >
                    {sortOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>

                <div className="relative flex-1 lg:w-64">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    size={16}
                  />
                  <input
                    type="text"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    placeholder="搜索知识文档..."
                    className="h-10 w-full rounded-full border border-slate-200 bg-white pl-9 pr-4 text-sm font-medium shadow-inner outline-none transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div className="flex shrink-0 items-center rounded-full border border-slate-200 bg-white p-1 shadow-sm">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`flex h-8 w-8 items-center justify-center rounded-full transition-all ${viewMode === "grid" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
                  >
                    <Grid3X3 size={14} />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`flex h-8 w-8 items-center justify-center rounded-full transition-all ${viewMode === "list" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
                  >
                    <List size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= 资源列表区域 ================= */}
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 text-sm font-bold text-slate-500">
            共找到 <span className="text-indigo-600">{resources.length}</span>{" "}
            个灵感资产
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 text-indigo-500">
              <Loader2 className="mb-4 h-10 w-10 animate-spin" />
              <p className="animate-pulse text-sm font-bold text-slate-500">
                AI 正在为您检索知识库...
              </p>
            </div>
          ) : resources.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[2rem] border-2 border-dashed border-slate-200 bg-white py-24">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-50 shadow-inner">
                <BookOpen className="h-10 w-10 text-slate-300" />
              </div>
              <h3 className="text-lg font-black text-slate-700">知识荒原</h3>
              <p className="mt-2 text-sm text-slate-400">
                {allResources.length === 0
                  ? "没有找到匹配的资源，快去发布资源，或者去悬赏大厅发布求助吧！"
                  : "没有找到匹配的资源，换个关键词，或者去悬赏大厅发布求助吧！"}
              </p>
            </div>
          ) : viewMode === "grid" ? (
            // ================= 视图模式：网格 (Grid) =================
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {paginatedResources.map((resource) => {
                const uiColorClass = getUIColorStyle(resource.uiColor);
                return (
                  <div
                    key={resource.id}
                    onClick={() => router.push(`/market/${resource.id}`)}
                    className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-[1.5rem] border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/10"
                  >
                    <div className="p-5 pb-0">
                      <div className="mb-4 flex items-start justify-between">
                        <div
                          className={`flex h-14 w-12 shrink-0 items-center justify-center rounded-xl border shadow-sm transition-transform duration-300 group-hover:scale-110 ${uiColorClass}`}
                        >
                          <div className="flex flex-col items-center gap-1">
                            {getFileIcon(resource.fileType)}
                            <span className="text-[9px] font-black uppercase tracking-wider opacity-80">
                              {formatFileType(resource.fileType)}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <div className="flex items-center gap-1 rounded-full border border-indigo-100/50 bg-gradient-to-r from-indigo-50 to-purple-50 px-2.5 py-1 shadow-sm">
                            <Bot
                              size={12}
                              className="animate-pulse text-indigo-600"
                            />
                            <span className="text-[9px] font-bold text-indigo-700">
                              AI 解析就绪
                            </span>
                          </div>

                          {/* 资源标签 */}
                          <div className="flex flex-wrap items-center gap-1">
                            {Number(resource.price) === 0 && (
                              <span className="flex items-center gap-0.5 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[8px] font-bold text-emerald-700">
                                {tagIcons.free} 免费
                              </span>
                            )}
                            {Number(resource.price) > 0 && (
                              <span className="flex items-center gap-0.5 rounded-full bg-rose-50 px-1.5 py-0.5 text-[8px] font-bold text-rose-600">
                                {tagIcons.paid} 付费
                              </span>
                            )}
                            {Number(resource.price) > 50 && (
                              <span className="flex items-center gap-0.5 rounded-full bg-amber-50 px-1.5 py-0.5 text-[8px] font-bold text-amber-700">
                                {tagIcons.premium} 高客单
                              </span>
                            )}
                            {((resource.views || 0) > 100 ||
                              (resource.downloads || 0) > 50) && (
                              <span className="flex items-center gap-0.5 rounded-full bg-red-50 px-1.5 py-0.5 text-[8px] font-bold text-red-600">
                                {tagIcons.hot} 热门
                              </span>
                            )}
                            {new Date(resource.createdAt) >
                              new Date(
                                Date.now() - 3 * 24 * 60 * 60 * 1000,
                              ) && (
                              <span className="flex items-center gap-0.5 rounded-full bg-blue-50 px-1.5 py-0.5 text-[8px] font-bold text-blue-600">
                                {tagIcons.new} 最新
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <h3
                        className="mb-2 line-clamp-2 text-base font-black leading-snug text-slate-800 transition-colors group-hover:text-indigo-600"
                        title={resource.title}
                      >
                        {resource.title}
                      </h3>
                      <p className="mb-4 line-clamp-2 h-10 text-xs leading-relaxed text-slate-500">
                        {resource.description ||
                          resource.fileDescription ||
                          "直接进入文档让 AI 为您生成核心摘要。"}
                      </p>
                    </div>

                    <div className="mt-auto border-t border-slate-50 bg-slate-50/50 px-5 py-4">
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-3 text-xs font-bold text-slate-400">
                          <span
                            className="flex items-center gap-1"
                            title="阅读量"
                          >
                            <Eye size={14} /> {resource.views || 0}
                          </span>
                          <span
                            className="flex items-center gap-1"
                            title="被剪藏与下载"
                          >
                            <Download size={14} /> {resource.downloads || 0}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 truncate rounded border border-slate-100 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-500">
                          <img
                            src={
                              resource.user?.userProfile?.avatar ||
                              `https://api.dicebear.com/9.x/avataaars/svg?seed=${resource.user?.id || resource.authorName || "unknown"}`
                            }
                            alt={resource.authorName}
                            className="h-5 w-5 rounded-full object-cover"
                          />
                          {resource.authorName}
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex flex-col items-start">
                          {Number(resource.price) === 0 ? (
                            <span className="rounded-lg border border-emerald-200/50 bg-emerald-100/80 px-2.5 py-1 text-[11px] font-black text-emerald-700">
                              免费
                            </span>
                          ) : (
                            <div className="flex items-baseline gap-0.5 rounded-lg border border-amber-100/50 bg-amber-50 px-2.5 py-1 text-amber-600">
                              <span className="text-sm font-black">
                                {Number(resource.price)}
                              </span>
                              <span className="text-[10px] font-bold">
                                积分
                              </span>
                            </div>
                          )}
                          <span className="mt-1 text-xs text-slate-400">
                            {formatTime(resource.createdAt)}
                          </span>
                        </div>
                        <button className="flex h-8 w-8 -translate-x-2 items-center justify-center rounded-full bg-slate-900 text-white opacity-0 shadow-md transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            // ================= 视图模式：列表 (List) =================
            <div className="space-y-4">
              {paginatedResources.map((resource) => {
                const uiColorClass = getUIColorStyle(resource.uiColor);
                return (
                  <div
                    key={resource.id}
                    onClick={() => router.push(`/market/${resource.id}`)}
                    className="group flex cursor-pointer flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-4 transition-all duration-300 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-500/5 sm:flex-row sm:items-center"
                  >
                    <div
                      className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border shadow-sm ${uiColorClass}`}
                    >
                      <div className="flex flex-col items-center gap-0.5">
                        {getFileIcon(resource.fileType)}
                        <span className="text-[9px] font-black uppercase tracking-wider opacity-80">
                          {formatFileType(resource.fileType)}
                        </span>
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-1.5 flex flex-wrap items-center gap-2">
                        <h3
                          className="truncate text-base font-black text-slate-800 transition-colors group-hover:text-indigo-600"
                          title={resource.title}
                        >
                          {resource.title}
                        </h3>
                        <span className="hidden items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600 sm:flex">
                          <Bot size={10} /> AI
                        </span>

                        {/* 资源标签 */}
                        <div className="flex flex-wrap items-center gap-1">
                          {Number(resource.price) === 0 && (
                            <span className="flex items-center gap-0.5 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[8px] font-bold text-emerald-700">
                              {tagIcons.free} 免费
                            </span>
                          )}
                          {Number(resource.price) > 0 && (
                            <span className="flex items-center gap-0.5 rounded-full bg-rose-50 px-1.5 py-0.5 text-[8px] font-bold text-rose-600">
                              {tagIcons.paid} 付费
                            </span>
                          )}
                          {Number(resource.price) > 50 && (
                            <span className="flex items-center gap-0.5 rounded-full bg-amber-50 px-1.5 py-0.5 text-[8px] font-bold text-amber-700">
                              {tagIcons.premium} 高客单
                            </span>
                          )}
                          {((resource.views || 0) > 100 ||
                            (resource.downloads || 0) > 50) && (
                            <span className="flex items-center gap-0.5 rounded-full bg-red-50 px-1.5 py-0.5 text-[8px] font-bold text-red-600">
                              {tagIcons.hot} 热门
                            </span>
                          )}
                          {new Date(resource.createdAt) >
                            new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) && (
                            <span className="flex items-center gap-0.5 rounded-full bg-blue-50 px-1.5 py-0.5 text-[8px] font-bold text-blue-600">
                              {tagIcons.new} 最新
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="mb-2.5 truncate text-xs leading-relaxed text-slate-500">
                        {resource.description ||
                          resource.fileDescription ||
                          "进入文档让 AI 为您解析核心干货"}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-400">
                        <span className="flex items-center gap-1.5 rounded-md bg-slate-50 px-2 py-0.5 text-slate-600">
                          <img
                            src={
                              resource.user?.userProfile?.avatar ||
                              `https://api.dicebear.com/9.x/avataaars/svg?seed=${resource.user?.id || resource.authorName || "unknown"}`
                            }
                            alt={resource.authorName}
                            className="h-4 w-4 rounded-full object-cover"
                          />
                          {resource.authorName}
                        </span>
                        <span>{resource.fileSize}</span>
                        <span className="flex items-center gap-1">
                          <Eye size={14} /> {resource.views}
                        </span>
                        <span className="flex items-center gap-1">
                          <Download size={14} /> {resource.downloads}
                        </span>
                        <span className="hidden items-center gap-1 sm:flex">
                          <Clock size={14} /> {formatTime(resource.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-3 border-slate-100 sm:flex-col sm:items-end sm:border-l sm:pl-4">
                      {Number(resource.price) === 0 ? (
                        <span className="rounded-lg border border-emerald-200/50 bg-emerald-100/80 px-3 py-1.5 text-xs font-black text-emerald-700">
                          免费
                        </span>
                      ) : (
                        <div className="flex items-baseline gap-0.5 text-amber-600">
                          <span className="text-xl font-black">
                            {Number(resource.price)}
                          </span>
                          <span className="text-xs font-bold">积分</span>
                        </div>
                      )}
                      <button className="flex h-9 items-center gap-1.5 rounded-full bg-indigo-50 px-4 text-xs font-bold text-indigo-600 shadow-sm transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                        查看详情 <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 分页器 */}
          {resources.length > 0 && (
            <div className="mt-12 flex items-center justify-center">
              <nav className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(1)}
                  disabled={currentPage === 1}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all ${currentPage === 1 ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400" : "border-indigo-200 bg-white text-indigo-600 hover:border-indigo-400 hover:bg-indigo-50"}`}
                >
                  <ChevronLeft size={16} />
                </button>

                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else {
                    if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`flex h-10 w-10 items-center justify-center rounded-full transition-all ${currentPage === pageNum ? "bg-indigo-600 text-white shadow-md" : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:bg-indigo-50"}`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  onClick={() => handlePageChange(totalPages)}
                  disabled={currentPage === totalPages}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all ${currentPage === totalPages ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400" : "border-indigo-200 bg-white text-indigo-600 hover:border-indigo-400 hover:bg-indigo-50"}`}
                >
                  <ChevronRight size={16} />
                </button>
              </nav>
            </div>
          )}
        </div>
      </main>

      {/* ================= 全局页脚 ================= */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-8 text-slate-500">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 md:flex-row">
          <div className="text-xs font-medium">
            © 2026 知阁 ZhiGe rights reserved. 陕ICP备XXXXXXXX号-1
          </div>
          <div className="flex gap-6 text-xs font-medium">
            <Link
              href="/agreement?type=terms"
              className="transition-colors hover:text-indigo-600"
            >
              服务条款
            </Link>
            <Link
              href="/agreement?type=privacy"
              className="transition-colors hover:text-indigo-600"
            >
              隐私政策
            </Link>
            <Link
              href="/help"
              className="transition-colors hover:text-indigo-600"
            >
              帮助中心
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
