"use client";

import React, { useState } from "react";
import {
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  Clock,
  XCircle,
  Eye,
  Search,
  Filter,
  Calendar,
  Download,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Wallet,
  Crown,
  X,
  FileText,
  CreditCard,
  Smartphone,
  Banknote,
  Coins,
  Gift,
  ShoppingCart,
  RotateCcw,
} from "lucide-react";

interface Transaction {
  id: string;
  type: "recharge" | "withdrawal" | "purchase" | "sale" | "reward" | "refund" | "bonus";
  userId: string;
  userName: string;
  userAvatar: string;
  isVip: boolean;
  amount: number;
  balance: number;
  description: string;
  status: "success" | "pending" | "failed";
  createdAt: string;
  relatedId?: string;
  paymentMethod?: string;
}

const transactions: Transaction[] = [
  {
    id: "TXN-2026001",
    type: "recharge",
    userId: "10042",
    userName: "架构老炮",
    userAvatar: "A",
    isVip: true,
    amount: 500,
    balance: 3200,
    description: "账户充值",
    status: "success",
    createdAt: "2026-03-06 15:30",
    paymentMethod: "alipay",
  },
  {
    id: "TXN-2026002",
    type: "purchase",
    userId: "10086",
    userName: "数据小王子",
    userAvatar: "S",
    isVip: false,
    amount: -99,
    balance: 580,
    description: "购买资源：Python数据分析实战教程",
    status: "success",
    createdAt: "2026-03-06 14:20",
    relatedId: "RES-8845",
  },
  {
    id: "TXN-2026003",
    type: "sale",
    userId: "10042",
    userName: "架构老炮",
    userAvatar: "A",
    isVip: true,
    amount: 158,
    balance: 2700,
    description: "资源销售：Vue3企业级后台模板",
    status: "success",
    createdAt: "2026-03-06 13:15",
    relatedId: "RES-8867",
  },
  {
    id: "TXN-2026004",
    type: "withdrawal",
    userId: "10023",
    userName: "键盘侠",
    userAvatar: "J",
    isVip: false,
    amount: -150,
    balance: 0,
    description: "提现到支付宝",
    status: "success",
    createdAt: "2026-03-06 11:30",
    paymentMethod: "alipay",
  },
  {
    id: "TXN-2026005",
    type: "reward",
    userId: "10088",
    userName: "社区观察员",
    userAvatar: "G",
    isVip: true,
    amount: 50,
    balance: 3650,
    description: "优质内容奖励",
    status: "success",
    createdAt: "2026-03-06 10:45",
  },
  {
    id: "TXN-2026006",
    type: "refund",
    userId: "10015",
    userName: "副业达人",
    userAvatar: "F",
    isVip: false,
    amount: 199,
    balance: 450,
    description: "资源退款：某副业项目资料",
    status: "success",
    createdAt: "2026-03-06 09:20",
    relatedId: "RES-8850",
  },
  {
    id: "TXN-2026007",
    type: "bonus",
    userId: "10156",
    userName: "刷量小号",
    userAvatar: "S",
    isVip: false,
    amount: 10,
    balance: 60,
    description: "签到奖励",
    status: "success",
    createdAt: "2026-03-06 08:00",
  },
  {
    id: "TXN-2026008",
    type: "purchase",
    userId: "10042",
    userName: "架构老炮",
    userAvatar: "A",
    isVip: true,
    amount: -299,
    balance: 2542,
    description: "购买资源：微服务架构设计模式",
    status: "pending",
    createdAt: "2026-03-05 16:45",
    relatedId: "RES-8878",
  },
];

