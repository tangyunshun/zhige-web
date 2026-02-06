"use client";

import React, { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { rechargeUserBalance } from '@/actions/recharge';
import { Wallet, CreditCard, Smartphone, Loader2 } from 'lucide-react';

interface RechargeCardProps {
  userId?: string;
  currentBalance?: number;
}

type PaymentMethod = 'alipay' | 'wechat';

export function RechargeCard({ userId, currentBalance = 0 }: RechargeCardProps) {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('alipay');
  const [isPending, startTransition] = useTransition();

  const presetAmounts = [10, 50, 100, 200, 500];

  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount('');
  };

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCustomAmount(value);
    setSelectedAmount(null);
  };

  const getFinalAmount = (): number => {
    if (selectedAmount !== null) return selectedAmount;
    const custom = parseFloat(customAmount);
    return isNaN(custom) ? 0 : custom;
  };

  const handleRecharge = () => {
    const amount = getFinalAmount();
    
    if (amount <= 0) {
      toast.error('请输入有效的充值金额');
      return;
    }

    if (amount > 10000) {
      toast.error('单次充值金额不能超过10000元');
      return;
    }

    if (!userId) {
      toast.error('请先登录');
      return;
    }

    startTransition(async () => {
      try {
        const result = await rechargeUserBalance(userId, amount);
        
        if (result.success) {
          toast.success(`充值成功！余额已更新为 ${result.data?.newBalance || 0} 元`);
          setSelectedAmount(null);
          setCustomAmount('');
        } else {
          toast.error(result.message || '充值失败，请重试');
        }
      } catch (error) {
        toast.error('充值过程中出现错误，请稍后重试');
        console.error('充值错误:', error);
      }
    });
  };

  return (
    <div className="bg-gradient-to-br from-[#4facfe] to-[#764ba2] rounded-2xl p-6 md:p-8 shadow-xl backdrop-blur-sm">
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 md:p-8 border border-white/20">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
            <Wallet className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">账户充值</h3>
            <p className="text-white/70 text-sm">当前余额：{currentBalance.toFixed(2)} 元</p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-white/90 font-medium mb-3 text-sm">选择充值金额</label>
            <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
              {presetAmounts.map((amount) => (
                <button
                  key={amount}
                  onClick={() => handleAmountSelect(amount)}
                  className={`py-3 px-4 rounded-xl font-bold transition-all duration-300 ${
                    selectedAmount === amount
                      ? 'bg-white text-[#4facfe] shadow-lg scale-105'
                      : 'bg-white/10 text-white hover:bg-white/20 hover:scale-105'
                  }`}
                >
                  ¥{amount}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-white/90 font-medium mb-3 text-sm">自定义金额</label>
            <div className="relative">
              <input
                type="number"
                value={customAmount}
                onChange={handleCustomAmountChange}
                placeholder="输入金额"
                min="1"
                max="10000"
                className="w-full bg-white/10 border border-white/20 rounded-xl py-3 px-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70 font-medium">
                元
              </span>
            </div>
          </div>

          <div>
            <label className="block text-white/90 font-medium mb-3 text-sm">支付方式</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setPaymentMethod('alipay')}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium transition-all duration-300 ${
                  paymentMethod === 'alipay'
                    ? 'bg-white text-blue-500 shadow-lg scale-105'
                    : 'bg-white/10 text-white hover:bg-white/20 hover:scale-105'
                }`}
              >
                <Smartphone className="w-5 h-5" />
                支付宝
              </button>
              <button
                onClick={() => setPaymentMethod('wechat')}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium transition-all duration-300 ${
                  paymentMethod === 'wechat'
                    ? 'bg-white text-green-500 shadow-lg scale-105'
                    : 'bg-white/10 text-white hover:bg-white/20 hover:scale-105'
                }`}
              >
                <CreditCard className="w-5 h-5" />
                微信支付
              </button>
            </div>
          </div>

          <button
            onClick={handleRecharge}
            disabled={isPending}
            className="w-full bg-white text-[#4facfe] hover:bg-white/90 font-bold py-4 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
          >
            {isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                处理中...
              </>
            ) : (
              <>
                <Wallet className="w-5 h-5" />
                立即充值 ¥{getFinalAmount().toFixed(2)}
              </>
            )}
          </button>

          <p className="text-white/60 text-xs text-center">
            充值即表示同意《充值服务协议》
          </p>
        </div>
      </div>
    </div>
  );
}
