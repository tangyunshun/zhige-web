"use client";

import React, { useState, useEffect, use, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { acquireResourceAction } from "@/actions/trade";
import { getCurrentUser } from "@/actions/user";
import {
  createLegoClipAction,
  getResourceClipStatsAction,
} from "@/actions/lego";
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
  FileArchive,
  Check,
  User,
} from "lucide-react";
import { toast } from "sonner";

export default function ResourceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const resolvedParams = use(params);
  const resourceId = resolvedParams.id;

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<
    "preview" | "details" | "comments"
  >("preview");
  const [zoom, setZoom] = useState(100);
  const [previewPage, setPreviewPage] = useState(1);
  const [resource, setResource] = useState<any>(null);
  const [resourceUserRating, setResourceUserRating] = useState<number | null>(
    null,
  );
  const [authorUserRating, setAuthorUserRating] = useState<number | null>(null);
  const [activeSidebarTab, setActiveSidebarTab] = useState<
    "author" | "similar"
  >("author");

  // ================= 👍 新增：点赞状态 =================
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [likeLoading, setLikeLoading] = useState(false);

  // ================= 🚀 新增：知识乐高 (划线剪藏) 状态 =================
  const [legoSelection, setLegoSelection] = useState<{
    text: string;
    top: number;
    left: number;
  } | null>(null);

  // ================= 📊 新增：剪藏统计状态 =================
  const [clipStats, setClipStats] = useState<{
    totalClips: number;
    uniqueUsers: number;
    recentClips: any[];
    highlightedContents: { content: string; count: number }[];
  } | null>(null);

  // ================= 💰 新增：积分不足充值弹窗状态 =================
  const [showRechargeModal, setShowRechargeModal] = useState(false);
  const [insufficientPoints, setInsufficientPoints] = useState({
    required: 0,
    current: 0,
  });

  // AI 对话相关状态
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);
  const [aiMessages, setAiMessages] = useState<
    { role: "user" | "assistant"; content: string }[]
  >([
    {
      role: "assistant",
      content:
        "您好！我是 AI 伴读助手，可以帮您：\n1. 生成文档摘要\n2. 提取关键要点\n3. 解答文档相关疑问\n\n请问有什么可以帮您的？",
    },
  ]);
  const [aiInput, setAiInput] = useState("");
  const [isAILoading, setIsAILoading] = useState(false);
  const aiChatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 从后端获取正确的用户信息
    const fetchCurrentUser = async () => {
      try {
        const result = await getCurrentUser();
        if (result.success && result.user) {
          setUser(result.user);
          // 只存储必要的用户信息到 localStorage，避免配额超限
          const minimalUser = {
            id: result.user.id,
            username: result.user.username,
            role: result.user.role,
            avatar: result.user.avatar,
            nickname: result.user.nickname,
            level: result.user.level,
          };
          try {
            localStorage.setItem("zhige_user", JSON.stringify(minimalUser));
          } catch (e) {
            console.warn("localStorage 存储失败，清理旧数据:", e);
            localStorage.removeItem("zhige_user");
            localStorage.removeItem("zhige_token");
          }
        }
      } catch (error) {
        console.error("获取当前用户失败:", error);
      }
    };
    fetchCurrentUser();

    const fetchResource = async () => {
      try {
        // 构建请求头，传递当前用户ID
        const headers: HeadersInit = {};
        const result = await getCurrentUser();
        if (result.success && result.user) {
          headers["x-user-id"] = result.user.id;
        }

        const response = await fetch(`/api/files/${resourceId}`, { headers });
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error("API错误:", errorData);
          throw new Error(
            errorData.details || errorData.error || "获取资源失败",
          );
        }
        const data = await response.json();
        console.log("文件详情页 - API返回的原始数据:", data);
        console.log("文件详情页 - API返回的likes:", data.likes);
        const resourceWithPreview = {
          ...data,
          fileUrl: data.fileUrl || `/api/files/${resourceId}/download`,
        };
        setResource(resourceWithPreview);
        setResourceUserRating(data.userRating || null);
        setAuthorUserRating(data.author?.userRating || null);
        setLikesCount(data.likes || 0);
        console.log("文件详情页 - 设置的likesCount:", data.likes || 0);

        // 获取点赞状态
        const currentUser = await getCurrentUser();
        if (currentUser.success && currentUser.user) {
          const likeResponse = await fetch(
            `/api/resource/like?resourceId=${resourceId}&userId=${currentUser.user.id}`,
          );
          if (likeResponse.ok) {
            const likeData = await likeResponse.json();
            setIsLiked(likeData.isLiked);
          }
        }
      } catch (error) {
        console.error("获取资源详情失败:", error);
        // 容错处理：确保即使接口失败页面也不会白屏
        setResource({
          id: resourceId,
          title: "获取失败（展示测试数据）",
          fileType: "PDF",
          fileUrl: "/test.pdf",
          price: 0,
          views: 0,
          downloads: 0,
          rating: 0,
          reviewsCount: 0,
          createdAt: new Date().toISOString(),
          author: { nickname: "未知作者" },
          related: [],
        });
      } finally {
        setLoading(false);
      }
    };

    fetchResource();
  }, [resourceId]);

  // ================= 📊 新增：获取剪藏统计 =================
  useEffect(() => {
    const fetchClipStats = async () => {
      console.log("开始获取剪藏统计，资源ID:", resourceId);
      const res = await getResourceClipStatsAction(Number(resourceId));
      console.log("剪藏统计响应:", res);
      if (res.success && res.data) {
        setClipStats(res.data);
        console.log("设置剪藏统计:", res.data);
      } else {
        console.error("获取剪藏统计失败:", res.message);
      }
    };
    fetchClipStats();
  }, [resourceId]);

  // ================= 📝 新增：高亮内容组件 =================
  const HighlightedContent = ({
    content,
    highlightedContents,
    onTextSelection,
  }: {
    content: string;
    highlightedContents: { content: string; count: number }[];
    onTextSelection: () => void;
  }) => {
    if (!highlightedContents || highlightedContents.length === 0) {
      return (
        <div
          onMouseUp={onTextSelection}
          className="min-h-[200px] cursor-text whitespace-pre-wrap text-sm leading-relaxed text-slate-600 selection:bg-indigo-200 selection:text-indigo-900"
        >
          {content || "暂无详情"}
        </div>
      );
    }

    // 按剪藏次数排序，优先匹配次数多的
    const sortedHighlights = [...highlightedContents].sort(
      (a, b) => b.count - a.count,
    );

    // 构建高亮内容
    let result: React.ReactNode[] = [content];

    sortedHighlights.forEach(({ content: highlightText, count }) => {
      const newResult: React.ReactNode[] = [];

      result.forEach((node, index) => {
        if (typeof node !== "string") {
          newResult.push(node);
          return;
        }

        const parts = node.split(highlightText);
        if (parts.length === 1) {
          newResult.push(node);
          return;
        }

        parts.forEach((part, partIndex) => {
          newResult.push(part);
          if (partIndex < parts.length - 1) {
            newResult.push(
              <span
                key={`${index}-${partIndex}-${highlightText}`}
                className="relative cursor-pointer rounded bg-amber-100 px-1 py-0.5 text-amber-800 transition-all hover:bg-amber-200"
                title={`这段文字被剪藏了 ${count} 次`}
              >
                {highlightText}
                {/* 角标显示剪藏次数 */}
                <span className="absolute -right-2 -top-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white shadow-sm">
                  {count > 9 ? "9+" : count}
                </span>
              </span>,
            );
          }
        });
      });

      result = newResult;
    });

    return (
      <div
        onMouseUp={onTextSelection}
        className="min-h-[200px] cursor-text whitespace-pre-wrap text-sm leading-relaxed text-slate-600 selection:bg-indigo-200 selection:text-indigo-900"
      >
        {result}
      </div>
    );
  };

  // ================= 🚀 新增：知识乐高划线监听逻辑 =================
  const handleTextSelection = () => {
    const selection = window.getSelection();
    if (
      !selection ||
      selection.rangeCount === 0 ||
      selection.toString().trim() === ""
    ) {
      setLegoSelection(null);
      return;
    }
    const text = selection.toString().trim();
    // 获取选中文字的屏幕坐标
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    // 计算气泡位置：在选中文字的上方中央
    setLegoSelection({
      text,
      top: rect.top + window.scrollY - 50,
      left: rect.left + rect.width / 2,
    });
  };

  // 点击页面其他地方或滚动时隐藏剪藏气泡
  useEffect(() => {
    const hideLegoPopup = () => {
      if (window.getSelection()?.toString().trim() === "") {
        setLegoSelection(null);
      }
    };
    document.addEventListener("mousedown", hideLegoPopup);
    window.addEventListener("scroll", () => setLegoSelection(null));
    return () => {
      document.removeEventListener("mousedown", hideLegoPopup);
      window.removeEventListener("scroll", () => setLegoSelection(null));
    };
  }, []);

  const confirmSaveToLego = async () => {
    if (!user) {
      toast.error("请先登录后使用剪藏功能");
      router.push("/?login=true");
      return;
    }
    if (!legoSelection) return;

    const toastId = toast.loading("正在剪藏至乐高库...");
    try {
      // 调用后端 API 保存剪藏
      const res = await createLegoClipAction(
        user.id,
        Number(resourceId),
        legoSelection.text,
        "market",
      );
      if (res.success) {
        toast.success("剪藏成功！已存入【知识乐高库】", {
          id: toastId,
          icon: <Scissors className="text-emerald-500" />,
          description: "您可以在个人中心查看和组合您的专属知识。",
        });
        // 刷新剪藏统计
        const statsRes = await getResourceClipStatsAction(Number(resourceId));
        if (statsRes.success && statsRes.data) {
          setClipStats(statsRes.data);
        }
      } else {
        toast.error(res.message || "剪藏失败，请重试", { id: toastId });
      }
    } catch (error) {
      toast.error("剪藏失败，请重试", { id: toastId });
    } finally {
      setLegoSelection(null);
      window.getSelection()?.removeAllRanges(); // 取消高亮选中
    }
  };

  // ================= 👍 新增：点赞处理函数 =================
  const handleLike = async () => {
    if (!user) {
      toast.error("请先登录后点赞");
      router.push("/?login=true");
      return;
    }

    if (likeLoading) return;

    setLikeLoading(true);
    try {
      const action = isLiked ? "unlike" : "like";
      const response = await fetch("/api/resource/like", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resourceId: Number(resourceId),
          userId: user.id,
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
  };

  const handleDownload = async () => {
    if (!user) {
      toast.error("请先登录后获取资源");
      router.push("/?login=true");
      return;
    }

    const toastId = toast.loading("正在处理安全验证与交易...");

    try {
      // 调用后端的安全交易引擎
      const res = await acquireResourceAction(Number(resourceId), user.id);

      if (res.success && res.fileUrl) {
        toast.success(res.message, { id: toastId });

        // 触发真实的物理文件下载
        const link = document.createElement("a");
        link.href = res.fileUrl;
        // 如果是本地上传的文件，直接下载；如果是外部链接，新窗口打开
        link.target = res.fileUrl.startsWith("http") ? "_blank" : "_self";
        link.download = resource.title; // 尝试强制下载并重命名
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // 局部更新前端下载量，营造即时反馈感
        setResource((prev: any) => ({
          ...prev,
          downloads: (prev.downloads || 0) + 1,
        }));
      } else {
        toast.dismiss(toastId);

        // 检查是否是积分不足错误
        if (res.message && res.message.includes("积分不足")) {
          // 解析积分信息
          const match = res.message.match(/需要 (\d+) 积分，当前余额 (\d+)/);
          if (match) {
            const required = parseInt(match[1]);
            const current = parseInt(match[2]);
            setInsufficientPoints({ required, current });
            setShowRechargeModal(true);
          } else {
            toast.error(res.message || "获取失败");
          }
        } else {
          toast.error(res.message || "获取失败");
        }
      }
    } catch (error) {
      toast.error("网络异常，请重试", { id: toastId });
    }
  };

  const handleLegoClip = () => {
    toast.success("已将当前段落剪藏至【知识乐高库】！", {
      icon: <Scissors className="text-emerald-500" />,
    });
  };

  const handleAIChat = () => {
    if (!user) {
      toast.error("请先登录后使用 AI 伴读功能");
      router.push("/?login=true");
      return;
    }
    setIsAIChatOpen(true);
  };

  const handleSendAIMessage = async () => {
    if (!aiInput.trim() || isAILoading) return;

    const userMessage = aiInput.trim();
    setAiInput("");
    setAiMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsAILoading(true);

    try {
      // 模拟 AI 回复（实际项目中应调用真实的 AI API）
      await new Promise((resolve) => setTimeout(resolve, 1500));

      let aiResponse = "";
      const lowerMsg = userMessage.toLowerCase();

      if (lowerMsg.includes("摘要") || lowerMsg.includes("总结")) {
        aiResponse = `《${resource?.title}》文档摘要：\n\n本文档主要介绍了${resource?.description || "相关内容"}。文档包含核心概念、实施方法和实践案例等内容，适合相关领域从业者阅读参考。`;
      } else if (lowerMsg.includes("要点") || lowerMsg.includes("重点")) {
        aiResponse =
          "文档核心要点：\n\n1. 理论基础扎实，概念清晰\n2. 实践案例丰富，可操作性强\n3. 结构完整，逻辑严密\n4. 适合作为参考资料使用";
      } else if (lowerMsg.includes("你好") || lowerMsg.includes("您好")) {
        aiResponse =
          "您好！很高兴为您服务。我可以帮您分析这份文档的内容，请告诉我您想了解什么？";
      } else if (lowerMsg.includes("人群") || lowerMsg.includes("适合")) {
        aiResponse = `《${resource?.title}》适合以下人群阅读：\n\n1. ${resource?.category || "相关领域"}从业人员\n2. 对该主题感兴趣的研究者\n3. 需要参考资料的学生和教师\n4. 希望提升专业技能的职场人士`;
      } else if (lowerMsg.includes("内容") || lowerMsg.includes("主要")) {
        aiResponse = `《${resource?.title}》主要内容：\n\n本文档围绕${resource?.category || "相关主题"}展开，系统介绍了：\n1. 基本概念和理论基础\n2. 核心方法和实施步骤\n3. 实际应用案例分析\n4. 常见问题解答和注意事项`;
      } else if (lowerMsg.includes("价值") || lowerMsg.includes("作用")) {
        aiResponse =
          "文档的实用价值：\n\n1. 提供系统化的知识框架\n2. 包含可落地的操作方法\n3. 节省学习和研究时间\n4. 可作为工作中的参考手册\n5. 帮助快速掌握核心技能";
      } else if (lowerMsg.includes("应用") || lowerMsg.includes("方法")) {
        aiResponse =
          "如何应用文档中的方法：\n\n1. 先通读全文，理解整体框架\n2. 标记重点章节，反复研读\n3. 结合实际场景进行实践\n4. 记录应用中遇到的问题\n5. 定期回顾，持续优化";
      } else {
        aiResponse = `关于您的问题"${userMessage}"，基于《${resource?.title}》文档内容，我可以为您提供以下解答：\n\n该文档主要涉及${resource?.category || "相关领域"}领域的内容。由于文档具体内容需要结合实际阅读，建议您下载后仔细查看相关章节。如需更详细的解答，请提供更具体的问题。`;
      }

      setAiMessages((prev) => [
        ...prev,
        { role: "assistant", content: aiResponse },
      ]);
    } catch (error) {
      toast.error("AI 回复失败，请重试");
    } finally {
      setIsAILoading(false);
    }
  };

  // AI 对话自动滚动到底部
  useEffect(() => {
    if (isAIChatOpen && aiChatEndRef.current) {
      aiChatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [aiMessages, isAILoading, isAIChatOpen]);

  const handleFollow = async () => {
    if (!user) {
      toast.error("请先登录后关注");
      router.push("/?login=true");
      return;
    }

    if (!resource?.author?.id || resource.author.id === "unknown") {
      toast.error("无法关注该用户");
      return;
    }

    const isCurrentlyFollowing = resource.author.isFollowing;
    const toastId = toast.loading(
      isCurrentlyFollowing ? "取消关注中..." : "关注中...",
    );

    try {
      if (isCurrentlyFollowing) {
        // 取消关注
        const response = await fetch(
          `/api/follow?followerId=${user.id}&followingId=${resource.author.id}`,
          {
            method: "DELETE",
          },
        );
        const data = await response.json();

        if (data.success) {
          setResource((prev: any) => ({
            ...prev,
            author: {
              ...prev.author,
              isFollowing: false,
              followersCount: data.followersCount,
            },
          }));
          toast.success("已取消关注", { id: toastId });
        } else {
          toast.error(data.error || "取消关注失败", { id: toastId });
        }
      } else {
        // 关注
        const response = await fetch("/api/follow", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            followerId: user.id,
            followingId: resource.author.id,
          }),
        });
        const data = await response.json();

        if (data.success) {
          setResource((prev: any) => ({
            ...prev,
            author: {
              ...prev.author,
              isFollowing: true,
              followersCount: data.followersCount,
            },
          }));
          toast.success("关注成功", { id: toastId });
        } else {
          toast.error(data.error || "关注失败", { id: toastId });
        }
      }
    } catch (error) {
      console.error("关注操作失败:", error);
      toast.error("操作失败，请重试", { id: toastId });
    }
  };

  // 给文件评分
  const handleRateResource = async (score: number) => {
    if (!user) {
      toast.error("请先登录后评分");
      router.push("/?login=true");
      return;
    }

    const toastId = toast.loading("提交评分中...");
    try {
      const response = await fetch("/api/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resourceId: String(resourceId),
          userId: user.id,
          score,
        }),
      });
      const data = await response.json();

      if (data.success) {
        setResourceUserRating(score);
        // 更新资源的平均评分
        const ratingsResponse = await fetch(
          `/api/ratings?resourceId=${resourceId}`,
        );
        const ratingsData = await ratingsResponse.json();
        setResource((prev: any) => ({
          ...prev,
          rating: ratingsData.averageRating,
          reviewsCount: ratingsData.totalRatings,
        }));
        toast.success("评分成功", { id: toastId });
      } else {
        toast.error(data.error || "评分失败", { id: toastId });
      }
    } catch (error) {
      console.error("评分失败:", error);
      toast.error("评分失败，请重试", { id: toastId });
    }
  };

  // 给作者评分
  const handleRateAuthor = async (score: number) => {
    if (!user) {
      toast.error("请先登录后评分");
      router.push("/?login=true");
      return;
    }

    if (!resource?.author?.id || resource.author.id === "unknown") {
      toast.error("无法评分该作者");
      return;
    }

    const toastId = toast.loading("提交评分中...");
    try {
      const response = await fetch("/api/author-ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorId: resource.author.id,
          userId: user.id,
          score,
        }),
      });
      const data = await response.json();

      if (data.success) {
        setAuthorUserRating(score);
        // 更新作者的平均评分
        const ratingsResponse = await fetch(
          `/api/author-ratings?authorId=${resource.author.id}`,
        );
        const ratingsData = await ratingsResponse.json();
        setResource((prev: any) => ({
          ...prev,
          author: {
            ...prev.author,
            rating: ratingsData.averageRating,
            reviewsCount: ratingsData.totalRatings,
          },
        }));
        toast.success("评分成功", { id: toastId });
      } else {
        toast.error(data.error || "评分失败", { id: toastId });
      }
    } catch (error) {
      console.error("评分失败:", error);
      toast.error("评分失败，请重试", { id: toastId });
    }
  };

  // 文件类型映射函数
  const getSimpleFileType = (fileType: string): string => {
    if (!fileType) return "文件";
    const type = fileType.toLowerCase();

    if (
      type.includes("word") ||
      type.includes("document") ||
      type.includes("doc")
    )
      return "Word";
    if (
      type.includes("excel") ||
      type.includes("spreadsheet") ||
      type.includes("xls")
    )
      return "Excel";
    if (
      type.includes("powerpoint") ||
      type.includes("presentation") ||
      type.includes("ppt")
    )
      return "PPT";
    if (type.includes("visio") || type.includes("vsd") || type.includes("vdx"))
      return "Visio";
    if (type.includes("pdf")) return "PDF";
    if (type.includes("txt")) return "TXT";
    if (type.includes("zip") || type.includes("rar") || type.includes("7z"))
      return "压缩包";
    if (
      type.includes("image") ||
      type.includes("jpg") ||
      type.includes("jpeg") ||
      type.includes("png") ||
      type.includes("gif") ||
      type.includes("webp")
    )
      return "图片";
    if (
      type.includes("video") ||
      type.includes("mp4") ||
      type.includes("avi") ||
      type.includes("mov") ||
      type.includes("webm")
    )
      return "视频";
    if (
      type.includes("audio") ||
      type.includes("mp3") ||
      type.includes("wav") ||
      type.includes("ogg")
    )
      return "音频";
    if (type.includes("json")) return "JSON";
    if (type.includes("xml")) return "XML";
    if (type.includes("html") || type.includes("htm")) return "HTML";
    if (type.includes("css")) return "CSS";
    if (type.includes("javascript") || type.includes("js")) return "JS";
    if (type.includes("typescript") || type.includes("ts")) return "TS";
    if (type.includes("markdown") || type.includes("md")) return "Markdown";
    if (type.includes("photoshop") || type.includes("psd")) return "PSD";
    if (type.includes("illustrator") || type.includes("ai")) return "AI";
    if (type.includes("figma")) return "Figma";

    return fileType.length > 15 ? fileType.substring(0, 15) + "..." : fileType;
  };

  const getFileTypeIconStyle = (
    fileType: string,
  ): { bg: string; text: string; icon: string } => {
    if (!fileType)
      return { bg: "bg-slate-100", text: "text-slate-600", icon: "📄" };
    const type = fileType.toLowerCase();

    if (
      type.includes("word") ||
      type.includes("document") ||
      type.includes("doc")
    )
      return { bg: "bg-blue-100", text: "text-blue-600", icon: "📝" };
    if (
      type.includes("excel") ||
      type.includes("spreadsheet") ||
      type.includes("xls")
    )
      return { bg: "bg-emerald-100", text: "text-emerald-600", icon: "📊" };
    if (
      type.includes("powerpoint") ||
      type.includes("presentation") ||
      type.includes("ppt")
    )
      return { bg: "bg-orange-100", text: "text-orange-600", icon: "📽️" };
    if (type.includes("visio") || type.includes("vsd") || type.includes("vdx"))
      return { bg: "bg-purple-100", text: "text-purple-600", icon: "📐" };
    if (type.includes("pdf"))
      return { bg: "bg-red-100", text: "text-red-600", icon: "📕" };
    if (
      type.includes("image") ||
      type.includes("jpg") ||
      type.includes("jpeg") ||
      type.includes("png") ||
      type.includes("gif")
    )
      return { bg: "bg-pink-100", text: "text-pink-600", icon: "🖼️" };
    if (type.includes("video") || type.includes("mp4") || type.includes("avi"))
      return { bg: "bg-rose-100", text: "text-rose-600", icon: "🎬" };
    if (type.includes("audio") || type.includes("mp3") || type.includes("wav"))
      return { bg: "bg-cyan-100", text: "text-cyan-600", icon: "🎵" };
    if (type.includes("zip") || type.includes("rar") || type.includes("7z"))
      return { bg: "bg-amber-100", text: "text-amber-600", icon: "🗜️" };
    if (
      type.includes("javascript") ||
      type.includes("js") ||
      type.includes("typescript") ||
      type.includes("ts") ||
      type.includes("html") ||
      type.includes("css")
    )
      return { bg: "bg-indigo-100", text: "text-indigo-600", icon: "💻" };
    if (
      type.includes("txt") ||
      type.includes("markdown") ||
      type.includes("md")
    )
      return { bg: "bg-gray-100", text: "text-gray-600", icon: "📃" };
    if (
      type.includes("photoshop") ||
      type.includes("psd") ||
      type.includes("illustrator") ||
      type.includes("ai") ||
      type.includes("figma")
    )
      return { bg: "bg-violet-100", text: "text-violet-600", icon: "🎨" };

    return { bg: "bg-slate-100", text: "text-slate-600", icon: "📄" };
  };

  const renderUniversalPreview = () => {
    if (!resource || !resource.fileUrl) return null;
    const url = resource.fileUrl;
    const type = (resource.fileType || "").toLowerCase();
    const ext = url.split(".").pop()?.toLowerCase() || "";

    const isOffice =
      ["doc", "docx", "xls", "xlsx", "ppt", "pptx"].includes(ext) ||
      type.includes("word") ||
      type.includes("excel") ||
      type.includes("powerpoint");
    if (isOffice) {
      const isLocalhost =
        typeof window !== "undefined" &&
        (window.location.hostname === "localhost" ||
          window.location.hostname === "127.0.0.1");
      if (isLocalhost) {
        return (
          <div className="mt-4 flex min-h-[600px] w-full flex-col items-center justify-center rounded-xl border border-slate-200 bg-gradient-to-b from-slate-50 to-slate-100 p-8 text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 shadow-inner">
              <FileText size={32} className="text-blue-500" />
            </div>
            <h3 className="mb-2 text-base font-bold text-slate-800">
              Office 文档预览
            </h3>
            <p className="mb-1 text-sm text-slate-500">
              在线预览需公网环境支持
            </p>
            <p className="mb-5 text-xs text-slate-400">
              本地环境暂无法预览，请下载后查看
            </p>
            <button
              onClick={handleDownload}
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-2.5 text-sm font-bold text-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="absolute inset-0 translate-x-[-100%] bg-white/20 transition-transform duration-700 group-hover:translate-x-[100%]"></div>
              <Download size={16} />
              {resource.price === 0
                ? "免费下载"
                : `支付 ${resource.price} 积分下载`}
            </button>
          </div>
        );
      }
      return (
        <iframe
          src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`}
          className="mt-4 h-[600px] w-full rounded border border-slate-200"
          title="Office Preview"
        />
      );
    }

    if (type.includes("pdf") || ext === "pdf") {
      return (
        <div className="mt-4 flex h-[600px] w-full flex-col items-center justify-center overflow-hidden rounded border border-slate-200">
          <iframe
            src={`${url}#toolbar=0`}
            className="h-full w-full"
            style={{
              transform: `scale(${zoom / 100})`,
              transformOrigin: "top center",
              width: `${10000 / zoom}%`,
              height: `${10000 / zoom}%`,
            }}
          />
        </div>
      );
    }

    if (
      type.includes("image") ||
      ["jpg", "jpeg", "png", "webp", "gif"].includes(ext)
    ) {
      return (
        <div className="mt-4 flex min-h-[400px] flex-col items-center justify-center rounded bg-slate-100 p-4">
          <img
            src={url}
            alt={resource.title}
            className="max-h-[600px] max-w-full object-contain shadow-sm"
            style={{
              transform: `scale(${zoom / 100})`,
              transition: "transform 0.3s",
            }}
          />
        </div>
      );
    }

    if (type.includes("video") || ["mp4", "webm", "mov"].includes(ext)) {
      return (
        <video
          controls
          src={url}
          className="mt-4 w-full rounded shadow-sm"
          style={{ transform: `scale(${zoom / 100})` }}
        />
      );
    }

    return (
      <div className="mt-4 flex min-h-[600px] w-full flex-col items-center justify-center rounded-xl border border-slate-200 bg-gradient-to-b from-slate-50 to-slate-100 p-8 text-center">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 shadow-sm">
          <FileArchive size={32} className="text-indigo-500" />
        </div>
        <h3 className="mb-2 text-base font-bold text-slate-800">
          该格式暂不支持在线预览
        </h3>
        <p className="mb-6 text-sm text-slate-500">下载到本地后即可正常查看</p>
        <button
          onClick={handleDownload}
          className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-2.5 text-sm font-bold text-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg"
        >
          <div className="absolute inset-0 translate-x-[-100%] bg-white/20 transition-transform duration-700 group-hover:translate-x-[100%]"></div>
          <Download size={16} />
          {resource.price === 0
            ? "免费下载"
            : `支付 ${resource.price} 积分下载`}
        </button>
      </div>
    );
  };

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
    <div className="relative flex min-h-screen flex-col bg-[#FAFAFA] font-sans selection:bg-indigo-500 selection:text-white">
      <Navbar />

      {/* 🚀 新增：知识乐高悬浮触发按钮 (Portal 级定位) */}
      {legoSelection && (
        <div
          className="animate-fade-in-up absolute z-50 flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 shadow-2xl transition-all"
          style={{
            top: legoSelection.top,
            left: legoSelection.left,
            transform: "translateX(-50%)",
          }}
        >
          <button
            onClick={confirmSaveToLego}
            className="flex items-center gap-1.5 text-xs font-bold text-white transition-colors hover:text-emerald-400"
          >
            <Scissors size={14} /> 剪藏至乐高
          </button>
          <div className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-slate-900"></div>
        </div>
      )}

      <main className="flex-1 pb-20 pt-[90px]">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          {/* 面包屑 */}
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
            <span className="text-slate-700">
              {resource.category || "详情"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* 左侧：文档区 */}
            <div className="flex flex-col gap-6 lg:col-span-8">
              <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-6 py-3">
                  <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                    <button
                      onClick={() => setActiveTab("preview")}
                      className={`flex items-center gap-1.5 rounded-md px-4 py-1.5 text-sm font-medium transition-all ${
                        activeTab === "preview"
                          ? "bg-white text-indigo-600 shadow-sm"
                          : "text-slate-500 hover:text-slate-700"
                      }`}
                    >
                      <Eye size={14} /> 预览
                    </button>
                    <button
                      onClick={() => setActiveTab("details")}
                      className={`flex items-center gap-1.5 rounded-md px-4 py-1.5 text-sm font-medium transition-all ${
                        activeTab === "details"
                          ? "bg-white text-indigo-600 shadow-sm"
                          : "text-slate-500 hover:text-slate-700"
                      }`}
                    >
                      <FileText size={14} /> 详情
                    </button>
                    <button
                      onClick={() => setActiveTab("comments")}
                      className={`flex items-center gap-1.5 rounded-md px-4 py-1.5 text-sm font-medium transition-all ${
                        activeTab === "comments"
                          ? "bg-white text-indigo-600 shadow-sm"
                          : "text-slate-500 hover:text-slate-700"
                      }`}
                    >
                      <MessageSquare size={14} /> 评论
                    </button>
                  </div>
                  {activeTab === "preview" && (
                    <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm text-slate-500 shadow-sm sm:flex">
                      <button
                        onClick={() => setZoom(Math.max(50, zoom - 10))}
                        className="hover:text-indigo-600"
                      >
                        <ZoomOut size={14} />
                      </button>
                      <span className="w-10 text-center font-mono text-xs">
                        {zoom}%
                      </span>
                      <button
                        onClick={() => setZoom(Math.min(200, zoom + 10))}
                        className="hover:text-indigo-600"
                      >
                        <ZoomIn size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {/* 内容区域 */}
                <div className="relative flex min-h-[500px] flex-col items-center justify-start overflow-hidden bg-slate-100/50 p-6">
                  {activeTab === "preview" && (
                    <>
                      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center opacity-[0.03]">
                        <span className="rotate-45 text-7xl font-black tracking-widest text-slate-900">
                          知阁 ZHIGE
                        </span>
                      </div>

                      <div className="relative mx-auto w-full max-w-[800px] rounded-lg border border-slate-200 bg-white shadow-xl transition-transform duration-300">
                        <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-3">
                          <h2 className="text-base font-semibold text-slate-700">
                            {resource.title}
                          </h2>
                        </div>
                        <div className="p-6 sm:p-8">
                          {renderUniversalPreview()}
                        </div>
                      </div>

                      <div className="z-20 mt-6 flex items-center gap-4 rounded-full border border-slate-200 bg-white px-4 py-2 text-slate-600 shadow-sm">
                        <button
                          onClick={() =>
                            setPreviewPage(Math.max(1, previewPage - 1))
                          }
                          className="hover:text-indigo-600"
                        >
                          <ChevronLeft size={18} />
                        </button>
                        <span className="font-mono text-xs font-bold">
                          第 {previewPage} 页
                        </span>
                        <button
                          onClick={() => setPreviewPage(previewPage + 1)}
                          className="hover:text-indigo-600"
                        >
                          <ChevronRight size={18} />
                        </button>
                      </div>
                    </>
                  )}

                  {/* 🚀 核心修改：为 details tab 增加 onMouseUp 事件，实现划线剪藏 */}
                  {activeTab === "details" && (
                    <div className="w-full max-w-3xl rounded-xl border border-slate-100 bg-white p-8 shadow-sm">
                      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-4">
                          <h3 className="text-lg font-bold text-slate-800">
                            内容详情
                          </h3>
                          {/* 📊 剪藏统计 - 始终显示 */}
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-600">
                              <Scissors size={11} />
                              {clipStats?.totalClips || 0} 次剪藏
                            </span>
                            <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-600">
                              <User size={11} />
                              {clipStats?.uniqueUsers || 0} 人收藏
                            </span>
                          </div>
                        </div>
                        <span className="flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-600">
                          <Scissors size={12} />{" "}
                          用鼠标选中文本即可【剪藏至乐高】
                        </span>
                      </div>

                      {/* 📊 最近剪藏用户头像 - 带角标 */}
                      {clipStats &&
                        clipStats.recentClips &&
                        clipStats.recentClips.length > 0 && (
                          <div className="mb-4 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
                            <span className="text-xs text-slate-500">
                              最近剪藏：
                            </span>
                            <div className="flex items-center">
                              {clipStats.recentClips.map((clip, index) => (
                                <div
                                  key={index}
                                  className="relative -ml-2 first:ml-0"
                                  style={{
                                    zIndex:
                                      clipStats.recentClips.length - index,
                                  }}
                                  title={`${clip.user?.userProfile?.nickname || clip.user?.username || "用户"} 剪藏了 ${clip.clipCount || 1} 次`}
                                >
                                  {/* 用户头像 */}
                                  {clip.user?.userProfile?.avatar ? (
                                    <img
                                      src={clip.user.userProfile.avatar}
                                      alt={
                                        clip.user?.userProfile?.nickname ||
                                        clip.user?.username
                                      }
                                      className="h-8 w-8 rounded-full border-2 border-white object-cover shadow-sm"
                                    />
                                  ) : (
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-indigo-400 to-purple-500 text-[11px] font-bold text-white shadow-sm">
                                      {(
                                        clip.user?.userProfile?.nickname ||
                                        clip.user?.username ||
                                        "U"
                                      ).charAt(0)}
                                    </div>
                                  )}
                                  {/* 角标 - 始终显示剪藏次数 */}
                                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">
                                    {clip.clipCount > 9
                                      ? "9+"
                                      : clip.clipCount || 1}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                      {/* 📊 带高亮的内容显示 */}
                      <HighlightedContent
                        content={resource.description || "暂无详情"}
                        highlightedContents={
                          clipStats?.highlightedContents || []
                        }
                        onTextSelection={handleTextSelection}
                      />
                    </div>
                  )}

                  {activeTab === "comments" && (
                    <div className="flex w-full max-w-3xl flex-col items-center justify-center rounded-xl border border-slate-100 bg-white py-16 text-center">
                      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-50">
                        <MessageSquare size={28} className="text-slate-300" />
                      </div>
                      <h4 className="mb-1 text-base font-bold text-slate-700">
                        暂无评论内容
                      </h4>
                      <p className="mb-6 text-sm text-slate-400">
                        成为第一个分享观点的人吧
                      </p>
                      <button
                        onClick={() => {
                          if (!user) {
                            toast.error("请先登录后发表评论");
                            router.push("/?login=true");
                            return;
                          }
                          toast.info("评论功能即将开放，敬请期待！");
                        }}
                        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-md transition-all hover:bg-indigo-700 hover:shadow-lg active:scale-95"
                      >
                        <MessageSquare size={16} />
                        发表评论
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* AI 伴读横幅 */}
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

            {/* 右侧：侧边栏 (原封不动保留) */}
            <div className="space-y-6 lg:col-span-4">
              {/* 文件信息卡片 */}
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>

                <div className="p-5">
                  <h2 className="mb-3 text-lg font-bold leading-snug text-slate-800">
                    {resource.title}
                  </h2>

                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    {(() => {
                      const fileStyle = getFileTypeIconStyle(resource.fileType);
                      return (
                        <span
                          className={`flex items-center gap-1 rounded-lg ${fileStyle.bg} px-2.5 py-1 text-xs font-semibold ${fileStyle.text}`}
                        >
                          <span className="text-sm">{fileStyle.icon}</span>
                          {getSimpleFileType(resource.fileType)}
                        </span>
                      );
                    })()}
                    <span className="flex items-center gap-1 text-xs text-slate-500">
                      <span className="font-medium">{resource.fileSize}</span>
                    </span>
                    {resource.createdAt && (
                      <>
                        <span className="text-slate-300">·</span>
                        <span className="text-xs text-slate-500">
                          {new Date(resource.createdAt).toLocaleDateString(
                            "zh-CN",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            },
                          )}
                        </span>
                      </>
                    )}
                  </div>

                  {/* 文件评分 */}
                  <div className="mb-4 rounded-lg bg-gradient-to-r from-amber-50 to-orange-50 p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={14}
                              className={
                                star <= Math.round(resource.rating || 0)
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-slate-300"
                              }
                            />
                          ))}
                        </div>
                        <span className="text-sm font-bold text-slate-700">
                          {resource.rating || 0}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          ({resource.reviewsCount || 0}人评价)
                        </span>
                      </div>
                    </div>
                    {/* 用户评分 */}
                    {user && (
                      <div className="mt-2 flex items-center gap-2 border-t border-amber-200/50 pt-2">
                        <span className="text-[10px] text-slate-500">
                          我的评分:
                        </span>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              onClick={() => handleRateResource(star)}
                              className="transition-transform hover:scale-110"
                            >
                              <Star
                                size={14}
                                className={
                                  star <= (resourceUserRating || 0)
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-slate-300 hover:text-amber-300"
                                }
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 标签展示 */}
                  {resource.tags && resource.tags.length > 0 && (
                    <div className="mb-4 flex flex-wrap gap-1.5">
                      {resource.tags.map((tag: string, index: number) => (
                        <span
                          key={index}
                          className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] text-slate-600 hover:bg-slate-200"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* 下载按钮 */}
                  <button
                    onClick={handleDownload}
                    className="group relative mb-5 flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5 hover:shadow-xl"
                  >
                    <div className="absolute inset-0 translate-x-[-100%] bg-white/20 transition-transform duration-700 group-hover:translate-x-[100%]"></div>
                    <Download size={18} />
                    {resource.price === 0
                      ? "免费下载"
                      : `支付 ${resource.price} 积分下载`}
                  </button>

                  {/* 统计信息 */}
                  <div className="-mx-5 border-t border-slate-100 px-5 pt-4">
                    <div className="flex justify-between gap-2">
                      <div className="flex flex-1 flex-col items-center rounded-xl bg-gradient-to-b from-blue-50 to-white py-3">
                        <div className="mb-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-blue-500 text-white shadow-md shadow-blue-200">
                          <Eye size={16} />
                        </div>
                        <span className="text-base font-bold text-slate-700">
                          {resource.views || 0}
                        </span>
                        <span className="text-[10px] text-slate-400">浏览</span>
                      </div>
                      <div className="flex flex-1 flex-col items-center rounded-xl bg-gradient-to-b from-emerald-50 to-white py-3">
                        <div className="mb-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-white shadow-md shadow-emerald-200">
                          <Download size={16} />
                        </div>
                        <span className="text-base font-bold text-slate-700">
                          {resource.downloads || 0}
                        </span>
                        <span className="text-[10px] text-slate-400">下载</span>
                      </div>
                      <button
                        onClick={handleLike}
                        disabled={likeLoading}
                        className={`flex flex-1 flex-col items-center rounded-xl bg-gradient-to-b from-rose-50 to-white py-3 transition-all hover:shadow-md ${
                          likeLoading ? "cursor-not-allowed opacity-50" : ""
                        }`}
                      >
                        <div
                          className={`mb-1.5 flex h-9 w-9 items-center justify-center rounded-full shadow-md shadow-rose-200 transition-transform hover:scale-110 ${
                            isLiked ? "bg-rose-600" : "bg-rose-500"
                          }`}
                        >
                          <Heart
                            size={16}
                            className={isLiked ? "fill-white" : ""}
                          />
                        </div>
                        <span className="text-base font-bold text-slate-700">
                          {likesCount}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {isLiked ? "已点赞" : "点赞"}
                        </span>
                      </button>
                      <button className="flex flex-1 flex-col items-center rounded-xl bg-gradient-to-b from-amber-50 to-white py-3 transition-all hover:shadow-md">
                        <div className="mb-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-amber-500 text-white shadow-md shadow-amber-200 transition-transform hover:scale-110">
                          <Bookmark size={16} />
                        </div>
                        <span className="text-base font-bold text-slate-700">
                          {resource.favorites || 0}
                        </span>
                        <span className="text-[10px] text-slate-400">收藏</span>
                      </button>
                      <button className="flex flex-1 flex-col items-center rounded-xl bg-gradient-to-b from-purple-50 to-white py-3 transition-all hover:shadow-md">
                        <div className="mb-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-purple-500 text-white shadow-md shadow-purple-200 transition-transform hover:scale-110">
                          <Share2 size={16} />
                        </div>
                        <span className="text-base font-bold text-slate-700">
                          {resource.shares || 0}
                        </span>
                        <span className="text-[10px] text-slate-400">分享</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 作者信息卡片 */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <User size={14} className="text-indigo-500" /> 资源作者
                </h3>
                <div className="mb-4 flex items-center gap-3">
                  <img
                    src={
                      resource.author?.avatar ||
                      `https://api.dicebear.com/9.x/avataaars/svg?seed=${resource.author?.nickname}`
                    }
                    alt="author"
                    className="h-14 w-14 rounded-full border-2 border-slate-100 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="flex items-center gap-1 text-sm font-bold text-slate-800">
                      {resource.author?.nickname}
                      <Sparkles size={12} className="text-amber-500" />
                    </h4>
                    <p className="mt-0.5 truncate text-xs text-slate-400">
                      {resource.author?.bio || "知识分享者"}
                    </p>
                  </div>
                </div>
                {/* 作者评分 */}
                <div className="mb-4 rounded-lg bg-gradient-to-r from-amber-50 to-orange-50 p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={14}
                            className={
                              star <= Math.round(resource.author?.rating || 0)
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300"
                            }
                          />
                        ))}
                      </div>
                      <span className="text-sm font-bold text-slate-700">
                        {resource.author?.rating || 0}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        ({resource.author?.reviewsCount || 0}人评价)
                      </span>
                    </div>
                  </div>
                  {/* 用户给作者评分 */}
                  {user && (
                    <div className="mt-2 flex items-center gap-2 border-t border-amber-200/50 pt-2">
                      <span className="text-[10px] text-slate-500">
                        我的评分:
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => handleRateAuthor(star)}
                            className="transition-transform hover:scale-110"
                          >
                            <Star
                              size={14}
                              className={
                                star <= (authorUserRating || 0)
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-slate-300 hover:text-amber-300"
                              }
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mb-4 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 py-3">
                  <div className="text-center">
                    <div className="text-base font-bold text-slate-800">
                      {resource.author?.resourcesCount || 0}
                    </div>
                    <div className="text-[10px] text-slate-400">资源</div>
                  </div>
                  <div className="border-l border-slate-200 text-center">
                    <div className="text-base font-bold text-slate-800">
                      {resource.author?.followersCount || 0}
                    </div>
                    <div className="text-[10px] text-slate-400">粉丝</div>
                  </div>
                  <div className="border-l border-slate-200 text-center">
                    <div className="text-base font-bold text-emerald-500">
                      {resource.author?.totalDownloads || 0}
                    </div>
                    <div className="text-[10px] text-slate-400">被下载</div>
                  </div>
                </div>
                <button
                  onClick={handleFollow}
                  className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-bold transition-all ${
                    resource.author?.isFollowing
                      ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      : "bg-indigo-600 text-white shadow-md hover:bg-indigo-700"
                  }`}
                >
                  {resource.author?.isFollowing ? (
                    <>
                      <Check size={16} /> 已关注
                    </>
                  ) : (
                    <>
                      <UserPlus size={16} /> 关注作者
                    </>
                  )}
                </button>
              </div>

              {/* 作者其他资源 & 相似推荐 - Tab 切换 */}
              {(resource.authorResources?.length > 0 ||
                resource.related?.length > 0) && (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  {/* Tab 栏 */}
                  <div className="flex border-b border-slate-100">
                    <button
                      onClick={() => setActiveSidebarTab("author")}
                      className={`flex flex-1 items-center justify-center gap-2 py-3 text-sm font-bold transition-all ${activeSidebarTab === "author" ? "border-b-2 border-indigo-600 bg-indigo-50 text-indigo-600" : "text-slate-500 hover:bg-slate-50"}`}
                    >
                      <FileText size={14} />
                      作者其他资源
                    </button>
                    <button
                      onClick={() => setActiveSidebarTab("similar")}
                      className={`flex flex-1 items-center justify-center gap-2 py-3 text-sm font-bold transition-all ${activeSidebarTab === "similar" ? "border-b-2 border-amber-600 bg-amber-50 text-amber-600" : "text-slate-500 hover:bg-slate-50"}`}
                    >
                      <Sparkles size={14} />
                      知阁相似推荐
                    </button>
                  </div>

                  {/* Tab 内容 */}
                  <div className="p-5">
                    {/* 作者其他资源 */}
                    {activeSidebarTab === "author" &&
                      resource.authorResources &&
                      resource.authorResources.length > 0 && (
                        <div className="space-y-3">
                          {resource.authorResources
                            .slice(0, 3)
                            .map((item: any) => (
                              <Link
                                key={item.id}
                                href={`/market/${item.id}`}
                                className="group flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-slate-50"
                              >
                                {/* 文件图标 */}
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-500">
                                  <FileText size={18} />
                                </div>
                                <div className="min-w-0 flex-1">
                                  {/* 文件名 */}
                                  <p className="truncate text-sm font-medium text-slate-700 group-hover:text-indigo-600">
                                    {item.title}
                                  </p>
                                  {/* 统计信息和价格 */}
                                  <div className="mt-1 flex items-center justify-between">
                                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                                      <span className="flex items-center gap-1">
                                        <Eye size={12} /> {item.views || 0}
                                      </span>
                                      <span className="flex items-center gap-1">
                                        <Download size={12} />{" "}
                                        {item.downloads || 0}
                                      </span>
                                      <span>
                                        {item.createdAt
                                          ? new Date(
                                              item.createdAt,
                                            ).toLocaleDateString("zh-CN")
                                          : "2023-01-01"}
                                      </span>
                                    </div>
                                    {/* 价格 */}
                                    <div>
                                      {item.price === 0 ? (
                                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-600">
                                          免费
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-600">
                                          {item.price} 积分
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </Link>
                            ))}

                          {/* 查看更多按钮 */}
                          {resource.author?.id &&
                            resource.author.id !== "unknown" && (
                              <Link
                                href={`/author/${resource.author.id}`}
                                className="mt-4 flex w-full items-center justify-center gap-1 rounded-lg border border-slate-200 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
                              >
                                查看更多 <ChevronRight size={14} />
                              </Link>
                            )}
                        </div>
                      )}

                    {/* 相似推荐 */}
                    {activeSidebarTab === "similar" && (
                      <div className="space-y-3">
                        {resource.related && resource.related.length > 0 ? (
                          resource.related.slice(0, 3).map((item: any) => (
                            <Link
                              key={`similar-${item.id}`}
                              href={`/market/${item.id}`}
                              className="group flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-slate-50"
                            >
                              {/* 作者头像 */}
                              <img
                                src={
                                  item.author?.avatar ||
                                  `https://api.dicebear.com/9.x/avataaars/svg?seed=${item.author?.nickname}`
                                }
                                alt={item.author?.nickname || "作者"}
                                className="h-9 w-9 shrink-0 rounded-full border border-slate-100 object-cover"
                              />
                              <div className="min-w-0 flex-1">
                                {/* 文件名 */}
                                <p className="truncate text-sm font-medium text-slate-700 group-hover:text-indigo-600">
                                  {item.title}
                                </p>
                                {/* 作者名 */}
                                <p className="mt-0.5 truncate text-[11px] text-slate-500">
                                  {item.author?.nickname || "未知作者"}
                                </p>
                                {/* 统计信息和价格 */}
                                <div className="mt-1 flex items-center justify-between">
                                  <div className="flex items-center gap-3 text-[11px] text-slate-400">
                                    <span className="flex items-center gap-1">
                                      <Eye size={12} /> {item.views || 0}
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <Download size={12} />{" "}
                                      {item.downloads || 0}
                                    </span>
                                    <span>
                                      {item.createdAt
                                        ? new Date(
                                            item.createdAt,
                                          ).toLocaleDateString("zh-CN")
                                        : "2023-01-01"}
                                    </span>
                                  </div>
                                  {/* 价格 */}
                                  <div>
                                    {item.price === 0 ? (
                                      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-600">
                                        免费
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-600">
                                        {item.price} 积分
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </Link>
                          ))
                        ) : (
                          <div className="py-4 text-center text-xs text-slate-400">
                            暂无相似推荐
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* ================= 🚀 AI 伴读助手弹窗 (保留您的大厂级 UI) ================= */}
      {isAIChatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* 弹窗头部 - shrink-0 防止压缩 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
                  <Bot size={24} className="text-white" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    AI 伴读助手
                  </h3>
                  <p className="text-xs text-white/70">
                    基于《{resource?.title?.slice(0, 20)}...》文档
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAIChatOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              >
                <span className="text-xl">×</span>
              </button>
            </div>

            {/* 对话内容区 - flex-1 占据剩余空间，overflow-y-auto 可滚动 */}
            <div className="custom-scrollbar flex-1 overflow-y-auto bg-slate-50 p-4">
              <div className="space-y-4">
                {aiMessages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                        msg.role === "user"
                          ? "bg-indigo-600 text-white"
                          : "border border-slate-100 bg-white text-slate-700 shadow-sm"
                      }`}
                    >
                      {msg.role === "assistant" && (
                        <div className="mb-2 flex items-center gap-2">
                          <Bot size={16} className="text-indigo-500" />
                          <span className="text-xs font-medium text-indigo-500">
                            AI 助手
                          </span>
                        </div>
                      )}
                      <div className="whitespace-pre-line">{msg.content}</div>
                    </div>
                  </div>
                ))}
                {isAILoading && (
                  <div className="flex justify-start">
                    <div className="max-w-[80%] rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-sm">
                      <div className="flex items-center gap-2">
                        <Bot size={16} className="text-indigo-500" />
                        <div className="flex gap-1">
                          <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400"></span>
                          <span
                            className="h-2 w-2 animate-bounce rounded-full bg-indigo-400"
                            style={{ animationDelay: "0.1s" }}
                          ></span>
                          <span
                            className="h-2 w-2 animate-bounce rounded-full bg-indigo-400"
                            style={{ animationDelay: "0.2s" }}
                          ></span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                {/* 滚动锚点 */}
                <div ref={aiChatEndRef} />
              </div>
            </div>

            {/* 底部区域 - shrink-0 防止压缩 */}
            <div className="shrink-0 border-t border-slate-100 bg-white px-4 py-3">
              {/* 快捷问题 */}
              <div className="mb-3 flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setAiInput("生成文档摘要");
                    handleSendAIMessage();
                  }}
                  className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-100"
                >
                  生成摘要
                </button>
                <button
                  onClick={() => {
                    setAiInput("提取关键要点");
                    handleSendAIMessage();
                  }}
                  className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-100"
                >
                  提取要点
                </button>
                <button
                  onClick={() => {
                    setAiInput("文档适合什么人群阅读？");
                    handleSendAIMessage();
                  }}
                  className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-100"
                >
                  适合人群
                </button>
                <button
                  onClick={() => {
                    setAiInput("文档的主要内容是什么？");
                    handleSendAIMessage();
                  }}
                  className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-100"
                >
                  主要内容
                </button>
              </div>

              {/* 输入框 */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendAIMessage()}
                  placeholder="输入您的问题..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none transition-all focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-200"
                />
                <button
                  onClick={handleSendAIMessage}
                  disabled={!aiInput.trim() || isAILoading}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= 💰 积分不足充值弹窗 ================= */}
      {showRechargeModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setShowRechargeModal(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-sm flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 弹窗头部 - shrink-0 防止压缩 */}
            <div className="flex shrink-0 items-center justify-between bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-white"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">积分不足</h3>
                  <p className="text-[10px] text-white/80">
                    需要 {insufficientPoints.required} 积分，当前余额{" "}
                    {insufficientPoints.current} 积分
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowRechargeModal(false)}
                className="flex h-7 w-7 items-center justify-center rounded-md text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              >
                <span className="text-lg">×</span>
              </button>
            </div>

            {/* 弹窗内容 - flex-1 占据剩余空间，overflow-y-auto 可滚动 */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="mb-4 text-center">
                <div className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full bg-amber-50">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-amber-500"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <h4 className="mb-1 text-base font-bold text-slate-800">
                  您的积分余额不足
                </h4>
                <p className="text-xs text-slate-500">
                  该资源需要{" "}
                  <span className="font-bold text-amber-600">
                    {insufficientPoints.required}
                  </span>{" "}
                  积分， 您当前仅有{" "}
                  <span className="font-bold text-slate-700">
                    {insufficientPoints.current}
                  </span>{" "}
                  积分
                </p>
              </div>

              {/* 充值选项 */}
              <div className="space-y-2">
                <p className="text-[10px] font-medium text-slate-400">
                  选择充值方案
                </p>
                {[
                  { points: 100, price: 10, popular: false },
                  { points: 500, price: 45, popular: true },
                  { points: 1000, price: 80, popular: false },
                  { points: 5000, price: 350, popular: false },
                ].map((plan) => (
                  <button
                    key={plan.points}
                    onClick={() => {
                      router.push("/dashboard/recharge");
                      setShowRechargeModal(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg border p-2.5 transition-all hover:shadow-sm ${
                      plan.popular
                        ? "border-amber-500 bg-amber-50"
                        : "border-slate-200 hover:border-amber-300"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-md ${
                          plan.popular
                            ? "bg-amber-500 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-bold text-slate-800">
                          {plan.points} 积分
                        </p>
                        <p className="text-[10px] text-slate-500">
                          可用于下载资源
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-bold text-amber-600">
                        ¥{plan.price}
                      </p>
                      {plan.popular && (
                        <span className="inline-block rounded-full bg-amber-500 px-1.5 py-0 text-[9px] font-medium text-white">
                          推荐
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 底部按钮 - shrink-0 防止压缩 */}
            <div className="shrink-0 border-t border-slate-100 bg-slate-50 px-4 py-3">
              <button
                onClick={() => {
                  router.push("/dashboard/recharge");
                  setShowRechargeModal(false);
                }}
                className="w-full rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 py-2.5 text-sm font-bold text-white shadow-md shadow-amber-200 transition-all hover:from-amber-600 hover:to-orange-600 hover:shadow-lg"
              >
                前往充值中心
              </button>
              <button
                onClick={() => setShowRechargeModal(false)}
                className="mt-2 w-full rounded-lg py-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-700"
              >
                暂时不充值
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
