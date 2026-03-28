"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import PermissionGuard from "@/components/PermissionGuard";
import PermissionRequestModal from "@/components/PermissionRequestModal";
import { useAuth } from "@/components/auth/AuthProvider";
import { checkPermission } from "@/hooks/usePermission";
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
  Gift,
  Coins,
  SlidersHorizontal,
  ArrowRight,
  Scissors,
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
  fileSize: string | number;
  currencyType: string;
  uiColor: string;
  createdAt: string;
  user: {
    username: string;
    userProfile: { nickname: string | null; avatar: string | null } | null;
  } | null;
  clipCount?: number;
}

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
  { id: "free", label: "免费专区", icon: Gift, desc: "零门槛获取" },
  { id: "paid", label: "付费专区", icon: Sparkles, desc: "付费优质内容" },
  { id: "premium", label: "高客单精品", icon: Crown, desc: "优质付费内容" },
  {
    id: "hot",
    label: "热门推荐",
    icon: Flame,
    desc: "高阅读高下载 + 官方推荐",
  },
];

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
  { id: "price_asc", label: "价格从低到高" },
  { id: "price_desc", label: "价格从高到低" },
];

const fileTypeOptions = [
  { id: "all", label: "所有类型" },
  { id: "pdf", label: "PDF文档" },
  { id: "image", label: "图片" },
  { id: "audio", label: "音频" },
  { id: "video", label: "视频" },
  { id: "zip", label: "压缩包" },
];

const priceRangeOptions = [
  { id: "all", label: "全部价格" },
  { id: "0-10", label: "0-10积分" },
  { id: "10-50", label: "10-50积分" },
  { id: "50-100", label: "50-100积分" },
  { id: "100+", label: "100积分以上" },
];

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

