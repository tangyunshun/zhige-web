"use client";

import React, { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getResourceDetailAction } from "@/actions/market";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  Search,
  FileText,
  Bot,
  Eye,
  Download,
  Sparkles,
  LayoutDashboard,
  Settings,
  LogOut,
  ChevronRight,
  Share2,
  Heart,
  Scissors,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ArrowLeft,
  Star,
  MessageSquare,
  Bookmark,
  UserPlus,
  FileWarning,
} from "lucide-react";
import { toast } from "sonner";

// 头像颜色映射
const AVATAR_COLORS = [
  "bg-gradient-to-br from-indigo-500 to-purple-600",
  "bg-gradient-to-br from-rose-500 to-orange-500",
  "bg-gradient-to-br from-emerald-500 to-teal-600",
  "bg-gradient-to-br from-amber-500 to-yellow-600",
  "bg-gradient-to-br from-blue-500 to-cyan-600",
];

// 生成头像颜色
const getAvatarColor = (seed: string) => {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

// 生成首字母
const getInitials = (name: string) => {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .substring(0, 2);
};

// 渲染头像
const renderAvatar = (avatar: string | undefined, name: string) => {
  if (avatar) {
    return (
      <img
        src={avatar}
        alt={name}
        className="h-12 w-12 rounded-full border border-slate-100 object-cover"
      />
    );
  }
  const color = getAvatarColor(name);
  const initials = getInitials(name);
  return (
    <div
      className={`flex h-12 w-12 items-center justify-center rounded-full font-bold text-white ${color}`}
    >
      {initials}
    </div>
  );
};

// 万能预览引擎
const renderPreviewEngine = (
  fileType: string,
  fileUrl: string,
  title: string,
) => {
  const type = (fileType || "").toLowerCase();

  // PDF 预览
  if (type.includes("pdf")) {
    return (
      <div className="mt-4 flex flex-col items-center justify-center">
        <embed
          src={fileUrl}
          type="application/pdf"
          className="h-80 w-full rounded border border-slate-200"
          onError={() => {
            const embedElement = document.querySelector("embed");
            if (embedElement) {
              embedElement.style.display = "none";
              const errorDiv = document.createElement("div");
              errorDiv.className =
                "flex h-80 w-full items-center justify-center rounded bg-slate-100 text-xs text-slate-500";
              errorDiv.textContent = "PDF文件加载失败，您可以直接下载查看";
              embedElement.parentNode?.appendChild(errorDiv);
            }
          }}
        />
      </div>
    );
  }

  // 图片预览
  if (type.includes("image") || type.match(/(jpg|jpeg|png|gif|webp|bmp|svg)/)) {
    return (
      <div className="mt-4 flex flex-col items-center justify-center rounded bg-slate-100 p-4">
        <img
          src={fileUrl}
          alt={title}
          className="max-h-64 max-w-full object-contain"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = `https://api.dicebear.com/9.x/avataaars/svg?seed=${title}`;
          }}
        />
      </div>
    );
  }

  // 视频预览
  if (type.includes("video") || type.match(/(mp4|webm|ogg|mov|avi|wmv|flv)/)) {
    return (
      <div className="mt-4 flex flex-col items-center justify-center rounded bg-slate-100 p-4">
        <video src={fileUrl} controls className="max-h-64 max-w-full">
          您的浏览器不支持视频播放
        </video>
      </div>
    );
  }

  // Office 文档预览（使用微软在线解析）
  if (
    type.includes("word") ||
    type.includes("excel") ||
    type.includes("powerpoint") ||
    type.match(/(doc|docx|xls|xlsx|ppt|pptx)/)
  ) {
    const encodedUrl = encodeURIComponent(fileUrl);
    const microsoftViewerUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodedUrl}`;
    return (
      <div className="mt-4 flex flex-col items-center justify-center">
        <iframe
          src={microsoftViewerUrl}
          width="100%"
          height="500"
          frameBorder="0"
          className="rounded border border-slate-200"
        >
          您的浏览器不支持 iframe
        </iframe>
      </div>
    );
  }

  // 其他文件类型
  return (
    <div className="mt-4 flex h-64 w-full items-center justify-center rounded bg-slate-100 text-xs text-slate-300">
      <div className="text-center">
        <FileText size={48} className="mx-auto mb-4 text-slate-400" />
        <p>{fileType} 文件预览</p>
        <p className="mt-2 text-xs text-slate-500">
          该文件类型不支持在线预览，请下载后查看
        </p>
      </div>
    </div>
  );
};

// 使用 React.use() 解包 params
export default function ResourceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const resolvedParams = use(params);
  const resourceId = parseInt(resolvedParams.id);
  const { requireAuth } = useAuth();

  const [user, setUser] = useState<any>(null);
  const [scrolled, setScrolled] = useState(false);
  const [loading, setLoading] = useState(true);

  // 融合版特有状态：Tab 切换与缩放
  const [activeTab, setActiveTab] = useState<
    "preview" | "details" | "comments"
  >("preview");
  const [zoom, setZoom] = useState(100);
  const [previewPage, setPreviewPage] = useState(1);

  // 评论相关状态
  const [comments, setComments] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [commentsLoading, setCommentsLoading] = useState(false);

  // 资源数据
  const [resource, setResource] = useState<any>(null);

  // 点赞状态
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [likeLoading, setLikeLoading] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);

    // 从 API 获取用户信息
    const fetchUserInfo = async () => {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            setUser(data.data);
          }
        }
      } catch (error) {
        console.error("获取用户信息失败:", error);
      }
    };

    // 从数据库获取真实数据
    const fetchResource = async () => {
      setLoading(true);
      try {
        const res = await getResourceDetailAction(resourceId);
        if (res.success && res.data) {
          setResource(res.data);
          setLikesCount(res.data.likes || 0);
        } else {
          toast.error(res.message || "获取资源失败");
        }
      } catch (error) {
        console.error("获取资源详情失败:", error);
        toast.error("获取资源详情失败，请稍后重试");
      } finally {
        setLoading(false);
      }
    };

    // 获取点赞状态
    const fetchLikeStatus = async () => {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });
        let userId = null;
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            userId = data.data.id;
          }
        }

        const likeResponse = await fetch(
          `/api/resource/like?resourceId=${resourceId}&userId=${userId || ""}`,
        );
        if (likeResponse.ok) {
          const data = await likeResponse.json();
          setIsLiked(data.isLiked);
          setLikesCount(data.likes);
        }
      } catch (error) {
        console.error("获取点赞状态失败:", error);
      }
    };

    fetchUserInfo();
    fetchResource();
    fetchLikeStatus();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [resourceId]);

  // 交互功能
  const handleDownload = () => {
    requireAuth(() => {
      const toastId = toast.loading("正在准备资源...");
      setTimeout(
        () => toast.success("资源下载已开始！", { id: toastId }),
        1500,
      );
    }, "请先登录后下载");
  };

  const handleFavorite = () => {
    requireAuth(() => {
      toast.success("已收藏该资源");
    }, "请先登录后收藏");
  };

  const handleLike = async () => {
    requireAuth(async () => {
      if (likeLoading) return;

      setLikeLoading(true);
      try {
        // 从 API 获取用户信息
        const userResponse = await fetch("/api/auth/me", {
          credentials: "include",
        });
        if (!userResponse.ok) {
          toast.error("请先登录");
          setLikeLoading(false);
          return;
        }
        const userData = await userResponse.json();
        if (!userData.success || !userData.data) {
          toast.error("请先登录");
          setLikeLoading(false);
          return;
        }
        const userId = userData.data.id;

        const action = isLiked ? "unlike" : "like";
        const response = await fetch("/api/resource/like", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            resourceId,
            userId,
            action,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          setIsLiked(!isLiked);
          setLikesCount((prev) => (isLiked ? prev - 1 : prev + 1));
          toast.success(isLiked ? "已取消点赞" : "已点赞");
        } else {
          const error = await response.json();
          toast.error(error.error || "操作失败");
        }
      } catch (error) {
        console.error("点赞操作失败:", error);
        toast.error("操作失败，请稍后重试");
      } finally {
        setLikeLoading(false);
      }
    }, "请先登录后点赞");
  };

  const handleLegoClip = () => {
    requireAuth(() => {
      toast.success("已将当前段落剪藏至【知识乐高库】！", {
        icon: <Scissors className="text-emerald-500" />,
      });
    }, "请先登录后剪藏");
  };

  const handleAIChat = () => {
    toast.success("AI 伴读已唤起，请在弹出的窗口中提问", {
      icon: <Bot className="text-indigo-500" />,
    });
  };

  const handleFollow = () => {
    setResource((prev: any) => ({
      ...prev,
      author: { ...prev.author, isFollowing: !prev.author.isFollowing },
    }));
    toast.success(resource.author.isFollowing ? "已取消关注" : "关注成功");
  };

  // 获取评论数据
  const fetchComments = async (page: number = 1) => {
    if (!resourceId) return;

    setCommentsLoading(true);
    try {
      // 模拟获取评论数据
      // 实际项目中应该从数据库查询
      const mockComments = Array.from({ length: 10 }, (_, i) => ({
        id: i + 1 + (page - 1) * 10,
        user: {
          id: i + 1,
          nickname: `用户${i + 1}`,
          avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=user${i + 1}`,
        },
        content: `这是一条评论内容 ${i + 1 + (page - 1) * 10}，对资源进行了详细的评价和反馈。`,
        rating: Math.floor(Math.random() * 5) + 1,
        createdAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
      }));

      setComments(mockComments);
      setTotalPages(3); // 模拟总页数
      setCurrentPage(page);
    } catch (error) {
      console.error("获取评论失败:", error);
      toast.error("获取评论失败，请稍后重试");
    } finally {
      setCommentsLoading(false);
    }
  };

  // 当切换到评论标签页时获取评论
  useEffect(() => {
    if (activeTab === "comments") {
      fetchComments(1); // 每次切换到评论标签页时从第一页开始
    }
  }, [activeTab, resourceId]);

  if (loading || !resource) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA]">
        <div className="flex animate-pulse flex-col items-center gap-4">
          <FileText className="h-10 w-10 text-indigo-300" />
          <p className="text-sm font-bold text-slate-400">
            正在调取资源详情...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] font-sans selection:bg-indigo-500 selection:text-white">
      {/* ================= 全局导航栏 ================= */}
      <nav
        className={`fixed top-0 z-50 w-full transition-all duration-300 ${scrolled ? "border-b border-slate-100 bg-white/90 shadow-sm backdrop-blur-md" : "border-b border-slate-100 bg-white"}`}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-10">
            <div
              className="flex cursor-pointer items-center gap-2 text-xl font-black tracking-tight"
              onClick={() => router.push("/")}
            >
              <img
                src="/icons/zhige.png"
                alt="Logo"
                className="h-7 w-7 rounded-lg bg-indigo-600 object-cover shadow-sm"
              />
              <span className="font-bold text-slate-800">知阁 ZhiGe</span>
            </div>
            <div className="hidden items-center gap-8 text-[14px] font-bold text-slate-500 md:flex">
              <Link
                href="/"
                className="transition-colors hover:text-indigo-600"
              >
                首页
              </Link>
              <Link
                href="/data-board"
                className="transition-colors hover:text-indigo-600"
              >
                数据仪表
              </Link>
              <Link
                href="/market"
                className="relative text-indigo-600 transition-colors"
              >
                灵感文库
                <span className="absolute -bottom-2 left-1/2 h-1 w-4 -translate-x-1/2 rounded-full bg-indigo-600"></span>
              </Link>
              <Link
                href="/community"
                className="transition-colors hover:text-indigo-600"
              >
                互动社区
              </Link>
              <Link
                href="/forums"
                className="transition-colors hover:text-indigo-600"
              >
                版块广场
              </Link>
              <Link
                href="/bounty"
                className="transition-colors hover:text-indigo-600"
              >
                悬赏大厅
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="group relative py-2">
                <div className="flex cursor-pointer items-center gap-2">
                  {renderAvatar(
                    user.avatar,
                    user.nickname || user.username || "用户",
                  )}
                </div>
              </div>
            ) : (
              <button
                onClick={() => router.push("/?login=true")}
                className="text-sm font-bold text-slate-600 hover:text-indigo-600"
              >
                登录 / 注册
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="flex-1 pb-20 pt-[90px]">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          {/* ================= 顶部面包屑 (融合 Trae 风格) ================= */}
          <div className="mb-6 flex items-center gap-2 text-sm font-medium text-slate-500">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-1 transition-colors hover:text-indigo-600"
            >
              <ArrowLeft size={16} /> 返回
            </button>
            <span className="text-slate-300">|</span>
            <Link
              href="/market"
              className="transition-colors hover:text-indigo-600"
            >
              灵感文库
            </Link>
            <ChevronRight size={14} className="text-slate-300" />
            <span className="text-slate-700">{resource.category}</span>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* ================= 左侧：沉浸式文档区 (占 8 列) ================= */}
            <div className="flex flex-col gap-6 xl:col-span-8">
              {/* 核心内容卡片 */}
              <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                {/* Tab 栏与缩放控制 */}
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-6 py-4">
                  <div className="flex items-center gap-6">
                    <button
                      onClick={() => setActiveTab("preview")}
                      className={`flex items-center gap-2 text-sm font-bold transition-colors ${activeTab === "preview" ? "text-indigo-600" : "text-slate-500 hover:text-slate-800"}`}
                    >
                      <Eye size={16} /> 预览
                    </button>
                    <button
                      onClick={() => setActiveTab("details")}
                      className={`flex items-center gap-2 text-sm font-bold transition-colors ${activeTab === "details" ? "text-indigo-600" : "text-slate-500 hover:text-slate-800"}`}
                    >
                      <FileText size={16} /> 详情
                    </button>
                    <button
                      onClick={() => setActiveTab("comments")}
                      className={`flex items-center gap-2 text-sm font-bold transition-colors ${activeTab === "comments" ? "text-indigo-600" : "text-slate-500 hover:text-slate-800"}`}
                    >
                      <MessageSquare size={16} /> 评论({resource.reviewsCount})
                    </button>
                  </div>

                  {activeTab === "preview" && (
                    <div className="hidden items-center gap-3 rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm text-slate-500 shadow-sm sm:flex">
                      <button
                        onClick={() => setZoom(Math.max(50, zoom - 10))}
                        className="hover:text-indigo-600"
                      >
                        <ZoomOut size={16} />
                      </button>
                      <span className="w-12 text-center font-mono text-xs">
                        {zoom}%
                      </span>
                      <button
                        onClick={() => setZoom(Math.min(200, zoom + 10))}
                        className="hover:text-indigo-600"
                      >
                        <ZoomIn size={16} />
                      </button>
                    </div>
                  )}
                </div>

                {/* 内容区域 */}
                <div className="relative flex min-h-[500px] flex-col items-center justify-start overflow-hidden bg-slate-100/50 p-6">
                  {activeTab === "preview" && (
                    <>
                      {/* 文档水印 */}
                      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center opacity-[0.03]">
                        <span className="rotate-45 text-7xl font-black tracking-widest text-slate-900">
                          知阁 ZHIGE
                        </span>
                      </div>

                      {/* 文件预览 */}
                      <div
                        className="relative mx-auto w-full max-w-[600px] border border-slate-200 bg-white shadow-xl transition-transform duration-300"
                        style={{
                          aspectRatio:
                            resource.fileType === "PDF"
                              ? "1 / 1.414"
                              : "16 / 9",
                          transform: `scale(${zoom / 100})`,
                          transformOrigin: "top center",
                        }}
                      >
                        <div className="absolute inset-x-0 top-0 h-1 bg-indigo-500"></div>
                        <div className="space-y-6 p-10 sm:p-14">
                          <h2 className="border-b border-slate-100 pb-6 text-center text-2xl font-black leading-snug text-slate-800">
                            {resource.title}
                          </h2>
                          <p className="-mt-2 text-center text-xs text-slate-400">
                            预览模式 - {resource.fileType} 文件
                          </p>

                          <div className="space-y-5 text-sm leading-loose text-slate-600">
                            {/* 使用万能预览引擎 */}
                            {renderPreviewEngine(
                              resource.fileType,
                              resource.fileUrl,
                              resource.title,
                            )}

                            {/* 文档信息 */}
                            <div className="mt-4 border-t border-slate-100 pt-4">
                              <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
                                <div>
                                  <span className="font-bold">文件类型:</span>{" "}
                                  {resource.fileType}
                                </div>
                                <div>
                                  <span className="font-bold">文件大小:</span>{" "}
                                  {resource.fileSize}
                                </div>
                                <div>
                                  <span className="font-bold">浏览次数:</span>{" "}
                                  {resource.views}
                                </div>
                                <div>
                                  <span className="font-bold">下载次数:</span>{" "}
                                  {resource.downloads}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* 底部翻页栏 */}
                      <div className="mt-6 flex items-center gap-4 rounded-full border border-slate-200 bg-white px-4 py-2 text-slate-600 shadow-sm">
                        <button
                          onClick={() =>
                            setPreviewPage(Math.max(1, previewPage - 1))
                          }
                          className="hover:text-indigo-600"
                        >
                          <ChevronLeft size={18} />
                        </button>
                        <span className="font-mono text-xs font-bold">
                          第 {previewPage} 页 / 共 3 页
                        </span>
                        <button
                          onClick={() =>
                            setPreviewPage(Math.min(3, previewPage + 1))
                          }
                          className="hover:text-indigo-600"
                        >
                          <ChevronRight size={18} />
                        </button>
                      </div>
                    </>
                  )}

                  {activeTab === "details" && (
                    <div className="w-full max-w-3xl rounded-xl border border-slate-100 bg-white p-8 shadow-sm">
                      <h3 className="mb-4 text-lg font-bold text-slate-800">
                        内容详情
                      </h3>
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                        {resource.description}
                      </p>
                    </div>
                  )}

                  {activeTab === "comments" && (
                    <div className="w-full max-w-3xl rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
                      <h3 className="mb-6 text-lg font-bold text-slate-800">
                        评论 ({resource.reviewsCount})
                      </h3>

                      {commentsLoading ? (
                        <div className="flex items-center justify-center py-10">
                          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-indigo-500"></div>
                        </div>
                      ) : comments.length > 0 ? (
                        <>
                          <div className="space-y-4">
                            {comments.map((comment) => (
                              <div
                                key={comment.id}
                                className="border-b border-slate-100 pb-4"
                              >
                                <div className="flex items-start gap-3">
                                  <img
                                    src={comment.user.avatar}
                                    alt={comment.user.nickname}
                                    className="h-10 w-10 rounded-full object-cover"
                                  />
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                      <h4 className="text-sm font-bold text-slate-800">
                                        {comment.user.nickname}
                                      </h4>
                                      <div className="flex items-center gap-0.5">
                                        {Array.from({ length: 5 }).map(
                                          (_, i) => (
                                            <Star
                                              key={i}
                                              size={12}
                                              className={
                                                i < comment.rating
                                                  ? "fill-amber-400 text-amber-400"
                                                  : "text-slate-300"
                                              }
                                            />
                                          ),
                                        )}
                                      </div>
                                    </div>
                                    <p className="mt-2 text-sm text-slate-600">
                                      {comment.content}
                                    </p>
                                    <p className="mt-2 text-xs text-slate-400">
                                      {new Date(
                                        comment.createdAt,
                                      ).toLocaleString()}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* 分页控件 */}
                          <div className="mt-8 flex items-center justify-center gap-2">
                            <button
                              onClick={() =>
                                fetchComments(Math.max(1, currentPage - 1))
                              }
                              disabled={currentPage === 1}
                              className={`rounded-lg px-4 py-2 text-sm font-bold transition-colors ${currentPage === 1 ? "cursor-not-allowed bg-slate-100 text-slate-400" : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100"}`}
                            >
                              上一页
                            </button>

                            <span className="text-sm font-bold text-slate-600">
                              {currentPage} / {totalPages}
                            </span>

                            <button
                              onClick={() =>
                                fetchComments(
                                  Math.min(totalPages, currentPage + 1),
                                )
                              }
                              disabled={currentPage === totalPages}
                              className={`rounded-lg px-4 py-2 text-sm font-bold transition-colors ${currentPage === totalPages ? "cursor-not-allowed bg-slate-100 text-slate-400" : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100"}`}
                            >
                              下一页
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                          <MessageSquare
                            size={48}
                            className="mb-4 opacity-20"
                          />
                          <p className="text-sm font-bold">暂无评论内容</p>
                          <button className="mt-4 rounded-full bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-600">
                            成为第一个评论的人
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* 融合：底部 AI 伴读横幅 (来自 Trae 截图的设计，但增加了动效与质感) */}
              <div className="flex flex-col items-center justify-between rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-white to-purple-50 p-5 shadow-sm sm:flex-row">
                <div className="mb-4 flex items-center gap-4 sm:mb-0">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-200">
                    <Bot size={24} className="animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-800">
                      AI 伴读助手已就绪
                    </h4>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      可帮您生成摘要、提取要点、解答文档疑问
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleAIChat}
                  className="w-full rounded-xl border border-indigo-200 bg-white px-6 py-2.5 text-sm font-bold text-indigo-600 shadow-sm transition-colors hover:bg-indigo-50 sm:w-auto"
                >
                  开始对话
                </button>
              </div>
            </div>

            {/* ================= 右侧：信息与转化区 (占 4 列) ================= */}
            <div className="space-y-6 xl:col-span-4">
              {/* 1. 核心操作卡片 (完美复现截图布局 + 质感升级) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                {/* 标题与类型 */}
                <div className="mb-4 flex items-start gap-3">
                  <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-500">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h1 className="text-lg font-black leading-snug text-slate-800">
                      {resource.title}
                    </h1>
                    <div className="mt-2 flex items-center gap-2 text-[11px] font-bold text-slate-400">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-500">
                        {resource.fileType}
                      </span>
                      <span>{resource.fileSize}</span>
                      <span>{resource.totalPages}页</span>
                    </div>
                  </div>
                </div>

                {/* 评分区 */}
                <div className="mb-6 flex items-center gap-2">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                  <span className="text-lg font-black text-slate-800">
                    {resource.rating || 0}
                  </span>
                  <span className="text-xs text-slate-400">
                    {resource.reviewsCount || 0}条评价
                  </span>
                </div>

                {/* 下载按钮 */}
                <button
                  onClick={handleDownload}
                  className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5 hover:bg-indigo-700 active:scale-95"
                >
                  <Download size={18} />
                  {resource.price === 0
                    ? "免费下载"
                    : user && resource.purchased
                      ? "立即下载"
                      : `支付 ${resource.price} 积分下载`}
                </button>

                {/* 辅助操作 (点赞/收藏/分享) */}
                <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-4">
                  <button
                    onClick={handleLike}
                    disabled={likeLoading}
                    className={`flex flex-col items-center justify-center gap-1.5 transition-colors ${
                      isLiked
                        ? "text-rose-500"
                        : "text-slate-500 hover:text-rose-500"
                    } ${likeLoading ? "cursor-not-allowed opacity-50" : ""}`}
                  >
                    <Heart
                      size={18}
                      className={isLiked ? "fill-rose-500" : ""}
                    />
                    <span className="text-[10px] font-bold">
                      {likesCount > 1000
                        ? `${(likesCount / 1000).toFixed(1)}k`
                        : likesCount}
                    </span>
                  </button>
                  <button
                    onClick={handleFavorite}
                    className="flex flex-col items-center justify-center gap-1.5 text-slate-500 transition-colors hover:text-amber-500"
                  >
                    <Bookmark size={18} />
                    <span className="text-[10px] font-bold">收藏</span>
                  </button>
                  <button className="flex flex-col items-center justify-center gap-1.5 text-slate-500 transition-colors hover:text-indigo-500">
                    <Share2 size={18} />
                    <span className="text-[10px] font-bold">分享</span>
                  </button>
                </div>
              </div>

              {/* 2. 作者名片 */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="mb-4 text-sm font-bold text-slate-800">
                  资源作者
                </h3>
                <div className="mb-5 flex items-center gap-4">
                  {renderAvatar(
                    resource.author.avatar,
                    resource.author.nickname,
                  )}
                  <div className="min-w-0 flex-1">
                    <h4 className="flex items-center gap-1 text-sm font-black text-slate-800">
                      {resource.author.nickname}
                      <Sparkles size={12} className="text-amber-500" />
                    </h4>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">
                      {resource.author.title}
                    </p>
                  </div>
                </div>

                <div className="mb-5 flex justify-around rounded-xl bg-slate-50 p-3">
                  <div className="text-center">
                    <div className="text-sm font-black text-slate-800">
                      {resource.author.resourcesCount}
                    </div>
                    <div className="mt-0.5 text-[10px] text-slate-500">
                      资源
                    </div>
                  </div>
                  <div className="w-px bg-slate-200"></div>
                  <div className="text-center">
                    <div className="text-sm font-black text-slate-800">
                      {resource.author.followersCount}
                    </div>
                    <div className="mt-0.5 text-[10px] text-slate-500">
                      粉丝
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleFollow}
                  className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-bold transition-all ${
                    resource.author.isFollowing
                      ? "bg-slate-100 text-slate-500 hover:bg-slate-200"
                      : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
                  }`}
                >
                  {resource.author.isFollowing ? (
                    "已关注"
                  ) : (
                    <>
                      <UserPlus size={16} /> 关注
                    </>
                  )}
                </button>
              </div>

              {/* 3. 相关推荐 */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="mb-4 text-sm font-bold text-slate-800">
                  相关推荐
                </h3>
                <div className="space-y-4">
                  {(resource.related || []).map((item: any) => (
                    <div
                      key={item.id}
                      className="group flex cursor-pointer items-start justify-between gap-3"
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded bg-slate-50 text-slate-400 transition-colors group-hover:bg-indigo-50 group-hover:text-indigo-500">
                          <FileText size={16} />
                        </div>
                        <div>
                          <h4 className="line-clamp-2 text-xs font-bold leading-tight text-slate-700 transition-colors group-hover:text-indigo-600">
                            {item.title}
                          </h4>
                          <div className="mt-1.5 flex items-center gap-2 text-[10px] text-slate-400">
                            <span className="flex items-center text-amber-500">
                              <Star
                                size={10}
                                className="mr-0.5 fill-amber-500"
                              />
                              {item.rating || 0}
                            </span>
                            <span>{item.downloads}次下载</span>
                          </div>
                        </div>
                      </div>
                      <span
                        className={`mt-1 shrink-0 text-[11px] font-bold ${item.price === 0 ? "text-emerald-500" : "text-amber-500"}`}
                      >
                        {item.price === 0 ? "免费" : `${item.price} 积分`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
