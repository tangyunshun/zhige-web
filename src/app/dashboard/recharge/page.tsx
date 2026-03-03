"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/actions/user";
import { rechargePointsAction } from "@/actions/wallet";
import { toast } from "sonner";
import {
  Wallet,
  Coins,
  ChevronLeft,
  Zap,
  Shield,
  Check,
  Loader2,
  Sparkles,
  Crown,
  Info,
  ArrowRightLeft,
  X,
  FileText,
  ScrollText,
  CheckCircle,
  AlertCircle,
  Highlighter,
} from "lucide-react";
import Link from "next/link";

// 充值套餐 - 包含现金价格和积分
const RECHARGE_PACKAGES = [
  {
    amount: 10,
    price: 1,
    bonus: 0,
    label: "尝鲜",
    color: "from-slate-400 to-slate-500",
  },
  {
    amount: 50,
    price: 5,
    bonus: 5,
    label: "优惠",
    color: "from-blue-400 to-blue-500",
  },
  {
    amount: 100,
    price: 10,
    bonus: 15,
    label: "热销",
    color: "from-amber-400 to-orange-500",
  },
  {
    amount: 200,
    price: 20,
    bonus: 40,
    label: "超值",
    color: "from-orange-400 to-red-500",
  },
  {
    amount: 500,
    price: 50,
    bonus: 120,
    label: "VIP",
    color: "from-violet-400 to-purple-500",
  },
  {
    amount: 1000,
    price: 100,
    bonus: 300,
    label: "至尊",
    color: "from-pink-400 to-rose-500",
  },
];

// 支付方式 - 使用本地图标
const PAYMENT_METHODS = [
  {
    id: "wechat",
    name: "微信支付",
    desc: "微信扫码支付",
    icon: "/icons/wechat-pay.png",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    activeColor: "border-green-500",
  },
  {
    id: "alipay",
    name: "支付宝",
    desc: "支付宝扫码支付",
    icon: "/icons/alipay.png",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    activeColor: "border-blue-500",
  },
];

