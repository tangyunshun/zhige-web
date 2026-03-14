"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Target,
  Zap,
  Clock,
  Search,
  Filter,
  ChevronRight,
  MessageSquare,
  Plus,
  AlertCircle,
  CheckCircle2,
  Wallet,
  Activity,
  BellRing,
  Award,
  Bell,
  Flag,
} from "lucide-react";

// ================= 模拟闭环数据 (增加了截止时间、未读消息、单据金额等业务字段) =================
const myPublishedBounties = [
  {
    id: 1,
    title: "寻求完整企业级前端基建方案 (Next.js + Tailwind)",
    amount: 5000,
    status: "recruiting",
    submissions: 12,
    newSubmissions: 2,
    expireIn: "12 小时",
    createdAt: "2026-03-01",
  },
  {
    id: 2,
    title: "Figma 转 Tailwind 代码工具定制开发",
    amount: 2800,
    status: "reviewing",
    submissions: 5,
    newSubmissions: 0,
    expireIn: "已结束招募",
    createdAt: "2026-02-28",
  },
  {
    id: 3,
    title: "大厂 DevOps 效能指标度量体系 SOP 文档",
    amount: 1500,
    status: "closed",
    submissions: 20,
    newSubmissions: 0,
    expireIn: "已结案",
    createdAt: "2026-02-15",
  },
];

const myJoinedBounties = [
  {
    id: 4,
    title: "Vue3 高级封装技巧与最佳实践教程",
    amount: 800,
    myStatus: "won",
    publisher: "架构老炮",
    joinedAt: "2026-03-04",
  },
  {
    id: 5,
    title: "小红书爆款文案生成 AI Prompt 精调",
    amount: 1200,
    myStatus: "pending",
    publisher: "运营大咖",
    joinedAt: "2026-03-02",
    feedback: "雇主正在评审您的方案",
  },
  {
    id: 6,
    title: "K8s 集群生产环境重难点排查指南",
    amount: 3500,
    myStatus: "rejected",
    publisher: "运维专家",
    joinedAt: "2026-02-20",
  },
];

