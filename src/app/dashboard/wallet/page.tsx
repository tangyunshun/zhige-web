"use client";

import React, { useState } from "react";
import {
  Wallet,
  ShieldCheck,
  ArrowDownRight,
  ArrowUpRight,
  CreditCard,
  History,
  Target,
  DownloadCloud,
  Gift,
  ChevronRight,
  Activity,
  Lock,
  BarChart3,
  PieChart,
  Calendar,
  Zap,
  Filter,
  X,
  Search,
  Clock,
  Edit3,
  Trash2,
  Settings,
  Shield,
  FileText,
  DollarSign,
  CreditCard as CreditCardIcon,
  RefreshCw,
  Coins,
} from "lucide-react";

// ================= 模拟数据 =================
const transactions = [
  {
    id: 1,
    type: "income",
    category: "bounty",
    title: "悬赏揭榜成功入账",
    desc: "订单号: #BTY-1024",
    amount: "+3,000",
    time: "今天 14:20",
    status: "success",
  },
  {
    id: 2,
    type: "income",
    category: "resource",
    title: "干货资源被下载",
    desc: "《Figma 高级组件库》",
    amount: "+150",
    time: "今天 10:15",
    status: "success",
  },
  {
    id: 3,
    type: "expense",
    category: "bounty_freeze",
    title: "发布悬赏资金托管",
    desc: "订单号: #BTY-1025",
    amount: "-1,500",
    time: "昨天 16:30",
    status: "frozen",
  },
  {
    id: 4,
    type: "income",
    category: "topup",
    title: "微信支付充值积分",
    desc: "流水号: WX20260304",
    amount: "+5,000",
    time: "2026-03-04",
    status: "success",
  },
  {
    id: 5,
    type: "expense",
    category: "blindbox",
    title: "开启幸运盲盒",
    desc: "消耗积分抽取福利",
    amount: "-50",
    time: "2026-03-03",
    status: "success",
  },
];

// 模拟 7 天收益趋势数据
const trendData = [120, 250, 180, 400, 310, 520, 380];
const maxTrend = Math.max(...trendData);