export default function RechargePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPackage, setSelectedPackage] = useState(RECHARGE_PACKAGES[2]);
  const [selectedMethod, setSelectedMethod] = useState("wechat");
  const [isProcessing, setIsProcessing] = useState(false);
  const [customAmount, setCustomAmount] = useState("");
  const [showRules, setShowRules] = useState(false);
  const [showAgreementModal, setShowAgreementModal] = useState(false);

  useEffect(() => {
    const init = async () => {
      const userRes = await getCurrentUser();
      if (!userRes.success || !userRes.user) {
        toast.error("请先登录");
        router.push("/");
        return;
      }
      setUser(userRes.user);
      setLoading(false);
    };
    init();
  }, [router]);

  const handleRecharge = async () => {
    if (!user) {
      toast.error("请先登录");
      return;
    }

    const amount = customAmount
      ? parseInt(customAmount)
      : selectedPackage.amount;
    if (!amount || amount <= 0) {
      toast.error("请输入有效的充值金额");
      return;
    }

    setIsProcessing(true);

    try {
      const result = await rechargePointsAction(
        user.id,
        amount,
        selectedMethod,
      );
      if (result.success) {
        toast.success("充值成功！", { description: result.message });
        router.push("/dashboard/wallet");
      } else {
        toast.error(result.message || "充值失败");
      }
    } catch (error) {
      toast.error("充值失败，请重试");
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex items-center gap-2 text-amber-600">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="text-base">加载中...</span>
        </div>
      </div>
    );
  }

  const finalAmount = customAmount
    ? parseInt(customAmount) || 0
    : selectedPackage.amount;
  const bonusAmount = customAmount ? 0 : selectedPackage.bonus;
  const totalAmount = finalAmount + bonusAmount;
  const finalPrice = customAmount
    ? Math.ceil(parseInt(customAmount) / 10)
    : selectedPackage.price;

  return (
    <div className="flex h-full flex-col bg-gradient-to-br from-amber-50/50 via-white to-orange-50/30">
      {/* 顶部标题栏 - 放大 */}
      <div className="flex items-center gap-4 border-b border-amber-100/60 bg-white/80 px-6 py-4 backdrop-blur-sm">
        <Link
          href="/dashboard/wallet"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600 transition-all hover:scale-105 hover:bg-amber-200"
        >
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-xl font-black text-slate-800">积分充值</h1>
          <p className="text-sm text-slate-500">1元 = 10积分，多充多送</p>
        </div>
      </div>

      {/* 主体内容 - 放大尺寸 */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-2xl">
          {/* 当前余额卡片 - 放大 */}
          <div className="mb-6 overflow-hidden rounded-3xl bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 p-6 shadow-xl shadow-amber-200">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
                <Wallet className="h-7 w-7 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-white/80">
                  当前积分余额
                </p>
                <p className="text-4xl font-black text-white">
                  {user?.userProfile?.points || 0}
                  <span className="ml-2 text-lg font-medium text-white/80">
                    积分
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* 兑换规则说明 - 放大 */}
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50/80 p-5">
            <button
              onClick={() => setShowRules(!showRules)}
              className="flex w-full items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="h-5 w-5 text-amber-600" />
                <span className="text-base font-bold text-amber-800">
                  现金兑换积分规则
                </span>
              </div>
              <span className="text-sm text-amber-600">
                {showRules ? "收起" : "展开"}
              </span>
            </button>

            {showRules && (
              <div className="mt-3 space-y-2 border-t border-amber-200/60 pt-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">基础比例</span>
                  <span className="font-bold text-amber-700">1元 = 10积分</span>
                </div>
                {RECHARGE_PACKAGES.filter((p) => p.bonus > 0).map((pkg) => (
                  <div
                    key={pkg.amount}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-slate-600">充{pkg.price}元</span>
                    <span className="font-bold text-amber-700">
                      得{pkg.amount + pkg.bonus}积分
                      <span className="ml-1 text-xs text-amber-500">
                        (送{pkg.bonus})
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            )}

            {!showRules && (
              <p className="mt-2 text-sm text-amber-600/80">
                1元=10积分，充值越多赠送越多，点击查看详情
              </p>
            )}
          </div>

          {/* 充值套餐选择 - 放大 */}
          <div className="mb-6 rounded-2xl border border-amber-100 bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-800">
              <Zap className="h-5 w-5 text-amber-500" />
              选择充值套餐
            </h2>

            <div className="grid grid-cols-3 gap-3">
              {RECHARGE_PACKAGES.map((pkg) => (
                <button
                  key={pkg.amount}
                  onClick={() => {
                    setSelectedPackage(pkg);
                    setCustomAmount("");
                  }}
                  className={`relative rounded-xl border-2 p-4 transition-all ${
                    selectedPackage.amount === pkg.amount && !customAmount
                      ? "border-amber-400 bg-amber-50 shadow-md"
                      : "border-slate-100 hover:border-amber-200 hover:bg-amber-50/30"
                  }`}
                >
                  {pkg.label && (
                    <span
                      className={`absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r ${pkg.color} px-2 py-0.5 text-xs font-bold text-white shadow-sm`}
                    >
                      {pkg.label}
                    </span>
                  )}
                  <div className="text-center">
                    <div className="mb-1 text-sm text-slate-400">
                      {pkg.price}元
                    </div>
                    <div
                      className={`text-2xl font-black ${selectedPackage.amount === pkg.amount && !customAmount ? "text-amber-600" : "text-slate-700"}`}
                    >
                      {pkg.amount}
                    </div>
                    <div className="text-sm text-slate-400">积分</div>
                    {pkg.bonus > 0 && (
                      <div className="mt-1 text-sm font-bold text-amber-500">
                        +{pkg.bonus}赠送
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* 自定义金额 - 放大 */}
            <div className="mt-4 border-t border-slate-100 pt-4">
              <label className="mb-2 block text-base font-bold text-slate-700">
                自定义金额
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value);
                    if (e.target.value)
                      setSelectedPackage(RECHARGE_PACKAGES[0]);
                  }}
                  placeholder="输入积分数量"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 pr-20 text-base font-bold text-slate-800 outline-none transition-all focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-100"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-base text-slate-400">
                  积分
                </span>
              </div>
              {customAmount && (
                <p className="mt-2 text-base text-amber-600">
                  约 {Math.ceil(parseInt(customAmount) / 10)} 元
                </p>
              )}
            </div>
          </div>

          {/* 支付方式 - 放大 */}
          <div className="mb-6 rounded-2xl border border-amber-100 bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-800">
              <Shield className="h-5 w-5 text-slate-600" />
              支付方式
            </h2>

            <div className="space-y-3">
              {PAYMENT_METHODS.map((method) => (
                <button
                  key={method.id}
                  onClick={() => setSelectedMethod(method.id)}
                  className={`flex w-full items-center gap-4 rounded-xl border-2 p-4 transition-all ${
                    selectedMethod === method.id
                      ? method.activeColor + " bg-opacity-5"
                      : "border-slate-100 hover:border-amber-200"
                  } ${selectedMethod === method.id ? method.bgColor : ""}`}
                  style={{
                    borderColor:
                      selectedMethod === method.id
                        ? method.id === "wechat"
                          ? "#22c55e"
                          : "#3b82f6"
                        : undefined,
                  }}
                >
                  <div className="relative h-10 w-10 overflow-hidden rounded-lg bg-white shadow-sm">
                    <img
                      src={method.icon}
                      alt={method.name}
                      className="h-full w-full object-contain p-0.5"
                    />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="text-base font-bold text-slate-800">
                      {method.name}
                    </div>
                    <div className="text-sm text-slate-500">{method.desc}</div>
                  </div>
                  {selectedMethod === method.id && (
                    <div
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-white ${method.id === "wechat" ? "bg-green-500" : "bg-blue-500"}`}
                    >
                      <Check className="h-4 w-4" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* 订单汇总 - 放大 */}
          <div className="mb-6 rounded-2xl border border-amber-100 bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-lg font-bold text-slate-800">订单汇总</h2>
            <div className="space-y-2 text-base">
              <div className="flex justify-between text-slate-600">
                <span>充值积分</span>
                <span className="font-bold">{finalAmount} 积分</span>
              </div>
              {bonusAmount > 0 && (
                <div className="flex justify-between text-amber-600">
                  <span className="flex items-center gap-1">
                    <Sparkles className="h-4 w-4" />
                    赠送积分
                  </span>
                  <span className="font-bold">+{bonusAmount} 积分</span>
                </div>
              )}
              <div className="border-t border-slate-100 pt-2">
                <div className="flex justify-between">
                  <span className="font-bold text-slate-800">实付金额</span>
                  <span className="text-xl font-black text-amber-600">
                    {finalPrice} 元
                  </span>
                </div>
              </div>
              <div className="flex justify-between text-sm text-slate-500">
                <span>总计获得</span>
                <span className="font-bold text-slate-700">
                  {totalAmount} 积分
                </span>
              </div>
            </div>
          </div>

          {/* 安全提示 - 放大 */}
          <div className="mb-6 flex items-center justify-center gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
            <Shield className="h-4 w-4" />
            <span>支付过程全程加密，保障资金安全</span>
          </div>

          {/* 充值按钮 - 放大 */}
          <button
            onClick={handleRecharge}
            disabled={isProcessing || (!customAmount && !selectedPackage)}
            className="flex h-14 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-lg font-black text-white shadow-xl shadow-orange-200 transition-all hover:scale-[1.02] hover:shadow-orange-300 disabled:scale-100 disabled:opacity-50"
          >
            {isProcessing ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                处理中...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Crown className="h-5 w-5" />
                立即支付 {finalPrice} 元
              </span>
            )}
          </button>

          {/* 提示 - 放大 */}
          <div className="mt-4 text-center text-sm text-slate-400">
            <p>
              充值即表示同意
              <button
                onClick={() => setShowAgreementModal(true)}
                className="mx-1 text-amber-600 hover:text-amber-700 hover:underline"
              >
                《知阁积分服务协议》
              </button>
            </p>
            <p className="mt-1">积分充值后不支持退款</p>
          </div>
        </div>
      </div>

      {/* 积分服务协议弹窗 */}
      {showAgreementModal && (
        <PointsServiceAgreementModal
          onClose={() => setShowAgreementModal(false)}
        />
      )}
    </div>
  );
}

// 积分服务协议弹窗组件
function PointsServiceAgreementModal({ onClose }: { onClose: () => void }) {
  const [activeSection, setActiveSection] = useState("preface");

  const agreementSections = [
    {
      id: "preface",
      title: "前言",
      content: `欢迎您使用知阁平台的积分服务！

知阁积分服务（以下简称"本服务"）是由知阁平台（以下简称"我们"或"知阁"）为您提供的一项虚拟资产服务。在您使用本服务之前，请您仔细阅读并充分理解本协议的全部内容。本协议构成您与知阁之间关于积分服务使用的权利义务约定。

您点击"同意"或实际使用积分服务，即表示您已阅读、理解并同意接受本协议的约束。`,
    },
    {
      id: "definition",
      title: "第一条 定义与解释",
      content: `1.1 "积分"是指知阁平台发行的虚拟资产，可用于平台内的各种消费场景，包括但不限于购买资源、发布悬赏、兑换服务等。

1.2 "充值"是指您通过知阁平台提供的支付方式，将法定货币兑换为积分的行为。

1.3 "消费"是指您使用积分在知阁平台进行的各种交易行为。

1.4 "账户"是指您在知阁平台注册的用于使用积分服务的用户账户。`,
    },
    {
      id: "recharge",
      title: "第二条 积分充值规则",
      content: `2.1 充值比例：人民币1元可兑换10积分，具体以充值页面显示为准。

2.2 充值方式：知阁支持微信支付、支付宝等主流支付方式。

2.3 充值优惠：平台会不定期推出充值优惠活动，包括赠送额外积分、折扣充值等。

2.4 充值到账：正常情况下，充值成功后积分将立即到账。如遇系统延迟，最晚不超过24小时。

2.5 充值限额：平台可能对单次充值、单日充值设置上限。`,
    },
    {
      id: "usage",
      title: "第三条 积分使用规则",
      content: `3.1 积分可用于以下场景：
    • 购买平台内的知识资源
    • 发布悬赏任务
    • 参与平台活动
    • 兑换会员服务

3.2 积分消费顺序：优先使用即将过期的积分，其次是赠送积分，最后是充值积分。

3.3 积分有效期：充值获得的积分永久有效；活动赠送的积分有效期以活动规则为准。

3.4 积分不可转让：积分仅限在您本人的账户中使用，不得以任何形式转让、赠与他人。`,
    },
    {
      id: "refund",
      title: "第四条 退款与提现",
      content: `4.1 充值退款：积分充值后不支持退款。请您在充值前仔细确认充值金额和支付方式。

4.2 特殊情况：如因平台技术故障导致充值金额错误或积分未到账，经核实后，平台将在7个工作日内处理退款或补发积分。

4.3 违规处理：如发现您通过违规手段获取积分（包括但不限于作弊、刷单、利用系统漏洞等），平台有权扣除相应积分，情节严重的将封禁账户且不予退款。

4.4 积分提现：积分不支持提现，不能兑换为法定货币。`,
    },
    {
      id: "security",
      title: "第五条 账户安全",
      content: `5.1 账户保管：您应妥善保管账户信息和支付密码，因您保管不善导致的积分损失，平台不承担责任。

5.2 异常交易：如发现账户存在异常交易（非本人操作），请立即联系客服冻结账户并核实处理。

5.3 安全验证：平台可能在您进行大额交易时要求进行身份验证，以确保账户安全。

5.4 风险提示：请勿将账户借给他人使用，请勿在非官方渠道进行积分交易。`,
    },
    {
      id: "liability",
      title: "第六条 责任限制",
      content: `6.1 系统维护：因系统维护、升级导致的服务中断，平台将提前公告，不承担因此造成的损失。

6.2 不可抗力：因不可抗力（包括但不限于自然灾害、政府行为、网络攻击等）导致的服务中断或数据丢失，平台不承担责任。

6.3 第三方原因：因第三方支付平台故障导致的充值失败或延迟，平台将协助处理但不承担直接责任。

6.4 赔偿限额：在任何情况下，平台对您的赔偿责任不超过您最近12个月内实际充值金额的总和。`,
    },
    {
      id: "changes",
      title: "第七条 协议变更",
      content: `7.1 修改权利：知阁有权根据业务发展需要修改本协议，修改后的协议将在平台公示。

7.2 生效时间：协议修改后，如您继续使用积分服务，视为您同意接受修改后的协议。

7.3 异议处理：如您不同意修改后的协议，应停止使用积分服务。您账户内剩余的积分可按照原规则使用完毕。`,
    },
    {
      id: "termination",
      title: "第八条 协议终止",
      content: `8.1 主动终止：您可随时停止使用积分服务，账户内剩余积分在账户注销前仍可使用。

8.2 被动终止：如您违反本协议或平台其他规则，平台有权暂停或终止您的积分服务。

8.3 账户注销：账户注销后，未使用的积分将自动清零，不予退款或补偿。`,
    },
    {
      id: "contact",
      title: "第九条 联系我们",
      content: `如您对本协议有任何疑问，或在使用积分服务过程中遇到问题，可通过以下方式联系我们：

客服邮箱：support@zhige.com
客服电话：400-XXX-XXXX（工作日 9:00-18:00）
在线客服：知阁平台首页右下角"在线客服"入口

我们将在收到您的反馈后3个工作日内给予回复。`,
    },
    {
      id: "misc",
      title: "第十条 其他",
      content: `10.1 法律适用：本协议的订立、执行和解释均适用中华人民共和国法律。

10.2 争议解决：因本协议引起的或与本协议有关的任何争议，双方应友好协商解决；协商不成的，任何一方均可向知阁所在地有管辖权的人民法院提起诉讼。

10.3 协议完整性：本协议构成双方关于积分服务的完整协议，取代之前的任何口头或书面约定。

10.4 可分割性：如本协议任何条款被认定为无效或不可执行，不影响其他条款的效力。

10.5 生效日期：本协议自2024年1月1日起生效。`,
    },
  ];

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(`agreement-${sectionId}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveSection(sectionId);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* 弹窗头部 */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-r from-amber-50 to-orange-50 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500">
              <ScrollText className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                知阁积分服务协议
              </h2>
              <p className="text-xs text-slate-500">
                版本号：v1.0 | 2024年1月1日生效
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-slate-400 shadow-sm transition-all hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 弹窗主体 */}
        <div className="flex flex-1 overflow-hidden">
          {/* 左侧目录 */}
          <div className="w-56 shrink-0 overflow-y-auto border-r border-slate-100 bg-slate-50/50 p-4">
            <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
              <FileText className="h-3.5 w-3.5" />
              协议目录
            </h3>
            <nav className="space-y-1">
              {agreementSections.map((section, index) => (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  className={`w-full rounded-lg px-3 py-2 text-left text-xs transition-all ${
                    activeSection === section.id
                      ? "bg-amber-100 font-medium text-amber-700"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <span className="mr-1.5 inline-flex h-4 w-4 items-center justify-center rounded bg-amber-200 text-[10px] font-bold text-amber-700">
                    {index + 1}
                  </span>
                  {section.title}
                </button>
              ))}
            </nav>
          </div>

          {/* 右侧内容区 */}
          <div className="flex-1 overflow-y-auto bg-white p-6">
            {/* 重要提示 */}
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div>
                  <h4 className="mb-1 text-sm font-bold text-amber-800">
                    重要提示
                  </h4>
                  <p className="text-xs leading-relaxed text-amber-700">
                    本协议是您与知阁平台之间关于积分服务的法律协议。一旦您使用积分服务，即视为您已充分理解并同意本协议的全部内容。
                  </p>
                </div>
              </div>
            </div>

            {/* 协议内容 */}
            <div className="space-y-6">
              {agreementSections.map((section) => (
                <section
                  key={section.id}
                  id={`agreement-${section.id}`}
                  className="scroll-mt-4"
                >
                  <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-800">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-amber-400 to-orange-500 text-xs font-bold text-white">
                      {agreementSections.findIndex((s) => s.id === section.id) +
                        1}
                    </span>
                    {section.title}
                  </h3>
                  <div className="space-y-2 pl-8 text-sm leading-relaxed text-slate-600">
                    {section.content.split("\n\n").map((paragraph, idx) => (
                      <p key={idx}>
                        {paragraph.split("\n").map((line, lineIdx) => (
                          <React.Fragment key={lineIdx}>
                            {line}
                            {lineIdx < paragraph.split("\n").length - 1 && (
                              <br />
                            )}
                          </React.Fragment>
                        ))}
                      </p>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            {/* 底部确认 */}
            <div className="mt-8 border-t border-slate-100 pt-6">
              <div className="flex items-center justify-center gap-2 rounded-xl bg-green-50 p-4 text-green-700">
                <CheckCircle className="h-5 w-5" />
                <span className="text-sm font-medium">
                  充值即表示您已阅读并同意本协议的全部内容
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 弹窗底部 */}
        <div className="flex shrink-0 items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-4">
          <p className="text-xs text-slate-500">
            如有疑问，请联系客服 support@zhige.com
          </p>
          <button
            onClick={onClose}
            className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition-all hover:scale-105 hover:shadow-orange-300"
          >
            我已阅读并同意
          </button>
        </div>
      </div>
    </div>
  );
}
