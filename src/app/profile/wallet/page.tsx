"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Wallet,
  ChevronLeft,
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
  Zap,
  Filter,
  X,
  Search,
  Clock,
  Shield,
  Coins,
  TrendingUp,
  Wallet2,
  ShieldCheck,
  Settings,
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
  const router = useRouter();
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
    const iconConfig: Record<string, { icon: any; bg: string; color: string }> =
      {
        bounty: { icon: Target, bg: "bg-emerald-100", color: "text-emerald-600" },
        resource: { icon: DownloadCloud, bg: "bg-blue-100", color: "text-blue-600" },
        topup: { icon: CreditCard, bg: "bg-amber-100", color: "text-amber-600" },
        bounty_freeze: { icon: Lock, bg: "bg-slate-100", color: "text-slate-500" },
        blindbox: { icon: Gift, bg: "bg-rose-100", color: "text-rose-600" },
      };

    const config = iconConfig[category] || {
      icon: Activity,
      bg: "bg-slate-100",
      color: "text-slate-500",
    };
    const IconComponent = config.icon;

    return (
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-lg ${config.bg} ${config.color}`}
      >
        <IconComponent size={16} />
      </div>
    );
  };

  return (
    <div className="animate-fade-in-up space-y-4 p-4">
      {/* 页面标题 */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 p-4 text-white shadow-md">
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.back()}
              className="rounded-full p-1 transition hover:bg-white/10"
              aria-label="返回"
            >
              <ChevronLeft className="h-4 w-4 text-white" />
            </button>
            <div>
              <h1 className="text-lg font-bold">资产中心</h1>
              <p className="mt-0.5 text-xs text-amber-100">管理您的积分资产与交易记录</p>
            </div>
          </div>
          <Wallet2 className="h-8 w-8 text-white/20" />
        </div>
      </div>

      {/* 资产概览卡片 */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
          <div className="mb-1 flex items-center gap-1.5">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100">
              <Coins size={12} className="text-amber-600" />
            </div>
            <span className="text-[10px] font-medium text-slate-500">可用余额</span>
          </div>
          <p className="text-lg font-bold text-amber-600">12,850</p>
          <p className="text-[10px] text-slate-400">积分(PT)</p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
          <div className="mb-1 flex items-center gap-1.5">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100">
              <Lock size={12} className="text-slate-500" />
            </div>
            <span className="text-[10px] font-medium text-slate-500">冻结资金</span>
          </div>
          <p className="text-lg font-bold text-slate-700">1,500</p>
          <p className="text-[10px] text-slate-400">积分(PT)</p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
          <div className="mb-1 flex items-center gap-1.5">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100">
              <TrendingUp size={12} className="text-emerald-600" />
            </div>
            <span className="text-[10px] font-medium text-slate-500">本月收益</span>
          </div>
          <p className="text-lg font-bold text-emerald-600">+4,580</p>
          <p className="text-[10px] text-slate-400">积分(PT)</p>
        </div>
      </div>

      {/* 快捷操作 */}
      <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
        <h3 className="mb-3 text-xs font-medium text-slate-500">快捷操作</h3>
        <div className="grid grid-cols-4 gap-2">
          <button className="flex flex-col items-center gap-1.5 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 p-3 text-white transition-transform active:scale-95">
            <CreditCard size={18} />
            <span className="text-[10px] font-medium">充值</span>
          </button>
          <button className="flex flex-col items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-3 text-slate-600 transition-colors hover:bg-slate-50">
            <ArrowUpRight size={18} />
            <span className="text-[10px] font-medium">提现</span>
          </button>
          <button
            onClick={() => setShowFundAnalysis(true)}
            className="flex flex-col items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-3 text-slate-600 transition-colors hover:bg-slate-50"
          >
            <BarChart3 size={18} />
            <span className="text-[10px] font-medium">分析</span>
          </button>
          <button
            onClick={() => setShowSecuritySettings(true)}
            className="flex flex-col items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-3 text-slate-600 transition-colors hover:bg-slate-50"
          >
            <Settings size={18} />
            <span className="text-[10px] font-medium">设置</span>
          </button>
        </div>
      </div>

      {/* 收益趋势 */}
      <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
            <BarChart3 size={14} className="text-indigo-600" />
            近7日收益趋势
          </h3>
          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-600">
            +1,860 积分(PT)
          </span>
        </div>
        <div className="flex h-24 items-end justify-between gap-1">
          {trendData.map((val, idx) => (
            <div key={idx} className="group relative flex flex-1 flex-col items-center gap-1">
              <div
                className="w-full max-w-[24px] rounded-t bg-indigo-200 transition-colors group-hover:bg-indigo-400"
                style={{ height: `${(val / maxTrend) * 80}px` }}
              />
              <span className="text-[9px] text-slate-400">{idx + 1}日</span>
              {/* Tooltip */}
              <div className="pointer-events-none absolute -top-6 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                +{val}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 收益来源占比 */}
      <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
        <h3 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-slate-800">
          <PieChart size={14} className="text-indigo-600" />
          收益来源占比
        </h3>
        <div className="mb-3 flex h-2 overflow-hidden rounded-full">
          <div className="h-full bg-emerald-400" style={{ width: "55%" }} />
          <div className="h-full bg-blue-400" style={{ width: "35%" }} />
          <div className="h-full bg-amber-400" style={{ width: "10%" }} />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-600">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              悬赏揭榜
            </span>
            <span className="font-bold text-slate-800">55%</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-600">
              <span className="h-2 w-2 rounded-full bg-blue-400" />
              干货下载
            </span>
            <span className="font-bold text-slate-800">35%</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-600">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              平台奖励
            </span>
            <span className="font-bold text-slate-800">10%</span>
          </div>
        </div>
      </div>

      {/* 安全提示 */}
      <div className="flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 p-3">
        <ShieldCheck size={16} className="text-emerald-600" />
        <p className="text-xs text-emerald-700">
          知阁平台担保交易，您的每一笔资金均由银行级风控系统全程护航。
        </p>
      </div>

      {/* 交易流水 */}
      <div className="rounded-xl border border-slate-100 bg-white shadow-sm">
        {/* 流水头部 */}
        <div className="flex flex-col gap-3 border-b border-slate-50 p-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
              <History size={14} className="text-indigo-600" />
              交易记录
            </h2>
            <button className="text-xs font-medium text-indigo-600 hover:underline">
              查看全部
            </button>
          </div>

          {/* 搜索和筛选 */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="搜索交易..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-slate-200 py-2 pl-8 pr-3 text-xs outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <button
              onClick={() => setShowAdvancedFilter(true)}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
            >
              <Filter size={12} />
              筛选
            </button>
          </div>

          {/* 交易类型标签 */}
          <div className="flex gap-1">
            {[
              { id: "all", title: "全部" },
              { id: "income", title: "收入" },
              { id: "expense", title: "支出" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                  activeTab === tab.id
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.title}
              </button>
            ))}
          </div>
        </div>

        {/* 交易列表 */}
        <div className="divide-y divide-slate-50">
          {filteredTransactions.map((tx) => (
            <div
              key={tx.id}
              onClick={() => handleTransactionClick(tx)}
              className="group flex cursor-pointer items-center justify-between p-4 transition-colors hover:bg-slate-50"
            >
              <div className="flex items-center gap-3">
                {renderTxIcon(tx.category)}
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-medium text-slate-800">
                      {tx.title}
                    </h3>
                    {tx.status === "frozen" && (
                      <span className="rounded bg-slate-100 px-1 py-0.5 text-[9px] text-slate-500">
                        冻结中
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400">
                    {tx.time} · {tx.desc}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p
                  className={`text-sm font-bold ${
                    tx.type === "income" ? "text-emerald-600" : "text-slate-700"
                  }`}
                >
                  {tx.amount}
                </p>
                <p className="text-[9px] text-slate-400">积分(PT)</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 交易详情弹窗 */}
      {showTransactionDetail && selectedTransaction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-xl bg-white shadow-lg">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-4">
              <h3 className="font-bold text-slate-800">交易详情</h3>
              <button
                onClick={() => setShowTransactionDetail(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <div className="mb-4 text-center">
                <p
                  className={`text-2xl font-bold ${
                    selectedTransaction.type === "income"
                      ? "text-emerald-600"
                      : "text-slate-700"
                  }`}
                >
                  {selectedTransaction.amount} 积分(PT)
                </p>
                <p className="text-sm text-slate-600">{selectedTransaction.title}</p>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                  <span className="text-xs text-slate-500">交易时间</span>
                  <span className="text-xs font-medium text-slate-800">{selectedTransaction.time}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                  <span className="text-xs text-slate-500">交易状态</span>
                  <span className={`text-xs font-medium ${selectedTransaction.status === "success" ? "text-emerald-600" : "text-slate-600"}`}>
                    {selectedTransaction.status === "success" ? "成功" : "冻结中"}
                  </span>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                  <span className="text-xs text-slate-500">交易类型</span>
                  <span className="text-xs font-medium text-slate-800">
                    {selectedTransaction.type === "income" ? "收入" : "支出"}
                  </span>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                  <span className="text-xs text-slate-500">订单号</span>
                  <span className="text-xs font-medium text-slate-800">{selectedTransaction.desc}</span>
                </div>
              </div>
            </div>
            <div className="shrink-0 border-t border-slate-100 p-4">
              <button
                onClick={() => setShowTransactionDetail(false)}
                className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 高级筛选弹窗 */}
      {showAdvancedFilter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-sm flex-col overflow-hidden rounded-xl bg-white shadow-lg">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-4">
              <h3 className="font-bold text-slate-800">筛选条件</h3>
              <button
                onClick={() => setShowAdvancedFilter(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <div className="mb-4">
                <label className="mb-2 block text-xs font-bold text-slate-700">时间范围</label>
                <div className="flex flex-wrap gap-2">
                  {timeRanges.map((range) => (
                    <button
                      key={range.id}
                      onClick={() => setTimeRange(range.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        timeRange === range.id
                          ? "bg-indigo-100 text-indigo-600"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {range.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-4">
                <label className="mb-2 block text-xs font-bold text-slate-700">交易分类</label>
                <div className="space-y-2">
                  {transactionCategories.map((category) => (
                    <label key={category.id} className="flex items-center gap-2">
                      <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-indigo-600" />
                      <span className="text-xs text-slate-700">{category.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="shrink-0 border-t border-slate-100 p-4">
              <div className="flex gap-2">
                <button className="flex-1 rounded-lg border border-slate-200 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50">
                  重置
                </button>
                <button
                  onClick={() => setShowAdvancedFilter(false)}
                  className="flex-1 rounded-lg bg-indigo-600 py-2 text-xs font-bold text-white transition-colors hover:bg-indigo-700"
                >
                  应用
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 资金分析弹窗 */}
      {showFundAnalysis && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-xl bg-white shadow-lg">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-4">
              <h3 className="font-bold text-slate-800">资金分析</h3>
              <button
                onClick={() => setShowFundAnalysis(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <div className="mb-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-emerald-50 p-3 text-center">
                  <p className="mb-1 text-[10px] text-emerald-600">总收入</p>
                  <p className="text-lg font-bold text-emerald-600">+12,850</p>
                  <p className="text-[10px] text-emerald-400">积分(PT)</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 text-center">
                  <p className="mb-1 text-[10px] text-slate-500">总支出</p>
                  <p className="text-lg font-bold text-slate-700">-3,550</p>
                  <p className="text-[10px] text-slate-400">积分(PT)</p>
                </div>
              </div>
              <div className="mb-4">
                <h4 className="mb-2 text-xs font-bold text-slate-700">收支趋势</h4>
                <div className="flex h-32 items-end justify-around rounded-lg bg-slate-50 p-3">
                  {[120, 250, 180, 400, 310, 520, 380].map((val, idx) => (
                    <div key={idx} className="flex flex-col items-center gap-1">
                      <div
                        className="w-6 rounded-t bg-indigo-400"
                        style={{ height: `${(val / 520) * 80}px` }}
                      />
                      <span className="text-[9px] text-slate-400">{idx + 1}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="mb-2 text-xs font-bold text-slate-700">交易类型分布</h4>
                <div className="space-y-2">
                  {[
                    { category: "悬赏揭榜", percentage: 55, color: "bg-emerald-400" },
                    { category: "干货下载", percentage: 35, color: "bg-blue-400" },
                    { category: "平台奖励", percentage: 10, color: "bg-amber-400" },
                  ].map((item, index) => (
                    <div key={index}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-slate-600">{item.category}</span>
                        <span className="font-bold text-slate-800">{item.percentage}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className={`h-full ${item.color}`} style={{ width: `${item.percentage}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="shrink-0 border-t border-slate-100 p-4">
              <button
                onClick={() => setShowFundAnalysis(false)}
                className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 安全设置弹窗 */}
      {showSecuritySettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-sm flex-col overflow-hidden rounded-xl bg-white shadow-lg">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-4">
              <h3 className="font-bold text-slate-800">安全设置</h3>
              <button
                onClick={() => setShowSecuritySettings(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <div className="mb-4 rounded-lg border border-emerald-100 bg-emerald-50 p-3">
                <div className="flex items-center gap-2">
                  <Shield size={16} className="text-emerald-600" />
                  <div>
                    <p className="text-xs font-bold text-emerald-700">安全等级：高</p>
                    <p className="text-[10px] text-emerald-600">您的账户安全状态良好</p>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
                  <div>
                    <p className="text-xs font-bold text-slate-700">交易密码</p>
                    <p className="text-[10px] text-slate-400">保护资金安全</p>
                  </div>
                  <button className="rounded-lg bg-indigo-600 px-3 py-1.5 text-[10px] font-bold text-white">
                    设置
                  </button>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
                  <div>
                    <p className="text-xs font-bold text-slate-700">资金变动提醒</p>
                    <p className="text-[10px] text-slate-400">收到变动时通知您</p>
                  </div>
                  <div className="h-5 w-9 cursor-pointer rounded-full bg-indigo-500">
                    <div className="ml-4 mt-0.5 h-4 w-4 rounded-full bg-white" />
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
                  <div>
                    <p className="text-xs font-bold text-slate-700">提现方式</p>
                    <p className="text-[10px] text-slate-400">微信支付</p>
                  </div>
                  <button className="text-[10px] font-bold text-indigo-600">
                    修改
                  </button>
                </div>
              </div>
            </div>
            <div className="shrink-0 border-t border-slate-100 p-4">
              <button
                onClick={() => setShowSecuritySettings(false)}
                className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
