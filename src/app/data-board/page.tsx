"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import {
  Wallet,
  Eye,
  Download,
  Users,
  TrendingUp,
  TrendingDown,
  Calendar,
  MoreHorizontal,
  FileText,
  Activity,
  Sparkles,
  Search,
  FileQuestion,
  UploadCloud,
  LayoutDashboard,
  Package,
  Settings,
  LogOut,
  ThumbsUp,
  Heart,
  MessageSquare,
  PieChart,
  ArrowRight,
  Share2,
  BookOpen,
  Award,
  Gift,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { getUserProfile } from "@/actions/profile";

// 定义用户类型
type UserType = {
  username: string;
  role: "user" | "creator" | "admin" | "super_admin";
  token: string;
  id: string;
  avatarColor?: string;
  avatar?: string;
  nickname?: string;
  balance?: string;
};

// ==========================================
// 📊 动态状态数据类型定义
// ==========================================
type StatItem = {
  title: string;
  value: string;
  percent: string;
  isUp: boolean;
  icon: any;
  color: string;
  bg: string;
};
type InteractionItem = {
  label: string;
  value: string;
  icon: any;
  color: string;
  bg: string;
};
type ChartItem = { day: string; value: number; label: string };
type ResourceItem = { id: number; name: string; reads: string; likes: string };
type FeedItem = {
  id: string;
  user: string;
  avatar: string;
  action: string;
  resource: string;
  time: string;
  highlight: string;
  isGain: boolean;
};

