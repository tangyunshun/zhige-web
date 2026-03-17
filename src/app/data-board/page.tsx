"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { getLocalDateParts } from "@/lib/utils";
import {
  Wallet,
  Eye,
  Download,
  Users,
  TrendingUp,
  TrendingDown,
  MoreHorizontal,
  FileText,
  Activity,
  Sparkles,
  Search,
  UploadCloud,
  LayoutDashboard,
  Settings,
  LogOut,
  Heart,
  MessageSquare,
  PieChart,
  ArrowRight,
  Share2,
  BookOpen,
  Award,
  Gift,
  Loader2,
  Bot,
  Scissors,
  Target,
  ChevronRight,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { getUserProfile } from "@/actions/profile";

interface DateRange {
  startDate: string;
  endDate: string;
}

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
type ChartItem = { day: string; value: number; label: string };
type ResourceItem = {
  id: number;
  name: string;
  clips: string;
  income: string;
  isPremium: boolean;
};
type FeedItem = {
  id: string;
  user: string;
  avatar: string;
  action: string;
  resource: string;
  time: string;
  highlight: string;
  isGain: boolean;
  type: "social" | "system" | "money";
};

export default function DataDashboard() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 独立的日期筛选状态
  const { year: localYear, month: localMonth } = getLocalDateParts();
  const [selectedYear, setSelectedYear] = useState(localYear);
  const [selectedMonth, setSelectedMonth] = useState(localMonth);
  const [isCustomDateRange, setIsCustomDateRange] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30))
      .toISOString()
      .split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
  });
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [exportTrigger, setExportTrigger] = useState(0);

  // 数据状态
  const [statsData, setStatsData] = useState<StatItem[]>([]);
  const [chartData, setChartData] = useState<ChartItem[]>([]);
  const [hotResources, setHotResources] = useState<ResourceItem[]>([]);
  const [feedData, setFeedData] = useState<FeedItem[]>([]);

  const triggerRefresh = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const triggerExport = () => {
    setExportTrigger((prev) => prev + 1);
  };

  useEffect(() => {
    const fetchUserData = async () => {
      const userRes = await getUserProfile();
      if (userRes.success && userRes.data) {
        setUser({
          ...userRes.data,
          level: 3,
          experience: 8500,
          nextLevelExp: 10000,
          balance: "2,350.00",
        });
        fetchDashboardData();
      } else {
        // 用户未登录，重定向到首页
        const homeUrl = new URL(window.location.origin);
        homeUrl.searchParams.set("auth", "login");
        homeUrl.searchParams.set("redirect", "/data-board");
        window.location.href = homeUrl.toString();
      }
    };
    fetchUserData();
  }, [selectedYear, selectedMonth, isCustomDateRange, dateRange, refreshTrigger]);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 800)); // 模拟网络请求

    // 根据日期范围计算倍数
    const multiplier = isCustomDateRange ? 4 : 1;

    // =========================================================
    // 🧠 架构师批注：底层数据查询逻辑 (交接给后端开发的依据)
    // =========================================================

    // 1. 【核心指标矩阵】
    // - 全网曝光: db.resource.aggregate({ _sum: { views: true }, where: { userId } })
    // - AI解析数: db.interactionLog.count({ where: { resource: { userId }, type: 'AI_CHAT' } })
    // - 乐高剪藏: db.legoClip.count({ where: { originalResource: { userId } } })
    // - 综合变现: db.assetRecord.aggregate({ _sum: { amount: true }, where: { userId, tradeType: 'INCOME', currencyType: 'FIAT' } })
    setStatsData([
      {
        title: "全网曝光与阅读",
        value: Math.floor(158400 * multiplier).toLocaleString(),
        percent: "+12.5%",
        isUp: true,
        icon: Eye,
        color: "text-blue-500",
        bg: "bg-blue-50",
      },
      {
        title: "被 AI 伴读解析",
        value: Math.floor(45200 * multiplier).toLocaleString(),
        percent: "+8.2%",
        isUp: true,
        icon: Bot,
        color: "text-indigo-500",
        bg: "bg-indigo-50",
      },
      {
        title: "乐高精华剪藏",
        value: Math.floor(12840 * multiplier).toLocaleString(),
        percent: "含金量极高",
        isUp: true,
        icon: Scissors,
        color: "text-emerald-500",
        bg: "bg-emerald-50",
      },
      {
        title: "综合变现 (悬赏+下载)",
        value: `¥ ${(1204.5 * multiplier).toFixed(2)}`,
        percent: "+24%",
        isUp: true,
        icon: Wallet,
        color: "text-amber-500",
        bg: "bg-amber-50",
      },
    ]);

    // 2. 【剪藏走势图】
    // - 按日期 GroupBy 查询: db.legoClip.groupBy({ by: ['createdAt'], _count: true, where: { createdAt: { gte: 过去7天 } } })
    const baseChart = [
      { day: "周一", value: 45, label: "剪藏 45 次" },
      { day: "周二", value: 60, label: "剪藏 60 次" },
      { day: "周三", value: 35, label: "剪藏 35 次" },
      { day: "周四", value: 85, label: "剪藏 85 次" },
      { day: "周五", value: 70, label: "剪藏 70 次" },
      { day: "周六", value: 95, label: "剪藏 95 次" },
      { day: "周日", value: 110, label: "剪藏 110 次" },
    ];
    setChartData(
      baseChart.map((item) => ({
        ...item,
        value: item.value * (Math.random() * 0.5 + 0.5),
      })),
    );

    // 3. 【高频转化榜单】
    // - 资源排序: db.resource.findMany({ where: { userId }, orderBy: { downloads: 'desc' }, take: 4 })
    setHotResources([
      {
        id: 1,
        name: "2026年全栈开发进阶指南(PDF)",
        clips: "4,305 次剪藏",
        income: "¥ 850.00",
        isPremium: true,
      },
      {
        id: 2,
        name: "开源项目：如何优雅地写 README",
        clips: "2,864 次剪藏",
        income: "积分 +3.5k",
        isPremium: false,
      },
      {
        id: 3,
        name: "知阁底层架构与商业逻辑拆解",
        clips: "1,975 次剪藏",
        income: "¥ 420.00",
        isPremium: true,
      },
      {
        id: 4,
        name: "前端性能优化100条必知必会",
        clips: "854 次剪藏",
        income: "积分 +1.2k",
        isPremium: false,
      },
    ]);

    // 4. 【社区生态流水】
    // - 融合查询记录: db.notification.findMany({ where: { targetUserId: userId }, orderBy: { createdAt: 'desc' } })
    setFeedData([
      {
        id: "1",
        user: "架构师老李",
        avatar: "bg-blue-500",
        action: "支付法币下载了您的",
        resource: "知阁底层架构拆解",
        time: "10分钟前",
        highlight: "+ ¥29.00",
        isGain: true,
        type: "money",
      },
      {
        id: "2",
        user: "设计小白",
        avatar: "bg-emerald-500",
        action: "使用知识乐高剪藏了您的",
        resource: "全栈开发进阶指南",
        time: "半小时前",
        highlight: "干货标记",
        isGain: true,
        type: "system",
      },
      {
        id: "3",
        user: "系统通知",
        avatar: "bg-amber-500",
        action: "您的悬赏揭榜已被采纳",
        resource: "高并发架构求助帖",
        time: "2小时前",
        highlight: "积分 +500",
        isGain: true,
        type: "money",
      },
      {
        id: "4",
        user: "代码狂人",
        avatar: "bg-purple-500",
        action: "在评论区向您请教",
        resource: "开源项目README指南",
        time: "5小时前",
        highlight: "💬 待回复",
        isGain: true,
        type: "social",
      },
    ]);
    setIsLoading(false);
  };

  return (
    // 恢复您最原始的、充满质感和活力的紫色渐变背景
    <div className="relative min-h-screen bg-gradient-to-br from-indigo-300 via-purple-300 to-slate-300 pb-24 font-sans text-slate-800 selection:bg-indigo-500 selection:text-white">
      {/* 动态发光球体 (保留您的原始设计) */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute -right-20 -top-20 h-96 w-96 rounded-full bg-indigo-500/60 blur-[100px]"></div>
        <div className="absolute left-10 top-40 h-64 w-64 rounded-full bg-purple-500/60 blur-[80px]"></div>
        <div className="absolute bottom-20 right-20 h-80 w-80 rounded-full bg-blue-500/50 blur-[100px]"></div>
      </div>

      {/* 顶部导航栏 (保留原本的高度和渐变衔接) */}
      <div className="relative z-20">
        <Navbar variant="white" />
        <div className="h-20 bg-gradient-to-r from-indigo-300 via-purple-300 to-slate-300 opacity-0 md:opacity-100"></div>
      </div>

      {/* ================= 1. 顶部 Hero & 激励等级区 ================= */}
      <div className="animate-fade-in-up relative z-10 mx-auto mb-8 mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 rounded-[2rem] border border-white/50 bg-white/90 p-8 shadow-xl shadow-indigo-900/10 backdrop-blur-xl md:flex-row md:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-600">
              <Sparkles size={14} className="text-indigo-500" />
              创作中枢
            </div>
            <h1 className="mb-2 text-2xl font-black tracking-tight text-slate-800 md:text-3xl">
              早安，{user?.nickname} 👋
            </h1>
            <p className="text-sm font-medium text-slate-500">
              您的知识资产正在全网流通，昨日共有{" "}
              <span className="font-bold text-indigo-600">1,204</span>{" "}
              人次与您的内容发生深度 AI 互动。
            </p>
          </div>

          <div className="flex flex-col gap-6 sm:flex-row">
            {/* 经验等级条 */}
            <div className="flex flex-col justify-center border-b border-slate-200 pb-4 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-6">
              <div className="mb-2 flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-1 rounded border border-amber-100 bg-amber-50 px-2 py-0.5 text-amber-600">
                  <Award size={12} /> Lv.{user?.level} 认证大牛
                </span>
                <span className="text-slate-500">
                  {user?.experience} / {user?.nextLevelExp} XP
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 shadow-inner sm:w-48">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-1000"
                  style={{
                    width: `${(user?.experience / user?.nextLevelExp) * 100}%`,
                  }}
                ></div>
              </div>
              <p className="mt-2 text-[10px] text-slate-400">
                升至 Lv.4 可解锁 1V1 大牛坐诊台特权
              </p>
            </div>

            {/* 提现卡片 */}
            <div className="flex flex-col justify-center">
              <div className="mb-1 flex items-center gap-1 text-slate-500">
                <span className="text-xs font-bold">可提现余额</span>
              </div>
              <div className="mb-2 text-2xl font-black tracking-tighter text-slate-800">
                <span className="mr-1 text-sm text-slate-400">¥</span>
                {user?.balance || "0.00"}
              </div>
              <div className="flex gap-2">
                <button className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white transition-all hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-500/30">
                  立即提现
                </button>
                <button className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition-all hover:bg-slate-50">
                  转为积分
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= 2. 核心知阁数据维度流 ================= */}
      <div
        className="animate-fade-in-up relative z-10 mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8"
        style={{ animationDelay: "0.1s" }}
      >
        {/* 页面标题 */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">数据洞察盘</h1>
          <p className="mt-2 text-sm text-slate-600">查看您的创作数据、收益统计和内容表现</p>
        </div>

        {/* 4大核心指标 */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading ? (
            <div className="col-span-full flex justify-center py-12">
              <Loader2 className="animate-spin text-indigo-600" size={32} />
            </div>
          ) : (
            statsData.map((stat, idx) => (
              <div
                key={idx}
                className="group relative overflow-hidden rounded-[1.5rem] border border-white/60 bg-white/90 p-6 shadow-lg shadow-indigo-900/5 backdrop-blur-md transition-all hover:-translate-y-1 hover:bg-white hover:shadow-xl"
              >
                <div className="absolute -right-4 -top-4 opacity-[0.03] transition-transform duration-500 group-hover:scale-150 group-hover:opacity-[0.05]">
                  <stat.icon size={100} />
                </div>
                <div className="relative z-10 mb-4 flex items-start justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:rotate-6 ${stat.bg} ${stat.color} shadow-sm`}
                  >
                    <stat.icon size={24} strokeWidth={2} />
                  </div>
                  <div
                    className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold shadow-sm ${stat.isUp ? "bg-emerald-50 text-emerald-600" : "bg-slate-50 text-slate-500"}`}
                  >
                    {stat.isUp ? (
                      <TrendingUp size={12} />
                    ) : (
                      <TrendingDown size={12} />
                    )}{" "}
                    {stat.percent}
                  </div>
                </div>
                <p className="relative z-10 mb-1 text-xs font-bold text-slate-500">
                  {stat.title}
                </p>
                <h3 className="relative z-10 text-3xl font-black tracking-tight text-slate-800">
                  {stat.value}
                </h3>
              </div>
            ))
          )}
        </div>

        {/* ================= 3. 中间层：商业引流雷达 & 趋势图 ================= */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* 左侧 2/3：AI 商机雷达 (主动闭环模块) */}
          <div className="relative flex flex-col overflow-hidden rounded-[2rem] border border-white/60 bg-white/90 p-6 shadow-lg shadow-indigo-900/5 backdrop-blur-md lg:col-span-2">
            <div className="relative z-10 mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md">
                  <Zap size={20} className="fill-white" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-800">
                    系统 AI 商机推介
                  </h3>
                  <p className="mt-0.5 text-[10px] font-bold text-indigo-500">
                    基于 AI 智能匹配悬赏商机
                  </p>
                </div>
              </div>
              <button className="flex items-center gap-1 text-xs font-bold text-slate-500 transition-colors hover:text-indigo-600">
                去悬赏大盘 <ArrowRight size={14} />
              </button>
            </div>

            <div className="relative z-10 grid flex-1 grid-cols-1 gap-4 md:grid-cols-2">
              {/* 商机 1：高额悬赏匹配 */}
              <div className="group cursor-pointer rounded-2xl border border-slate-200 bg-slate-50/80 p-5 shadow-sm transition-all hover:border-indigo-300 hover:bg-white">
                <div className="mb-3 flex items-center gap-2">
                  <span className="rounded border border-rose-200 bg-rose-100 px-2 py-0.5 text-[10px] font-black text-rose-600">
                    急需揭榜
                  </span>
                  <span className="text-xs font-bold text-slate-400">
                    悬赏求助
                  </span>
                </div>
                <h4 className="mb-2 line-clamp-2 text-sm font-black text-slate-800 transition-colors group-hover:text-indigo-600">
                  求一份带详细批注的《互联网企业股权激励协议》
                </h4>
                <p className="mb-4 line-clamp-2 text-xs leading-relaxed text-slate-500">
                  您的资产库中存在高关联度文档。系统建议您直接提取精华去解答，轻松拿下这笔赏金。
                </p>
                <div className="mt-auto flex items-center justify-between">
                  <span className="text-lg font-black text-amber-500">
                    ¥ 1,500.00
                  </span>
                  <button className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md transition-colors group-hover:bg-indigo-700">
                    立即抢单
                  </button>
                </div>
              </div>

              {/* 商机 2：内容变现建议 */}
              <div className="group cursor-pointer rounded-2xl border border-slate-200 bg-slate-50/80 p-5 shadow-sm transition-all hover:border-emerald-300 hover:bg-white">
                <div className="mb-3 flex items-center gap-2">
                  <span className="rounded border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-600">
                    流量飙升
                  </span>
                  <span className="text-xs font-bold text-slate-400">
                    数据挖掘
                  </span>
                </div>
                <h4 className="mb-2 line-clamp-2 text-sm font-black text-slate-800 transition-colors group-hover:text-emerald-600">
                  您的开源文档剪藏率高达 24%
                </h4>
                <p className="mb-4 line-clamp-2 text-xs leading-relaxed text-slate-500">
                  《前端性能优化100条》近期被高频触发 AI
                  伴读。系统建议您将其设为付费专栏，或开通配套 1V1 咨询服务。
                </p>
                <div className="mt-auto flex items-center justify-between pt-1">
                  <span className="flex items-center gap-1 text-xs font-bold text-slate-500">
                    <TrendingUp size={14} className="text-emerald-500" />{" "}
                    预计增收 ¥500/周
                  </span>
                  <button className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-white shadow-md transition-colors group-hover:bg-slate-900">
                    去配置收费
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 右侧 1/3：剪藏走势图 */}
          <div className="flex flex-col rounded-[2rem] border border-white/60 bg-white/90 p-6 shadow-lg shadow-indigo-900/5 backdrop-blur-md transition-shadow hover:shadow-xl">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-800">
                  全站干货剪藏走势
                </h3>
                <p className="mt-1 text-[10px] font-bold text-slate-400">
                  数据源: `db.legoClip` 表
                </p>
              </div>
              <button className="text-slate-400 transition-colors hover:text-indigo-600">
                <MoreHorizontal size={16} />
              </button>
            </div>
            <div className="mt-auto flex h-48 items-end justify-between gap-2">
              {isLoading ? (
                <div className="flex h-full w-full items-center justify-center text-slate-400">
                  <Loader2 className="animate-spin" size={20} />
                </div>
              ) : (
                chartData.map((item, idx) => (
                  <div
                    key={idx}
                    className="group flex w-full cursor-pointer flex-col items-center gap-2"
                  >
                    <div className="relative flex h-[140px] w-full max-w-[28px] items-end overflow-hidden rounded-full bg-slate-100 shadow-inner">
                      <div
                        className="w-full rounded-full bg-gradient-to-t from-emerald-400 to-emerald-500 opacity-80 transition-all duration-700 ease-out group-hover:opacity-100 group-hover:shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                        style={{ height: `${item.value}%` }}
                      ></div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 transition-colors group-hover:text-emerald-600">
                      {item.day}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* ================= 4. 底部榜单与动态 ================= */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* 左侧 2/3：高频剪藏变现榜 */}
          <div className="flex flex-col rounded-[2rem] border border-white/60 bg-white/90 p-6 shadow-lg shadow-indigo-900/5 backdrop-blur-md lg:col-span-2">
            <div className="mb-6 flex items-center justify-between border-b border-slate-100/80 pb-4">
              <h3 className="flex items-center gap-2 text-base font-black text-slate-800">
                <Target size={18} className="text-rose-500" />
                高转化干货资产 Top 4
              </h3>
              <button className="text-xs font-bold text-slate-500 transition-colors hover:text-indigo-600">
                管理全部资产
              </button>
            </div>
            <div className="flex-1 space-y-3">
              {isLoading ? (
                <div className="py-10 text-center">
                  <Loader2
                    className="inline animate-spin text-indigo-300"
                    size={24}
                  />
                </div>
              ) : (
                hotResources.map((res, idx) => (
                  <div
                    key={res.id}
                    className="group flex cursor-pointer items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/50 p-4 transition-all hover:border-indigo-200 hover:bg-white hover:shadow-md"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black shadow-sm ${idx === 0 ? "bg-gradient-to-br from-rose-400 to-red-500 text-white" : idx === 1 ? "bg-gradient-to-br from-orange-400 to-amber-500 text-white" : idx === 2 ? "bg-gradient-to-br from-blue-400 to-indigo-500 text-white" : "border border-slate-200 bg-white text-slate-500"}`}
                      >
                        {idx + 1}
                      </div>
                      <div className="min-w-0">
                        <h4 className="mb-1 truncate text-sm font-bold text-slate-800 transition-colors group-hover:text-indigo-600">
                          {res.name}
                        </h4>
                        <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500">
                          <span className="flex items-center gap-1">
                            <Scissors size={12} /> {res.clips}
                          </span>
                          <span className="flex items-center gap-1">
                            <Bot size={12} /> AI 伴读活跃
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="ml-4 flex shrink-0 items-center gap-3 border-l border-slate-200 pl-4">
                      <div className="text-right">
                        <div
                          className={`text-sm font-black ${res.isPremium ? "text-rose-600" : "text-amber-500"}`}
                        >
                          {res.income}
                        </div>
                        <div className="mt-0.5 text-[10px] text-slate-400">
                          {res.isPremium ? "法币专栏流" : "生态积分流"}
                        </div>
                      </div>
                      <ChevronRight
                        size={16}
                        className="text-slate-300 transition-colors group-hover:text-indigo-600"
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 右侧 1/3：闭环社区生态通知 */}
          <div className="flex flex-col overflow-hidden rounded-[2rem] border border-white/60 bg-white/90 shadow-lg shadow-indigo-900/5 backdrop-blur-md">
            <div className="border-b border-slate-100/80 p-6 pb-4">
              <h3 className="flex items-center gap-2 text-base font-black text-slate-800">
                <Activity size={18} className="text-indigo-500" /> 生态实时通知
              </h3>
            </div>
            <div className="custom-scrollbar flex-1 overflow-y-auto p-3">
              {isLoading ? (
                <div className="py-20 text-center">
                  <Loader2
                    className="inline animate-spin text-indigo-300"
                    size={24}
                  />
                </div>
              ) : (
                feedData.map((feed) => (
                  <div
                    key={feed.id}
                    className="group flex cursor-pointer gap-3 rounded-2xl p-3 transition-colors hover:bg-slate-50"
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-black text-white shadow-sm ${feed.avatar}`}
                    >
                      {feed.user.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <p className="text-xs leading-relaxed text-slate-600">
                        <span className="font-bold text-slate-800">
                          {feed.user}
                        </span>{" "}
                        {feed.action}
                        <span className="ml-1 font-bold text-indigo-600">
                          《{feed.resource}》
                        </span>
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-black shadow-sm ${feed.type === "money" ? "border-amber-200 bg-amber-50 text-amber-600" : feed.type === "system" ? "border-emerald-200 bg-emerald-50 text-emerald-600" : "border-slate-200 bg-white text-slate-500"}`}
                        >
                          {feed.highlight}
                        </span>
                        <span className="text-[10px] font-medium text-slate-400">
                          {feed.time}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            <button className="w-full border-t border-slate-100/80 bg-slate-50/50 py-3.5 text-center text-xs font-bold text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-600">
              进入消息中心查看全部
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
