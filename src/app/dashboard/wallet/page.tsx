"use client";

import React, { useState, useEffect } from "react";
import { Wallet, CreditCard, TrendingUp, History, ArrowUpRight, ArrowDownLeft, Coins, Loader2, Award, Sparkles } from "lucide-react";
import { getUserProfile } from "@/actions/profile";
import { toast } from "sonner";

export default function WalletPage() {
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState(0);
  const [experience, setExperience] = useState(0);
  const [points, setPoints] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      const res = await getUserProfile();
      if (res.success && res.data) {
        setExperience(res.data.experience || 0);
        setPoints(res.data.points || 0);
      }
      setLoading(false);
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in-up">
      {/* 页面标题 */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 p-5 text-white shadow-md">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black">收益中心</h1>
            <p className="mt-0.5 text-xs text-emerald-100">管理您的积分和收益</p>
          </div>
          <Wallet className="h-12 w-12 text-white/20" />
        </div>
      </div>

      {/* 资产卡片 */}
      <div className="grid grid-cols-1 gap-4">
        {/* 积分卡片 */}
        <div className="rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 p-5 text-white shadow-lg">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-100">当前可用积分</p>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-3xl font-black">{points}</span>
            <span className="text-xs text-emerald-100">积分</span>
          </div>
          <div className="mt-4 flex gap-2">
            <button className="flex h-8 items-center gap-1.5 rounded-lg bg-white/20 px-4 text-xs font-bold text-white hover:bg-white/30">
              <ArrowDownLeft size={14} /> 提现
            </button>
            <button className="flex h-8 items-center gap-1.5 rounded-lg bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/20">
              <History size={14} /> 明细
            </button>
          </div>
        </div>

        {/* 经验值卡片 */}
        <div className="rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-5 text-white shadow-lg">
          <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-100">当前经验值</p>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-3xl font-black">{experience}</span>
            <span className="text-xs text-indigo-100">XP</span>
          </div>
          <div className="mt-4 flex gap-2">
            <button className="flex h-8 items-center gap-1.5 rounded-lg bg-white/20 px-4 text-xs font-bold text-white hover:bg-white/30">
              <Award size={14} /> 等级详情
            </button>
            <button className="flex h-8 items-center gap-1.5 rounded-lg bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/20">
              <TrendingUp size={14} /> 获取途径
            </button>
          </div>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-500">
              <TrendingUp size={16} />
            </div>
            <span className="text-xs text-slate-500">本月积分</span>
          </div>
          <p className="mt-2 text-lg font-black text-slate-800">+0</p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-500">
              <Coins size={16} />
            </div>
            <span className="text-xs text-slate-500">累计积分</span>
          </div>
          <p className="mt-2 text-lg font-black text-slate-800">{points}</p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-500">
              <Award size={16} />
            </div>
            <span className="text-xs text-slate-500">本月经验</span>
          </div>
          <p className="mt-2 text-lg font-black text-slate-800">+0</p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-500">
              <Sparkles size={16} />
            </div>
            <span className="text-xs text-slate-500">累计经验</span>
          </div>
          <p className="mt-2 text-lg font-black text-slate-800">{experience}</p>
        </div>
      </div>

      {/* 说明卡片 */}
      <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
        <h3 className="text-sm font-bold text-slate-800 mb-3">积分与经验值说明</h3>
        <div className="space-y-3 text-xs text-slate-600">
          <div>
            <div className="font-bold text-emerald-600 mb-1">积分（Points）</div>
            <p>• <strong>用途：</strong>可用于兑换奖励、提现、购买资源</p>
            <p>• <strong>获取方式：</strong>发布优质资源、参与活动、邀请好友</p>
            <p>• <strong>兑换比例：</strong>10积分 = 1.00 CNY</p>
          </div>
          <div>
            <div className="font-bold text-indigo-600 mb-1">经验值（XP）</div>
            <p>• <strong>用途：</strong>提升用户等级、解锁特权、参与排名</p>
            <p>• <strong>获取方式：</strong>日常活跃、发布内容、完成任务</p>
            <p>• <strong>等级提升：</strong>经验值达到阈值后自动升级</p>
          </div>
        </div>
      </div>

      {/* 提示 */}
      <div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-700">
        <div className="flex items-start gap-2">
          <TrendingUp size={14} className="mt-0.5 shrink-0" />
          <p>积分兑换比例为 10 积分 = 1.00 CNY，提现申请将在 1-3 个工作日内审批。</p>
        </div>
      </div>
    </div>
  );
}
