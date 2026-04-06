"use client";

import React, { useState, useEffect } from "react";
import {
  Wallet,
  TrendingUp,
  ArrowUpRight,
  History,
  Filter,
  Download,
  Plus,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Coins,
  Banknote,
  Search,
  LayoutList,
  LayoutGrid,
  FileText,
  ChevronLeft,
  ChevronRight,
  X,
  AlertTriangle,
  Eye,
  CreditCard,
  Edit3,
  User,
  ScanLine,
  Lock,
  ArrowDownLeft,
} from "lucide-react";
import { toast } from "sonner";
import { getUserProfile, getFinanceData } from "@/actions/profile";

// --- 静态配置 ---
const EXCHANGE_RATE = 10;
const PAGE_SIZE = 6;

// --- 类型定义 ---
type TransactionType = "TOPUP" | "INCOME" | "EXPENSE" | "WITHDRAW";
interface Transaction {
  id: string;
  title: string;
  resourceName?: string;
  resourceType?: string;
  resourceSize?: string;
  resourceAuthor?: string;
  resourceCover?: string;
  type: TransactionType;
  amount: number;
  moneyEquivalent: number;
  date: string;
  status: "SUCCESS" | "PENDING" | "FAILED";
  method?: string;
  account?: string;
}

// 🔥 模拟后端数据库
const MOCK_DATABASE = {
  balance: 12450,
  revenue: 1245.0,
  frozen: 5000.0,
  monthIncome: 5600,
  monthExpense: 2300,
  user: {
    nickname: "Admin User",
    avatar: "https://api.dicebear.com/9.x/adventurer/svg?seed=Felix",
  },
  bindings: { alipay: "138****8888", wechat: "wxid_888888" },
  list: [
    {
      id: "T-20240320-01",
      title: "资源售出收益",
      resourceName: "2026年React全栈架构指南",
      resourceType: "PDF",
      resourceSize: "12MB",
      resourceAuthor: "TechLeader",
      resourceCover: "https://api.dicebear.com/9.x/shapes/svg?seed=React",
      type: "INCOME",
      amount: 50,
      moneyEquivalent: 5.0,
      date: "2024-03-20 14:30",
      status: "SUCCESS",
      method: "系统结算",
      account: "余额账户",
    },
    {
      id: "T-20240319-05",
      title: "账户充值",
      type: "TOPUP",
      amount: 1000,
      moneyEquivalent: 100.0,
      date: "2024-03-19 09:12",
      status: "SUCCESS",
      method: "微信",
      account: "wxid_888888",
    },
    {
      id: "T-20240318-22",
      title: "购买资源消费",
      resourceName: "知阁品牌VI设计规范",
      resourceType: "ZIP",
      resourceSize: "150MB",
      resourceAuthor: "DesignPro",
      resourceCover: "https://api.dicebear.com/9.x/shapes/svg?seed=Design",
      type: "EXPENSE",
      amount: -120,
      moneyEquivalent: -12.0,
      date: "2024-03-18 22:45",
      status: "SUCCESS",
      method: "余额支付",
      account: "当前账户",
    },
    {
      id: "T-20240315-03",
      title: "收益提现申请",
      type: "WITHDRAW",
      amount: -5000,
      moneyEquivalent: -500.0,
      date: "2024-03-15 10:00",
      status: "PENDING",
      method: "支付宝",
      account: "138****8888",
    },
  ] as Transaction[],
};

const getCurrentTime = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
};

