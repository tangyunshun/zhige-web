"use client";

import React, { useState } from 'react';
import { Wallet, CreditCard, Zap, Smartphone, Check } from 'lucide-react';
import { toast } from 'sonner';
import { rechargeUserBalance } from "@/actions/recharge";

export function RechargeCard({ userId, currentBalance }: { userId: string, currentBalance: number }) {
  const [selectedAmount, setSelectedAmount] = useState(50);
  const [loading, setLoading] = useState(false);
  const [payMethod, setPayMethod] = useState<'alipay' | 'wechat'>('alipay');
  
  // 定义充值金额选项
  const AMOUNTS = [10,30, 50, 100, 200, 500];

  const handleRecharge = async () => {
    setLoading(true);
    try {
        const res = await rechargeUserBalance(userId, selectedAmount);
        if (res.success) toast.success(`充值成功 +${selectedAmount}元`);
        else toast.error(res.message);
    } catch(e) {
        toast.error("网络异常");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden group">
      {/* 背景装饰 */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-white/20 transition-all"></div>
      
      <div className="relative z-10">
        {/* 余额显示 */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <p className="text-blue-100 text-xs font-bold flex items-center gap-1 mb-1">
                <Wallet size={14}/> 当前余额
            </p>
            <h3 className="text-4xl font-black tracking-tight">¥ {Number(currentBalance).toFixed(2)}</h3>
          </div>
          <div className="bg-white/20 px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 backdrop-blur-sm">
            <Zap size={10} className="text-yellow-300 fill-yellow-300"/> 极速到账
          </div>
        </div>

        {/* 充值金额选择 */}
        <div className="mb-6">
            <label className="text-xs font-bold text-blue-100 block mb-2 opacity-80">选择充值金额</label>
            {/* 💡 修复点 1：使用 grid-cols-3，让按钮排布更宽松，不挤压 */}
            <div className="grid grid-cols-3 gap-2">
            {AMOUNTS.map(amt => (
                <button
                    key={amt}
                    onClick={() => setSelectedAmount(amt)}
                    className={` 
                        relative h-10 rounded-xl text-sm font-bold transition-all border
                        ${selectedAmount === amt 
                            ? 'bg-white text-blue-600 border-white shadow-md scale-105 z-10' 
                            : 'bg-white/10 text-blue-50 border-white/10 hover:bg-white/20'}
                    `}
                >
                    ¥{amt}
                    {selectedAmount === amt && <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center text-blue-900"><Check size={10} strokeWidth={4}/></div>}
                </button>
            ))}
            </div>
        </div>

        {/* 支付方式选择 */}
        <div className="mb-6">
            <label className="text-xs font-bold text-blue-100 block mb-2 opacity-80">支付方式</label>
            {/* 💡 修复点 2：使用 Grid 布局强制平分宽度，防止挤压 */}
            <div className="grid grid-cols-2 gap-3">
                <button
                    onClick={() => setPayMethod('alipay')}
                    className={`h-10 rounded-xl flex items-center justify-center gap-2 text-xs font-bold transition-all border ${payMethod === 'alipay' ? 'bg-[#027AFF] border-[#027AFF] text-white shadow-md' : 'bg-white/10 border-white/10 text-blue-100 hover:bg-white/20'}`}
                >
                    <Smartphone size={14} /> 支付宝
                </button>
                <button
                    onClick={() => setPayMethod('wechat')}
                    // 💡 修复点 3：添加 whitespace-nowrap 防止文字换行
                    className={`h-10 rounded-xl flex items-center justify-center gap-2 text-xs font-bold transition-all border whitespace-nowrap ${payMethod === 'wechat' ? 'bg-[#07C160] border-[#07C160] text-white shadow-md' : 'bg-white/10 border-white/10 text-blue-100 hover:bg-white/20'}`}
                >
                    <div className="w-3.5 h-3.5 bg-white rounded-full flex items-center justify-center"><div className="w-2.5 h-2.5 bg-current rounded-full"></div></div> 微信支付
                </button>
            </div>
        </div>

        {/* 底部按钮 */}
        <button
            onClick={handleRecharge}
            disabled={loading}
            className="w-full bg-yellow-400 hover:bg-yellow-300 text-blue-950 font-black py-3 rounded-xl text-sm shadow-lg shadow-blue-900/20 active:scale-95 flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
        >
           {loading ? '处理中...' : <><CreditCard size={16}/> 立即支付 ¥{selectedAmount}</>}
        </button>
      </div>
    </div>
  );
}
