"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/actions/user";
import { getUserWalletDataAction } from "@/actions/wallet";
import { toast } from "sonner";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Coins,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  ShoppingCart,
  Gift,
  Award,
  Zap,
  FileText,
  Crown,
  Sparkles,
  ChevronRight,
  PiggyBank,
  Target,
  History,
  Filter,
  Download,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";

// 资产记录类型
interface AssetRecord {
  id: number;
  assetType: string;
  tradeType: string;
  actionName: string;
  amountDisplay: string;
  createdAt: string;
}

// 钱包数据类型
interface WalletData {
  currentPoints: number;
  totalIncome: number;
  totalExpense: number;
  history: AssetRecord[];
}

// 快捷功能
const QUICK_ACTIONS = [
  { name: "积分充值", icon: CreditCard, href: "/dashboard/recharge", color: "from-amber-400 to-orange-500", desc: "快速充值" },
  { name: "赚取积分", icon: Target, href: "/bounty", color: "from-emerald-400 to-teal-500", desc: "做任务赚积分" },
  { name: "积分商城", icon: ShoppingCart, href: "/market", color: "from-blue-400 to-indigo-500", desc: "兑换好物" },
  { name: "邀请好友", icon: Gift, href: "#", color: "from-pink-400 to-rose-500", desc: "双方得积分" },
];

// 统计卡片数据
const STATS_CARDS = [
  { key: "income", label: "累计收入", icon: TrendingUp, color: "text-emerald-500", bgColor: "bg-emerald-50" },
  { key: "expense", label: "累计支出", icon: TrendingDown, color: "text-rose-500", bgColor: "bg-rose-50" },
  { key: "balance", label: "当前余额", icon: PiggyBank, color: "text-amber-500", bgColor: "bg-amber-50" },
];