const typeConfig: Record<string, { label: string; icon: React.ElementType; color: string; bgColor: string }> = {
  recharge: { label: "充值", icon: Wallet, color: "text-emerald-600", bgColor: "bg-emerald-100" },
  withdrawal: { label: "提现", icon: Banknote, color: "text-rose-600", bgColor: "bg-rose-100" },
  purchase: { label: "购买", icon: ShoppingCart, color: "text-amber-600", bgColor: "bg-amber-100" },
  sale: { label: "销售", icon: Coins, color: "text-blue-600", bgColor: "bg-blue-100" },
  reward: { label: "奖励", icon: Gift, color: "text-violet-600", bgColor: "bg-violet-100" },
  refund: { label: "退款", icon: RotateCcw, color: "text-indigo-600", bgColor: "bg-indigo-100" },
  bonus: { label: "红包", icon: CreditCard, color: "text-pink-600", bgColor: "bg-pink-100" },
};

export default function LedgerPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [dateRange, setDateRange] = useState("today");
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const filteredTransactions = transactions.filter((t) => {
    const matchType = filterType === "all" || t.type === filterType;
    const matchStatus = filterStatus === "all" || t.status === filterStatus;
    const matchSearch =
      t.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchType && matchStatus && matchSearch;
  });

  const totalIncome = transactions.filter((t) => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.amount < 0).reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const todayTransactions = transactions.filter((t) => t.createdAt.startsWith("2026-03-06")).length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "success": return { label: "成功", bg: "bg-emerald-100", text: "text-emerald-600" };
      case "pending": return { label: "处理中", bg: "bg-amber-100", text: "text-amber-600" };
      case "failed": return { label: "失败", bg: "bg-rose-100", text: "text-rose-600" };
      default: return { label: status, bg: "bg-slate-100", text: "text-slate-600" };
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#F8FAFC] p-4 pb-24 font-sans text-slate-800 md:p-6 lg:p-8">
      {/* 页面头部 */}
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-xl font-bold text-slate-800">全局流水</h1>
          <p className="mt-1 text-sm text-slate-500">查看平台所有资金流动记录</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <Download size={16} /> 导出报表
          </button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
              <TrendingUp size={20} className="text-emerald-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">+¥{totalIncome}</div>
              <div className="text-xs text-slate-500">今日收入</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100">
              <TrendingDown size={20} className="text-rose-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">-¥{totalExpense}</div>
              <div className="text-xs text-slate-500">今日支出</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <Receipt size={20} className="text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">{todayTransactions}</div>
              <div className="text-xs text-slate-500">今日交易</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100">
              <BarChart3 size={20} className="text-violet-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">¥{totalIncome - totalExpense}</div>
              <div className="text-xs text-slate-500">净收益</div>
            </div>
          </div>
        </div>
      </div>

      {/* 筛选和搜索 */}
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">全部类型</option>
            <option value="recharge">充值</option>
            <option value="withdrawal">提现</option>
            <option value="purchase">购买</option>
            <option value="sale">销售</option>
            <option value="reward">奖励</option>
            <option value="refund">退款</option>
            <option value="bonus">红包</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">全部状态</option>
            <option value="success">成功</option>
            <option value="pending">处理中</option>
            <option value="failed">失败</option>
          </select>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 focus:border-indigo-500 focus:outline-none"
          >
            <option value="today">今天</option>
            <option value="week">本周</option>
            <option value="month">本月</option>
            <option value="year">本年</option>
          </select>
        </div>
        <div className="relative w-48">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索用户、订单号..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* 列表 */}
      <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {filteredTransactions.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <Receipt size={32} className="mb-2 text-slate-300" />
            <p className="text-sm text-slate-400">暂无交易记录</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {filteredTransactions.map((transaction) => {
              const typeInfo = typeConfig[transaction.type];
              const statusBadge = getStatusBadge(transaction.status);
              const isPositive = transaction.amount > 0;
              return (
                <div key={transaction.id} className="group flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-slate-50/60 md:flex-row md:items-center">
                  <div className="flex flex-1 items-start gap-3">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${typeInfo.bgColor}`}>
                      <typeInfo.icon size={18} className={typeInfo.color} />
                    </div>
                    <div className="min-w-0">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">{typeInfo.label}</span>
                        <h3 className="text-sm font-medium text-slate-800">{transaction.description}</h3>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${statusBadge.bg} ${statusBadge.text}`}>{statusBadge.label}</span>
                      </div>
                      <div className="mb-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                        <span className="flex items-center gap-1">
                          <span className={`flex h-5 w-5 items-center justify-center rounded text-[10px] font-medium ${transaction.isVip ? "bg-amber-100 text-amber-600" : "bg-indigo-100 text-indigo-600"}`}>{transaction.userAvatar}</span>
                          {transaction.userName}
                          {transaction.isVip && <Crown size={10} className="text-amber-500" />}
                        </span>
                        <span>ID: {transaction.id}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">{transaction.createdAt}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className={`text-lg font-bold ${isPositive ? "text-emerald-600" : "text-slate-800"}`}>
                        {isPositive ? "+" : ""}¥{Math.abs(transaction.amount)}
                      </div>
                      <div className="text-[10px] text-slate-400">余额: ¥{transaction.balance}</div>
                    </div>
                    <button onClick={() => { setSelectedTransaction(transaction); setShowDetailModal(true); }} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50">
                      详情
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 详情弹窗 */}
      {showDetailModal && selectedTransaction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="shrink-0 border-b border-slate-100 bg-slate-50 px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full ${typeConfig[selectedTransaction.type].bgColor}`}>
                    {React.createElement(typeConfig[selectedTransaction.type].icon, { size: 20, className: typeConfig[selectedTransaction.type].color })}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-800">交易详情</h3>
                    <p className="text-xs text-slate-500">{selectedTransaction.id}</p>
                  </div>
                </div>
                <button onClick={() => setShowDetailModal(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-600">
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <div className="mb-4 text-center">
                <div className={`text-3xl font-bold ${selectedTransaction.amount > 0 ? "text-emerald-600" : "text-slate-800"}`}>
                  {selectedTransaction.amount > 0 ? "+" : ""}¥{Math.abs(selectedTransaction.amount)}
                </div>
                <div className="mt-1 text-sm text-slate-500">{selectedTransaction.description}</div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-4 py-3">
                  <span className="text-sm text-slate-500">交易类型</span>
                  <span className="text-sm font-medium text-slate-800">{typeConfig[selectedTransaction.type].label}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-4 py-3">
                  <span className="text-sm text-slate-500">交易状态</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getStatusBadge(selectedTransaction.status).bg} ${getStatusBadge(selectedTransaction.status).text}`}>
                    {getStatusBadge(selectedTransaction.status).label}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-4 py-3">
                  <span className="text-sm text-slate-500">用户</span>
                  <span className="flex items-center gap-1 text-sm font-medium text-slate-800">
                    <span className={`flex h-5 w-5 items-center justify-center rounded text-[10px] font-medium ${selectedTransaction.isVip ? "bg-amber-100 text-amber-600" : "bg-indigo-100 text-indigo-600"}`}>{selectedTransaction.userAvatar}</span>
                    {selectedTransaction.userName}
                    {selectedTransaction.isVip && <Crown size={10} className="text-amber-500" />}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-4 py-3">
                  <span className="text-sm text-slate-500">交易时间</span>
                  <span className="text-sm font-medium text-slate-800">{selectedTransaction.createdAt}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-4 py-3">
                  <span className="text-sm text-slate-500">当前余额</span>
                  <span className="text-sm font-medium text-slate-800">¥{selectedTransaction.balance}</span>
                </div>
                {selectedTransaction.relatedId && (
                  <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-4 py-3">
                    <span className="text-sm text-slate-500">关联订单</span>
                    <span className="text-sm font-medium text-slate-800">{selectedTransaction.relatedId}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="shrink-0 border-t border-slate-100 bg-slate-50 px-4 py-3">
              <div className="flex items-center justify-end gap-2">
                <button onClick={() => setShowDetailModal(false)} className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">关闭</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