export default function DataDashboard() {
  const router = useRouter();
  const pathname = usePathname();
  const [timeRange, setTimeRange] = useState("7days");
  const [user, setUser] = useState<UserType | null>(null);

  // 数据加载状态
  const [isLoading, setIsLoading] = useState(true);

  // 动态数据状态
  const [statsData, setStatsData] = useState<StatItem[]>([]);
  const [interactionData, setInteractionData] = useState<InteractionItem[]>([]);
  const [chartData, setChartData] = useState<ChartItem[]>([]);
  const [hotResources, setHotResources] = useState<ResourceItem[]>([]);
  const [feedData, setFeedData] = useState<FeedItem[]>([]);

  useEffect(() => {
    // 从数据库获取最新用户信息
    const fetchUserData = async () => {
      const userRes = await getUserProfile();
      if (userRes.success && userRes.data) {
        setUser({
          username: userRes.data.nickname || "知阁用户",
          nickname: userRes.data.nickname || "知阁用户",
          role: userRes.data.role || "user",
          token: "mock",
          id: userRes.data.userId,
          avatar: userRes.data.avatar,
          balance: "2,350.00",
        });
      } else {
        // 演示用模拟用户
        setUser({
          username: "zhige_creator",
          nickname: "知阁引路人",
          role: "creator",
          token: "mock",
          id: "1",
          balance: "2,350.00",
        });
      }
    };
    
    fetchUserData();

    // 模拟从数据库获取数据
    fetchDashboardData();
  }, [timeRange]); // 当 timeRange 改变时重新获取数据

  const fetchDashboardData = async () => {
    setIsLoading(true);
    // 模拟网络延迟
    await new Promise((resolve) => setTimeout(resolve, 800));

    // 根据 timeRange 模拟不同的数据返回 (此处应替换为真实 API 调用)
    const multiplier =
      timeRange === "今日"
        ? 0.2
        : timeRange === "本周"
          ? 1
          : timeRange === "本月"
            ? 4
            : 10;

    setStatsData([
      {
        title: "累计分享知识 (篇)",
        value: Math.floor(156 * multiplier).toString(),
        percent: "+12",
        isUp: true,
        icon: BookOpen,
        color: "text-indigo-500",
        bg: "bg-indigo-50",
      },
      {
        title: "帮助过的人数",
        value: Math.floor(84392 * multiplier).toLocaleString(),
        percent: "+2.4k",
        isUp: true,
        icon: Users,
        color: "text-blue-500",
        bg: "bg-blue-50",
      },
      {
        title: "获得社区认可",
        value: Math.floor(32051 * multiplier).toLocaleString(),
        percent: "点赞/收藏",
        isUp: true,
        icon: Heart,
        color: "text-rose-500",
        bg: "bg-rose-50",
      },
      {
        title: "激励收益 (元)",
        value: (1204.5 * multiplier).toFixed(2),
        percent: "仅占20%",
        isUp: true,
        icon: Gift,
        color: "text-amber-500",
        bg: "bg-amber-50",
      },
    ]);

    setInteractionData([
      {
        label: "开源文档被引用",
        value: `${Math.floor(1205 * multiplier)} 次`,
        icon: Share2,
        color: "text-emerald-500",
        bg: "bg-emerald-50",
      },
      {
        label: "解答新手提问",
        value: `${Math.floor(302 * multiplier)} 次`,
        icon: MessageSquare,
        color: "text-sky-500",
        bg: "bg-sky-50",
      },
      {
        label: "获得优秀创作者徽章",
        value: `${Math.floor(12 * (multiplier > 1 ? 1 : multiplier))} 枚`,
        icon: Award,
        color: "text-purple-500",
        bg: "bg-purple-50",
      },
    ]);

    // 模拟图表数据波动
    const baseChart = [
      { day: "周一", value: 45, label: "分享 4 篇" },
      { day: "周二", value: 60, label: "分享 6 篇" },
      { day: "周三", value: 35, label: "分享 3 篇" },
      { day: "周四", value: 85, label: "分享 8 篇" },
      { day: "周五", value: 70, label: "分享 7 篇" },
      { day: "周六", value: 95, label: "分享 9 篇" },
      { day: "周日", value: 110, label: "分享 11 篇" },
    ];
    setChartData(
      baseChart.map((item) => ({
        ...item,
        value: item.value * (Math.random() * 0.5 + 0.5),
      })),
    );

    setHotResources([
      {
        id: 1,
        name: "2026年全栈开发进阶指南.pdf",
        reads: "12.8k 阅读",
        likes: "2,305 赞",
      },
      {
        id: 2,
        name: "开源项目：如何优雅地写 README",
        reads: "8.6k 阅读",
        likes: "1,864 赞",
      },
      {
        id: 3,
        name: "自媒体避坑指南（免费分享）",
        reads: "6.7k 阅读",
        likes: "975 赞",
      },
      {
        id: 4,
        name: "知阁前端架构设计思路.md",
        reads: "5.4k 阅读",
        likes: "854 赞",
      },
    ]);

    setFeedData([
      {
        id: "ACT-001",
        user: "新晋开发者",
        avatar: "bg-blue-500",
        action: "收藏了您的开源指南",
        resource: "开源项目：如何优雅地写 README",
        time: "10分钟前",
        highlight: "❤️ 感谢",
        isGain: true,
      },
      {
        id: "ACT-002",
        user: "设计小白",
        avatar: "bg-emerald-500",
        action: "在评论区向您提问",
        resource: "2026年全栈开发进阶指南",
        time: "半小时前",
        highlight: "💬 待回复",
        isGain: true,
      },
      {
        id: "ACT-003",
        user: "系统通知",
        avatar: "bg-slate-800",
        action: "发放本周知识激励",
        resource: "社区扶持计划",
        time: "2小时前",
        highlight: "¥ 50.00",
        isGain: false,
      },
      {
        id: "ACT-004",
        user: "老铁666",
        avatar: "bg-purple-500",
        action: "分享了您的文章",
        resource: "知阁前端架构设计思路",
        time: "5小时前",
        highlight: "🔗 扩列",
        isGain: true,
      },
    ]);

    setIsLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("zhige_user");
    localStorage.removeItem("zhige_token");
    setUser(null);
    toast.info("已退出登录");
    router.push("/");
  };

  const handleAuthCheck = (
    action: () => void,
    unauthorizedMsg: string = "请先登录",
  ) => {
    if (!user) {
      toast.error(unauthorizedMsg);
      router.push("/");
      return;
    }
    action();
  };

  return (
    <div className="relative min-h-screen bg-[#F8FAFC] pb-24 font-sans text-slate-800 selection:bg-indigo-500 selection:text-white">
      {/* ================= 沉浸式全局大背景 (差异化深空色调) ================= */}
      <div className="absolute left-0 top-0 z-0 h-[500px] w-full overflow-hidden rounded-b-[3rem] bg-gradient-to-br from-slate-900 via-indigo-900 to-purple-900 shadow-lg">
        <div className="absolute right-0 top-0 -mr-20 -mt-20 h-96 w-96 rounded-full bg-blue-500/10 blur-[100px]"></div>
        <div className="absolute bottom-0 left-10 h-64 w-64 rounded-full bg-purple-500/20 blur-[80px]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay"></div>
      </div>

      {/* ================= 1. 顶部导航栏 (🔥🔥🔥 修复为 sticky 固定吸顶) ================= */}
      <nav className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-md transition-all duration-300">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-10">
            {/* Logo修复：确保路径为绝对路径 */}
            <div
              className="flex cursor-pointer items-center gap-2 text-2xl font-black tracking-tight"
              onClick={() => router.push("/")}
            >
              <img
                src="icons/zhige.png"
                alt="知阁 Logo"
                className="h-8 w-8 rounded-lg bg-white object-cover shadow-sm"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
              <span className="text-slate-900">知阁 ZhiGe</span>
            </div>

            <div className="hidden items-center gap-8 text-[15px] md:flex">
              {[
                { name: "首页", path: "/" },
                { name: "数据仪表", path: "/data-board" },
                { name: "文件市场", path: "/market" },
                { name: "社区互动", path: "/community" },
                { name: "版块广场", path: "/forums" },
                { name: "充值中心", path: "/recharge" },
              ].map((item) => {
                const isActive =
                  pathname === item.path ||
                  (item.path !== "/" && pathname.startsWith(item.path));
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`relative py-2 font-bold transition-colors ${
                      isActive
                        ? "text-indigo-600"
                        : "text-slate-500 hover:text-indigo-600"
                    }`}
                  >
                    {item.name}
                    {/* 统一的品牌色悬浮短下划线 */}
                    {isActive && (
                      <span className="absolute -bottom-1 left-1/2 h-1 w-4 -translate-x-1/2 rounded-full bg-indigo-600 shadow-[0_2px_4px_rgba(79,70,229,0.3)]"></span>
                    )}
                  </Link>
                );
              })}
              <Link
                href="/vip"
                className="flex items-center gap-1 py-2 font-bold text-amber-500 transition-colors hover:text-amber-600"
              >
                <Sparkles size={14} /> 会员
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => handleAuthCheck(() => {}, "登录后才能发布需求")}
              className="hidden items-center gap-1 rounded-full border border-orange-200 px-3 py-1.5 text-xs font-bold text-orange-600 transition-all hover:bg-orange-50 md:flex"
            >
              <FileQuestion size={14} /> 发布需求
            </button>
            <button
              onClick={() => handleAuthCheck(() => {}, "登录后才能上传资源")}
              className="flex h-9 items-center gap-2 rounded-full bg-indigo-600 px-5 text-xs font-bold text-white shadow-md transition-all hover:bg-indigo-700 hover:shadow-lg active:scale-95"
            >
              <UploadCloud size={14} /> 共享知识
            </button>

            {user ? (
              <div className="ml-2 flex animate-fade-in items-center gap-4">
                {(user.role === "admin" ||
                  user.role === "creator" ||
                  user.role === "super_admin") && (
                  <button
                    onClick={() => router.push("/dashboard")}
                    className="flex items-center gap-1 text-xs font-bold text-slate-600 transition-colors hover:text-indigo-600"
                  >
                    <LayoutDashboard size={14} />
                    {user.role === "admin" || user.role === "super_admin"
                      ? "管理后台"
                      : "创作中心"}
                  </button>
                )}

                <div className="group relative py-2">
                  <div className="flex cursor-pointer items-center gap-2">
                    {user.avatar ? (
                      <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-slate-200 shadow-sm transition-all group-hover:border-indigo-300">
                        <img
                          src={user.avatar}
                          alt="用户头像"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div
                        className={`h-9 w-9 ${user.avatarColor || "bg-indigo-600"} flex items-center justify-center rounded-full border border-slate-200 text-xs font-bold text-white shadow-sm transition-all group-hover:border-indigo-300`}
                      >
                        {(user.nickname || "未设置").charAt(0)}
                      </div>
                    )}
                  </div>

                  <div className="absolute right-0 top-full z-50 hidden w-40 animate-fade-in pt-1 group-hover:block">
                    <div className="rounded-xl border border-slate-100 bg-white p-1 shadow-xl">
                      <div className="mb-1 flex items-center gap-1 truncate border-b border-slate-50 px-3 py-2 text-xs text-slate-400">
                        {user.nickname || "未设置"}
                        {(user.role === "admin" ||
                          user.role === "super_admin") && (
                          <span className="font-bold text-amber-500">👑</span>
                        )}
                      </div>
                      <button
                        onClick={() => router.push("/demo/assets")}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        <Package size={14} className="text-indigo-500" />{" "}
                        我的资产
                      </button>
                      <button
                        onClick={() => router.push("/dashboard/settings")}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        <Settings size={14} className="text-slate-400" />{" "}
                        个人设置
                      </button>
                      <div className="my-1 h-px bg-slate-100"></div>
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-bold text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                      >
                        <LogOut size={14} /> 退出登录
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => router.push("/auth/login")}
                className="ml-2 text-sm font-bold text-slate-600 transition-colors hover:text-indigo-600"
              >
                登录
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* ================= 2. C端沉浸式 知识使者 Hero 视窗 ================= */}
      <div className="animate-fade-in-up relative z-10 mx-auto mb-16 mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/20 px-3 py-1.5 text-xs font-bold text-indigo-50 shadow-sm backdrop-blur-md">
              <span className="h-2 w-2 animate-pulse rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.8)]"></span>
              您的知识正在全网发光发热
            </div>
            <h1 className="mb-3 text-3xl font-black tracking-tight text-white drop-shadow-md md:text-5xl">
              致敬，知识的引路人 👋
            </h1>
            <p className="max-w-xl text-base font-medium leading-relaxed text-slate-300 drop-shadow">
              您无私分享的笔记和经验，已累计帮助了{" "}
              <span className="mx-1 rounded-md border border-white/10 bg-white/10 px-2 py-0.5 text-lg font-black text-white">
                {isLoading ? "..." : "84,392"}
              </span>{" "}
              位同行。赠人玫瑰，手有余香，知阁记录您的每一次发光。
            </p>
          </div>

          {/* 核心激励小卡片 (弱化金钱，强调奖励) */}
          <div className="group min-w-[260px] cursor-default rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl backdrop-blur-xl transition-all hover:bg-white/10">
            <div className="mb-1 flex items-center justify-between text-slate-300">
              <span className="text-sm font-bold">本月知识激励金</span>
              <Gift
                size={16}
                className="text-amber-400 transition-transform group-hover:scale-110"
              />
            </div>
            <div className="mb-4 text-3xl font-black tracking-tighter text-white drop-shadow-sm">
              <span className="mr-1 text-lg opacity-60">¥</span>
              {user?.balance || "0.00"}
            </div>
            <div className="flex gap-2">
              <button className="flex-1 rounded-xl bg-indigo-500 py-2 text-xs font-bold text-white shadow-sm transition-transform hover:bg-indigo-600 active:scale-95">
                提现激励
              </button>
              <button className="flex-1 rounded-xl border border-white/20 bg-transparent py-2 text-xs font-bold text-slate-200 transition-all hover:bg-white/10 hover:text-white active:scale-95">
                转为公益积分
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ================= 3. 数据维度流 ================= */}
      <div
        className="animate-fade-in-up relative z-10 mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8"
        style={{ animationDelay: "0.1s" }}
      >
        {/* 数据筛选器 (玻璃态) */}
        <div className="flex flex-col justify-between gap-4 rounded-[1.5rem] border border-slate-100 bg-white/90 p-4 shadow-sm backdrop-blur-xl sm:flex-row sm:items-center">
          <h3 className="flex items-center gap-2 text-lg font-black text-slate-800">
            <Activity size={20} className="text-indigo-500" />
            您的知识足迹
          </h3>
          <div className="flex items-center rounded-xl bg-slate-100/80 p-1">
            {["今日", "本周", "本月", "全部"].map((t) => (
              <button
                key={t}
                onClick={() => setTimeRange(t)}
                className={`rounded-lg px-5 py-1.5 text-xs font-bold transition-all ${timeRange === t ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* 核心四个指标 (C端大圆角风格，重分享，轻变现) */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading ? (
            <div className="col-span-full flex justify-center py-10">
              <Loader2 className="animate-spin text-indigo-500" size={32} />
            </div>
          ) : (
            statsData.map((stat, idx) => (
              <div
                key={idx}
                className="group cursor-default rounded-[1.5rem] border border-slate-100 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-6 flex items-start justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:rotate-3 group-hover:scale-110 ${stat.bg} ${stat.color}`}
                  >
                    <stat.icon size={24} strokeWidth={2.5} />
                  </div>
                  <div
                    className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${stat.isUp ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"}`}
                  >
                    {stat.isUp ? (
                      <TrendingUp size={12} />
                    ) : (
                      <TrendingDown size={12} />
                    )}
                    {stat.percent}
                  </div>
                </div>
                <p className="mb-1 text-sm font-bold text-slate-500">
                  {stat.title}
                </p>
                <h3 className="text-3xl font-black tracking-tight text-slate-800">
                  {stat.value}
                </h3>
              </div>
            ))
          )}
        </div>

        {/* 中间层：图表 + 多维互动数据 */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* 活跃趋势 (分享频率柱状图) */}
          <div className="flex flex-col rounded-[1.5rem] border border-slate-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md lg:col-span-2">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-slate-800">
                  创作分享趋势
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  保持分享频率，让知识流动起来
                </p>
              </div>
              <button className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600">
                <MoreHorizontal size={18} />
              </button>
            </div>

            <div className="mt-auto flex h-64 flex-1 items-end justify-between gap-2 pt-4">
              {isLoading ? (
                <div className="flex h-full w-full items-center justify-center text-slate-400">
                  <Loader2 className="animate-spin" size={24} />
                </div>
              ) : (
                chartData.map((item, idx) => (
                  <div
                    key={idx}
                    className="group flex w-full cursor-pointer flex-col items-center gap-3"
                  >
                    {/* 悬浮气泡 */}
                    <div className="mb-1 -translate-y-2 whitespace-nowrap rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white opacity-0 shadow-lg transition-all group-hover:translate-y-0 group-hover:opacity-100">
                      {item.label}
                    </div>
                    {/* 柱子 (改为代表生机与分享的青蓝色调) */}
                    <div className="relative flex h-[200px] w-full max-w-[40px] items-end overflow-hidden rounded-full bg-slate-50 shadow-inner">
                      <div
                        className="w-full rounded-full bg-gradient-to-t from-cyan-400 to-blue-500 opacity-80 transition-all duration-1000 ease-out group-hover:opacity-100 group-hover:shadow-[0_0_15px_rgba(56,189,248,0.5)]"
                        style={{ height: `${item.value}%` }}
                      ></div>
                    </div>
                    <span className="text-xs font-bold text-slate-400 transition-colors group-hover:text-blue-500">
                      {item.day}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 右侧：互动衍生 & 资产结构 */}
          <div className="space-y-6">
            {/* 社区反馈 (荣誉墙概念) */}
            <div className="rounded-[1.5rem] border border-slate-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
              <h3 className="mb-5 text-base font-black text-slate-800">
                您的社区贡献
              </h3>
              <div className="space-y-3">
                {isLoading ? (
                  <div className="py-4 text-center text-slate-400">
                    <Loader2 className="inline animate-spin" size={18} />
                  </div>
                ) : (
                  interactionData.map((item, idx) => (
                    <div
                      key={idx}
                      className="group flex cursor-pointer items-center justify-between rounded-xl border border-transparent bg-slate-50/50 p-3 transition-colors hover:border-slate-200 hover:bg-slate-100"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl transition-transform group-hover:scale-110 ${item.bg} ${item.color}`}
                        >
                          <item.icon size={18} />
                        </div>
                        <span className="text-sm font-bold text-slate-700">
                          {item.label}
                        </span>
                      </div>
                      <span className="font-black text-slate-800">
                        {item.value}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 知识结构分布 */}
            <div className="rounded-[1.5rem] border border-slate-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-base font-black text-slate-800">
                  分享类型占比
                </h3>
                <PieChart size={18} className="text-slate-400" />
              </div>
              <div className="mb-4 flex h-5 w-full gap-0.5 overflow-hidden rounded-full border border-slate-100 bg-slate-50 p-0.5 shadow-inner">
                <div
                  className="w-[55%] cursor-pointer rounded-l-full bg-blue-500 transition-opacity hover:opacity-80"
                  title="技术文档 55%"
                ></div>
                <div
                  className="w-[30%] cursor-pointer bg-cyan-400 transition-opacity hover:opacity-80"
                  title="开源项目 30%"
                ></div>
                <div
                  className="w-[15%] cursor-pointer rounded-r-full bg-indigo-400 transition-opacity hover:opacity-80"
                  title="经验杂谈 15%"
                ></div>
              </div>
              <div className="flex justify-between px-1 text-[11px] font-bold text-slate-500">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                  技术文档
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-cyan-400"></span>
                  开源项目
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-indigo-400"></span>
                  经验杂谈
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* --- 4. 底部网格：高赞排行 & 社区动态流水 --- */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* 左侧1/3：高赞榜单 (取代热销榜) */}
          <div className="flex flex-col rounded-[1.5rem] border border-slate-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-base font-black text-slate-800">
                <Heart size={18} className="fill-rose-500 text-rose-500" />
                最受同行喜爱
              </h3>
            </div>
            <div className="flex-1 space-y-4">
              {isLoading ? (
                <div className="py-10 text-center text-slate-400">
                  <Loader2 className="inline animate-spin" size={24} />
                </div>
              ) : (
                hotResources.map((res, idx) => (
                  <div
                    key={res.id}
                    className="group flex cursor-pointer items-center gap-3 rounded-xl p-2 transition-colors hover:bg-rose-50/50"
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-black ${
                        idx === 0
                          ? "bg-rose-100 text-rose-600"
                          : idx === 1
                            ? "bg-orange-100 text-orange-600"
                            : idx === 2
                              ? "bg-amber-100 text-amber-600"
                              : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-sm font-bold text-slate-700 transition-colors group-hover:text-rose-600">
                        {res.name}
                      </h4>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span className="rounded bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-400">
                          {res.reads}
                        </span>
                        <span className="text-[11px] font-bold text-rose-500">
                          {res.likes}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            <button className="mt-6 w-full rounded-xl border border-rose-100 bg-rose-50 py-2.5 text-sm font-bold text-rose-600 transition-all hover:bg-rose-500 hover:text-white">
              查看我的全部足迹
            </button>
          </div>

          {/* 右侧2/3：社区动态流水 (偏重通知与互动，淡化金钱) */}
          <div className="flex flex-col overflow-hidden rounded-[1.5rem] border border-slate-100 bg-white shadow-sm transition-shadow hover:shadow-md lg:col-span-2">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100/80 p-6 sm:flex-row sm:items-center">
              <h3 className="text-base font-black text-slate-800">
                最新社区动态
              </h3>
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={14}
                />
                <input
                  type="text"
                  placeholder="搜索提问、收藏或评论..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-4 text-sm font-medium outline-none transition-all focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 sm:w-64"
                />
              </div>
            </div>

            <div className="custom-scrollbar flex-1 overflow-y-auto p-3">
              {isLoading ? (
                <div className="flex flex-col items-center gap-2 py-20 text-center text-slate-400">
                  <Loader2 className="animate-spin" size={32} />
                  <span className="text-sm font-medium">获取动态中...</span>
                </div>
              ) : (
                feedData.map((feed) => (
                  <div
                    key={feed.id}
                    className="group flex cursor-pointer flex-col justify-between gap-4 rounded-2xl border border-transparent p-4 transition-colors hover:border-slate-100 hover:bg-slate-50 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-white text-lg font-black text-white shadow-sm transition-transform group-hover:scale-105 ${feed.avatar}`}
                      >
                        {feed.user.charAt(0)}
                      </div>
                      <div>
                        <div className="mb-1 flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-800 transition-colors group-hover:text-indigo-600">
                            {feed.user}
                          </span>
                          <span className="text-xs text-slate-500">
                            {feed.action}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                          <FileText size={12} className="text-slate-400" />{" "}
                          {feed.resource}
                        </div>
                      </div>
                    </div>

                    <div className="ml-16 flex items-center justify-between gap-2 sm:ml-0 sm:flex-col sm:items-end sm:gap-1">
                      <span
                        className={`rounded-lg px-2.5 py-1 text-xs font-black tracking-tight ${feed.isGain && feed.highlight.includes("¥") ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"}`}
                      >
                        {feed.highlight}
                      </span>
                      <span className="text-xs font-medium text-slate-400">
                        {feed.time}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-slate-100 bg-slate-50/50 p-4 text-center">
              <button className="flex w-full items-center justify-center gap-1 text-sm font-bold text-indigo-600 transition-colors hover:text-indigo-800">
                进入消息中心查看全部通知 <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