const formatTime = (dateString: string) => {
  const date = new Date(dateString);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

export default function MarketPage() {
  const router = useRouter();
  const { requireAuth } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<UserType | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [allResources, setAllResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [totalResources, setTotalResources] = useState(0);
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeSort, setActiveSort] = useState("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(24);
  const [jumpPage, setJumpPage] = useState("1");
  const [fileTypeFilter, setFileTypeFilter] = useState("all");
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    const fetchUser = async () => {
      try {
        const res = await getUserProfile();
        if (res.success && res.data)
          setUser({
            id: res.data.id || "",
            username: "",
            nickname: res.data.nickname || "",
            avatar: res.data.avatar || "",
            role: "user",
          });
      } catch (e) {}
    };
    fetchUser();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setPageSize(viewMode === "grid" ? 12 : 10);
    setCurrentPage(1);
  }, [viewMode]);
  useEffect(() => {
    setCurrentPage(1);
  }, [
    activeCategory,
    searchKeyword,
    fileTypeFilter,
    minPrice,
    maxPrice,
    activeSort,
  ]);

  useEffect(() => {
    const loadResources = async () => {
      setLoading(true);
      try {
        const res = await getResourcesAction(
          searchKeyword || undefined,
          activeCategory === "all" ? undefined : activeCategory,
          fileTypeFilter === "all" ? undefined : fileTypeFilter,
          minPrice,
          maxPrice,
          activeSort === "newest"
            ? undefined
            : activeSort === "popular"
              ? "views"
              : activeSort,
          currentPage,
          pageSize,
        );
        if (res.success && res.data) {
          setAllResources(res.data);
          setResources(res.data);
          setTotalResources(res.total || 0);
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
  }, [
    searchKeyword,
    activeCategory,
    activeSort,
    fileTypeFilter,
    minPrice,
    maxPrice,
    currentPage,
    pageSize,
  ]);

  const totalPages = Math.ceil(totalResources / pageSize);
  const paginatedResources = resources.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const [showPermissionModal, setShowPermissionModal] = useState(false);

  const handleUploadClick = async () => {
    const hasAuth = requireAuth(() => {}, "请先登录后上传资源");
    if (!hasAuth) return;

    // 检查权限
    const permissionResult = await checkPermission("resource:create");
    if (!permissionResult.hasPermission) {
      // 没有权限，显示权限申请弹窗
      setShowPermissionModal(true);
      return;
    }

    // 有权限，在新页签打开上传页面
    window.open("/upload", "_blank");
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#E5E5E5] font-sans selection:bg-indigo-500 selection:text-white">
      <Navbar variant="white" />

      {/* 权限申请弹窗 */}
      <PermissionRequestModal
        isOpen={showPermissionModal}
        onClose={() => setShowPermissionModal(false)}
        permissionId="resource:create"
        permissionName="上传内容"
        onSuccess={() => {
          setShowPermissionModal(false);
          window.open("/upload", "_blank");
        }}
      />

      <main className="animate-fade-in-up flex-1 pb-20 pt-[72px]">
        {/* ================= 🌟 终极优化：横向折叠的极简 Hero 区域 🌟 ================= */}
        {/* 将高度从霸占大半屏，压缩到了只需一行的高度，完美释放空间给列表 */}
        <div className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-indigo-300 via-purple-200 to-slate-100 py-5">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -left-20 top-0 h-40 w-40 rounded-full bg-indigo-500/30 blur-[60px]" />
            <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-purple-500/30 blur-[60px]" />
          </div>

          <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
            {/* 左侧：平台介绍 */}
            <div className="flex-1">
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-indigo-200/60 bg-white/90 px-3 py-1 shadow-sm backdrop-blur-sm">
                <Bot className="h-4 w-4 text-indigo-500" />
                <span className="text-sm font-black uppercase tracking-widest text-indigo-600">
                  AI 驱动的沉浸式知识库
                </span>
              </div>
              <p className="max-w-xl text-sm font-medium leading-relaxed text-slate-600">
                发现、剪藏、重塑你的知识体系。这里所有的文档均已接入 AI
                伴读大模型，随时随地开启智能对话与精华提取。
              </p>
            </div>

            {/* 右侧：高度整合的“操作舱” (数据统计 + 上传按钮) */}
            <div className="flex w-full shrink-0 items-center gap-5 overflow-x-auto rounded-2xl border border-white bg-white/60 p-2.5 shadow-sm backdrop-blur-md md:w-auto">
              <div className="flex items-center gap-4 pl-2">
                <div className="flex flex-col items-center">
                  <span className="text-xl font-black leading-none text-indigo-600">
                    {resources.length}
                  </span>
                  <span className="mt-1 text-sm font-bold text-slate-400">
                    精选资源
                  </span>
                </div>
                <div className="h-8 w-px bg-slate-200/80"></div>
                <div className="flex flex-col items-center">
                  <span className="text-xl font-black leading-none text-emerald-500">
                    {resources.reduce((sum, r) => sum + (r.views || 0), 0)}
                  </span>
                  <span className="mt-1 text-sm font-bold text-slate-400">
                    总阅读量
                  </span>
                </div>
                <div className="hidden h-8 w-px bg-slate-200/80 sm:block"></div>
                <div className="flex hidden flex-col items-center sm:flex">
                  <span className="text-xl font-black leading-none text-amber-500">
                    {resources.reduce((sum, r) => sum + (r.downloads || 0), 0)}
                  </span>
                  <span className="mt-1 text-sm font-bold text-slate-400">
                    总下载量
                  </span>
                </div>
              </div>
              <PermissionGuard
                permission="resource:create"
                fallback={
                  <button
                    className="flex shrink-0 cursor-not-allowed items-center gap-1.5 rounded-xl bg-gray-300 px-5 py-2.5 text-sm font-black text-gray-500"
                    disabled
                  >
                    <UploadCloud size={16} /> 上传发布
                  </button>
                }
              >
                <button
                  onClick={() => window.open("/upload", "_blank")}
                  className="flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-black text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-lg"
                >
                  <UploadCloud size={16} /> 上传发布
                </button>
              </PermissionGuard>
            </div>
          </div>
        </div>

        {/* ================= 🌟 终极优化：极度紧凑的双层筛选栏 🌟 ================= */}
        <div className="sticky top-[72px] z-40 border-b border-slate-200 bg-white/95 py-4 shadow-sm backdrop-blur-xl transition-all">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:px-6 lg:px-8">
            {/* 上半行：主分类 & 核心操作 (搜索/排序/视图) */}
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-2.5 overflow-x-auto pb-1 [-ms-overflow-style:'none'] [scrollbar-width:'none'] sm:pb-0 [&::-webkit-scrollbar]:hidden">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-bold transition-all ${
                      activeCategory === cat.id
                        ? cat.id === "free"
                          ? "bg-emerald-600 text-white shadow-md"
                          : cat.id === "paid"
                            ? "bg-amber-600 text-white shadow-md"
                            : cat.id === "premium"
                              ? "bg-purple-600 text-white shadow-md"
                              : cat.id === "hot"
                                ? "bg-rose-600 text-white shadow-md"
                                : "bg-slate-900 text-white shadow-md"
                        : cat.id === "free"
                          ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          : cat.id === "paid"
                            ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                            : cat.id === "premium"
                              ? "bg-purple-50 text-purple-700 hover:bg-purple-100"
                              : cat.id === "hot"
                                ? "bg-rose-50 text-rose-700 hover:bg-rose-100"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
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

              <div className="flex w-full shrink-0 items-center gap-3 lg:w-auto">
                <div className="relative hidden shrink-0 sm:block">
                  <select
                    value={activeSort}
                    onChange={(e) => setActiveSort(e.target.value)}
                    className="h-8 cursor-pointer appearance-none rounded-full border border-slate-200 bg-white pl-3 pr-7 text-xs font-bold text-slate-700 outline-none transition-colors hover:bg-slate-50"
                  >
                    {sortOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={12}
                    className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
                <div className="relative flex-1 lg:w-56">
                  <Search
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                    size={14}
                  />
                  <input
                    type="text"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    placeholder="搜索灵感知识..."
                    className="h-8 w-full rounded-full border border-slate-200 bg-slate-50 pl-8 pr-3 text-sm font-medium outline-none transition-all focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
                <div className="flex shrink-0 items-center rounded-full border border-slate-200 bg-slate-50 p-0.5">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`flex h-7 w-7 items-center justify-center rounded-full transition-all ${viewMode === "grid" ? "border border-slate-200 bg-white text-indigo-600 shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
                  >
                    <Grid3X3 size={12} />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`flex h-7 w-7 items-center justify-center rounded-full transition-all ${viewMode === "list" ? "border border-slate-200 bg-white text-indigo-600 shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
                  >
                    <List size={12} />
                  </button>
                </div>
              </div>
            </div>

            {/* 下半行：格式与价格细分过滤 */}
            <div className="flex flex-col gap-3 border-t border-slate-100/60 pt-2 sm:flex-row sm:items-center sm:gap-6">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:'none'] [scrollbar-width:'none'] sm:pb-0 [&::-webkit-scrollbar]:hidden">
                <span className="mr-1 shrink-0 text-xs font-black text-slate-400">
                  格式:
                </span>
                {fileTypeOptions.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setFileTypeFilter(option.id)}
                    className={`flex shrink-0 items-center rounded-md px-3 py-1.5 text-xs font-bold transition-all ${fileTypeFilter === option.id ? "border border-indigo-200 bg-indigo-50 text-indigo-600" : "border border-transparent bg-white text-slate-500 hover:bg-slate-100"}`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              {activeCategory !== "free" && (
                <>
                  <div className="hidden h-4 w-px bg-slate-200 sm:block"></div>
                  <div className="flex items-center gap-4 overflow-x-auto pb-1 [-ms-overflow-style:'none'] [scrollbar-width:'none'] sm:pb-0 [&::-webkit-scrollbar]:hidden">
                    <div className="flex items-center gap-1.5">
                      <span className="mr-1 shrink-0 text-xs font-black text-slate-400">
                        价格:
                      </span>
                      {priceRangeOptions.map((option) => {
                        const isActive =
                          (minPrice === 0 &&
                            maxPrice === 10 &&
                            option.id === "0-10") ||
                          (minPrice === 10 &&
                            maxPrice === 50 &&
                            option.id === "10-50") ||
                          (minPrice === 50 &&
                            maxPrice === 100 &&
                            option.id === "50-100") ||
                          (minPrice === 100 &&
                            maxPrice === undefined &&
                            option.id === "100+") ||
                          (minPrice === undefined &&
                            maxPrice === undefined &&
                            option.id === "all");
                        return (
                          <button
                            key={option.id}
                            onClick={() => {
                              if (option.id === "all") {
                                setMinPrice(undefined);
                                setMaxPrice(undefined);
                              } else if (option.id === "0-10") {
                                setMinPrice(0);
                                setMaxPrice(10);
                              } else if (option.id === "10-50") {
                                setMinPrice(10);
                                setMaxPrice(50);
                              } else if (option.id === "50-100") {
                                setMinPrice(50);
                                setMaxPrice(100);
                              } else if (option.id === "100+") {
                                setMinPrice(100);
                                setMaxPrice(undefined);
                              }
                            }}
                            className={`flex shrink-0 items-center rounded-md px-3 py-1.5 text-xs font-bold transition-all ${isActive ? "border border-amber-200 bg-amber-50 text-amber-600" : "border border-transparent bg-white text-slate-500 hover:bg-slate-100"}`}
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <span className="mr-1 shrink-0 text-xs font-black text-slate-400">
                        自定义:
                      </span>
                      <input
                        type="number"
                        placeholder="最低"
                        value={minPrice || ""}
                        onChange={(e) =>
                          setMinPrice(
                            e.target.value ? Number(e.target.value) : undefined,
                          )
                        }
                        className="h-8 w-20 rounded-md border border-slate-200 px-2 text-xs font-medium outline-none transition-all focus:border-amber-500"
                      />
                      <span className="text-xs text-slate-400">-</span>
                      <input
                        type="number"
                        placeholder="最高"
                        value={maxPrice || ""}
                        onChange={(e) =>
                          setMaxPrice(
                            e.target.value ? Number(e.target.value) : undefined,
                          )
                        }
                        className="h-8 w-20 rounded-md border border-slate-200 px-2 text-xs font-medium outline-none transition-all focus:border-amber-500"
                      />
                      <span className="text-xs text-slate-400">积分</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ================= 资源列表区域 (核心渲染代码未变，边距紧凑化) ================= */}
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm font-bold text-slate-500">
              共为您找到{" "}
              <span className="mx-1 text-lg text-indigo-600">
                {resources.length}
              </span>{" "}
              份灵感资产
            </div>
            {(activeCategory !== "all" ||
              fileTypeFilter !== "all" ||
              minPrice !== undefined ||
              maxPrice !== undefined ||
              searchKeyword !== "") && (
              <button
                onClick={() => {
                  setActiveCategory("all");
                  setFileTypeFilter("all");
                  setMinPrice(undefined);
                  setMaxPrice(undefined);
                  setSearchKeyword("");
                  setActiveSort("newest");
                }}
                className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-bold text-slate-600 shadow-sm transition-all hover:bg-slate-50 hover:text-rose-500"
              >
                <SlidersHorizontal size={14} /> 清除所有条件
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-indigo-500">
              <Loader2 className="mb-3 h-6 w-6 animate-spin" />
              <p className="animate-pulse text-xs font-bold text-slate-500">
                AI 正在为您检索知识库...
              </p>
            </div>
          ) : resources.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[2rem] border-2 border-dashed border-slate-200 bg-white py-12 shadow-sm">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-50 shadow-inner">
                <BookOpen className="h-6 w-6 text-slate-300" />
              </div>
              <h3 className="text-base font-black text-slate-700">
                {allResources.length === 0 ? "知识荒原" : "未找到匹配资源"}
              </h3>
              <p className="mt-2 text-xs text-slate-400">
                {allResources.length === 0
                  ? "系统中还没有任何资源，快去发布你的第一个资源吧！"
                  : "没有找到匹配的资源，请尝试清除过滤条件或更换关键词。"}
              </p>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {paginatedResources.map((resource) => {
                const uiColorClass = getUIColorStyle(resource.uiColor);
                return (
                  <div
                    key={resource.id}
                    onClick={() => router.push(`/market/${resource.id}`)}
                    className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/10"
                  >
                    <div className="p-5 pb-0">
                      <div className="mb-4 flex items-start justify-between">
                        <div
                          className={`flex h-14 w-12 shrink-0 items-center justify-center rounded-xl border shadow-sm transition-transform duration-300 group-hover:scale-110 ${uiColorClass}`}
                        >
                          <div className="flex flex-col items-center gap-1">
                            {getFileIcon(resource.fileType)}
                            <span className="text-[8px] font-black uppercase tracking-wider opacity-80">
                              {formatFileType(resource.fileType)}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1.5">
                          <div className="flex items-center gap-1 rounded-full border border-indigo-100 bg-indigo-50 px-2 py-0.5 shadow-sm">
                            <Bot
                              size={10}
                              className="animate-pulse text-indigo-600"
                            />
                            <span className="text-[8px] font-bold text-indigo-700">
                              AI 解析
                            </span>
                          </div>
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
                            {((resource.views || 0) > 100 ||
                              (resource.downloads || 0) > 50) && (
                              <span className="flex items-center gap-0.5 rounded-full bg-red-50 px-1.5 py-0.5 text-[8px] font-bold text-red-600">
                                {tagIcons.hot} 热门
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <h3
                        className="mb-2 line-clamp-2 text-sm font-black leading-snug text-slate-800 transition-colors group-hover:text-indigo-600"
                        title={resource.title}
                      >
                        {resource.title}
                      </h3>
                      <p className="mb-4 line-clamp-2 h-8 text-[11px] leading-relaxed text-slate-500">
                        {resource.description ||
                          resource.fileDescription ||
                          "进入文档让 AI 生成摘要。"}
                      </p>
                    </div>
                    <div className="mt-auto border-t border-slate-100 bg-slate-50/80 px-5 py-3">
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-3 text-[11px] font-bold text-slate-400">
                          <span
                            className="flex items-center gap-1"
                            title="阅读量"
                          >
                            <Eye size={12} /> {resource.views || 0}
                          </span>
                          <span
                            className="flex items-center gap-1"
                            title="下载量"
                          >
                            <Download size={12} /> {resource.downloads || 0}
                          </span>
                          {/* 剪藏数量 */}
                          {resource.clipCount && resource.clipCount > 0 && (
                            <span
                              className="flex items-center gap-1 text-indigo-500"
                              title="被剪藏次数"
                            >
                              <Scissors size={12} /> {resource.clipCount}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 truncate rounded border border-slate-200 bg-white px-2 py-0.5 text-[9px] font-bold text-slate-600 shadow-sm">
                          <img
                            src={
                              resource.authorAvatar ||
                              `https://api.dicebear.com/9.x/avataaars/svg?seed=${resource.authorName}`
                            }
                            alt={resource.authorName}
                            className="h-3.5 w-3.5 rounded-full object-cover"
                          />
                          {resource.authorName}
                        </div>
                      </div>
                      <div className="flex items-end justify-between">
                        <div className="flex flex-col items-start gap-0.5">
                          {Number(resource.price) === 0 ? (
                            <span className="rounded border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-800">
                              免费积分
                            </span>
                          ) : (
                            <div className="flex items-baseline gap-0.5 text-amber-600">
                              <span className="text-lg font-black leading-none">
                                {Number(resource.price)}
                              </span>
                              <span className="text-[9px] font-bold">积分</span>
                            </div>
                          )}
                          <span className="text-[9px] font-medium text-slate-400">
                            {formatTime(resource.createdAt)}
                          </span>
                        </div>
                        <button className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-white shadow-md transition-all duration-300 hover:scale-110 hover:bg-indigo-600 group-hover:animate-pulse">
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              {paginatedResources.map((resource) => {
                const uiColorClass = getUIColorStyle(resource.uiColor);
                return (
                  <div
                    key={resource.id}
                    onClick={() => router.push(`/market/${resource.id}`)}
                    className="group flex cursor-pointer flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-300 hover:border-indigo-300 hover:shadow-md sm:flex-row sm:items-center"
                  >
                    <div
                      className={`flex h-14 w-12 shrink-0 items-center justify-center rounded-xl border shadow-sm ${uiColorClass}`}
                    >
                      <div className="flex flex-col items-center gap-0.5">
                        {getFileIcon(resource.fileType)}
                        <span className="text-[8px] font-black uppercase tracking-wider opacity-80">
                          {formatFileType(resource.fileType)}
                        </span>
                      </div>
                    </div>
                    <div className="min-w-0 flex-1 pl-1">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <h3
                          className="truncate text-sm font-black text-slate-800 transition-colors group-hover:text-indigo-600"
                          title={resource.title}
                        >
                          {resource.title}
                        </h3>
                        <span className="hidden items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[9px] font-bold text-indigo-600 sm:flex">
                          <Bot size={10} /> AI
                        </span>
                        {Number(resource.price) === 0 && (
                          <span className="flex items-center gap-0.5 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[8px] font-bold text-emerald-700">
                            {tagIcons.free} 免费
                          </span>
                        )}
                      </div>
                      <p className="mb-2 truncate text-[11px] leading-relaxed text-slate-500">
                        {resource.description ||
                          resource.fileDescription ||
                          "进入文档让 AI 为您解析核心干货"}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-[11px] font-bold text-slate-400">
                        <span className="flex items-center gap-1.5 rounded border border-slate-100 bg-slate-50 px-1.5 py-0.5 text-slate-700">
                          <img
                            src={
                              resource.authorAvatar ||
                              `https://api.dicebear.com/9.x/avataaars/svg?seed=${resource.authorName}`
                            }
                            alt={resource.authorName}
                            className="h-4 w-4 rounded-full object-cover"
                          />
                          {resource.authorName}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5">
                          {resource.fileSize}
                        </span>
                        <span className="flex items-center gap-1">
                          <Eye size={12} /> {resource.views}
                        </span>
                        <span className="flex items-center gap-1">
                          <Download size={12} /> {resource.downloads}
                        </span>
                        <span className="hidden items-center gap-1 sm:flex">
                          <Clock size={12} /> {formatTime(resource.createdAt)}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center justify-between gap-3 border-slate-100 sm:flex-col sm:items-end sm:border-l sm:pl-4">
                      {Number(resource.price) === 0 ? (
                        <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-black text-emerald-700">
                          免费
                        </span>
                      ) : (
                        <div className="flex items-baseline gap-0.5 text-amber-600">
                          <span className="text-lg font-black">
                            {Number(resource.price)}
                          </span>
                          <span className="text-[9px] font-bold">积分</span>
                        </div>
                      )}
                      <button className="flex h-8 items-center gap-1.5 rounded-full bg-indigo-50 px-3 text-[11px] font-black text-indigo-600 shadow-sm transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                        查阅详情 <ArrowRight size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {resources.length > 0 && (
            <div className="mt-8 flex flex-col items-center gap-4">
              {/* 分页导航 */}
              <div className="flex items-center gap-2">
                {/* 上一页 */}
                <button
                  onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className={`flex h-8 w-8 items-center justify-center rounded transition-all ${currentPage === 1 ? "cursor-not-allowed text-slate-300" : "text-slate-600 hover:bg-slate-100 hover:text-indigo-600"}`}
                >
                  <ChevronLeft size={14} />
                </button>

                {/* 页码 */}
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) pageNum = i + 1;
                  else if (currentPage <= 3) pageNum = i + 1;
                  else if (currentPage >= totalPages - 2)
                    pageNum = totalPages - 4 + i;
                  else pageNum = currentPage - 2 + i;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`flex h-8 w-8 items-center justify-center rounded text-xs font-bold transition-all ${currentPage === pageNum ? "bg-indigo-600 text-white shadow-md" : "text-slate-600 hover:bg-slate-100"}`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                {/* 下一页 */}
                <button
                  onClick={() =>
                    handlePageChange(Math.min(totalPages, currentPage + 1))
                  }
                  disabled={currentPage === totalPages}
                  className={`flex h-8 w-8 items-center justify-center rounded transition-all ${currentPage === totalPages ? "cursor-not-allowed text-slate-300" : "text-slate-600 hover:bg-slate-100 hover:text-indigo-600"}`}
                >
                  <ChevronRight size={14} />
                </button>

                {/* 页码跳转 */}
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-slate-500">到第</span>
                  <input
                    type="number"
                    min="1"
                    max={totalPages}
                    value={jumpPage}
                    onChange={(e) => setJumpPage(e.target.value)}
                    className="h-8 w-12 rounded border border-slate-200 px-2 text-center text-xs outline-none focus:border-indigo-500"
                  />
                  <span className="text-slate-500">页</span>
                  <button
                    onClick={() => {
                      const page = parseInt(jumpPage);
                      if (page >= 1 && page <= totalPages) {
                        handlePageChange(page);
                      }
                    }}
                    className="h-8 rounded bg-indigo-600 px-3 text-xs font-bold text-white shadow-md transition-all hover:bg-indigo-700"
                  >
                    确定
                  </button>
                </div>

                {/* 分页信息 */}
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>
                    共{" "}
                    <span className="font-bold text-indigo-600">
                      {totalResources}
                    </span>{" "}
                    条
                  </span>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="h-8 rounded border border-slate-200 px-2 text-xs outline-none focus:border-indigo-500"
                  >
                    <option value={10}>10条/页</option>
                    <option value={20}>20条/页</option>
                    <option value={24}>24条/页</option>
                    <option value={50}>50条/页</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