export default function WalletPage() {
  const router = useRouter();
  const [walletData, setWalletData] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [filterType, setFilterType] = useState<"all" | "income" | "expense">("all");
  const [refreshing, setRefreshing] = useState(false);

  // 获取当前用户和钱包数据
  const fetchWalletData = async (userId: string) => {
    const walletRes = await getUserWalletDataAction(userId);
    if (walletRes.success && walletRes.data) {
      // 计算支出
      const totalExpense = walletRes.data.history.reduce((sum, record) => {
        if (record.amountDisplay.startsWith("-")) {
          return sum + parseInt(record.amountDisplay.replace("-", ""), 10);
        }
        return sum;
      }, 0);
      
      setWalletData({
        ...walletRes.data,
        totalExpense,
      });
    } else {
      toast.error(walletRes.message || "获取钱包数据失败");
    }
  };

  useEffect(() => {
    const init = async () => {
      const userRes = await getCurrentUser();
      if (!userRes.success || !userRes.user) {
        toast.error("请先登录");
        router.push("/");
        return;
      }
      setUser(userRes.user);
      await fetchWalletData(userRes.user.id);
      setLoading(false);
    };
    init();
  }, [router]);

  // 刷新数据
  const handleRefresh = async () => {
    if (!user) return;
    setRefreshing(true);
    await fetchWalletData(user.id);
    setRefreshing(false);
    toast.success("数据已刷新");
  };

  // 格式化日期
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      const hours = Math.floor(diff / (1000 * 60 * 60));
      if (hours === 0) {
        const minutes = Math.floor(diff / (1000 * 60));
        return minutes === 0 ? "刚刚" : `${minutes}分钟前`;
      }
      return `${hours}小时前`;
    } else if (days === 1) {
      return "昨天";
    } else if (days < 7) {
      return `${days}天前`;
    }
    
    return date.toLocaleDateString("zh-CN", {
      month: "short",
      day: "numeric",
    });
  };

  // 获取交易图标
  const getTradeIcon = (actionName: string) => {
    if (actionName.includes("充值")) return <CreditCard className="h-4 w-4" />;
    if (actionName.includes("悬赏")) return <Award className="h-4 w-4" />;
    if (actionName.includes("签到")) return <Sparkles className="h-4 w-4" />;
    if (actionName.includes("邀请")) return <Gift className="h-4 w-4" />;
    if (actionName.includes("购买")) return <ShoppingCart className="h-4 w-4" />;
    if (actionName.includes("出售")) return <Coins className="h-4 w-4" />;
    if (actionName.includes("VIP")) return <Crown className="h-4 w-4" />;
    return <Zap className="h-4 w-4" />;
  };

  // 过滤记录
  const filteredHistory = walletData?.history.filter((record) => {
    if (filterType === "all") return true;
    if (filterType === "income") return record.amountDisplay.startsWith("+");
    if (filterType === "expense") return record.amountDisplay.startsWith("-");
    return true;
  });

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex items-center gap-2 text-amber-600">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-amber-300 border-t-amber-600"></div>
          <span className="text-sm">加载中...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-gradient-to-br from-amber-50/30 via-white to-orange-50/20">
      {/* 顶部标题栏 - 亮色系 */}
      <div className="flex items-center justify-between border-b border-amber-100/60 bg-white/80 px-5 py-3 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-md shadow-amber-200">
            <Wallet className="h-4 w-4 text-white" />
          </div>
          <div>
            <h1 className="text-base font-black text-slate-800">资产中心</h1>
            <p className="text-[10px] text-slate-500">管理你的积分资产与交易记录</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition-all hover:bg-amber-100 hover:text-amber-600"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          </button>
          <Link
            href="/dashboard/recharge"
            className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1.5 text-xs font-bold text-white shadow-md shadow-amber-200 transition-all hover:shadow-lg"
          >
            <CreditCard className="h-3.5 w-3.5" />
            充值
          </Link>
        </div>
      </div>

      {/* 主体内容 */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="mx-auto max-w-4xl space-y-4">
          {/* 主余额卡片 - 亮色系琥珀主题 */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 p-5 shadow-lg shadow-amber-200">
            {/* 装饰元素 */}
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl"></div>
            <div className="absolute -bottom-10 -left-10 h-24 w-24 rounded-full bg-white/10 blur-2xl"></div>
            
            <div className="relative">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20 backdrop-blur-sm">
                    <Coins className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-xs font-medium text-white/80">我的积分</span>
                </div>
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20">
                  <Crown className="h-3 w-3 text-white" />
                </div>
              </div>

              <div className="mb-4">
                <span className="text-3xl font-black text-white">
                  {walletData?.currentPoints.toLocaleString()}
                </span>
                <span className="ml-1 text-sm font-medium text-white/80">积分</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 backdrop-blur-sm">
                  <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300"></div>
                  <span className="text-[11px] text-white">资产正常</span>
                </div>
                <span className="text-[11px] text-white/60">
                  ID: {user?.id?.slice(0, 8)}...
                </span>
              </div>
            </div>
          </div>

          {/* 统计卡片 - 3列 */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { 
                label: "累计收入", 
                value: walletData?.totalIncome || 0, 
                icon: TrendingUp, 
                color: "text-emerald-500",
                bgColor: "bg-emerald-50",
                borderColor: "border-emerald-100"
              },
              { 
                label: "累计支出", 
                value: walletData?.totalExpense || 0, 
                icon: TrendingDown, 
                color: "text-rose-500",
                bgColor: "bg-rose-50",
                borderColor: "border-rose-100"
              },
              { 
                label: "当前余额", 
                value: walletData?.currentPoints || 0, 
                icon: PiggyBank, 
                color: "text-amber-500",
                bgColor: "bg-amber-50",
                borderColor: "border-amber-100"
              },
            ].map((stat, index) => (
              <div 
                key={index} 
                className={`rounded-xl border ${stat.borderColor} ${stat.bgColor} p-3 transition-all hover:shadow-md`}
              >
                <div className="mb-1 flex items-center gap-1.5">
                  <stat.icon className={`h-3.5 w-3.5 ${stat.color}`} />
                  <span className="text-[10px] text-slate-500">{stat.label}</span>
                </div>
                <div className={`text-lg font-black ${stat.color}`}>
                  {stat.value.toLocaleString()}
                </div>
              </div>
            ))}
          </div>

          {/* 快捷功能 */}
          <div className="rounded-xl border border-amber-100 bg-white p-4 shadow-sm">
            <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-slate-800">
              <Zap className="h-4 w-4 text-amber-500" />
              快捷功能
            </h2>
            <div className="grid grid-cols-4 gap-2">
              {QUICK_ACTIONS.map((action) => (
                <Link
                  key={action.name}
                  href={action.href}
                  className="group flex flex-col items-center gap-1.5 rounded-lg border border-slate-100 p-2.5 transition-all hover:border-amber-200 hover:bg-amber-50/50 hover:shadow-sm"
                >
                  <div className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-r ${action.color} text-white shadow-sm transition-transform group-hover:scale-110`}>
                    <action.icon className="h-4 w-4" />
                  </div>
                  <div className="text-center">
                    <div className="text-[11px] font-bold text-slate-700">{action.name}</div>
                    <div className="text-[9px] text-slate-400">{action.desc}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* 交易记录 */}
          <div className="rounded-xl border border-amber-100 bg-white shadow-sm">
            {/* 标题栏 */}
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-slate-600" />
                <h2 className="text-sm font-bold text-slate-800">交易记录</h2>
              </div>
              <div className="flex items-center gap-1">
                {[
                  { key: "all", label: "全部" },
                  { key: "income", label: "收入" },
                  { key: "expense", label: "支出" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setFilterType(tab.key as any)}
                    className={`rounded-md px-2.5 py-1 text-[10px] font-bold transition-all ${
                      filterType === tab.key
                        ? "bg-amber-100 text-amber-700"
                        : "text-slate-500 hover:bg-slate-100"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 流水列表 */}
            <div className="divide-y divide-slate-100">
              {filteredHistory && filteredHistory.length > 0 ? (
                filteredHistory.slice(0, 20).map((record) => {
                  const isIncome = record.amountDisplay.startsWith("+");
                  return (
                    <div
                      key={record.id}
                      className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-amber-50/30"
                    >
                      {/* 图标 */}
                      <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                        isIncome ? "bg-emerald-50 text-emerald-500" : "bg-rose-50 text-rose-500"
                      }`}>
                        {getTradeIcon(record.actionName)}
                      </div>

                      {/* 内容 */}
                      <div className="min-w-0 flex-1">
                        <div className="mb-0.5 flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-800">
                            {record.actionName}
                          </span>
                          <span className={`rounded-full px-1.5 py-0.5 text-[9px] ${
                            isIncome 
                              ? "bg-emerald-50 text-emerald-600" 
                              : "bg-rose-50 text-rose-600"
                          }`}>
                            {isIncome ? "收入" : "支出"}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {formatDate(record.createdAt)}
                        </div>
                      </div>

                      {/* 金额 */}
                      <div className={`text-sm font-black ${
                        isIncome ? "text-emerald-500" : "text-rose-500"
                      }`}>
                        {record.amountDisplay}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center py-10">
                  <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                    <FileText className="h-5 w-5 text-slate-300" />
                  </div>
                  <p className="text-xs text-slate-500">暂无交易记录</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    快去参与悬赏或充值吧
                  </p>
                </div>
              )}
            </div>

            {/* 查看更多 */}
            {filteredHistory && filteredHistory.length > 20 && (
              <div className="border-t border-slate-100 px-4 py-2">
                <button className="flex w-full items-center justify-center gap-1 text-[11px] font-bold text-amber-600 transition-colors hover:text-amber-700">
                  查看更多记录
                  <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>

          {/* 积分说明 */}
          <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4">
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              积分说明
            </h3>
            <ul className="space-y-1 text-[10px] text-slate-500">
              <li className="flex items-start gap-1.5">
                <span className="mt-0.5 h-1 w-1 rounded-full bg-amber-400"></span>
                <span>积分可用于发布悬赏、购买资源、兑换VIP等</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="mt-0.5 h-1 w-1 rounded-full bg-amber-400"></span>
                <span>充值积分可享受赠送优惠，多充多送</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="mt-0.5 h-1 w-1 rounded-full bg-amber-400"></span>
                <span>积分不支持提现，仅限平台内使用</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
