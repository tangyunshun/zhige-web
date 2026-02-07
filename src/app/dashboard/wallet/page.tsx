"use client";

import React from "react";
import { Wallet, CreditCard, TrendingUp } from "lucide-react";

export default function WalletPage() {
  return (
    <div className="space-y-8 animate-fade-in">
      <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
        <Wallet className="text-emerald-500"/> 收益中心
      </h1>
      
      {/* 资产卡片 */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 text-white shadow-xl shadow-slate-300 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          
          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">当前可用积分余额</p>
          <div className="flex items-end gap-2 mb-8">
              <span className="text-5xl font-black tracking-tight">0</span>
              <span className="text-lg text-slate-400 mb-1">积分</span>
          </div>

          <div className="flex gap-4">
              <button className="px-6 py-2.5 bg-emerald-500 text-white rounded-xl text-sm font-bold hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-900/20 flex items-center gap-2">
                  <CreditCard size={16}/> 立即提现
              </button>
              <button className="px-6 py-2.5 bg-white/10 text-white rounded-xl text-sm font-bold hover:bg-white/20 transition-all backdrop-blur-sm">
                  查看明细
              </button>
          </div>
      </div>

      {/* 提示 */}
      <div className="p-4 bg-blue-50 text-blue-700 rounded-xl text-sm border border-blue-100 flex items-center gap-2">
          <TrendingUp size={16}/>
          <span>提示：积分兑换比例为 10 积分 = 1.00 CNY，提现申请将在 1-3 个工作日内审批。</span>
      </div>
    </div>
  );
}