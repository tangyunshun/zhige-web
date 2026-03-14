"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  Search,
  MessageCircle,
  Users,
  TrendingUp,
  Flame,
  Star,
  Share2,
  Heart,
  Clock,
  ChevronDown,
  ChevronRight,
  Image as ImageIcon,
  FileText,
  Bot,
  Plus,
  ArrowUpRight,
  Filter,
  MoreHorizontal,
  Tag,
  BookOpen,
  Eye,
  Bookmark,
  Flag,
  Edit2,
  Trash2,
  ThumbsUp,
  Send,
  X,
  UserPlus,
  Bell,
  Award,
  Target,
  BarChart3,
  Megaphone,
  Crown,
  Calendar,
  MapPin,
  DollarSign,
  Gift,
  Rocket,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  PieChart,
  LineChart,
  UserCheck,
  Users2,
  BookMarked,
  Globe,
  Briefcase,
  Coffee,
  Music,
  Film,
  Camera,
  Code,
  BookOpenCheck,
  MessageSquare,
  Hash,
  HeartHandshake,
  Lightbulb,
  BrainCircuit,
} from "lucide-react";
import { toast } from "sonner";

interface Comment {
  id: number;
  postId: number;
  author: {
    id: string;
    username: string;
    avatar: string | null;
    nickname: string | null;
  };
  content: string;
  likes: number;
  createdAt: string;
  replies?: Comment[];
}

interface Post {
  id: number;
  title: string;
  content: string;
  author: {
    id: string;
    username: string;
    avatar: string | null;
    nickname: string | null;
    isFollowed?: boolean;
  };
  category: string;
  tags: string[];
  views: number;
  likes: number;
  comments: number;
  bookmarks: number;
  createdAt: string;
  imageUrl?: string;
  isHot?: boolean;
  isPinned?: boolean;
  isFeatured?: boolean;
  isAnnouncement?: boolean;
  commentsList?: Comment[];
  isLiked?: boolean;
  isBookmarked?: boolean;
  shares?: number;
  location?: string;
  readTime?: number;
}

interface CommunityStats {
  totalPosts: number;
  totalMembers: number;
  totalComments: number;
  totalLikes: number;
  activeToday: number;
  activeThisWeek: number;
  totalShares: number;
  totalBookmarks: number;
}

interface HotTag {
  name: string;
  count: number;
  color: string;
}

const HelpCircle = (props: any) => (
  <div className="relative">
    <div className="absolute inset-0 animate-ping rounded-full bg-blue-100 opacity-75"></div>
    <div className="relative flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-white">
      <span className="text-xs font-bold">?</span>
    </div>
  </div>
);

const categories = [
  {
    id: "all",
    label: "全部",
    icon: Users,
    desc: "所有社区内容",
    color: "bg-slate-100 text-slate-600",
  },
  {
    id: "tech",
    label: "技术讨论",
    icon: Code,
    desc: "技术相关话题",
    color: "bg-blue-100 text-blue-600",
  },
  {
    id: "share",
    label: "经验分享",
    icon: Share2,
    desc: "分享学习心得",
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    id: "question",
    label: "问题求助",
    icon: HelpCircle,
    desc: "提问与解答",
    color: "bg-amber-100 text-amber-600",
  },
  {
    id: "news",
    label: "行业动态",
    icon: TrendingUp,
    desc: "最新行业资讯",
    color: "bg-rose-100 text-rose-600",
  },
  {
    id: "life",
    label: "生活分享",
    icon: Coffee,
    desc: "生活感悟与分享",
    color: "bg-purple-100 text-purple-600",
  },
  {
    id: "creative",
    label: "创意设计",
    icon: Sparkles,
    desc: "设计与创意",
    color: "bg-pink-100 text-pink-600",
  },
];

const communityStats: CommunityStats = {
  totalPosts: 12500,
  totalMembers: 58000,
  totalComments: 89000,
  totalLikes: 230000,
  activeToday: 1250,
  activeThisWeek: 8500,
  totalShares: 35000,
  totalBookmarks: 42000,
};

const hotTags: HotTag[] = [
  {
    name: "AI",
    count: 1250,
    color: "bg-gradient-to-r from-blue-500 to-cyan-500",
  },
  {
    name: "前端",
    count: 980,
    color: "bg-gradient-to-r from-purple-500 to-pink-500",
  },
  {
    name: "学习",
    count: 850,
    color: "bg-gradient-to-r from-green-500 to-emerald-500",
  },
  {
    name: "效率",
    count: 720,
    color: "bg-gradient-to-r from-amber-500 to-orange-500",
  },
  {
    name: "Next.js",
    count: 650,
    color: "bg-gradient-to-r from-indigo-500 to-purple-500",
  },
  {
    name: "React",
    count: 580,
    color: "bg-gradient-to-r from-blue-400 to-cyan-400",
  },
  {
    name: "TypeScript",
    count: 490,
    color: "bg-gradient-to-r from-blue-600 to-indigo-600",
  },
  {
    name: "Node.js",
    count: 420,
    color: "bg-gradient-to-r from-green-600 to-emerald-600",
  },
  {
    name: "设计",
    count: 380,
    color: "bg-gradient-to-r from-pink-500 to-rose-500",
  },
  {
    name: "求职",
    count: 350,
    color: "bg-gradient-to-r from-amber-600 to-orange-600",
  },
];