export default function FinancePage() {
  const [loadingData, setLoadingData] = useState(true);
  const [balance, setBalance] = useState(0);
  const [revenue, setRevenue] = useState(0);
  const [frozen, setFrozen] = useState(0);
  const [monthExpense, setMonthExpense] = useState(0);
  const [monthIncome, setMonthIncome] = useState(0);

  const [currentUser, setCurrentUser] = useState<any>({
    nickname: "加载中...",
    avatar: "",
  });
  const [bindings, setBindings] = useState({ alipay: "", wechat: "" });
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [viewMode, setViewMode] = useState<"LIST" | "CARD">("LIST");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"ALL" | TransactionType>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [goPage, setGoPage] = useState("");

  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [isEditAccountOpen, setIsEditAccountOpen] = useState(false);
  const [previewResource, setPreviewResource] = useState<Transaction | null>(
    null,
  );

  useEffect(() => {
    fetchRealData();
  }, []);

  const fetchRealData = async () => {
    setLoadingData(true);
    try {
      const res = await getFinanceData();
      if (res.success && res.data) {
        setBalance(res.data.balance);
        setRevenue(res.data.revenue);
        setFrozen(res.data.frozen);
        setMonthIncome(res.data.monthIncome);
        setMonthExpense(res.data.monthExpense);
        setCurrentUser(res.data.user);
        setBindings(res.data.bindings);
        setTransactions(res.data.list);
      } else {
        toast.error("加载财务数据失败");
      }
    } catch (error) {
      toast.error("加载财务数据失败");
    } finally {
      setLoadingData(false);
    }
  };

  const refreshData = () => {
    fetchRealData();
    window.dispatchEvent(new Event("balance_updated"));
  };

  const filteredData = transactions.filter((t) => {
    const matchSearch =
      t.title.includes(searchQuery) ||
      t.id.includes(searchQuery) ||
      (t.resourceName && t.resourceName.includes(searchQuery));
    const matchType = filterType === "ALL" || t.type === filterType;
    return matchSearch && matchType;
  });
  const totalRecords = filteredData.length;
  const totalPages = Math.ceil(totalRecords / pageSize);
  const currentData = filteredData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  // 生成页码数组
  const generatePageNumbers = () => {
    const pages = [];
    const showPages = 5; // 最多显示5个页码
    let start = Math.max(1, currentPage - Math.floor(showPages / 2));
    let end = Math.min(totalPages, start + showPages - 1);
    if (end - start < showPages - 1) {
      start = Math.max(1, end - showPages + 1);
    }
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };
  const pageNumbers = generatePageNumbers();

  // --- 弹窗组件 ---

  const EditAccountModal = () => {
    const [ali, setAli] = useState(bindings.alipay);
    const [wx, setWx] = useState(bindings.wechat);
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
      setLoading(true);
      await new Promise((r) => setTimeout(r, 1000));
      MOCK_DATABASE.bindings = { alipay: ali, wechat: wx };
      setLoading(false);
      setIsEditAccountOpen(false);
      toast.success("账号已更新");
      refreshData();
    };

    return (
      <div className="fixed inset-0 z-[80] flex animate-fade-in items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
        <div className="relative flex max-h-[85vh] w-full max-w-[340px] animate-zoom-in flex-col rounded-2xl bg-white p-5 shadow-xl">
          <div className="mb-4 flex shrink-0 items-center justify-between">
            <h3 className="text-base font-bold text-slate-800">修改提现账号</h3>
            <button
              onClick={() => setIsEditAccountOpen(false)}
              className="rounded-full p-1 hover:bg-slate-100"
            >
              <X size={16} />
            </button>
          </div>
          <div className="custom-scrollbar flex-1 space-y-3 overflow-y-auto">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">
                支付宝账号
              </label>
              <input
                value={ali}
                onChange={(e) => setAli(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">
                微信账号
              </label>
              <input
                value={wx}
                onChange={(e) => setWx(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>
          <div className="mt-4 shrink-0">
            <button
              onClick={handleSave}
              disabled={loading}
              className="flex h-9 w-full items-center justify-center gap-1 rounded-lg bg-indigo-500 text-xs font-medium text-white transition-colors hover:bg-indigo-600"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={14} />
              ) : (
                <CheckCircle2 size={14} />
              )}{" "}
              保存修改
            </button>
          </div>
        </div>
      </div>
    );
  };

  const TopUpModal = () => {
    const [amount, setAmount] = useState(50);
    const [loading, setLoading] = useState(false);
    const [payMethod, setPayMethod] = useState<"wechat" | "alipay">("wechat");

    const handlePay = async () => {
      setLoading(true);
      await new Promise((r) => setTimeout(r, 1500));
      const addPoints = amount * EXCHANGE_RATE;
      MOCK_DATABASE.balance += addPoints;
      MOCK_DATABASE.list.unshift({
        id: `T-${Date.now()}`,
        title: "账户充值",
        type: "TOPUP",
        amount: addPoints,
        moneyEquivalent: amount,
        date: getCurrentTime(),
        status: "SUCCESS",
        method: payMethod === "wechat" ? "微信支付" : "支付宝",
        account:
          payMethod === "wechat"
            ? bindings.wechat || "未绑定"
            : bindings.alipay || "未绑定",
      });
      setLoading(false);
      setIsTopUpOpen(false);
      toast.success(`充值成功！获得 ${addPoints} 积分`);
      refreshData();
    };
    return (
      <div className="fixed inset-0 z-[60] flex animate-fade-in items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
        <div className="relative flex max-h-[85vh] w-full max-w-[360px] animate-zoom-in flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
          <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-white px-4 py-3">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-800">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <Plus size={14} />
              </div>
              积分充值
            </h3>
            <button
              onClick={() => setIsTopUpOpen(false)}
              className="rounded-full p-1 hover:bg-slate-100"
            >
              <X size={16} />
            </button>
          </div>
          <div className="custom-scrollbar flex-1 overflow-y-auto p-4">
            <div className="mb-4 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-2.5">
              <div className="flex items-center gap-2">
                <img
                  src={currentUser.avatar}
                  className="h-8 w-8 rounded-full border border-white shadow-sm"
                />
                <div>
                  <p className="text-[10px] font-medium text-slate-400">
                    当前账户
                  </p>
                  <p className="text-xs font-medium text-slate-800">
                    {currentUser.nickname}
                  </p>
                </div>
              </div>
            </div>
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-100 bg-emerald-50 p-2.5">
              <Coins className="mt-0.5 shrink-0 text-emerald-600" size={14} />
              <p className="text-xs text-emerald-800">
                <span className="font-medium">1 元 = {EXCHANGE_RATE} 积分</span>
                <br />
                虚拟商品充值后不支持退款。
              </p>
            </div>
            <div className="mb-4 grid grid-cols-3 gap-2">
              {[10, 30, 50, 100, 200, 500].map((val) => (
                <button
                  key={val}
                  onClick={() => setAmount(val)}
                  className={`flex flex-col items-center justify-center rounded-lg border py-2 transition-all ${amount === val ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-slate-100 text-slate-600 hover:border-emerald-200"}`}
                >
                  <span className="text-base font-bold">¥{val}</span>
                  <span className="text-[10px] opacity-60">
                    {val * EXCHANGE_RATE} 积分
                  </span>
                </button>
              ))}
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-500">
                支付方式
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setPayMethod("wechat")}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs transition-all ${payMethod === "wechat" ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-slate-100 hover:bg-slate-50"}`}
                >
                  <img
                    src="/icons/wechat-pay.png"
                    alt="微信"
                    className="h-4 w-4"
                  />{" "}
                  微信
                </button>
                <button
                  onClick={() => setPayMethod("alipay")}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs transition-all ${payMethod === "alipay" ? "border-blue-500 bg-blue-50 text-blue-700" : "border-slate-100 hover:bg-slate-50"}`}
                >
                  <img
                    src="/icons/alipay.png"
                    alt="支付宝"
                    className="h-4 w-4"
                  />{" "}
                  支付宝
                </button>
              </div>
            </div>
          </div>
          <div className="sticky bottom-0 mt-auto shrink-0 border-t border-slate-100 bg-slate-50/50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                实付金额
              </span>
              <span className="text-2xl font-bold text-slate-900">
                ¥ {amount}.00
              </span>
            </div>
            <button
              onClick={handlePay}
              disabled={loading}
              className="flex h-9 w-full items-center justify-center gap-1 rounded-lg bg-emerald-500 text-xs font-medium text-white transition-colors hover:bg-emerald-600 active:scale-95 disabled:opacity-70"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={14} />
              ) : (
                <CheckCircle2 size={14} />
              )}
              {loading ? "处理中..." : `立即支付 ¥${amount}`}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const WithdrawModal = () => {
    const [pts, setPts] = useState("");
    const [loading, setLoading] = useState(false);

    if (!bindings.alipay && !bindings.wechat) {
      return (
        <div className="fixed inset-0 z-[60] flex animate-fade-in items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[320px] animate-zoom-in rounded-2xl bg-white p-6 text-center shadow-xl">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-orange-500">
              <AlertTriangle size={24} />
            </div>
            <h3 className="mb-2 text-base font-bold text-slate-800">
              未绑定提现账号
            </h3>
            <p className="mb-5 text-xs text-slate-500">
              为了您的资金安全，提现前请先绑定支付宝或微信账号。
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setIsWithdrawOpen(false)}
                className="h-8 flex-1 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={() => setIsEditAccountOpen(true)}
                className="flex h-8 flex-1 items-center justify-center gap-1 rounded-lg bg-orange-500 text-xs font-medium text-white transition-colors hover:bg-orange-600"
              >
                去绑定 <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        </div>
      );
    }
    const val = Number(pts);
    const rmb = val / EXCHANGE_RATE;
    const percentage = balance > 0 ? (val / balance) * 100 : 0;
    const isValid = val >= 1000 && val <= balance;

    const handleWithdraw = async () => {
      if (!pts) return toast.error("请输入提现积分");
      if (val < 1000) return toast.error("提现积分不能小于 1,000 积分");
      if (val > balance) return toast.error("⚠️ 账户余额不足");
      setLoading(true);
      await new Promise((r) => setTimeout(r, 1500));
      MOCK_DATABASE.balance -= val;
      MOCK_DATABASE.frozen += rmb;
      MOCK_DATABASE.list.unshift({
        id: `T-${Date.now()}`,
        title: "收益提现申请",
        type: "WITHDRAW",
        amount: -val,
        moneyEquivalent: -rmb,
        date: getCurrentTime(),
        status: "PENDING",
        method: bindings.alipay ? "支付宝" : "微信",
        account: bindings.alipay || bindings.wechat,
      });
      setLoading(false);
      setIsWithdrawOpen(false);
      toast.success(`申请已提交，扣除 ${val} 积分`);
      refreshData();
    };

    return (
      <div className="fixed inset-0 z-[60] flex animate-fade-in items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
        <div className="relative flex max-h-[85vh] w-full max-w-[360px] animate-zoom-in flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
          <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-white px-4 py-3">
            <h3 className="flex items-center gap-2 text-base font-bold text-orange-600 text-slate-800">
              <ArrowUpRight size={18} /> 收益提现
            </h3>
            <button
              onClick={() => setIsWithdrawOpen(false)}
              className="rounded-full p-1 hover:bg-slate-100"
            >
              <X size={16} />
            </button>
          </div>
          <div className="custom-scrollbar flex-1 overflow-y-auto p-4">
            <div className="mb-4 flex items-center justify-between rounded-xl border border-orange-100 bg-orange-50/50 p-3">
              <div className="flex items-center gap-2">
                <img
                  src={
                    bindings.alipay
                      ? "/icons/alipay.png"
                      : "/icons/wechat-pay.png"
                  }
                  alt={bindings.alipay ? "支付宝" : "微信"}
                  className="h-8 w-8 rounded-lg border border-white shadow-sm"
                />
                <div className="flex flex-col">
                  <span className="text-[10px] font-medium text-orange-400">
                    到账账户 ({bindings.alipay ? "支付宝" : "微信"})
                  </span>
                  <span className="text-xs font-medium text-slate-800">
                    {bindings.alipay || bindings.wechat}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsEditAccountOpen(true)}
                className="flex items-center gap-1 rounded border border-orange-400 bg-white px-2 py-1 text-xs font-medium text-orange-500 transition-colors hover:bg-orange-50"
              >
                <Edit3 size={10} /> 修改
              </button>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-500">提现积分</span>
                <span className="text-orange-500">可提: {balance}</span>
              </div>
              <div className="group relative">
                <input
                  type="number"
                  value={pts}
                  onChange={(e) => setPts(e.target.value)}
                  placeholder="最低 1000"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-3 pl-3 pr-16 text-xl font-bold outline-none transition-all placeholder:text-slate-300 focus:border-orange-500 focus:bg-white focus:ring-2 focus:ring-orange-500/10"
                />
                <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1">
                  <span className="text-xs font-medium text-slate-400">
                    积分
                  </span>
                  <button
                    onClick={() => setPts(balance.toString())}
                    className="rounded bg-orange-100 px-1.5 py-0.5 text-xs font-medium text-orange-600 transition-colors hover:text-orange-700"
                  >
                    全部
                  </button>
                </div>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full transition-all duration-500 ${isValid ? "bg-orange-500" : "bg-red-400"}`}
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">预计到账 (10:1)</span>
                <span className="text-lg font-bold text-orange-600">
                  ¥ {rmb.toFixed(2)}
                </span>
              </div>
            </div>
            <div className="mt-4 space-y-1.5 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs text-slate-500">
              <p className="flex items-center gap-1.5">
                <CheckCircle2 size={12} className="text-emerald-500" />{" "}
                最低提现额度：
                <span className="font-medium">1000 积分 (¥100)</span>
              </p>
              <p className="flex items-center gap-1.5">
                <History size={12} className="text-orange-500" /> 预计到账时间：
                <span className="font-medium">T+1 工作日</span>
              </p>
              <p className="flex items-center gap-1.5">
                <AlertCircle size={12} className="text-slate-400" /> 提现将扣除
                1% 平台手续费
              </p>
            </div>
          </div>
          <div className="shrink-0 border-t border-slate-100 bg-white p-4">
            <button
              onClick={handleWithdraw}
              disabled={!isValid || loading}
              className="flex h-9 w-full items-center justify-center gap-1 rounded-lg bg-orange-500 text-xs font-medium text-white transition-colors hover:bg-orange-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={14} />
              ) : (
                <ArrowUpRight size={14} />
              )}
              {loading ? "申请提交中..." : "确认提现"}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // 详情弹窗
  const ResourcePreviewModal = () => {
    if (!previewResource) return null;

    const isFinancial = ["TOPUP", "WITHDRAW"].includes(previewResource.type);

    return (
      <div
        className="fixed inset-0 z-[70] flex animate-fade-in items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
        onClick={() => setPreviewResource(null)}
      >
        <div
          className="relative flex max-h-[85vh] w-full max-w-[340px] animate-zoom-in flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* 顶部视觉区域 */}
          <div className="shrink-0">
            {isFinancial ? (
              <div
                className={`relative flex h-24 flex-col items-center justify-center ${previewResource.type === "TOPUP" ? "bg-emerald-50" : "bg-orange-50"}`}
              >
                <div
                  className={`mb-1.5 rounded-xl p-3 ${previewResource.type === "TOPUP" ? "bg-emerald-100 text-emerald-600" : "bg-orange-100 text-orange-600"}`}
                >
                  {previewResource.type === "TOPUP" ? (
                    <Banknote size={24} />
                  ) : (
                    <ArrowUpRight size={24} />
                  )}
                </div>
                <div className="font-mono text-[10px] text-slate-400">
                  NO. {previewResource.id}
                </div>
              </div>
            ) : (
              <div className="group relative h-32 overflow-hidden bg-slate-100">
                {previewResource.resourceCover ? (
                  <img
                    src={previewResource.resourceCover}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-slate-50">
                    <FileText size={36} className="text-slate-300" />
                  </div>
                )}
                <div className="absolute right-3 top-3 rounded bg-black/60 px-2 py-0.5 text-[10px] font-medium uppercase text-white backdrop-blur">
                  {previewResource.resourceType || "FILE"}
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                <div className="absolute bottom-3 left-3 text-white">
                  <p className="text-[10px] opacity-80">交易单号</p>
                  <p className="font-mono text-xs font-medium">
                    {previewResource.id}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* 内容区域 */}
          <div className="custom-scrollbar flex-1 overflow-y-auto p-4">
            <h3 className="mb-4 text-center text-sm font-bold leading-tight text-slate-800">
              {previewResource.title}
            </h3>

            <div className="space-y-3">
              {/* 金额显示 */}
              <div className="mb-3 flex flex-col items-center border-b border-slate-100 pb-3">
                <span
                  className={`text-2xl font-bold ${previewResource.amount > 0 ? "text-emerald-600" : "text-slate-900"}`}
                >
                  {previewResource.amount > 0 ? "+" : ""}
                  {previewResource.amount} 积分
                </span>
                <span className="mt-1 text-xs font-medium text-slate-400">
                  ≈ ¥ {Math.abs(previewResource.moneyEquivalent).toFixed(2)}
                </span>
              </div>

              {/* 财务类字段 */}
              {isFinancial && (
                <>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-400">交易渠道</span>
                    <div className="flex items-center gap-1.5">
                      {previewResource.method?.includes("微信") ? (
                        <img
                          src="/icons/wechat-pay.png"
                          alt="微信"
                          className="h-3.5 w-3.5"
                        />
                      ) : previewResource.method?.includes("支付宝") ? (
                        <img
                          src="/icons/alipay.png"
                          alt="支付宝"
                          className="h-3.5 w-3.5"
                        />
                      ) : (
                        <CreditCard size={12} className="text-slate-400" />
                      )}
                      <span className="font-medium text-slate-700">
                        {previewResource.method || "系统结算"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-dashed border-slate-100 pt-2 text-xs">
                    <span className="font-medium text-slate-400">关联账号</span>
                    <span className="font-mono font-medium text-slate-700">
                      {previewResource.account || "System"}
                    </span>
                  </div>
                </>
              )}

              {/* 资源类字段 */}
              {!isFinancial && (
                <>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-400">资源名称</span>
                    <span className="max-w-[120px] truncate font-medium text-slate-700">
                      {previewResource.resourceName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-dashed border-slate-100 pt-2 text-xs">
                    <span className="font-medium text-slate-400">资源作者</span>
                    <span className="font-medium text-slate-700">
                      {previewResource.resourceAuthor || "Unknown"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-dashed border-slate-100 pt-2 text-xs">
                    <span className="font-medium text-slate-400">文件大小</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-700">
                      {previewResource.resourceSize || "未知"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-dashed border-slate-100 pt-2 text-xs">
                    <span className="font-medium text-slate-400">支付方式</span>
                    <span className="font-medium text-slate-700">
                      {previewResource.method}
                    </span>
                  </div>
                </>
              )}

              {/* 通用字段 */}
              <div className="flex items-center justify-between border-t border-dashed border-slate-100 pt-2 text-xs">
                <span className="font-medium text-slate-400">交易时间</span>
                <span className="font-mono font-medium text-slate-700">
                  {previewResource.date}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-dashed border-slate-100 pt-2 text-xs">
                <span className="font-medium text-slate-400">当前状态</span>
                <span
                  className={`font-medium ${previewResource.status === "SUCCESS" ? "text-emerald-500" : "text-orange-500"}`}
                >
                  {previewResource.status === "SUCCESS" ? "交易成功" : "处理中"}
                </span>
              </div>
            </div>
          </div>

          {/* 底部按钮 */}
          <div className="flex shrink-0 gap-2 bg-white p-4 pt-0">
            <button
              onClick={() => setPreviewResource(null)}
              className="h-8 flex-1 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
            >
              关闭
            </button>
            {!isFinancial && (
              <button className="flex h-8 flex-1 items-center justify-center gap-1 rounded-lg bg-indigo-500 text-xs font-medium text-white transition-colors hover:bg-indigo-600">
                <Download size={14} /> 重新下载
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (loadingData)
    return (
      <div className="flex h-[600px] flex-col items-center justify-center text-slate-400">
        <Loader2 size={40} className="mb-4 animate-spin text-emerald-500" />
        <p className="text-sm font-bold">正在同步财务数据...</p>
      </div>
    );

  return (
    <div className="animate-fade-in-up space-y-6 pb-20">
      {/* 1. 顶部核心区 */}
      <div className="grid h-auto grid-cols-1 gap-6 lg:h-[280px] lg:grid-cols-12">
        <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-500 to-teal-600 p-8 text-white shadow-xl shadow-emerald-100 lg:col-span-5">
          <div className="absolute right-0 top-0 -mr-10 -mt-10 h-64 w-64 rounded-full bg-white opacity-10 blur-3xl"></div>
          <div>
            <div className="mb-6 flex items-start justify-between">
              <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur">
                <Wallet size={14} /> 积分账户
              </div>
              <div className="rounded bg-black/10 px-2 py-1 font-mono text-[10px] opacity-80">
                10 积分 ≈ 1.00 CNY
              </div>
            </div>
            <h2 className="mb-1 text-5xl font-black tracking-tight">
              {balance.toLocaleString()}
            </h2>
            <p className="text-sm font-medium text-emerald-100">当前可用积分</p>
          </div>
          <div className="mt-auto grid grid-cols-2 gap-3">
            <button
              onClick={() => setIsTopUpOpen(true)}
              className="flex items-center justify-center gap-2 rounded-xl bg-white py-3 font-bold text-emerald-600 shadow-lg transition-all hover:bg-emerald-50 active:scale-95"
            >
              <Plus size={18} /> 充值
            </button>
            <button
              onClick={() => setIsWithdrawOpen(true)}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-emerald-800/30 py-3 font-bold text-white backdrop-blur transition-all hover:bg-emerald-800/50 active:scale-95"
            >
              <ArrowUpRight size={18} /> 提现
            </button>
          </div>
        </div>

        <div className="flex h-full flex-col gap-4 lg:col-span-7">
          <div className="flex flex-1 items-center rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm">
            <div className="flex-1 border-r border-slate-100 pr-6">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-400">
                <TrendingUp size={16} className="text-indigo-500" /> 累计营收
              </div>
              <div className="text-3xl font-black text-slate-800">
                ¥ {revenue.toLocaleString()}
              </div>
              <div className="mt-1 text-[10px] font-medium text-slate-400">
                折合 {revenue * 10} 积分
              </div>
              <div className="mt-4 border-t border-slate-50 pt-4">
                <div className="mb-1.5 flex justify-between text-[10px] font-bold">
                  <span className="text-slate-400">本月</span>
                  <div className="flex gap-2">
                    <span className="text-emerald-600">+{monthIncome}</span>
                    <span className="text-orange-500">-{monthExpense}</span>
                  </div>
                </div>
                <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full bg-emerald-500"
                    style={{
                      width: `${(monthIncome / (monthIncome + monthExpense)) * 100}%`,
                    }}
                  ></div>
                  <div
                    className="h-full bg-orange-400"
                    style={{
                      width: `${(monthExpense / (monthIncome + monthExpense)) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>
            </div>
            <div className="flex-1 pl-6">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-400">
                <Lock size={16} className="text-orange-500" /> 冻结/待结算
              </div>
              <div className="text-3xl font-black text-slate-800">
                ¥ {frozen.toLocaleString()}
              </div>
              <div className="mt-1 inline-block rounded bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-orange-400">
                预计 T+1 到账
              </div>
              <div className="mt-4 border-t border-slate-50 pt-4">
                <div className="mb-1.5 flex justify-between text-[10px] font-bold text-slate-400">
                  <span>结算进度</span>
                  <span>60%</span>
                </div>
                <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="w-[60%] bg-indigo-500"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. 数据列表 */}
      <div className="flex min-h-[400px] flex-col overflow-hidden rounded-[2.5rem] border border-slate-100 bg-white shadow-sm">
        <div className="sticky top-0 z-10 flex flex-col items-center justify-between gap-4 border-b border-slate-50 bg-white/80 px-6 py-4 backdrop-blur md:flex-row">
          <div className="no-scrollbar flex w-full overflow-x-auto rounded-xl bg-slate-50 p-1 md:w-auto [&::-webkit-scrollbar]:hidden">
            {["ALL", "INCOME", "EXPENSE", "TOPUP", "WITHDRAW"].map((type) => (
              <button
                key={type}
                onClick={() => {
                  setFilterType(type as any);
                  setCurrentPage(1);
                }}
                className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold transition-all ${filterType === type ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                {type === "ALL"
                  ? "全部"
                  : type === "INCOME"
                    ? "收入"
                    : type === "EXPENSE"
                      ? "支出"
                      : type === "TOPUP"
                        ? "充值"
                        : "提现"}
              </button>
            ))}
          </div>
          <div className="flex w-full gap-2 md:w-auto">
            <div className="group relative flex-1 md:w-64">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={14}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索交易单号、资源..."
                className="w-full rounded-xl border border-slate-100 bg-slate-50 py-2.5 pl-9 pr-4 text-xs font-bold outline-none transition-all focus:border-indigo-100 focus:bg-white"
              />
            </div>
            <div className="flex shrink-0 rounded-xl bg-slate-50 p-1">
              <button
                onClick={() => setViewMode("LIST")}
                className={`rounded-lg p-2 transition-all ${viewMode === "LIST" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-400"}`}
              >
                <LayoutList size={16} />
              </button>
              <button
                onClick={() => setViewMode("CARD")}
                className={`rounded-lg p-2 transition-all ${viewMode === "CARD" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-400"}`}
              >
                <LayoutGrid size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1">
          {currentData.length > 0 ? (
            viewMode === "LIST" ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="border-b border-slate-100 bg-slate-50/50 text-[10px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-6 py-4 font-bold">交易内容</th>
                      <th className="px-6 py-4 font-bold">类型</th>
                      <th className="px-6 py-4 font-bold">积分变动</th>
                      <th className="px-6 py-4 font-bold">状态</th>
                      <th className="px-6 py-4 text-right font-bold">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {currentData.map((t) => (
                      <tr
                        key={t.id}
                        className="group transition-colors hover:bg-slate-50/50"
                      >
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-slate-800">
                              {t.title}
                            </span>
                            <div className="mt-1 flex items-center gap-2">
                              <span className="rounded bg-slate-100 px-1 font-mono text-[10px] text-slate-400">
                                {t.id}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {t.date}
                              </span>
                            </div>
                            {["TOPUP", "WITHDRAW"].includes(t.type) &&
                              t.method && (
                                <div className="mt-1 flex items-center gap-1 text-[10px] font-medium text-slate-500">
                                  <CreditCard size={10} /> {t.method} -{" "}
                                  {t.account}
                                </div>
                              )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`rounded-lg border px-2 py-1 text-[10px] font-bold ${t.type === "INCOME" ? "border-emerald-100 bg-emerald-50 text-emerald-600" : t.type === "TOPUP" ? "border-blue-100 bg-blue-50 text-blue-600" : t.type === "WITHDRAW" ? "border-orange-100 bg-orange-50 text-orange-600" : "border-slate-100 bg-slate-50 text-slate-600"}`}
                          >
                            {t.type === "INCOME"
                              ? "资源收益"
                              : t.type === "TOPUP"
                                ? "账户充值"
                                : t.type === "WITHDRAW"
                                  ? "收益提现"
                                  : "购买消费"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div
                            className={`text-sm font-black ${t.amount > 0 ? "text-emerald-600" : "text-slate-900"}`}
                          >
                            {t.amount > 0 ? "+" : ""}
                            {t.amount} 积分
                          </div>
                          <div className="mt-0.5 text-[10px] text-slate-400">
                            ≈ ¥ {Math.abs(t.moneyEquivalent).toFixed(2)}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {t.status === "SUCCESS" && (
                            <span className="flex items-center gap-1 text-xs font-bold text-emerald-500">
                              <CheckCircle2 size={14} /> 成功
                            </span>
                          )}
                          {t.status === "PENDING" && (
                            <span className="flex items-center gap-1 text-xs font-bold text-orange-500">
                              <History size={14} /> 处理中
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => setPreviewResource(t)}
                            className="rounded-lg border border-transparent px-3 py-1.5 text-xs font-bold text-slate-500 transition-colors hover:border-slate-200 hover:text-indigo-600"
                          >
                            详情
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2 lg:grid-cols-3">
                {currentData.map((t) => (
                  <div
                    key={t.id}
                    className="group rounded-2xl border border-slate-100 bg-white p-5 transition-all hover:shadow-lg"
                  >
                    <div className="mb-4 flex items-start justify-between">
                      <div
                        className={`rounded-xl p-2 ${t.amount > 0 ? "bg-emerald-50 text-emerald-600" : "bg-slate-50 text-slate-600"}`}
                      >
                        {t.type === "TOPUP" ? (
                          <Banknote size={18} />
                        ) : t.type === "WITHDRAW" ? (
                          <ArrowUpRight size={18} />
                        ) : (
                          <Coins size={18} />
                        )}
                      </div>
                      <div className="text-right">
                        <span
                          className={`block text-base font-black ${t.amount > 0 ? "text-emerald-600" : "text-slate-800"}`}
                        >
                          {t.amount > 0 ? "+" : ""}
                          {t.amount} 积分
                        </span>
                        <span className="text-[10px] text-slate-400">
                          ≈ ¥ {Math.abs(t.moneyEquivalent).toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <h4 className="mb-1 text-sm font-bold text-slate-800">
                      {t.title}
                    </h4>
                    <p className="mb-4 font-mono text-[10px] text-slate-400">
                      {t.date}
                    </p>
                    {["TOPUP", "WITHDRAW"].includes(t.type) && t.method && (
                      <p className="mb-2 flex items-center gap-1 text-[10px] text-slate-400">
                        <CreditCard size={10} /> {t.method} - {t.account}
                      </p>
                    )}
                    <div className="mt-4 flex items-center justify-between border-t border-slate-50 pt-3">
                      <span className="w-24 truncate text-[10px] text-slate-400">
                        {t.id}
                      </span>
                      <button
                        onClick={() => setPreviewResource(t)}
                        className="text-xs font-bold text-indigo-600 hover:underline"
                      >
                        查看详情
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center py-20 text-slate-400">
              <History size={48} className="mb-4 opacity-20" />
              <p className="font-bold">暂无相关记录</p>
            </div>
          )}
        </div>

        {/* Footer */}
        {filteredData.length > 0 && (
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 p-4">
            <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
              <span>共 {totalRecords} 条</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold outline-none focus:border-indigo-500"
              >
                <option value={6}>6条/页</option>
                <option value={12}>12条/页</option>
                <option value={24}>24条/页</option>
                <option value={48}>48条/页</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-all hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-50"
              >
                <ChevronLeft size={16} />
              </button>

              {pageNumbers.map((p) => (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p)}
                  className={`flex h-10 w-10 items-center justify-center rounded-lg border font-bold transition-all ${
                    currentPage === p
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
                  }`}
                >
                  {p}
                </button>
              ))}

              {totalPages > 6 && currentPage < totalPages - 2 && (
                <span className="flex h-10 w-10 items-center justify-center font-bold text-slate-500">
                  ...
                </span>
              )}

              {totalPages > 6 && currentPage < totalPages - 1 && (
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  className={`flex h-10 w-10 items-center justify-center rounded-lg border font-bold transition-all ${
                    currentPage === totalPages
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
                  }`}
                >
                  {totalPages}
                </button>
              )}

              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-all hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-50"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
              <span>前往</span>
              <input
                type="number"
                min={1}
                max={totalPages}
                value={goPage}
                onChange={(e) => setGoPage(e.target.value)}
                onKeyDown={(e: any) => {
                  if (e.key === "Enter") {
                    const p = parseInt(e.target.value);
                    if (p >= 1 && p <= totalPages) {
                      setCurrentPage(p);
                      setGoPage("");
                    }
                  }
                }}
                className="h-10 w-16 rounded-lg border border-slate-200 text-center text-sm font-bold outline-none focus:border-indigo-500"
                placeholder="页码"
              />
              <span>页</span>
            </div>
          </div>
        )}
      </div>

      {/* 弹窗挂载 */}
      {isTopUpOpen && <TopUpModal />}
      {isWithdrawOpen && <WithdrawModal />}
      {isEditAccountOpen && <EditAccountModal />}
      {previewResource && <ResourcePreviewModal />}
    </div>
  );
}
