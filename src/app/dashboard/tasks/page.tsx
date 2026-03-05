"use client";

import React, { useState } from "react";
import {
  Gift,
  Coins,
  Share2,
  Target,
  CheckCircle2,
  Flame,
  Copy,
  QrCode,
  Sparkles,
  ChevronRight,
  ArrowUpRight,
  Zap,
  Award,
  X,
} from "lucide-react";

// ================= 模拟数据 =================
const myTasks = [
  {
    id: 1,
    type: "daily",
    title: "每日活跃签到",
    desc: "保持活跃，连续签到 7 天可获得额外盲盒抽取机会。",
    reward: "+10 PT",
    progress: 1,
    total: 1,
    status: "completed",
    color: "text-emerald-500",
    bg: "bg-emerald-50",
  },
  {
    id: 2,
    type: "daily",
    title: "参与社区互动探讨",
    desc: "在互动社区点赞或评论 3 篇高质量帖子，传递知识价值。",
    reward: "+30 PT",
    progress: 1,
    total: 3,
    status: "doing",
    color: "text-indigo-500",
    bg: "bg-indigo-50",
  },
  {
    id: 3,
    type: "daily",
    title: "分享干货资源",
    desc: "将任意一个干货资源分享至微信或朋友圈，吸引新流量。",
    reward: "+50 PT",
    progress: 0,
    total: 1,
    status: "todo",
    color: "text-blue-500",
    bg: "bg-blue-50",
  },
  {
    id: 4,
    type: "novice",
    title: "首次发布悬赏订单",
    desc: "体验发榜人流程，发布您的第一个悬赏需求，寻找大牛解答。",
    reward: "+200 PT",
    progress: 0,
    total: 1,
    status: "todo",
    color: "text-amber-500",
    bg: "bg-amber-50",
  },
];