const mockComments: Comment[] = [
  {
    id: 1,
    postId: 1,
    author: { id: "5", username: "user1", avatar: null, nickname: "用户1" },
    content: "非常实用的分享，我也一直在使用这些AI工具，确实能提升很多效率！",
    likes: 12,
    createdAt: "2024-01-15T11:00:00Z",
    replies: [
      {
        id: 2,
        postId: 1,
        author: {
          id: "1",
          username: "tech_guru",
          avatar: null,
          nickname: "技术达人",
        },
        content: "谢谢支持！还有一些其他工具也不错，比如ChatGPT和Claude。",
        likes: 5,
        createdAt: "2024-01-15T11:30:00Z",
      },
    ],
  },
  {
    id: 3,
    postId: 1,
    author: { id: "6", username: "user2", avatar: null, nickname: "用户2" },
    content: "请问有什么推荐的AI工具可以用于文档分析？",
    likes: 8,
    createdAt: "2024-01-15T12:00:00Z",
  },
];

const mockPosts: Post[] = [
  {
    id: 1,
    title: "如何高效使用 AI 工具提升工作效率？",
    content:
      "最近尝试了各种 AI 工具，发现它们在很多方面都能帮助我们提升工作效率。比如在文档处理、数据分析、内容创作等方面都有很大的帮助。\n\n我常用的工具包括：\n1. ChatGPT - 用于内容创作和问题解答\n2. Claude - 用于文档分析和总结\n3. MidJourney - 用于生成图像\n4. GitHub Copilot - 用于代码编写\n\n这些工具的组合使用可以大大提高工作效率，特别是在处理重复性任务时。",
    author: {
      id: "1",
      username: "tech_guru",
      avatar: null,
      nickname: "技术达人",
      isFollowed: false,
    },
    category: "tech",
    tags: ["AI", "效率", "工具"],
    views: 1245,
    likes: 89,
    comments: 23,
    bookmarks: 45,
    shares: 12,
    createdAt: "2024-01-15T10:30:00Z",
    isHot: true,
    isFeatured: true,
    isLiked: false,
    isBookmarked: false,
    readTime: 5,
    commentsList: mockComments,
  },
  {
    id: 2,
    title: "分享我的学习笔记整理方法",
    content:
      "作为一名学生，我发现好的笔记整理方法对学习效果有很大的影响。我通常会使用思维导图、康奈尔笔记法等方法来整理知识点。\n\n我的笔记整理流程：\n1. 上课或阅读时快速记录要点\n2. 课后使用思维导图整理知识结构\n3. 使用康奈尔笔记法进行复习\n4. 定期回顾和更新笔记\n\n这种方法不仅有助于记忆，还能帮助我理解知识之间的联系。",
    author: {
      id: "2",
      username: "study_master",
      avatar: null,
      nickname: "学习大师",
      isFollowed: true,
    },
    category: "share",
    tags: ["学习", "笔记", "方法"],
    views: 876,
    likes: 67,
    comments: 15,
    bookmarks: 32,
    shares: 8,
    createdAt: "2024-01-14T15:20:00Z",
    isLiked: true,
    isBookmarked: true,
    readTime: 4,
  },
  {
    id: 3,
    title: "求助：如何解决 Next.js 路由问题？",
    content:
      "在使用 Next.js 14 时遇到了路由相关的问题，具体是在动态路由方面。当我访问某些路由时，页面无法正常加载，出现 404 错误。\n\n我使用的是 App Router，路由结构如下：\n- app/\n  - blog/\n    - [slug]/\n      - page.tsx\n\n但是当我访问 /blog/test-post 时，总是返回 404。请问有什么解决方案吗？",
    author: {
      id: "3",
      username: "dev_newbie",
      avatar: null,
      nickname: "开发新手",
      isFollowed: false,
    },
    category: "question",
    tags: ["Next.js", "路由", "问题"],
    views: 567,
    likes: 23,
    comments: 8,
    bookmarks: 12,
    shares: 3,
    createdAt: "2024-01-14T09:15:00Z",
    isLiked: false,
    isBookmarked: false,
    readTime: 3,
  },
  {
    id: 4,
    title: "2024 年前端开发趋势预测",
    content:
      "随着技术的不断发展，前端开发领域也在不断变化。2024 年，我们可能会看到更多关于 AI 辅助开发、WebAssembly、跨端开发等方面的发展。\n\n主要趋势：\n1. AI 辅助开发工具的普及\n2. WebAssembly 在前端的应用\n3. 跨端开发框架的成熟\n4. 性能优化成为重点\n5. 前端安全意识的提升\n\n这些趋势将对前端开发产生深远的影响，我们需要不断学习和适应。",
    author: {
      id: "4",
      username: "frontend_expert",
      avatar: null,
      nickname: "前端专家",
      isFollowed: true,
    },
    category: "news",
    tags: ["前端", "趋势", "2024"],
    views: 1567,
    likes: 123,
    comments: 34,
    bookmarks: 67,
    shares: 18,
    createdAt: "2024-01-13T14:45:00Z",
    isHot: true,
    isPinned: true,
    isLiked: true,
    isBookmarked: false,
    readTime: 6,
  },
  {
    id: 5,
    title: "React 19 新特性详解",
    content:
      "React 19 带来了许多令人兴奋的新特性，包括：\n\n1. 服务器组件的改进\n2. 新的 Hooks API\n3. 性能优化\n4. 开发体验的提升\n\n这些新特性将使 React 开发更加高效和愉悦。",
    author: {
      id: "4",
      username: "frontend_expert",
      avatar: null,
      nickname: "前端专家",
      isFollowed: true,
    },
    category: "tech",
    tags: ["React", "前端", "新特性"],
    views: 987,
    likes: 78,
    comments: 19,
    bookmarks: 45,
    shares: 10,
    createdAt: "2024-01-12T10:00:00Z",
    isLiked: false,
    isBookmarked: true,
    readTime: 4,
  },
  {
    id: 6,
    title: "如何构建一个高性能的前端应用",
    content:
      "构建高性能的前端应用需要考虑多个方面：\n\n1. 代码分割和懒加载\n2. 图片优化\n3. 缓存策略\n4. 减少重排和重绘\n5. 使用 Web Workers\n\n通过这些优化手段，可以显著提升应用的加载速度和运行性能。",
    author: {
      id: "1",
      username: "tech_guru",
      avatar: null,
      nickname: "技术达人",
      isFollowed: false,
    },
    category: "tech",
    tags: ["性能", "前端", "优化"],
    views: 765,
    likes: 56,
    comments: 12,
    bookmarks: 34,
    shares: 7,
    createdAt: "2024-01-11T16:30:00Z",
    isLiked: true,
    isBookmarked: false,
    readTime: 5,
  },
  {
    id: 7,
    title: "我的程序员工作日常",
    content:
      "作为一名程序员，我的工作日常包括：\n\n1. 早上 9 点到公司，查看邮件和任务\n2. 10 点开始编码工作\n3. 中午 12 点吃午饭，休息一下\n4. 下午 1 点继续工作\n5. 下午 4 点进行代码 review\n6. 下午 6 点下班回家\n\n虽然有时候会加班，但整体工作环境还是比较舒适的。",
    author: {
      id: "5",
      username: "code_monkey",
      avatar: null,
      nickname: "代码猴子",
      isFollowed: false,
    },
    category: "life",
    tags: ["工作", "生活", "程序员"],
    views: 456,
    likes: 34,
    comments: 9,
    bookmarks: 18,
    shares: 5,
    createdAt: "2024-01-10T14:20:00Z",
    isLiked: false,
    isBookmarked: false,
    readTime: 3,
  },
  {
    id: 8,
    title: "UI 设计的十大原则",
    content:
      "好的 UI 设计需要遵循以下原则：\n\n1. 一致性\n2. 反馈\n3. 层次结构\n4. 简洁性\n5. 可访问性\n6. 灵活性\n7. 错误预防\n8. 美观性\n9. 功能性\n10. 用户中心\n\n遵循这些原则可以创建出更加用户友好的界面。",
    author: {
      id: "6",
      username: "design_pro",
      avatar: null,
      nickname: "设计专家",
      isFollowed: false,
    },
    category: "creative",
    tags: ["设计", "UI", "原则"],
    views: 678,
    likes: 45,
    comments: 14,
    bookmarks: 28,
    shares: 9,
    createdAt: "2024-01-09T11:15:00Z",
    isLiked: true,
    isBookmarked: true,
    readTime: 4,
  },
];