// ================= 状态徽章 =================
const StatusBadge = ({ status, text }: { status: string; text: string }) => {
  const baseClass =
    "px-2 py-0.5 text-[10px] font-extrabold rounded-full border shrink-0 flex items-center gap-1";
  const styles: Record<string, string> = {
    recruiting: "bg-indigo-50 text-indigo-600 border-indigo-100",
    reviewing: "bg-amber-50 text-amber-600 border-amber-100",
    closed: "bg-slate-50 text-slate-500 border-slate-200",
    won: "bg-emerald-50 text-emerald-600 border-emerald-100",
    pending: "bg-blue-50 text-blue-600 border-blue-100",
    rejected: "bg-rose-50 text-rose-500 border-rose-100",
  };

  // 给进行中的状态加个小圆点，增加动感
  const needsDot = ["recruiting", "reviewing", "pending"].includes(status);

  return (
    <span className={`${baseClass} ${styles[status] || styles.closed}`}>
      {needsDot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${status === "recruiting" ? "animate-pulse bg-indigo-500" : status === "reviewing" ? "animate-pulse bg-amber-500" : "animate-pulse bg-blue-500"}`}
        ></span>
      )}
      {text}
    </span>
  );
};

export default function MyBountyPage() {
  const [activeTab, setActiveTab] = useState<"published" | "joined">(
    "published",
  );
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  const [selectedTasks, setSelectedTasks] = useState<Set<number>>(new Set());
  const [taskTemplates, setTaskTemplates] = useState<any[]>([
    {
      id: 1,
      name: "前端开发任务模板",
      description: "适用于前端开发相关的悬赏任务",
    },
    {
      id: 2,
      name: "后端开发任务模板",
      description: "适用于后端开发相关的悬赏任务",
    },
    { id: 3, name: "设计任务模板", description: "适用于设计相关的悬赏任务" },
  ]);
  const [showTemplatesModal, setShowTemplatesModal] = useState(false);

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
        homeUrl.searchParams.set("redirect", "/profile/bounty");
        window.location.href = homeUrl.toString();
      } catch (error) {
        console.error("获取用户信息失败:", error);
        // 发生错误，重定向到首页
        const homeUrl = new URL(window.location.origin);
        homeUrl.searchParams.set("auth", "login");
        homeUrl.searchParams.set("redirect", "/profile/bounty");
        window.location.href = homeUrl.toString();
      }
    };

    checkAuth();
  }, []);

  // 切换收藏状态
  const toggleFavorite = (id: number) => {
    setFavorites((prev) => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(id)) {
        newFavorites.delete(id);
      } else {
        newFavorites.add(id);
      }
      return newFavorites;
    });
  };

  // 切换任务选择状态
  const toggleTaskSelection = (id: number) => {
    setSelectedTasks((prev) => {
      const newSelected = new Set(prev);
      if (newSelected.has(id)) {
        newSelected.delete(id);
      } else {
        newSelected.add(id);
      }
      return newSelected;
    });
  };

  // 全选/取消全选
  const toggleSelectAll = () => {
    if (selectedTasks.size > 0) {
      setSelectedTasks(new Set());
    } else {
      const allIds =
        activeTab === "published"
          ? myPublishedBounties.map((b) => b.id)
          : myJoinedBounties.map((j) => j.id);
      setSelectedTasks(new Set(allIds));
    }
  };

  // 批量操作
  const handleBulkAction = (action: string) => {
    console.log(
      `执行批量操作: ${action}，选中的任务:`,
      Array.from(selectedTasks),
    );
    // 这里可以添加具体的批量操作逻辑
    setSelectedTasks(new Set());
  };

  // 使用模板
  const useTemplate = (template: any) => {
    console.log(`使用模板: ${template.name}`);
    setShowTemplatesModal(false);
    // 这里可以添加跳转到发布页面并填充模板数据的逻辑
  };

  // 保存为模板
  const saveAsTemplate = () => {
    console.log("保存为模板");
    // 这里可以添加保存当前任务为模板的逻辑
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 pb-16 font-sans text-slate-800 selection:bg-indigo-500 selection:text-white md:p-6">
      {/* 1. 页面头部 (保持亮丽与清爽) */}
      <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            我的悬赏
          </h1>
          <p className="mt-1 text-xs font-medium text-slate-500">
            资金托管与订单流转中心，促成每一次价值交付。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* 通知按钮 */}
          <button className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-100 bg-white text-slate-500 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600">
            <Bell size={16} />
            {/* 未读消息计数 */}
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
              3
            </span>
          </button>
          {/* 使用模板按钮 */}
          <button
            onClick={() => setShowTemplatesModal(true)}
            className="flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 sm:px-4"
          >
            <Plus size={14} /> 使用模板
          </button>
          <Link
            href="/bounty/publish"
            className="flex shrink-0 transform items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-indigo-600 px-3 py-2 text-xs font-bold text-white transition-all hover:-translate-y-0.5 hover:shadow-md hover:shadow-indigo-500/20 sm:px-4"
          >
            <Plus size={14} /> 发布新悬赏
          </Link>
        </div>
      </div>

      {/* 2. 身份切换胶囊 (精简为 2 个核心闭环视角) */}
      <div className="mb-4 flex">
        <div className="flex w-full rounded-lg border border-slate-200/60 bg-white p-1 shadow-sm">
          {[
            { id: "published", title: "我发布的", icon: Target },
            { id: "joined", title: "我揭榜的", icon: Zap },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-bold transition-all ${activeTab === tab.id ? "bg-indigo-500 text-white shadow-sm shadow-indigo-500/20" : "text-slate-500 hover:bg-indigo-50/50 hover:text-indigo-600"}`}
            >
              <tab.icon size={14} /> {tab.title}
            </button>
          ))}
        </div>
      </div>

      {/* ================= 核心闭环增量：3. 动态微型看板 (Mini Metrics) ================= */}
      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        {activeTab === "published" ? (
          <>
            <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-indigo-500">
                <Activity size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400">进行中</p>
                <p className="text-xl font-bold text-slate-800">
                  2{" "}
                  <span className="text-xs font-medium text-slate-400">单</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-white p-4 shadow-sm">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-500">
                <BellRing size={20} />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border-2 border-white bg-rose-500"></span>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400">待处理</p>
                <p className="text-xl font-bold text-slate-800">
                  2{" "}
                  <span className="text-xs font-medium text-slate-400">份</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-500">
                <Wallet size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400">托管资金</p>
                <p className="text-xl font-bold text-amber-500">7,800</p>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-500">
                <Clock size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400">等待结果</p>
                <p className="text-xl font-bold text-slate-800">
                  1{" "}
                  <span className="text-xs font-medium text-slate-400">单</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-500">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400">中标成功</p>
                <p className="text-xl font-bold text-slate-800">
                  14{" "}
                  <span className="text-xs font-medium text-slate-400">次</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-500">
                <Award size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400">累计赚取</p>
                <p className="text-xl font-bold text-amber-500">12,500</p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* 4. 搜索与筛选 */}
      <div className="mb-4 rounded-lg border border-slate-100 bg-white p-3 shadow-sm">
        <div className="flex flex-col gap-3">
          {/* 搜索框 */}
          <div className="relative w-full">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={15}
            />
            <input
              type="text"
              placeholder="搜索订单号或标题..."
              className="w-full rounded-md border border-slate-100 bg-slate-50 py-2 pl-9 pr-3 text-xs outline-none transition-all placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-50"
            />
          </div>

          {/* 筛选与排序 */}
          <div className="flex flex-wrap items-center gap-2">
            {/* 状态筛选 */}
            <select className="rounded-md border border-slate-100 bg-slate-50 px-3 py-1.5 text-xs outline-none focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-50">
              <option value="all">全部状态</option>
              <option value="recruiting">招募中</option>
              <option value="reviewing">评审中</option>
              <option value="closed">已结案</option>
            </select>

            {/* 金额范围 */}
            <select className="rounded-md border border-slate-100 bg-slate-50 px-3 py-1.5 text-xs outline-none focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-50">
              <option value="all">全部金额</option>
              <option value="0-1000">0-1000元</option>
              <option value="1000-5000">1000-5000元</option>
              <option value="5000+">5000元以上</option>
            </select>

            {/* 时间筛选 */}
            <select className="rounded-md border border-slate-100 bg-slate-50 px-3 py-1.5 text-xs outline-none focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-50">
              <option value="all">全部时间</option>
              <option value="today">今天</option>
              <option value="week">本周</option>
              <option value="month">本月</option>
            </select>

            {/* 排序 */}
            <select className="rounded-md border border-slate-100 bg-slate-50 px-3 py-1.5 text-xs outline-none focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-50">
              <option value="createdAt-desc">最新发布</option>
              <option value="createdAt-asc">最早发布</option>
              <option value="amount-desc">金额从高到低</option>
              <option value="amount-asc">金额从低到高</option>
              <option value="submissions-desc">方案数从多到少</option>
            </select>

            {/* 重置按钮 */}
            <button className="flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50 hover:text-indigo-600">
              重置
            </button>
          </div>
        </div>
      </div>

      {/* 5. 批量操作工具栏 */}
      {selectedTasks.size > 0 && (
        <div className="mb-4 flex items-center justify-between rounded-lg border border-slate-100 bg-white p-3 shadow-sm">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <span>已选择 {selectedTasks.size} 个任务</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleBulkAction("close")}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50 hover:text-indigo-600"
            >
              批量关闭
            </button>
            <button
              onClick={() => handleBulkAction("favorite")}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50 hover:text-indigo-600"
            >
              批量收藏
            </button>
            <button
              onClick={() => setSelectedTasks(new Set())}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50 hover:text-indigo-600"
            >
              取消选择
            </button>
          </div>
        </div>
      )}

      {/* 5. 行动导向型列表 (Action-Driven List) */}
      <div className="space-y-3">
        {/* ================= 发榜人视角 (强调收到了多少方案，督促结案) ================= */}
        {activeTab === "published" &&
          myPublishedBounties.map((bounty) => (
            <div
              key={bounty.id}
              className="group relative rounded-lg border border-slate-100 bg-white p-4 shadow-sm transition-all hover:border-indigo-200 hover:shadow-md hover:shadow-indigo-500/5"
            >
              {/* 任务快速预览 */}
              <div className="absolute left-0 right-0 top-full z-10 hidden w-full max-w-md translate-y-2 rounded-lg border border-slate-100 bg-white p-4 shadow-lg group-hover:block">
                <div className="flex flex-col gap-2">
                  <h4 className="font-bold text-slate-800">任务详情</h4>
                  <p className="text-sm text-slate-600">{bounty.title}</p>
                  <div className="flex flex-col gap-1 text-xs text-slate-500">
                    <div className="flex justify-between">
                      <span>金额：</span>
                      <span className="font-medium">{bounty.amount} 元</span>
                    </div>
                    <div className="flex justify-between">
                      <span>状态：</span>
                      <span className="font-medium">
                        {bounty.status === "recruiting"
                          ? "招募中"
                          : bounty.status === "reviewing"
                            ? "评审中"
                            : "已结案"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>方案数：</span>
                      <span className="font-medium">
                        {bounty.submissions} 份
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>发布时间：</span>
                      <span className="font-medium">{bounty.createdAt}</span>
                    </div>
                  </div>
                  <div className="mt-2 flex justify-end">
                    <Link
                      href={`/bounty/${bounty.id}`}
                      className="text-xs font-bold text-indigo-600 hover:underline"
                    >
                      查看完整详情
                    </Link>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-3 md:flex-row md:gap-4">
                <div className="flex-1 overflow-hidden">
                  <div className="mb-2 flex items-center gap-2">
                    {/* 选择框 */}
                    <input
                      type="checkbox"
                      checked={selectedTasks.has(bounty.id)}
                      onChange={() => toggleTaskSelection(bounty.id)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <StatusBadge
                      status={bounty.status}
                      text={
                        bounty.status === "recruiting"
                          ? "招募中"
                          : bounty.status === "reviewing"
                            ? "评审中"
                            : "已结案"
                      }
                    />
                    <span className="rounded bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-400">
                      技术方案
                    </span>
                    {/* 业务闭环：红字警告倒计时 */}
                    {bounty.status === "recruiting" && (
                      <span className="flex items-center gap-1 rounded border border-rose-100 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-500">
                        <AlertCircle size={10} /> 距结束 {bounty.expireIn}
                      </span>
                    )}
                  </div>

                  <Link
                    href={`/bounty/${bounty.id}`}
                    className="line-clamp-1 text-base font-bold tracking-tight text-slate-800 transition-colors group-hover:text-indigo-600"
                  >
                    {bounty.title}
                  </Link>

                  <div className="mt-3 flex items-center gap-4 text-[10px] font-medium">
                    <span className="flex items-center gap-1.5 text-slate-400">
                      <Clock size={12} className="text-slate-300" />
                      {bounty.createdAt} 发布
                    </span>
                    {/* 业务闭环：未读方案提醒 */}
                    <Link
                      href={`/bounty/${bounty.id}#submissions`}
                      className="flex items-center gap-1.5 text-slate-500 hover:text-indigo-600"
                    >
                      <MessageSquare size={12} className="text-slate-300" />
                      收到方案: {bounty.submissions} 份
                      {bounty.newSubmissions > 0 && (
                        <span className="ml-1 rounded-md border border-emerald-100 bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-500">
                          +{bounty.newSubmissions} 新
                        </span>
                      )}
                    </Link>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-4 border-t border-slate-100 pt-3 md:justify-end md:border-l md:border-t-0 md:pl-4 md:pt-0">
                  <div className="text-right">
                    <p className="mb-0.5 text-[9px] font-bold uppercase tracking-widest text-slate-400">
                      冻结托管
                    </p>
                    <p className="text-xl font-bold tracking-tight text-amber-500">
                      {bounty.amount.toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* 收藏按钮 */}
                    <button
                      onClick={() => toggleFavorite(bounty.id)}
                      className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${favorites.has(bounty.id) ? "bg-amber-100 text-amber-500" : "border border-slate-100 bg-white text-slate-400 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-500"}`}
                      aria-label={
                        favorites.has(bounty.id) ? "取消收藏" : "收藏"
                      }
                    >
                      <Flag size={14} />
                    </button>

                    {bounty.status === "recruiting" && (
                      <Link
                        href={`/bounty/${bounty.id}`}
                        className="relative flex transform items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-indigo-600/20 transition-colors hover:scale-[1.02] hover:bg-indigo-700"
                      >
                        {bounty.newSubmissions > 0 && (
                          <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full border-2 border-white bg-rose-500"></span>
                        )}
                        去采纳
                      </Link>
                    )}
                    {bounty.status === "reviewing" && (
                      <div className="rounded-md border border-amber-100 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-600">
                        评审结案
                      </div>
                    )}
                    {bounty.status === "closed" && (
                      <Link
                        href={`/bounty/${bounty.id}`}
                        className="rounded-md border border-slate-100 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-500 hover:text-indigo-600"
                      >
                        查看
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

        {/* ================= 接单人视角 (强调预期收益与状态反馈) ================= */}
        {activeTab === "joined" &&
          myJoinedBounties.map((join) => (
            <div
              key={join.id}
              className="group relative rounded-lg border border-slate-100 bg-white p-4 shadow-sm transition-all hover:border-indigo-200 hover:shadow-md hover:shadow-indigo-500/5"
            >
              {/* 任务快速预览 */}
              <div className="absolute left-0 right-0 top-full z-10 hidden w-full max-w-md translate-y-2 rounded-lg border border-slate-100 bg-white p-4 shadow-lg group-hover:block">
                <div className="flex flex-col gap-2">
                  <h4 className="font-bold text-slate-800">任务详情</h4>
                  <p className="text-sm text-slate-600">{join.title}</p>
                  <div className="flex flex-col gap-1 text-xs text-slate-500">
                    <div className="flex justify-between">
                      <span>金额：</span>
                      <span className="font-medium">{join.amount} 元</span>
                    </div>
                    <div className="flex justify-between">
                      <span>状态：</span>
                      <span className="font-medium">
                        {join.myStatus === "won"
                          ? "已中标"
                          : join.myStatus === "pending"
                            ? "评审中"
                            : "未中标"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>发榜人：</span>
                      <span className="font-medium">{join.publisher}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>提交时间：</span>
                      <span className="font-medium">{join.joinedAt}</span>
                    </div>
                    {join.feedback && (
                      <div className="flex justify-between">
                        <span>反馈：</span>
                        <span className="font-medium">{join.feedback}</span>
                      </div>
                    )}
                  </div>
                  <div className="mt-2 flex justify-end">
                    <Link
                      href={`/bounty/${join.id}`}
                      className="text-xs font-bold text-indigo-600 hover:underline"
                    >
                      查看完整详情
                    </Link>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-3 md:flex-row md:gap-4">
                <div className="flex-1 overflow-hidden">
                  <div className="mb-2 flex items-center gap-2">
                    {/* 选择框 */}
                    <input
                      type="checkbox"
                      checked={selectedTasks.has(join.id)}
                      onChange={() => toggleTaskSelection(join.id)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <StatusBadge
                      status={join.myStatus}
                      text={
                        join.myStatus === "won"
                          ? "已中标"
                          : join.myStatus === "pending"
                            ? "评审中"
                            : "未中标"
                      }
                    />
                    <span className="flex items-center gap-1.5 rounded bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-400">
                      <Award size={10} className="text-amber-500" /> 发榜人:{" "}
                      {join.publisher}
                    </span>
                  </div>
                  <Link
                    href={`/bounty/${join.id}`}
                    className="line-clamp-1 text-base font-bold tracking-tight text-slate-800 transition-colors group-hover:text-indigo-600"
                  >
                    {join.title}
                  </Link>
                  <div className="mt-3 flex items-center gap-4 text-[10px] font-medium text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Clock size={12} className="text-slate-300" />
                      {join.joinedAt} 提交
                    </span>
                    {/* 业务闭环：实时反馈雇主进度 */}
                    {join.feedback && (
                      <span className="flex items-center gap-1.5 rounded border border-blue-100 bg-blue-50 px-2 py-0.5 text-blue-500">
                        <Activity size={10} /> {join.feedback}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-4 border-t border-slate-100 pt-3 md:justify-end md:border-l md:border-t-0 md:pl-4 md:pt-0">
                  <div className="text-right">
                    <p className="mb-0.5 text-[9px] font-bold uppercase tracking-widest text-slate-400">
                      预期/实际收益
                    </p>
                    <p
                      className={`text-xl font-bold tracking-tight ${join.myStatus === "won" ? "text-emerald-500" : join.myStatus === "rejected" ? "text-slate-300 line-through" : "text-slate-800"}`}
                    >
                      +{join.amount.toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* 收藏按钮 */}
                    <button
                      onClick={() => toggleFavorite(join.id)}
                      className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${favorites.has(join.id) ? "bg-amber-100 text-amber-500" : "border border-slate-100 bg-white text-slate-400 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-500"}`}
                      aria-label={favorites.has(join.id) ? "取消收藏" : "收藏"}
                    >
                      <Flag size={14} />
                    </button>

                    <Link
                      href={`/bounty/${join.id}`}
                      className={`transform rounded-md p-2 transition-all hover:scale-105 ${join.myStatus === "won" ? "bg-emerald-500 text-white shadow-sm shadow-emerald-500/20" : "border border-slate-100 bg-slate-50 text-slate-500 hover:border-indigo-100 hover:bg-indigo-50 hover:text-indigo-600"}`}
                    >
                      <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
      </div>

      {/* 模板选择模态框 */}
      {showTemplatesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">选择任务模板</h3>
              <button
                onClick={() => setShowTemplatesModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                ×
              </button>
            </div>
            <div className="space-y-3">
              {taskTemplates.map((template) => (
                <div
                  key={template.id}
                  className="rounded-lg border border-slate-100 p-4 hover:border-indigo-200 hover:shadow-sm"
                >
                  <div className="flex justify-between">
                    <div>
                      <h4 className="font-bold text-slate-800">
                        {template.name}
                      </h4>
                      <p className="mt-1 text-xs text-slate-500">
                        {template.description}
                      </p>
                    </div>
                    <button
                      onClick={() => useTemplate(template)}
                      className="rounded-md bg-indigo-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-600"
                    >
                      使用
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setShowTemplatesModal(false)}
                className="rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                取消
              </button>
              <button className="rounded-md bg-indigo-500 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-600">
                新建模板
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