export default function TasksAndPromoPage() {
  const [copied, setCopied] = useState(false);
  const [activeTaskCategory, setActiveTaskCategory] = useState("all");
  const [activeTaskStatus, setActiveTaskStatus] = useState("all");
  const [showTaskHistory, setShowTaskHistory] = useState(false);
  const [showInviteAnalysis, setShowInviteAnalysis] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 任务分类
  const taskCategories = [
    { id: "all", name: "全部任务" },
    { id: "daily", name: "每日任务" },
    { id: "novice", name: "新手任务" },
    { id: "advanced", name: "进阶任务" },
    { id: "limited", name: "限时任务" },
  ];

  // 任务状态
  const taskStatuses = [
    { id: "all", name: "全部状态" },
    { id: "todo", name: "待开始" },
    { id: "doing", name: "进行中" },
    { id: "completed", name: "已完成" },
  ];

  // 筛选任务
  const filteredTasks = myTasks.filter((task) => {
    const categoryMatch =
      activeTaskCategory === "all" || task.type === activeTaskCategory;
    const statusMatch =
      activeTaskStatus === "all" || task.status === activeTaskStatus;
    return categoryMatch && statusMatch;
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 pb-32 font-sans selection:bg-indigo-200 selection:text-indigo-900 md:p-8 lg:p-10">
      {/* 1. 极简高奢头部 (摒弃花里胡哨，回归克制) */}
      <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-xl">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-100 bg-white shadow-sm">
            <Flame size={24} className="text-rose-500" />
          </div>
          <h1 className="mb-3 text-3xl font-black tracking-tighter text-slate-800 md:text-4xl">
            成长与推广中心
          </h1>
          <p className="text-base font-medium leading-relaxed text-slate-500">
            在这里获取平台空投的奖励积分。邀请您的同行入驻知阁，共同构建高净值知识网络，享受终身现金分成。
          </p>
        </div>

        {/* 高定资产卡片 (Fintech 风格) */}
        <div className="flex min-w-[200px] flex-col items-end rounded-[2rem] border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <span className="mb-1 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">
            <Coins size={12} /> 当前可用资产
          </span>
          <span className="mb-3 text-4xl font-black leading-none tracking-tighter text-amber-500">
            5,680 <span className="text-sm text-amber-400">PT</span>
          </span>
          <button className="flex items-center gap-1 rounded-xl bg-indigo-50 px-4 py-2 text-xs font-black text-indigo-600 transition-colors hover:bg-indigo-100">
            前往资产中心 <ArrowUpRight size={14} />
          </button>
        </div>
      </div>

      {/* 2. 核心大促区：极致留白的悬浮邀请卡 (Apple Card 质感) */}
      <div className="relative mb-10 flex flex-col overflow-hidden rounded-[2.5rem] border border-slate-100 bg-white shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] lg:flex-row">
        {/* 极其柔和的左侧光晕背景 */}
        <div className="pointer-events-none absolute left-0 top-0 z-0 h-full w-full bg-gradient-to-br from-indigo-50/50 via-transparent to-blue-50/30"></div>

        {/* 左侧文案区：大排版，大呼吸感 */}
        <div className="relative z-10 flex flex-1 flex-col justify-center p-8 lg:p-12">
          <span className="mb-6 inline-flex w-max items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-indigo-600">
            <Share2 size={12} /> 合伙人裂变计划
          </span>
          <h2 className="mb-4 text-3xl font-black leading-tight tracking-tighter text-slate-800 lg:text-4xl">
            邀请高净值创作者
            <br />
            赢取 <span className="text-indigo-600">终身分成</span>
          </h2>
          <p className="mb-8 max-w-md text-sm font-medium leading-relaxed text-slate-500">
            好友使用您的邀请码注册，双方各得{" "}
            <strong className="text-amber-500">500 PT</strong>{" "}
            空投奖励。好友后续在平台的所有充值消费，您将永久获得{" "}
            <strong className="text-rose-500">10%</strong> 现金返现。
          </p>

          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-8">
              <div>
                <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  已成功邀请
                </p>
                <p className="text-2xl font-black leading-none text-slate-800">
                  12 <span className="text-xs text-slate-400">人</span>
                </p>
              </div>
              <div className="h-8 w-px bg-slate-100"></div>
              <div>
                <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-amber-500">
                  累计分成
                </p>
                <p className="text-2xl font-black leading-none text-amber-500">
                  6,000 <span className="text-xs text-amber-400">PT</span>
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowInviteAnalysis(true)}
                className="flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-600 transition-colors hover:bg-indigo-100"
              >
                <Share2 size={14} /> 邀请分析
              </button>
              <button
                onClick={() => setShowAchievements(true)}
                className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-600 transition-colors hover:bg-emerald-100"
              >
                <Award size={14} /> 我的成就
              </button>
            </div>
          </div>
        </div>

        {/* 右侧：纯白悬浮邀请卡 (抛弃廉价门票，改用高奢卡片) */}
        <div className="relative z-10 flex w-full items-center justify-center border-l border-slate-50 bg-slate-50/30 p-8 lg:w-[450px] lg:p-12">
          <div className="w-full rounded-3xl bg-white/80 p-8 shadow-[0_20px_40px_-15px_rgba(79,70,229,0.15)] ring-1 ring-white backdrop-blur-xl">
            <div className="mb-8 flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-500 shadow-md shadow-indigo-500/20">
                <Sparkles size={18} className="text-white" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                VIP Pass
              </span>
            </div>

            <p className="mb-1 text-[11px] font-bold text-slate-400">
              您的专属高阶邀请码
            </p>
            <p className="mb-8 inline-block rounded-xl border border-indigo-100/50 bg-indigo-50/50 px-4 py-2 font-mono text-4xl font-black tracking-widest text-indigo-600">
              Z8X9Q2
            </p>

            <div className="flex gap-3">
              <button
                onClick={handleCopy}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-3.5 text-xs font-black transition-all ${copied ? "border border-emerald-200 bg-emerald-50 text-emerald-600" : "transform bg-slate-900 text-white shadow-lg shadow-slate-900/10 hover:scale-[1.02] hover:bg-slate-800"}`}
              >
                {copied ? (
                  <>
                    <CheckCircle2 size={14} /> 复制成功
                  </>
                ) : (
                  <>
                    <Copy size={14} /> 复制链接
                  </>
                )}
              </button>
              <button className="flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-xs font-black text-slate-600 shadow-sm transition-colors hover:bg-slate-50">
                <QrCode size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. 双轨驱动：签到盲盒与任务流 (极简卡片网格) */}
      <div className="grid grid-cols-1 gap-6 lg:gap-10 xl:grid-cols-3">
        {/* 左侧：福利舱 (签到与盲盒合并，极度干净) */}
        <div className="flex flex-col gap-6 xl:col-span-1">
          <h3 className="flex items-center gap-2 px-2 text-lg font-black text-slate-800">
            <Gift size={20} className="text-rose-500" /> 每日福利
          </h3>

          <div className="group rounded-3xl border border-slate-100 bg-white p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] transition-colors hover:border-indigo-100">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50 text-emerald-500">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <p className="text-sm font-black text-slate-800">活跃打卡</p>
                  <p className="mt-0.5 text-[10px] font-bold text-slate-400">
                    连续 <span className="text-emerald-500">3</span> 天
                  </p>
                </div>
              </div>
              <button className="cursor-not-allowed rounded-lg bg-slate-50 px-4 py-2 text-[11px] font-black text-slate-400">
                已签到
              </button>
            </div>
            <div className="w-full rounded-lg bg-slate-50 p-3 text-xs font-medium text-slate-500">
              再签到 4 天即可获赠{" "}
              <span className="font-bold text-amber-500">1 次免费盲盒</span>。
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-3xl border border-orange-100/50 bg-gradient-to-br from-white to-orange-50/30 p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] transition-all hover:border-orange-200 hover:shadow-orange-500/5">
            <Gift
              size={100}
              className="pointer-events-none absolute -bottom-6 -right-6 text-orange-500/5 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110"
            />
            <div className="relative z-10">
              <span className="mb-3 inline-flex items-center gap-1 rounded-md bg-orange-100 px-2.5 py-1 text-[10px] font-black text-orange-600">
                <Zap size={10} fill="currentColor" /> 拼手气盲盒
              </span>
              <h4 className="mb-1 text-xl font-black tracking-tight text-slate-800">
                知阁幸运盲盒
              </h4>
              <p className="mb-6 max-w-[200px] text-xs font-medium text-slate-500">
                最高开出 10,000 积分或年度会员。
              </p>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-[11px] font-black text-orange-500">
                  <Coins size={12} /> 50 PT / 次
                </span>
                <button className="flex items-center gap-1 rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-black text-white shadow-md shadow-orange-500/20 transition-colors hover:bg-orange-600">
                  开盲盒 <ArrowUpRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 右侧：任务矩阵 (Masonry Grid 卡片布局，告别枯燥表格) */}
        <div className="flex flex-col gap-6 xl:col-span-2">
          <div className="flex flex-col gap-3 px-2">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-black text-slate-800">
                <Target size={20} className="text-indigo-500" /> 成长任务矩阵
              </h3>
              <button
                onClick={() => setShowTaskHistory(true)}
                className="text-[11px] font-bold text-indigo-500 hover:underline"
              >
                任务历史
              </button>
            </div>

            {/* 任务分类和状态筛选 */}
            <div className="flex flex-wrap gap-2">
              {/* 分类筛选 */}
              <div className="flex gap-1.5">
                {taskCategories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setActiveTaskCategory(category.id)}
                    className={`rounded-md px-3 py-1 text-[10px] font-bold transition-colors ${activeTaskCategory === category.id ? "bg-indigo-100 text-indigo-600" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>

              {/* 状态筛选 */}
              <div className="flex gap-1.5">
                {taskStatuses.map((status) => (
                  <button
                    key={status.id}
                    onClick={() => setActiveTaskStatus(status.id)}
                    className={`rounded-md px-3 py-1 text-[10px] font-bold transition-colors ${activeTaskStatus === status.id ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                  >
                    {status.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className="group flex flex-col justify-between rounded-3xl border border-slate-100 bg-white p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] transition-all hover:border-indigo-100 hover:shadow-lg hover:shadow-indigo-500/5"
              >
                <div>
                  <div className="mb-4 flex items-start justify-between">
                    <div
                      className={`h-12 w-12 rounded-2xl ${task.bg} ${task.color} flex items-center justify-center`}
                    >
                      {task.status === "completed" ? (
                        <CheckCircle2 size={22} />
                      ) : (
                        <Target size={22} />
                      )}
                    </div>
                    <span className="rounded-md border border-amber-100 bg-amber-50 px-2.5 py-1 text-[11px] font-black text-amber-500">
                      {task.reward}
                    </span>
                  </div>
                  <h4 className="mb-2 text-sm font-black text-slate-800 transition-colors group-hover:text-indigo-600">
                    {task.title}
                  </h4>
                  <p className="mb-6 line-clamp-2 text-xs font-medium leading-relaxed text-slate-500">
                    {task.desc}
                  </p>
                </div>

                <div className="mt-auto">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      完成进度
                    </span>
                    <span className="text-[10px] font-black text-slate-600">
                      {task.progress} / {task.total}
                    </span>
                  </div>
                  {/* 精致的胶囊进度条 */}
                  <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${task.status === "completed" ? "bg-emerald-400" : "bg-indigo-500"}`}
                      style={{
                        width: `${(task.progress / task.total) * 100}%`,
                      }}
                    ></div>
                  </div>

                  {/* 极其克制的行动按钮 */}
                  {task.status === "completed" ? (
                    <button className="w-full cursor-not-allowed rounded-xl border border-slate-100 bg-slate-50 py-2.5 text-xs font-black text-slate-400">
                      奖励已发放
                    </button>
                  ) : task.status === "doing" ? (
                    <button className="flex w-full items-center justify-center gap-1 rounded-xl border border-indigo-100 bg-indigo-50 py-2.5 text-xs font-black text-indigo-600 transition-colors hover:bg-indigo-100">
                      继续去完成 <ChevronRight size={14} />
                    </button>
                  ) : (
                    <button className="flex w-full transform items-center justify-center rounded-xl bg-slate-900 py-2.5 text-xs font-black text-white shadow-md shadow-slate-900/10 transition-all hover:scale-[1.02] hover:bg-slate-800">
                      立即前往
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 任务历史弹窗 */}
      {showTaskHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg">
            {/* 弹窗头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-800">任务历史</h3>
              <button
                onClick={() => setShowTaskHistory(false)}
                className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-3">
                {[
                  {
                    id: 1,
                    task: "每日活跃签到",
                    reward: "+10 PT",
                    completedAt: "2026-03-05 08:30",
                  },
                  {
                    id: 2,
                    task: "参与社区互动探讨",
                    reward: "+30 PT",
                    completedAt: "2026-03-04 15:45",
                  },
                  {
                    id: 3,
                    task: "每日活跃签到",
                    reward: "+10 PT",
                    completedAt: "2026-03-04 09:15",
                  },
                  {
                    id: 4,
                    task: "每日活跃签到",
                    reward: "+10 PT",
                    completedAt: "2026-03-03 10:20",
                  },
                ].map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-700">
                        {item.task}
                      </p>
                      <p className="text-xs text-slate-400">
                        {item.completedAt}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-emerald-500">
                      {item.reward}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="shrink-0 border-t border-slate-100 p-6">
              <button
                onClick={() => setShowTaskHistory(false)}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 邀请分析弹窗 */}
      {showInviteAnalysis && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg">
            {/* 弹窗头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-800">邀请分析</h3>
              <button
                onClick={() => setShowInviteAnalysis(false)}
                className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* 邀请数据统计 */}
              <div className="mb-6 grid grid-cols-3 gap-4">
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 text-center">
                  <p className="text-2xl font-black text-indigo-600">12</p>
                  <p className="text-[10px] font-bold text-slate-400">
                    总邀请人数
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 text-center">
                  <p className="text-2xl font-black text-amber-600">6,000</p>
                  <p className="text-[10px] font-bold text-slate-400">
                    累计分成(PT)
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 text-center">
                  <p className="text-2xl font-black text-emerald-600">8</p>
                  <p className="text-[10px] font-bold text-slate-400">
                    活跃用户
                  </p>
                </div>
              </div>

              {/* 邀请历史 */}
              <div>
                <h4 className="mb-3 text-sm font-bold text-slate-700">
                  邀请历史
                </h4>
                <div className="space-y-3">
                  {[
                    {
                      id: 1,
                      name: "张三",
                      joinedAt: "2026-03-01",
                      status: "活跃",
                    },
                    {
                      id: 2,
                      name: "李四",
                      joinedAt: "2026-02-28",
                      status: "活跃",
                    },
                    {
                      id: 3,
                      name: "王五",
                      joinedAt: "2026-02-25",
                      status: "未活跃",
                    },
                  ].map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-700">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {item.joinedAt}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-bold ${item.status === "活跃" ? "text-emerald-500" : "text-slate-400"}`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="shrink-0 border-t border-slate-100 p-6">
              <button
                onClick={() => setShowInviteAnalysis(false)}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 成就系统弹窗 */}
      {showAchievements && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg">
            {/* 弹窗头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-800">我的成就</h3>
              <button
                onClick={() => setShowAchievements(false)}
                className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-3 gap-4">
                {[
                  {
                    id: 1,
                    name: "初次邀请",
                    desc: "邀请第一个好友",
                    status: "completed",
                  },
                  {
                    id: 2,
                    name: "连续签到",
                    desc: "连续签到7天",
                    status: "completed",
                  },
                  {
                    id: 3,
                    name: "社区活跃",
                    desc: "参与10次社区互动",
                    status: "doing",
                  },
                  {
                    id: 4,
                    name: "邀请达人",
                    desc: "邀请10个好友",
                    status: "todo",
                  },
                  {
                    id: 5,
                    name: "任务大师",
                    desc: "完成50个任务",
                    status: "todo",
                  },
                  {
                    id: 6,
                    name: "知识分享",
                    desc: "分享10个资源",
                    status: "doing",
                  },
                ].map((achievement) => (
                  <div
                    key={achievement.id}
                    className={`rounded-2xl border p-4 text-center transition-all ${achievement.status === "completed" ? "border-emerald-100 bg-emerald-50" : "border-slate-100 bg-white"}`}
                  >
                    <div
                      className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full ${achievement.status === "completed" ? "bg-emerald-100 text-emerald-500" : "bg-slate-100 text-slate-400"}`}
                    >
                      <Award size={20} />
                    </div>
                    <h5 className="mb-1 text-sm font-bold text-slate-700">
                      {achievement.name}
                    </h5>
                    <p className="mb-2 text-xs text-slate-500">
                      {achievement.desc}
                    </p>
                    <span
                      className={`text-xs font-bold ${achievement.status === "completed" ? "text-emerald-500" : achievement.status === "doing" ? "text-indigo-500" : "text-slate-400"}`}
                    >
                      {achievement.status === "completed"
                        ? "已获得"
                        : achievement.status === "doing"
                          ? "进行中"
                          : "未开始"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="shrink-0 border-t border-slate-100 p-6">
              <button
                onClick={() => setShowAchievements(false)}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