export default function WalletPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [showTransactionDetail, setShowTransactionDetail] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [showAdvancedFilter, setShowAdvancedFilter] = useState(false);
  const [showFundAnalysis, setShowFundAnalysis] = useState(false);
  const [showSecuritySettings, setShowSecuritySettings] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [timeRange, setTimeRange] = useState("7d");

  // 模拟时间范围选项
  const timeRanges = [
    { id: "7d", label: "近7天" },
    { id: "30d", label: "近30天" },
    { id: "90d", label: "近90天" },
    { id: "1y", label: "近1年" },
    { id: "custom", label: "自定义" },
  ];

  // 模拟交易分类
  const transactionCategories = [
    { id: "all", label: "全部分类" },
    { id: "bounty", label: "悬赏揭榜" },
    { id: "resource", label: "干货下载" },
    { id: "topup", label: "充值" },
    { id: "blindbox", label: "盲盒" },
    { id: "bounty_freeze", label: "悬赏托管" },
  ];

  // 处理交易点击
  const handleTransactionClick = (transaction: any) => {
    setSelectedTransaction(transaction);
    setShowTransactionDetail(true);
  };

  // 筛选交易
  const filteredTransactions = transactions.filter((transaction) => {
    const typeMatch = activeTab === "all" || transaction.type === activeTab;
    const searchMatch =
      searchTerm === "" ||
      transaction.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.desc.toLowerCase().includes(searchTerm.toLowerCase());
    return typeMatch && searchMatch;
  });

  const renderTxIcon = (category: string) => {
    switch (category) {
      case "bounty":
        return (
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-500">
            <Target size={18} />
          </div>
        );
      case "resource":
        return (
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-500">
            <DownloadCloud size={18} />
          </div>
        );
      case "topup":
        return (
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-100 bg-amber-50 text-amber-500">
            <CreditCard size={18} />
          </div>
        );
      case "bounty_freeze":
        return (
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
            <Lock size={18} />
          </div>
        );
      case "blindbox":
        return (
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-orange-100 bg-orange-50 text-orange-500">
            <Gift size={18} />
          </div>
        );
      default:
        return (
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-100 bg-slate-50 text-slate-400">
            <Activity size={18} />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 pb-32 font-sans text-slate-800 selection:bg-amber-200 selection:text-amber-900 md:p-6 lg:p-8">
      {/* 1. 紧凑型头部 (不再占据巨大空间) */}
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-black tracking-tight text-slate-900">
            <Wallet size={24} className="text-amber-500" /> 资产与对账中心
          </h1>
          <p className="text-xs font-medium text-slate-500">
            精确管理您的每一笔积分变动与收益来源。
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-black text-slate-600 transition-all hover:bg-slate-50">
            <Calendar size={14} /> 账单导出
          </button>
        </div>
      </div>

      {/* 2. 核心大厂布局：极高密度的三维仪表盘 */}
      <div className="mb-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* ================= 左侧大区：核心指标与趋势 (占 8 列) ================= */}
        <div className="flex flex-col gap-5 lg:col-span-8">
          {/* 指标三合一联排卡片 (紧凑、对比强烈) */}
          <div className="flex flex-col divide-y divide-slate-50 rounded-2xl border border-slate-100 bg-white p-1 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.02)] sm:flex-row sm:divide-x sm:divide-y-0">
            {/* 可用积分 (高亮主推) */}
            <div className="relative flex-1 overflow-hidden p-5">
              <div className="pointer-events-none absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-gradient-to-br from-amber-50 to-orange-50/20"></div>
              <div className="relative z-10 mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-50 text-amber-500">
                  <Coins size={12} />
                </span>
                <span className="text-xs font-bold uppercase tracking-widest text-slate-500">
                  可用余额
                </span>
              </div>
              <div className="relative z-10 flex items-baseline gap-1">
                <p className="text-4xl font-black leading-none tracking-tighter text-amber-500">
                  12,850
                </p>
                <p className="text-xs font-bold text-amber-400">PT</p>
              </div>
            </div>

            {/* 冻结资金 (低调灰色) */}
            <div className="flex-1 p-5">
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-50 text-slate-400">
                  <Lock size={12} />
                </span>
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                  悬赏托管冻结
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <p className="text-2xl font-black leading-none tracking-tighter text-slate-700">
                  1,500
                </p>
                <p className="text-[10px] font-bold text-slate-400">PT</p>
              </div>
            </div>

            {/* 本月收益 (绿色增长) */}
            <div className="flex-1 p-5">
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-500">
                  <ArrowDownRight size={12} />
                </span>
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                  本月净收益
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <p className="text-2xl font-black leading-none tracking-tighter text-emerald-500">
                  +4,580
                </p>
                <p className="text-[10px] font-bold text-emerald-400">PT</p>
              </div>
            </div>
          </div>

          {/* 收益趋势图表区 (用纯 CSS 构建的精致迷你图，极大地丰富了页面) */}
          <div className="flex flex-1 flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.02)] md:p-6">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-black text-slate-800">
                <BarChart3 size={16} className="text-indigo-500" /> 近 7
                日收益趋势走势
              </h3>
              <span className="rounded-md border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-[10px] font-bold text-indigo-500">
                过去一周总入账: +1,860 PT
              </span>
            </div>
            {/* 纯 CSS 迷你柱状图 */}
            <div className="flex min-h-[140px] flex-1 items-end justify-between gap-2 border-b border-slate-100 px-2 pb-2">
              {trendData.map((val, idx) => (
                <div
                  key={idx}
                  className="group relative flex h-full flex-1 items-end justify-center"
                >
                  {/* 柱子 */}
                  <div
                    className="relative w-full max-w-[32px] cursor-pointer rounded-t-lg bg-indigo-50 transition-colors group-hover:bg-indigo-400"
                    style={{ height: `${(val / maxTrend) * 100}%` }}
                  >
                    {/* Hover 提示 */}
                    <div className="pointer-events-none absolute -top-8 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded bg-slate-800 px-2 py-1 text-[10px] font-black text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                      +{val} PT
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {/* X 轴刻度 */}
            <div className="flex justify-between px-2 pt-2 text-[10px] font-bold uppercase text-slate-400">
              <span>03/01</span>
              <span>03/02</span>
              <span>03/03</span>
              <span>03/04</span>
              <span>03/05</span>
              <span>03/06</span>
              <span>今天</span>
            </div>
          </div>
        </div>

        {/* ================= 右侧大区：高频操作与占比分析 (占 4 列) ================= */}
        <div className="flex flex-col gap-5 lg:col-span-4">
          {/* 快捷金库指令台 (Quick Actions) */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.02)]">
            <h3 className="mb-4 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-400">
              <Zap size={14} /> 快捷指令
            </h3>
            <div className="flex flex-col gap-3">
              <button className="flex w-full transform items-center justify-between rounded-xl bg-gradient-to-r from-amber-500 to-orange-400 p-3.5 font-black text-white transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-orange-500/20">
                <span className="flex items-center gap-2">
                  <CreditCard size={16} /> 充值积分 (PT)
                </span>
                <ChevronRight size={16} className="opacity-70" />
              </button>
              <button className="flex w-full items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3.5 font-black text-slate-700 transition-all hover:border-indigo-100 hover:bg-indigo-50 hover:text-indigo-600">
                <span className="flex items-center gap-2">
                  <ArrowUpRight size={16} /> 申请提现
                </span>
                <ChevronRight size={16} className="text-slate-300" />
              </button>
              <button
                onClick={() => setShowFundAnalysis(true)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3.5 font-black text-slate-700 transition-all hover:border-indigo-100 hover:bg-indigo-50 hover:text-indigo-600"
              >
                <span className="flex items-center gap-2">
                  <BarChart3 size={16} /> 资金分析
                </span>
                <ChevronRight size={16} className="text-slate-300" />
              </button>
              <button
                onClick={() => setShowSecuritySettings(true)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3.5 font-black text-slate-700 transition-all hover:border-indigo-100 hover:bg-indigo-50 hover:text-indigo-600"
              >
                <span className="flex items-center gap-2">
                  <Shield size={16} /> 安全设置
                </span>
                <ChevronRight size={16} className="text-slate-300" />
              </button>
              {/* 安全提示 */}
              <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-emerald-100/50 bg-emerald-50/50 p-2.5 text-[10px] font-medium text-emerald-600">
                <ShieldCheck size={14} className="mt-0.5 shrink-0" />
                <p>
                  知阁平台担保交易，您的每一笔资金均由银行级风控系统全程护航。
                </p>
              </div>
            </div>
          </div>

          {/* 收益来源占比分析 (Analytics - 填充空白、增加专业度) */}
          <div className="flex flex-1 flex-col justify-center rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.02)]">
            <h3 className="mb-4 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-400">
              <PieChart size={14} /> 历史总收益占比
            </h3>

            {/* 精美的层叠进度条 */}
            <div className="mb-5 flex h-3 w-full overflow-hidden rounded-full">
              <div
                className="h-full bg-emerald-400"
                style={{ width: "55%" }}
                title="悬赏揭榜 (55%)"
              ></div>
              <div
                className="h-full bg-blue-400"
                style={{ width: "35%" }}
                title="干货下载 (35%)"
              ></div>
              <div
                className="h-full bg-amber-400"
                style={{ width: "10%" }}
                title="平台奖励 (10%)"
              ></div>
            </div>

            {/* 图例区 */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400"></span>{" "}
                  悬赏揭榜
                </span>
                <span className="text-slate-800">55%</span>
              </div>
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-400"></span>{" "}
                  干货下载
                </span>
                <span className="text-slate-800">35%</span>
              </div>
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400"></span>{" "}
                  平台推广奖励
                </span>
                <span className="text-slate-800">10%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. 流水账单全景流 (Timeline Feed - 更紧凑，信息密度更高) */}
      <div className="overflow-hidden rounded-[1.5rem] border border-slate-100 bg-white shadow-[0_2px_15px_-3px_rgba(0,0,0,0.02)]">
        {/* 流水控制台 */}
        <div className="flex flex-col gap-4 border-b border-slate-50 bg-slate-50/30 px-5 py-4 md:flex-row md:items-center md:justify-between md:px-6">
          <h2 className="flex items-center gap-2 text-base font-black text-slate-800 whitespace-nowrap">
            <History size={18} className="text-indigo-500" /> 近期交易流水
          </h2>

          <div className="w-full space-y-3 md:flex md:items-center md:gap-3 md:space-y-0">
            {/* 搜索框 */}
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300"
                size={14}
              />
              <input
                type="text"
                placeholder="搜索交易..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-transparent bg-slate-100 py-2 pl-9 pr-4 text-sm outline-none transition-all placeholder:text-slate-400 focus:border-indigo-200 focus:bg-white focus:ring-2 focus:ring-indigo-50 md:w-64"
              />
            </div>

            {/* 时间范围 */}
            <div className="relative">
              <button
                onClick={() => setShowAdvancedFilter(!showAdvancedFilter)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50"
              >
                <Clock size={14} />
                {timeRanges.find((r) => r.id === timeRange)?.label}
                <ChevronRight size={14} />
              </button>
            </div>

            {/* 交易类型 */}
            <div className="flex rounded-lg bg-slate-100 p-1">
              {[
                { id: "all", title: "全部" },
                { id: "income", title: "收入" },
                { id: "expense", title: "支出" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-w-[60px] rounded-md px-3 py-1.5 text-[11px] font-black transition-all ${activeTab === tab.id ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                >
                  {tab.title}
                </button>
              ))}
            </div>

            <button className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-500">
              <Filter size={14} />
            </button>
          </div>
        </div>

        {/* 高密度流水列表 (列表更紧凑，绝不空洞) */}
        <div>
          <div className="divide-y divide-slate-50/80">
            {filteredTransactions.map((tx) => (
              <div
                key={tx.id}
                onClick={() => handleTransactionClick(tx)}
                className="group flex cursor-pointer items-center justify-between px-5 py-3.5 transition-colors hover:bg-slate-50/60 md:px-6"
              >
                <div className="flex items-center gap-4">
                  {renderTxIcon(tx.category)}

                  <div>
                    <div className="mb-0.5 flex items-center gap-2">
                      <h3 className="text-sm font-black text-slate-800 transition-colors group-hover:text-indigo-600">
                        {tx.title}
                      </h3>
                      {tx.status === "frozen" && (
                        <span className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[9px] font-black text-slate-400">
                          资金冻结中
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
                      <span>{tx.time}</span>
                      <span className="hidden h-0.5 w-0.5 rounded-full bg-slate-300 sm:inline-block"></span>
                      <span className="hidden max-w-[240px] truncate sm:inline-block">
                        {tx.desc}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 pl-4">
                  <p
                    className={`text-base font-black tracking-tight ${tx.type === "income" ? "text-emerald-500" : "text-slate-700"}`}
                  >
                    {tx.amount}{" "}
                    <span className="text-[9px] uppercase opacity-70">PT</span>
                  </p>
                  <ChevronRight
                    size={14}
                    className="text-slate-300 transition-colors group-hover:text-indigo-400"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-50 bg-slate-50/30 px-5 py-3">
            <button className="w-full rounded-lg border border-transparent py-2 text-xs font-bold text-slate-400 transition-colors hover:border-indigo-100 hover:bg-indigo-50 hover:text-indigo-600">
              查看历史全量账单
            </button>
          </div>
        </div>
      </div>

      {/* 交易详情弹窗 */}
      {showTransactionDetail && selectedTransaction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg">
            {/* 弹窗头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-800">交易详情</h3>
              <button
                onClick={() => setShowTransactionDetail(false)}
                className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="mb-6">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-700">
                      {selectedTransaction.title}
                    </p>
                    <p className="text-xs text-slate-400">
                      {selectedTransaction.desc}
                    </p>
                  </div>
                  <p
                    className={`text-2xl font-black ${selectedTransaction.type === "income" ? "text-emerald-500" : "text-slate-700"}`}
                  >
                    {selectedTransaction.amount} PT
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                    <p className="mb-1 text-xs font-bold uppercase tracking-widest text-slate-400">
                      交易时间
                    </p>
                    <p className="text-sm font-bold text-slate-700">
                      {selectedTransaction.time}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                    <p className="mb-1 text-xs font-bold uppercase tracking-widest text-slate-400">
                      交易状态
                    </p>
                    <p
                      className={`text-sm font-bold ${selectedTransaction.status === "success" ? "text-emerald-500" : "text-slate-700"}`}
                    >
                      {selectedTransaction.status === "success"
                        ? "成功"
                        : "资金冻结中"}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                    <p className="mb-1 text-xs font-bold uppercase tracking-widest text-slate-400">
                      交易类型
                    </p>
                    <p className="text-sm font-bold text-slate-700">
                      {selectedTransaction.type === "income" ? "收入" : "支出"}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                    <p className="mb-1 text-xs font-bold uppercase tracking-widest text-slate-400">
                      交易分类
                    </p>
                    <p className="text-sm font-bold text-slate-700">
                      {
                        transactionCategories.find(
                          (c) => c.id === selectedTransaction.category,
                        )?.label
                      }
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-400">
                  交易备注
                </p>
                <textarea
                  placeholder="添加交易备注..."
                  className="w-full rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50"
                  rows={3}
                />
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="shrink-0 border-t border-slate-100 p-6">
              <div className="flex gap-3">
                <button className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50">
                  导出凭证
                </button>
                <button
                  onClick={() => setShowTransactionDetail(false)}
                  className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
                >
                  关闭
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 高级筛选弹窗 */}
      {showAdvancedFilter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg">
            {/* 弹窗头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-800">高级筛选</h3>
              <button
                onClick={() => setShowAdvancedFilter(false)}
                className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* 时间范围 */}
              <div className="mb-6">
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  时间范围
                </label>
                <div className="flex flex-wrap gap-2">
                  {timeRanges.map((range) => (
                    <button
                      key={range.id}
                      onClick={() => setTimeRange(range.id)}
                      className={`rounded-md px-3 py-1.5 text-sm font-bold transition-colors ${timeRange === range.id ? "bg-indigo-100 text-indigo-600" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                    >
                      {range.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 交易分类 */}
              <div className="mb-6">
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  交易分类
                </label>
                <div className="space-y-2">
                  {transactionCategories.map((category) => (
                    <label
                      key={category.id}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-sm text-slate-700">
                        {category.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 金额范围 */}
              <div className="mb-6">
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  金额范围
                </label>
                <div className="flex gap-3">
                  <input
                    type="number"
                    placeholder="最小金额"
                    className="flex-1 rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50"
                  />
                  <input
                    type="number"
                    placeholder="最大金额"
                    className="flex-1 rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50"
                  />
                </div>
              </div>

              {/* 交易状态 */}
              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  交易状态
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      defaultChecked
                    />
                    <span className="text-sm text-slate-700">成功</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-700">资金冻结中</span>
                  </label>
                </div>
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="shrink-0 border-t border-slate-100 p-6">
              <div className="flex gap-3">
                <button className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50">
                  重置
                </button>
                <button
                  onClick={() => setShowAdvancedFilter(false)}
                  className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
                >
                  应用筛选
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 资金分析弹窗 */}
      {showFundAnalysis && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg">
            {/* 弹窗头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-800">资金分析</h3>
              <button
                onClick={() => setShowFundAnalysis(false)}
                className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* 收支概览 */}
              <div className="mb-8 grid grid-cols-2 gap-4">
                <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-4">
                  <p className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-600">
                    总收入
                  </p>
                  <p className="text-2xl font-black text-emerald-500">
                    +12,850 PT
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                  <p className="mb-1 text-xs font-bold uppercase tracking-widest text-slate-600">
                    总支出
                  </p>
                  <p className="text-2xl font-black text-slate-700">
                    -3,550 PT
                  </p>
                </div>
              </div>

              {/* 收支趋势 */}
              <div className="mb-8">
                <h4 className="mb-4 text-sm font-bold text-slate-700">
                  收支趋势
                </h4>
                <div className="rounded-lg border border-slate-100 bg-white p-4">
                  {/* 模拟趋势图表 */}
                  <div className="flex h-64 items-end justify-around rounded-lg bg-slate-50 p-4">
                    {[120, 250, 180, 400, 310, 520, 380].map((val, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col items-center gap-2"
                      >
                        <div
                          className="w-8 rounded-t-lg bg-indigo-500 transition-colors hover:bg-indigo-600"
                          style={{ height: `${(val / 520) * 160}px` }}
                        ></div>
                        <span className="text-xs text-slate-500">
                          03/{idx + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 交易类型分布 */}
              <div>
                <h4 className="mb-4 text-sm font-bold text-slate-700">
                  交易类型分布
                </h4>
                <div className="space-y-3">
                  {[
                    {
                      category: "悬赏揭榜",
                      percentage: 55,
                      color: "bg-emerald-400",
                    },
                    {
                      category: "干货下载",
                      percentage: 35,
                      color: "bg-blue-400",
                    },
                    {
                      category: "平台奖励",
                      percentage: 10,
                      color: "bg-amber-400",
                    },
                  ].map((item, index) => (
                    <div key={index}>
                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-700">
                          {item.category}
                        </span>
                        <span className="text-sm font-bold text-slate-700">
                          {item.percentage}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full ${item.color}`}
                          style={{ width: `${item.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="shrink-0 border-t border-slate-100 p-6">
              <div className="flex gap-3">
                <button className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50">
                  导出报表
                </button>
                <button
                  onClick={() => setShowFundAnalysis(false)}
                  className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
                >
                  关闭
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 安全设置弹窗 */}
      {showSecuritySettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg">
            {/* 弹窗头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-800">安全设置</h3>
              <button
                onClick={() => setShowSecuritySettings(false)}
                className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* 交易密码 */}
              <div className="mb-6">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-700">
                      交易密码
                    </h4>
                    <p className="text-xs text-slate-400">
                      设置交易密码保护资金安全
                    </p>
                  </div>
                  <button className="text-sm font-bold text-indigo-500 hover:underline">
                    立即设置
                  </button>
                </div>
              </div>

              {/* 资金变动提醒 */}
              <div className="mb-6">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-700">
                      资金变动提醒
                    </h4>
                    <p className="text-xs text-slate-400">
                      收到资金变动时通知您
                    </p>
                  </div>
                  <button className="relative h-6 w-11 cursor-pointer rounded-full bg-indigo-500 transition-colors">
                    <span className="absolute right-1 top-1 h-4 w-4 rounded-full bg-white transition-transform"></span>
                  </button>
                </div>
              </div>

              {/* 安全等级 */}
              <div className="mb-6">
                <h4 className="mb-3 text-sm font-bold text-slate-700">
                  安全等级
                </h4>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-500">
                      <Shield size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-700">
                        安全等级：高
                      </p>
                      <p className="text-xs text-slate-400">
                        您的账户安全状态良好
                      </p>
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full bg-emerald-400"
                      style={{ width: "85%" }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* 提现设置 */}
              <div>
                <h4 className="mb-3 text-sm font-bold text-slate-700">
                  提现设置
                </h4>
                <div className="space-y-3">
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                    <p className="mb-1 text-sm font-bold text-slate-700">
                      提现方式
                    </p>
                    <p className="mb-2 text-xs text-slate-400">微信支付</p>
                    <button className="text-xs font-bold text-indigo-500 hover:underline">
                      修改
                    </button>
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                    <p className="mb-1 text-sm font-bold text-slate-700">
                      提现限额
                    </p>
                    <p className="text-xs text-slate-400">
                      单笔最小 100 PT，最大 50,000 PT
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="shrink-0 border-t border-slate-100 p-6">
              <button
                onClick={() => setShowSecuritySettings(false)}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
              >
                保存并关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