const recommendedUsers = [
  {
    id: "7",
    username: "design_pro",
    avatar: null,
    nickname: "设计专家",
    followers: 1250,
    isFollowed: false,
    posts: 89,
    joinDate: "2023-06-15",
  },
  {
    id: "8",
    username: "data_scientist",
    avatar: null,
    nickname: "数据科学家",
    followers: 980,
    isFollowed: false,
    posts: 67,
    joinDate: "2023-08-20",
  },
  {
    id: "9",
    username: "dev_ops",
    avatar: null,
    nickname: "运维专家",
    followers: 760,
    isFollowed: true,
    posts: 45,
    joinDate: "2023-05-10",
  },
  {
    id: "10",
    username: "ai_expert",
    avatar: null,
    nickname: "AI 专家",
    followers: 1100,
    isFollowed: false,
    posts: 78,
    joinDate: "2023-07-01",
  },
];

const activeTopics = [
  {
    id: 1,
    title: "TypeScript 5.0 新特性",
    participants: 125,
    comments: 89,
    lastActive: "2小时前",
  },
  {
    id: 2,
    title: "Vue 4.0 发布日期预测",
    participants: 98,
    comments: 67,
    lastActive: "4小时前",
  },
  {
    id: 3,
    title: "WebAssembly 实战经验分享",
    participants: 87,
    comments: 54,
    lastActive: "6小时前",
  },
  {
    id: 4,
    title: "前端面试题汇总",
    participants: 156,
    comments: 123,
    lastActive: "1小时前",
  },
  {
    id: 5,
    title: "AI 辅助编程工具对比",
    participants: 134,
    comments: 98,
    lastActive: "3小时前",
  },
];

