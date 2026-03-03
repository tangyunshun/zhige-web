"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { 
  Wallet, Coins, ArrowUpRight, ArrowDownLeft, 
  History, CreditCard, Sparkles, Loader2, Info,
  ChevronRight, ShieldCheck, Zap
} from "lucide-react";
import { toast } from "sonner";
import { getUserWalletDataAction } from "@/actions/wallet";

export default function WalletPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [walletData, setWalletData] = useState<{ currentPoints: number, totalIncome: number, history: any[] } | null>(null);
  const [loading, setLoading] = useState(true);

  // 模拟弹窗状态
  const [isRechargeOpen, setIsRechargeOpen] = useState(false);

  useEffect(() => {
    const initData = async () => {
      const storedUserStr = localStorage.getItem("zhige_user");
      if (!storedUserStr) {
        toast.error("请先登录查看您的资产");
        router.push("/?login=true");
        return;
      }
      
      const userData = JSON.parse(storedUserStr);
      setUser(userData);

      const res = await getUserWalletDataAction(userData.id);
      if (res.success && res.data) {
        setWalletData(res.data);
      } else {
        // 如果没有数据，给个漂亮的默认空状态
        setWalletData({
          currentPoints: 0,
          totalIncome: 0,
          history: []
        });
      }
      setLoading(false);
    };

    initData();
  }, [router]);

  const handleSimulateRecharge = () => {
    setIsRechargeOpen(false);
    const toastId = toast.loading("正在拉起支付通道...");
    setTimeout(() => {
      toast.success("充值成功！您的积分已到账。", { id: toastId });
      // 模拟前端金额增加
      setWalletData(prev => prev ? { 
        ...prev, 
        currentPoints: prev.currentPoints + 100,
        history: [
          { id: Date.now(), actionName: "系统在线充值", amountDisplay: "+100", tradeType: "income", createdAt: new Date().toISOString() },
          ...prev.history
        ]
      } : null);
    }, 1500);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA]">
        <div className="flex animate-pulse flex-col items-center gap-4">
          <Wallet className="h-10 w-10 text-indigo-300" />
          <p className="text-sm font-bold text-slate-400">正在核对您的资产账单...</p>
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
            <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
              <Wallet className="text-indigo-600" size={24} /> 资产中心
            </h1>
            <span className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full flex items-center gap-1">
              <ShieldCheck size={14} className="text-emerald-500"/> 知阁安全风控保障
            </span>
          </div>

          {/* ================= 🌟 质感黑卡：资产大盘 ================= */}
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-900 via-[#1A1A2E] to-[#2D1B4E] p-8 shadow-2xl shadow-indigo-900/20 mb-8 border border-white/10">
            {/* 装饰光晕 */}
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-indigo-500/20 blur-[80px] pointer-events-none"></div>
            <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-purple-500/20 blur-[60px] pointer-events-none"></div>
            
            {/* 卡片内容 */}
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <p className="text-white/60 text-xs font-bold tracking-widest uppercase mb-1 flex items-center gap-1.5">
                    <Coins size={14} className="text-amber-400" /> 可用知阁积分 (PT)
                  </p>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-5xl font-black text-white tracking-tight">{walletData?.currentPoints || 0}</span>
                    <span className="text-lg font-bold text-white/50">分</span>
                  </div>
                </div>
                <div className="h-10 w-14 rounded-md border border-white/20 bg-white/5 flex items-center justify-center backdrop-blur-sm">
                  <CreditCard size={20} className="text-white/60" />
                </div>
              </div>

              <div className="flex items-center gap-8 border-t border-white/10 pt-6">
                <div>
                  <p className="text-white/40 text-[10px] font-bold uppercase tracking-wider mb-1">累计获得收益</p>
                  <p className="text-emerald-400 font-bold flex items-center gap-1">
                    +{walletData?.totalIncome || 0} <span className="text-xs text-white/50">分</span>
                  </p>
                </div>
                <div className="w-px h-8 bg-white/10"></div>
                <div>
                  <p className="text-white/40 text-[10px] font-bold uppercase tracking-wider mb-1">账户状态</p>
                  <p className="text-white font-bold text-sm flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div> 正常
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ================= 🌟 操作收银台 ================= */}
          <div className="grid grid-cols-2 gap-4 mb-10">
            <button 
              onClick={() => setIsRechargeOpen(true)}
              className="flex flex-col items-center justify-center gap-3 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md group"
            >
              <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Zap size={24} className="text-indigo-600" />
              </div>
              <div className="text-center">
                <span className="block text-sm font-black text-slate-800">充值积分</span>
                <span className="block text-[10px] text-slate-500 font-medium mt-1">获取海量付费资源</span>
              </div>
            </button>

            <button 
              onClick={() => toast.info("提现功能需实名认证后开放，敬请期待！")}
              className="flex flex-col items-center justify-center gap-3 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all hover:border-slate-300 hover:shadow-md group"
            >
              <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                <ArrowUpRight size={24} className="text-slate-600" />
              </div>
              <div className="text-center">
                <span className="block text-sm font-black text-slate-800">收益提现</span>
                <span className="block text-[10px] text-slate-500 font-medium mt-1">将积分兑换为法币</span>
              </div>
            </button>
          </div>

          {/* ================= 🌟 流水账单 ================= */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 bg-slate-50/50 p-5 flex items-center justify-between">
              <h2 className="text-base font-black text-slate-800 flex items-center gap-2">
                <History size={18} className="text-slate-500" /> 交易明细
              </h2>
              <span className="text-xs text-slate-500 font-medium">最近 50 条</span>
            </div>

            <div className="p-2">
              {walletData?.history && walletData.history.length > 0 ? (
                <div className="flex flex-col">
                  {walletData.history.map((record) => {
                    const isIncome = record.amountDisplay.startsWith('+');
                    return (
                      <div key={record.id} className="flex items-center justify-between p-4 border-b border-slate-100 last:border-0 hover:bg-slate-50/80 transition-colors rounded-xl">
                        <div className="flex items-center gap-4">
                          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${isIncome ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-500'}`}>
                            {isIncome ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-800 mb-1">{record.actionName}</p>
                            <p className="text-[11px] font-medium text-slate-400">
                              {new Date(record.createdAt).toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute:'2-digit' })}
                            </p>
                          </div>
                        </div>
                        <div className={`text-base font-black tracking-tight ${isIncome ? 'text-emerald-500' : 'text-slate-700'}`}>
                          {record.amountDisplay}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-20 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                    <History size={28} className="text-slate-300" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-700 mb-1">暂无交易记录</h3>
                  <p className="text-xs text-slate-400">您还没有产生任何积分流水，快去发布资源或悬赏吧！</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </main>

      {/* 充值模拟弹窗 */}
      {isRechargeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm rounded-3xl bg-white shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-center">
              <h3 className="text-lg font-black text-white">积分充值</h3>
              <p className="text-xs text-white/80 mt-1">支持微信 / 支付宝极速入账</p>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-3 mb-6">
                <button className="border-2 border-indigo-600 bg-indigo-50 rounded-xl py-4 text-center font-black text-indigo-700">100 积分<span className="block text-xs font-medium text-indigo-400 mt-1">¥ 10.00</span></button>
                <button className="border border-slate-200 hover:border-indigo-300 bg-white rounded-xl py-4 text-center font-black text-slate-700 transition-colors">500 积分<span className="block text-xs font-medium text-slate-400 mt-1">¥ 50.00</span></button>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setIsRechargeOpen(false)} className="flex-1 py-3.5 rounded-xl bg-slate-100 text-slate-600 font-bold text-sm hover:bg-slate-200 transition-colors">取消</button>
                <button onClick={handleSimulateRecharge} className="flex-1 py-3.5 rounded-xl bg-indigo-600 text-white font-bold text-sm shadow-md hover:bg-indigo-700 transition-colors flex justify-center items-center gap-1.5"><Sparkles size={16}/> 确认支付</button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}