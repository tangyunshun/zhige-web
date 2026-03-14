"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import {
  Wallet,
  Coins,
  ArrowUpRight,
  ArrowDownLeft,
  History,
  CreditCard,
  Sparkles,
  Loader2,
  Info,
  ChevronRight,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { getUserWalletDataAction } from "@/actions/wallet";

export default function WalletPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [walletData, setWalletData] = useState<{
    currentPoints: number;
    totalIncome: number;
    history: any[];
  } | null>(null);
  const [loading, setLoading] = useState(true);

  // 模拟弹窗状态
  const [isRechargeOpen, setIsRechargeOpen] = useState(false);

  useEffect(() => {
    const initData = async () => {
      try {
        // 从 API 获取用户信息
        const userResponse = await fetch("/api/auth/me", {
          credentials: "include",
        });
        if (!userResponse.ok) {
          // 用户未登录，重定向到首页
          const homeUrl = new URL(window.location.origin);
          homeUrl.searchParams.set("auth", "login");
          homeUrl.searchParams.set("redirect", "/wallet");
          window.location.href = homeUrl.toString();
          return;
        }
        const userData = await userResponse.json();
        if (!userData.success || !userData.data) {
          // 用户未登录，重定向到首页
          const homeUrl = new URL(window.location.origin);
          homeUrl.searchParams.set("auth", "login");
          homeUrl.searchParams.set("redirect", "/wallet");
          window.location.href = homeUrl.toString();
          return;
        }
        setUser(userData.data);

        const res = await getUserWalletDataAction(userData.data.id);
        if (res.success && res.data) {
          setWalletData(res.data);
        } else {
          // 如果没有数据，给个漂亮的默认空状态
          setWalletData({
            currentPoints: 0,
            totalIncome: 0,
            history: [],
          });
        }
      } catch (error) {
        console.error("获取用户信息失败:", error);
        // 发生错误，重定向到首页
        const homeUrl = new URL(window.location.origin);
        homeUrl.searchParams.set("auth", "login");
        homeUrl.searchParams.set("redirect", "/wallet");
        window.location.href = homeUrl.toString();
        return;
      } finally {
        setLoading(false);
      }
    };

    initData();
  }, [router]);

  const handleSimulateRecharge = () => {
    setIsRechargeOpen(false);
    const toastId = toast.loading("正在拉起支付通道...");
    setTimeout(() => {
      toast.success("充值成功！您的积分已到账。", { id: toastId });
      // 模拟前端金额增加
      setWalletData((prev) =>
        prev
          ? {
              ...prev,
              currentPoints: prev.currentPoints + 100,
              history: [
                {
                  id: Date.now(),
                  actionName: "系统在线充值",
                  amountDisplay: "+100",
                  tradeType: "income",
                  createdAt: new Date().toISOString(),
                },
                ...prev.history,
              ],
            }
          : null,
      );
    }, 1500);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA]">
        <div className="flex animate-pulse flex-col items-center gap-4">
          <Wallet className="h-10 w-10 text-indigo-300" />
          <p className="text-sm font-bold text-slate-400">
            正在核对您的资产账单...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] font-sans selection:bg-indigo-500 selection:text-white">
      <Navbar variant="white" />

      <main className="flex-1 pb-20 pt-[90px]">
        <div className="mx-auto max-w-4xl px-4 md:px-6">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="flex items-center gap-2 text-2xl font-black text-slate-800">
              <Wallet className="text-indigo-600" size={24} /> 资产中心
            </h1>
            <span className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-400">
              <ShieldCheck size={14} className="text-emerald-500" />{" "}
              知阁安全风控保障
            </span>
          </div>

          {/* ================= 🌟 质感黑卡：资产大盘 ================= */}
          <div className="relative mb-8 overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-slate-900 via-[#1A1A2E] to-[#2D1B4E] p-8 shadow-2xl shadow-indigo-900/20">
            {/* 装饰光晕 */}
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-indigo-500/20 blur-[80px]"></div>
            <div className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-purple-500/20 blur-[60px]"></div>

            {/* 卡片内容 */}
            <div className="relative z-10">
              <div className="mb-8 flex items-start justify-between">
                <div>
                  <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-white/60">
                    <Coins size={14} className="text-amber-400" /> 可用知阁积分
                    积分(PT)
                  </p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-5xl font-black tracking-tight text-white">
                      {walletData?.currentPoints || 0}
                    </span>
                    <span className="text-lg font-bold text-white/50">分</span>
                  </div>
                </div>
                <div className="flex h-10 w-14 items-center justify-center rounded-md border border-white/20 bg-white/5 backdrop-blur-sm">
                  <CreditCard size={20} className="text-white/60" />
                </div>
              </div>

              <div className="flex items-center gap-8 border-t border-white/10 pt-6">
                <div>
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-white/40">
                    累计获得收益
                  </p>
                  <p className="flex items-center gap-1 font-bold text-emerald-400">
                    +{walletData?.totalIncome || 0}{" "}
                    <span className="text-xs text-white/50">分</span>
                  </p>
                </div>
                <div className="h-8 w-px bg-white/10"></div>
                <div>
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-white/40">
                    账户状态
                  </p>
                  <p className="flex items-center gap-1 text-sm font-bold text-white">
                    <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-500"></div>{" "}
                    正常
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ================= 🌟 操作收银台 ================= */}
          <div className="mb-10 grid grid-cols-2 gap-4">
            <button
              onClick={() => setIsRechargeOpen(true)}
              className="group flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 transition-transform group-hover:scale-110">
                <Zap size={24} className="text-indigo-600" />
              </div>
              <div className="text-center">
                <span className="block text-sm font-black text-slate-800">
                  充值积分
                </span>
                <span className="mt-1 block text-[10px] font-medium text-slate-500">
                  获取海量付费资源
                </span>
              </div>
            </button>

            <button
              onClick={() => toast.info("提现功能需实名认证后开放，敬请期待！")}
              className="group flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-slate-300 hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-50 transition-transform group-hover:scale-110">
                <ArrowUpRight size={24} className="text-slate-600" />
              </div>
              <div className="text-center">
                <span className="block text-sm font-black text-slate-800">
                  收益提现
                </span>
                <span className="mt-1 block text-[10px] font-medium text-slate-500">
                  将积分兑换为法币
                </span>
              </div>
            </button>
          </div>

          {/* ================= 🌟 流水账单 ================= */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 p-5">
              <h2 className="flex items-center gap-2 text-base font-black text-slate-800">
                <History size={18} className="text-slate-500" /> 交易明细
              </h2>
              <span className="text-xs font-medium text-slate-500">
                最近 50 条
              </span>
            </div>

            <div className="p-2">
              {walletData?.history && walletData.history.length > 0 ? (
                <div className="flex flex-col">
                  {walletData.history.map((record) => {
                    const isIncome = record.amountDisplay.startsWith("+");
                    return (
                      <div
                        key={record.id}
                        className="flex items-center justify-between rounded-xl border-b border-slate-100 p-4 transition-colors last:border-0 hover:bg-slate-50/80"
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${isIncome ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"}`}
                          >
                            {isIncome ? (
                              <ArrowDownLeft size={18} />
                            ) : (
                              <ArrowUpRight size={18} />
                            )}
                          </div>
                          <div>
                            <p className="mb-1 text-sm font-bold text-slate-800">
                              {record.actionName}
                            </p>
                            <p className="text-[11px] font-medium text-slate-400">
                              {new Date(record.createdAt).toLocaleString(
                                "zh-CN",
                                {
                                  year: "numeric",
                                  month: "2-digit",
                                  day: "2-digit",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                },
                              )}
                            </p>
                          </div>
                        </div>
                        <div
                          className={`text-base font-black tracking-tight ${isIncome ? "text-emerald-500" : "text-slate-700"}`}
                        >
                          {record.amountDisplay}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-50">
                    <History size={28} className="text-slate-300" />
                  </div>
                  <h3 className="mb-1 text-sm font-bold text-slate-700">
                    暂无交易记录
                  </h3>
                  <p className="text-xs text-slate-400">
                    您还没有产生任何积分流水，快去发布资源或悬赏吧！
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* 充值模拟弹窗 */}
      {isRechargeOpen && (
        <div className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-center">
              <h3 className="text-lg font-black text-white">积分充值</h3>
              <p className="mt-1 text-xs text-white/80">
                支持微信 / 支付宝极速入账
              </p>
            </div>
            <div className="p-6">
              <div className="mb-6 grid grid-cols-2 gap-3">
                <button className="rounded-md border-2 border-indigo-600 bg-indigo-50 py-4 text-center font-black text-indigo-700">
                  100 积分
                  <span className="mt-1 block text-xs font-medium text-indigo-400">
                    ¥ 10.00
                  </span>
                </button>
                <button className="rounded-md border border-slate-200 bg-white py-4 text-center font-black text-slate-700 transition-colors hover:border-indigo-300">
                  500 积分
                  <span className="mt-1 block text-xs font-medium text-slate-400">
                    ¥ 50.00
                  </span>
                </button>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setIsRechargeOpen(false)}
                  className="flex-1 rounded-md bg-slate-100 py-3.5 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-200"
                >
                  取消
                </button>
                <button
                  onClick={handleSimulateRecharge}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-md transition-colors hover:bg-indigo-700"
                >
                  <Sparkles size={16} /> 确认支付
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