const communityAnnouncements = [
  {
    id: 1,
    title: "社区规则更新",
    content: "为了维护良好的社区环境，我们更新了社区规则，请大家遵守。",
    createdAt: "2024-01-10T09:00:00Z",
    isPinned: true,
  },
  {
    id: 2,
    title: "新年活动通知",
    content: "春节期间我们将举办线上技术分享活动，欢迎大家参加。",
    createdAt: "2024-01-05T14:00:00Z",
  },
  {
    id: 3,
    title: "社区功能更新",
    content: "我们新增了帖子分类功能，现在可以更方便地浏览不同类型的内容。",
    createdAt: "2023-12-28T10:30:00Z",
  },
];

const recentActivities = [
  {
    id: 1,
    user: "tech_guru",
    action: "发布了新帖子",
    target: "如何高效使用 AI 工具",
    time: "2小时前",
  },
  {
    id: 2,
    user: "frontend_expert",
    action: "回复了评论",
    target: "2024 年前端开发趋势",
    time: "3小时前",
  },
  {
    id: 3,
    user: "study_master",
    action: "分享了经验",
    target: "学习笔记整理方法",
    time: "5小时前",
  },
  {
    id: 4,
    user: "design_pro",
    action: "发布了新帖子",
    target: "UI 设计的十大原则",
    time: "6小时前",
  },
  {
    id: 5,
    user: "dev_newbie",
    action: "提出了问题",
    target: "Next.js 路由问题",
    time: "8小时前",
  },
];

const upcomingEvents = [
  {
    id: 1,
    title: "前端技术分享会",
    date: "2024-01-20",
    time: "19:00-21:00",
    participants: 89,
    type: "线上",
  },
  {
    id: 2,
    title: "AI 应用实践 workshop",
    date: "2024-01-25",
    time: "14:00-16:00",
    participants: 120,
    type: "线上",
  },
  {
    id: 3,
    title: "设计思维讲座",
    date: "2024-01-30",
    time: "15:00-17:00",
    participants: 67,
    type: "线上",
  },
];

const formatTime = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diffInSeconds < 60) return `${diffInSeconds}秒前`;
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}分钟前`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}小时前`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}天前`;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const PostDetailModal = ({
  post,
  onClose,
}: {
  post: Post;
  onClose: () => void;
}) => {
  const [commentText, setCommentText] = useState("");
  const [showReply, setShowReply] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [isBookmarked, setIsBookmarked] = useState(post.isBookmarked || false);
  const [likeCount, setLikeCount] = useState(post.likes);
  const [bookmarkCount, setBookmarkCount] = useState(post.bookmarks);

  const handleCommentSubmit = () => {
    if (commentText.trim()) {
      toast.success("评论发表成功");
      setCommentText("");
    }
  };

  const handleReplySubmit = (commentId: number) => {
    if (replyText.trim()) {
      toast.success("回复发表成功");
      setReplyText("");
      setShowReply(null);
    }
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
  };

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    setBookmarkCount(isBookmarked ? bookmarkCount - 1 : bookmarkCount + 1);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: post.title,
        text: post.content.substring(0, 100) + "...",
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("链接已复制到剪贴板");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200"
        >
          <X size={16} />
        </button>

        <div className="custom-scrollbar max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="mb-4 flex items-start justify-between">
              <div className="flex items-start gap-3">
                <img
                  src={
                    post.author.avatar ||
                    `https://api.dicebear.com/9.x/avataaars/svg?seed=${post.author.username}`
                  }
                  alt={post.author.nickname || post.author.username}
                  className="h-12 w-12 rounded-full border-2 border-indigo-100 object-cover"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-800">
                      {post.author.nickname || post.author.username}
                    </h4>
                    <span className="text-xs text-slate-400">
                      {formatTime(post.createdAt)}
                    </span>
                    {post.readTime && (
                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <Clock size={12} /> {post.readTime} 分钟
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-600">
                      {categories.find((c) => c.id === post.category)?.label}
                    </span>
                    {post.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500"
                      >
                        <Tag size={10} />
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <button className="text-slate-400 transition-colors hover:text-slate-600">
                <MoreHorizontal size={16} />
              </button>
            </div>

            <h1 className="mb-4 text-2xl font-black text-slate-800">
              {post.title}
            </h1>
            <div className="mb-6 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {post.content}
            </div>

            <div className="mb-6 flex items-center justify-between border-y border-slate-100 py-4">
              <div className="flex items-center gap-6">
                <span className="flex items-center gap-1.5 text-sm text-slate-500">
                  <Eye size={16} className="text-slate-400" />
                  <span>{post.views} 浏览</span>
                </span>
                <span className="flex items-center gap-1.5 text-sm text-slate-500">
                  <MessageCircle size={16} className="text-slate-400" />
                  <span>{post.comments} 评论</span>
                </span>
                <span className="flex items-center gap-1.5 text-sm text-slate-500">
                  <Bookmark size={16} className="text-slate-400" />
                  <span>{bookmarkCount} 收藏</span>
                </span>
                {post.shares && (
                  <span className="flex items-center gap-1.5 text-sm text-slate-500">
                    <Share2 size={16} className="text-slate-400" />
                    <span>{post.shares} 分享</span>
                  </span>
                )}
              </div>
            </div>

            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={handleLike}
                  className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-all ${
                    isLiked
                      ? "bg-rose-50 text-rose-600"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  <Heart
                    size={16}
                    className={isLiked ? "fill-rose-500 text-rose-500" : ""}
                  />
                  <span>{likeCount}</span>
                </button>
                <button className="flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-600 transition-all hover:bg-slate-200">
                  <MessageCircle size={16} />
                  评论
                </button>
                <button
                  onClick={handleShare}
                  className="flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-600 transition-all hover:bg-slate-200"
                >
                  <Share2 size={16} />
                  分享
                </button>
                <button
                  onClick={handleBookmark}
                  className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-all ${
                    isBookmarked
                      ? "bg-amber-50 text-amber-600"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  <Bookmark
                    size={16}
                    className={
                      isBookmarked ? "fill-amber-500 text-amber-500" : ""
                    }
                  />
                  收藏
                </button>
              </div>
              <button className="flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 px-4 py-2 text-sm font-bold text-white transition-all hover:from-indigo-600 hover:to-purple-600">
                <UserPlus size={16} />
                {post.author.isFollowed ? "已关注" : "关注"}
              </button>
            </div>

            <div className="border-t border-slate-100 pt-6">
              <h3 className="mb-4 text-lg font-bold text-slate-800">
                评论 ({post.comments})
              </h3>

              <div className="mb-6 flex gap-3">
                <img
                  src="https://api.dicebear.com/9.x/avataaars/svg?seed=currentUser"
                  alt="当前用户"
                  className="h-10 w-10 rounded-full object-cover"
                />
                <div className="flex-1">
                  <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="写下你的评论..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 outline-none transition-all focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                    rows={3}
                  />
                  <div className="mt-2 flex justify-end">
                    <button
                      onClick={handleCommentSubmit}
                      disabled={!commentText.trim()}
                      className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
                        commentText.trim()
                          ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:from-indigo-600 hover:to-purple-600"
                          : "cursor-not-allowed bg-slate-200 text-slate-400"
                      }`}
                    >
                      发表评论
                      <Send size={14} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {post.commentsList?.map((comment) => (
                  <div key={comment.id} className="flex gap-3">
                    <img
                      src={
                        comment.author.avatar ||
                        `https://api.dicebear.com/9.x/avataaars/svg?seed=${comment.author.username}`
                      }
                      alt={comment.author.nickname || comment.author.username}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-800">
                          {comment.author.nickname || comment.author.username}
                        </h4>
                        <span className="text-xs text-slate-400">
                          {formatTime(comment.createdAt)}
                        </span>
                      </div>
                      <p className="mb-2 text-sm text-slate-600">
                        {comment.content}
                      </p>
                      <div className="flex items-center gap-4 text-xs">
                        <button className="flex items-center gap-1 text-slate-500 transition-colors hover:text-rose-500">
                          <ThumbsUp size={12} />
                          {comment.likes}
                        </button>
                        <button
                          onClick={() =>
                            setShowReply(
                              showReply === comment.id ? null : comment.id,
                            )
                          }
                          className="text-slate-500 transition-colors hover:text-indigo-500"
                        >
                          回复
                        </button>
                      </div>

                      {showReply === comment.id && (
                        <div className="mt-3 flex gap-3">
                          <img
                            src="https://api.dicebear.com/9.x/avataaars/svg?seed=currentUser"
                            alt="当前用户"
                            className="h-8 w-8 rounded-full object-cover"
                          />
                          <div className="flex-1">
                            <textarea
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder="写下你的回复..."
                              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-sm outline-none transition-all focus:border-indigo-500 focus:bg-white"
                              rows={2}
                            />
                            <div className="mt-2 flex justify-end">
                              <button
                                onClick={() => handleReplySubmit(comment.id)}
                                disabled={!replyText.trim()}
                                className={`flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold transition-all ${replyText.trim() ? "bg-indigo-500 text-white" : "cursor-not-allowed bg-slate-200 text-slate-400"}`}
                              >
                                回复
                                <Send size={12} />
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {comment.replies && comment.replies.length > 0 && (
                        <div className="mt-3 space-y-3 border-l-2 border-indigo-100 pl-4">
                          {comment.replies.map((reply) => (
                            <div key={reply.id} className="flex gap-3">
                              <img
                                src={
                                  reply.author.avatar ||
                                  `https://api.dicebear.com/9.x/avataaars/svg?seed=${reply.author.username}`
                                }
                                alt={
                                  reply.author.nickname || reply.author.username
                                }
                                className="h-8 w-8 rounded-full object-cover"
                              />
                              <div className="flex-1">
                                <div className="mb-1 flex items-center gap-2">
                                  <h4 className="text-sm font-bold text-slate-800">
                                    {reply.author.nickname ||
                                      reply.author.username}
                                  </h4>
                                  <span className="text-xs text-slate-400">
                                    {formatTime(reply.createdAt)}
                                  </span>
                                </div>
                                <p className="mb-2 text-sm text-slate-600">
                                  {reply.content}
                                </p>
                                <div className="flex items-center gap-4 text-xs">
                                  <button className="flex items-center gap-1 text-slate-500 hover:text-rose-500">
                                    <ThumbsUp size={12} />
                                    {reply.likes}
                                  </button>
                                  <button className="text-slate-500 hover:text-indigo-500">
                                    回复
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function CommunityPage() {
  const router = useRouter();
  const { requireAuth } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  // 从API获取帖子数据
  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `/api/community?category=${activeCategory}`,
          {
            credentials: "include",
          },
        );
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            setPosts(data.data);
          }
        }
      } catch (error) {
        console.error("获取帖子数据失败:", error);
        toast.error("获取帖子数据失败");
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, [activeCategory]);

  const filteredPosts = posts.filter((post) => {
    const matchesCategory =
      activeCategory === "all" || post.category === activeCategory;
    const matchesSearch =
      searchKeyword === "" ||
      post.title.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      post.content.toLowerCase().includes(searchKeyword.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const sortedPosts = [...filteredPosts].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    if (a.isFeatured && !b.isFeatured) return -1;
    if (!a.isFeatured && b.isFeatured) return 1;
    switch (sortBy) {
      case "latest":
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      case "popular":
        return b.views - a.views;
      case "hot":
        return b.likes - a.likes;
      case "comments":
        return b.comments - a.comments;
      default:
        return 0;
    }
  });

  const handleCreatePost = () => {
    requireAuth(() => {
      toast.info("创建帖子功能开发中");
    }, "请先登录后发布帖子");
  };

  return (
    <div className="flex min-h-screen flex-col bg-white font-sans">
      <Navbar variant="white" />

      <main className="flex-1 pt-[72px]">
        <div className="bg-gradient-to-r from-indigo-50 via-white to-purple-50 py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="flex-1">
                <div className="mb-3 inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-2 shadow-sm">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500">
                    <MessageCircle className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-lg font-black text-indigo-600">
                    互动社区
                  </span>
                </div>
                <p className="max-w-xl text-base text-slate-600">
                  加入我们的社区，与志同道合的朋友交流学习心得，分享知识经验，共同成长。
                </p>
              </div>
              <button
                onClick={handleCreatePost}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/30"
              >
                <Plus size={18} /> 发布帖子
              </button>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-1 items-center gap-3 overflow-x-auto pb-2 md:pb-0">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
                    activeCategory === cat.id
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/25"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  <cat.icon size={16} />
                  {cat.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-10 cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pl-4 pr-10 text-sm font-medium text-slate-700 outline-none transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="latest">最新发布</option>
                  <option value="popular">最多浏览</option>
                  <option value="hot">最受欢迎</option>
                  <option value="comments">评论最多</option>
                </select>
                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
              <div className="relative min-w-[200px] flex-1 md:flex-none">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="搜索话题、标签、用户..."
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 text-sm font-medium outline-none transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <button
                onClick={() => setShowMobileSidebar(true)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 md:hidden"
              >
                <Filter size={16} />
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-4">
            <div className="lg:col-span-3">
              <div className="mb-4 flex items-center justify-between">
                <div className="text-sm font-medium text-slate-500">
                  共 {sortedPosts.length} 个话题
                </div>
                <div className="text-xs text-slate-400">
                  {activeCategory !== "all" &&
                    `${categories.find((c) => c.id === activeCategory)?.label} 分类`}
                  {searchKeyword && ` · 搜索: ${searchKeyword}`}
                </div>
              </div>
              <div className="space-y-4">
                {sortedPosts.map((post) => (
                  <div
                    key={post.id}
                    onClick={() => setSelectedPost(post)}
                    className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/10"
                  >
                    {post.isPinned && (
                      <div className="absolute right-4 top-4 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1 text-xs font-bold text-white shadow-md">
                        置顶
                      </div>
                    )}
                    {post.isFeatured && (
                      <div className="absolute right-16 top-4 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 px-3 py-1 text-xs font-bold text-white shadow-md">
                        精选
                      </div>
                    )}
                    {post.isHot && (
                      <div className="absolute right-28 top-4 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-3 py-1 text-xs font-bold text-white shadow-md">
                        热门
                      </div>
                    )}
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <img
                          src={
                            post.author.avatar ||
                            `https://api.dicebear.com/9.x/avataaars/svg?seed=${post.author.username}`
                          }
                          alt={post.author.nickname || post.author.username}
                          className="h-12 w-12 rounded-full border-2 border-indigo-100 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="truncate text-base font-bold text-slate-800">
                              {post.author.nickname || post.author.username}
                            </h4>
                            <span className="text-xs text-slate-400">
                              {formatTime(post.createdAt)}
                            </span>
                            {post.readTime && (
                              <span className="flex items-center gap-1 text-xs text-slate-400">
                                <Clock size={12} /> {post.readTime} 分钟
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-600">
                              {
                                categories.find((c) => c.id === post.category)
                                  ?.label
                              }
                            </span>
                            {post.tags.map((tag, index) => (
                              <span
                                key={index}
                                className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500"
                              >
                                <Tag size={10} />
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <button className="text-slate-400 transition-colors hover:text-slate-600">
                        <MoreHorizontal size={18} />
                      </button>
                    </div>

                    <h3 className="mt-4 line-clamp-2 text-lg font-black text-slate-800 transition-colors group-hover:text-indigo-600">
                      {post.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                      {post.content}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
                      <div className="flex flex-wrap items-center gap-6">
                        <span
                          className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${post.isLiked ? "text-rose-500" : "text-slate-500 hover:text-rose-500"}`}
                        >
                          <Heart
                            size={16}
                            className={post.isLiked ? "fill-rose-500" : ""}
                          />
                          {post.likes}
                        </span>
                        <span className="flex items-center gap-1.5 text-sm text-slate-500 transition-colors hover:text-indigo-500">
                          <MessageCircle size={16} />
                          {post.comments}
                        </span>
                        {post.shares && (
                          <span className="flex items-center gap-1.5 text-sm text-slate-500 transition-colors hover:text-amber-500">
                            <Share2 size={16} />
                            {post.shares}
                          </span>
                        )}
                        <span
                          className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${post.isBookmarked ? "text-amber-500" : "text-slate-500 hover:text-amber-500"}`}
                        >
                          <Bookmark
                            size={16}
                            className={
                              post.isBookmarked ? "fill-amber-500" : ""
                            }
                          />
                          {post.bookmarks}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <Eye size={14} />
                        {post.views} 浏览
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex justify-center">
                <div className="flex items-center gap-2">
                  <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-600 transition-all hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600">
                    <ChevronDown size={14} className="rotate-90" />
                  </button>
                  <button className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-md shadow-indigo-500/25">
                    1
                  </button>
                  <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-600 transition-all hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600">
                    2
                  </button>
                  <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-600 transition-all hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600">
                    3
                  </button>
                  <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-600 transition-all hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600">
                    <ChevronDown size={14} className="-rotate-90" />
                  </button>
                </div>
              </div>
            </div>

            <div className="hidden space-y-6 lg:block">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-base font-bold text-slate-800">
                  社区数据
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-gradient-to-br from-indigo-50 to-indigo-100/50 p-3">
                    <div className="text-xl font-black text-indigo-600">
                      {communityStats.totalPosts.toLocaleString()}
                    </div>
                    <div className="text-xs font-medium text-indigo-400">
                      总帖子
                    </div>
                  </div>
                  <div className="rounded-xl bg-gradient-to-br from-purple-50 to-purple-100/50 p-3">
                    <div className="text-xl font-black text-purple-600">
                      {communityStats.totalMembers.toLocaleString()}
                    </div>
                    <div className="text-xs font-medium text-purple-400">
                      总成员
                    </div>
                  </div>
                  <div className="rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 p-3">
                    <div className="text-xl font-black text-amber-600">
                      {communityStats.totalComments.toLocaleString()}
                    </div>
                    <div className="text-xs font-medium text-amber-400">
                      总评论
                    </div>
                  </div>
                  <div className="rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 p-3">
                    <div className="text-xl font-black text-emerald-600">
                      {communityStats.activeToday}
                    </div>
                    <div className="text-xs font-medium text-emerald-400">
                      今日活跃
                    </div>
                  </div>
                  <div className="rounded-xl bg-gradient-to-br from-rose-50 to-rose-100/50 p-3">
                    <div className="text-xl font-black text-rose-600">
                      {communityStats.activeThisWeek}
                    </div>
                    <div className="text-xs font-medium text-rose-400">
                      本周活跃
                    </div>
                  </div>
                  <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 p-3">
                    <div className="text-xl font-black text-blue-600">
                      {communityStats.totalShares.toLocaleString()}
                    </div>
                    <div className="text-xs font-medium text-blue-400">
                      总分享
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-base font-bold text-slate-800">
                  热门标签
                </h3>
                <div className="flex flex-wrap gap-2">
                  {hotTags.map((tag, index) => (
                    <button
                      key={index}
                      className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all"
                      style={{ background: tag.color, color: "white" }}
                    >
                      <Tag size={10} />
                      {tag.name}
                      <span className="text-white/80">({tag.count})</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-base font-bold text-slate-800">
                  推荐关注
                </h3>
                <div className="space-y-4">
                  {recommendedUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            user.avatar ||
                            `https://api.dicebear.com/9.x/avataaars/svg?seed=${user.username}`
                          }
                          alt={user.nickname || user.username}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                        <div className="min-w-0">
                          <h4 className="truncate text-sm font-bold text-slate-800">
                            {user.nickname || user.username}
                          </h4>
                          <div className="text-xs text-slate-500">
                            {user.followers} 粉丝 · {user.posts} 帖子
                          </div>
                          <div className="text-xs text-slate-400">
                            加入于 {formatDate(user.joinDate)}
                          </div>
                        </div>
                      </div>
                      <button
                        className={`rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                          user.isFollowed
                            ? "bg-slate-100 text-slate-500"
                            : "bg-gradient-to-r from-indigo-500 to-purple-500 text-white"
                        }`}
                      >
                        {user.isFollowed ? "已关注" : "关注"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-base font-bold text-slate-800">
                  活跃话题
                </h3>
                <div className="space-y-3">
                  {activeTopics.map((topic, index) => (
                    <div key={topic.id} className="flex items-center gap-3">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 text-xs font-bold text-white">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h4 className="line-clamp-1 text-sm font-bold text-slate-800">
                          {topic.title}
                        </h4>
                        <div className="text-xs text-slate-500">
                          {topic.participants} 人 · {topic.comments} 评论 ·{" "}
                          {topic.lastActive}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-base font-bold text-slate-800">
                  社区公告
                </h3>
                <div className="space-y-3">
                  {communityAnnouncements.map((announcement) => (
                    <div
                      key={announcement.id}
                      className={`border-l-2 ${announcement.isPinned ? "border-rose-500" : "border-indigo-200"} pl-3`}
                    >
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-800">
                          {announcement.title}
                        </h4>
                        {announcement.isPinned && (
                          <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-bold text-rose-500">
                            置顶
                          </span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                        {announcement.content}
                      </p>
                      <div className="mt-1 text-xs text-slate-400">
                        {formatTime(announcement.createdAt)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-base font-bold text-slate-800">
                  最近活动
                </h3>
                <div className="space-y-3">
                  {recentActivities.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3">
                      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                        <RefreshCw size={14} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-sm text-slate-600">
                          <span className="font-bold text-slate-800">
                            {activity.user}
                          </span>{" "}
                          {activity.action}
                          <span className="text-indigo-600">
                            {" "}
                            {activity.target}
                          </span>
                        </p>
                        <div className="mt-1 text-xs text-slate-400">
                          {activity.time}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-base font-bold text-slate-800">
                  即将举行的活动
                </h3>
                <div className="space-y-3">
                  {upcomingEvents.map((event) => (
                    <div key={event.id} className="flex items-start gap-3">
                      <div className="flex h-10 w-10 flex-shrink-0 flex-col items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                        <Calendar size={14} />
                        <span className="text-[10px] font-bold">
                          {event.date.split("-")[2]}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="line-clamp-1 text-sm font-bold text-slate-800">
                          {event.title}
                        </h4>
                        <div className="mt-1 text-xs text-slate-500">
                          {event.date} · {event.time}
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-xs">
                          <Users size={12} className="text-slate-400" />
                          <span className="text-slate-500">
                            {event.participants} 人参加
                          </span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-500">
                            {event.type}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {selectedPost && (
        <PostDetailModal
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
        />
      )}

      {showMobileSidebar && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setShowMobileSidebar(false)}
          />
          <div className="fixed bottom-0 right-0 top-0 w-80 transform bg-white shadow-2xl transition-transform">
            <div className="flex items-center justify-between border-b border-slate-200 p-4">
              <h3 className="text-lg font-bold text-slate-800">社区信息</h3>
              <button
                onClick={() => setShowMobileSidebar(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500"
              >
                <X size={16} />
              </button>
            </div>
            <div className="space-y-4 overflow-y-auto p-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 text-sm font-bold text-slate-800">
                  热门标签
                </h4>
                <div className="flex flex-wrap gap-2">
                  {hotTags.slice(0, 6).map((tag, index) => (
                    <button
                      key={index}
                      className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600"
                    >
                      <Tag size={10} />
                      {tag.name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 text-sm font-bold text-slate-800">
                  推荐关注
                </h4>
                <div className="space-y-3">
                  {recommendedUsers.slice(0, 2).map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <img
                          src={
                            user.avatar ||
                            `https://api.dicebear.com/9.x/avataaars/svg?seed=${user.username}`
                          }
                          alt={user.nickname || user.username}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                        <div className="min-w-0">
                          <h5 className="truncate text-xs font-bold text-slate-800">
                            {user.nickname || user.username}
                          </h5>
                          <div className="text-[10px] text-slate-500">
                            {user.followers} 粉丝
                          </div>
                        </div>
                      </div>
                      <button
                        className={`rounded-full px-2 py-1 text-[10px] font-bold ${user.isFollowed ? "bg-slate-100 text-slate-500" : "bg-indigo-500 text-white"}`}
                      >
                        {user.isFollowed ? "已关注" : "关注"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 text-sm font-bold text-slate-800">
                  社区数据
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-indigo-50 p-2">
                    <div className="text-sm font-bold text-indigo-600">
                      {communityStats.totalPosts.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-indigo-400">总帖子</div>
                  </div>
                  <div className="rounded-lg bg-purple-50 p-2">
                    <div className="text-sm font-bold text-purple-600">
                      {communityStats.totalMembers.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-purple-400">总成员</div>
                  </div>
                  <div className="rounded-lg bg-amber-50 p-2">
                    <div className="text-sm font-bold text-amber-600">
                      {communityStats.totalComments.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-amber-400">总评论</div>
                  </div>
                  <div className="rounded-lg bg-emerald-50 p-2">
                    <div className="text-sm font-bold text-emerald-600">
                      {communityStats.activeToday}
                    </div>
                    <div className="text-[10px] text-emerald-400">今日活跃</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
