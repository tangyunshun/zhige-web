"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  Crown,
  Star,
  Shield,
  Sparkles,
  Zap,
  Download,
  UploadCloud,
  Users,
  BookOpen,
  Gift,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  Lock,
  Clock,
  Coins,
  BarChart3,
  Heart,
  Trophy,
  Calendar,
  CreditCard,
  DollarSign,
  Award,
  Target,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Rocket,
  Gem,
  RocketIcon,
  HandHeart,
  Wallet,
  PiggyBank,
  Megaphone,
  PartyPopper,
} from "lucide-react";
import { toast } from "sonner";

interface VipPlan {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  duration: string;
  features: string[];
  icon: React.ReactNode;
  color: string;
  gradient: string;
  isPopular?: boolean;
  description: string;
  badge?: string;
}

const vipPlans: VipPlan[] = [
  {
    id: "basic",
    name: "基础会员",
    price: 99,
    originalPrice: 199,
    duration: "月",
    features: [
      "每月 10 次资源下载",
      "基础 AI 解析功能",
      "社区发帖权限",
      "资源上传权限",
      "基础数据统计",
    ],
    icon: <Star size={24} />,
    color: "from-amber-500 to-orange-500",
    gradient: "bg-gradient-to-br from-amber-50 to-orange-50",
    description: "适合个人用户的基础会员",
  },
  {
    id: "pro",
    name: "专业会员",
    price: 199,
    originalPrice: 299,
    duration: "月",
    features: [
      "每月 50 次资源下载",
      "高级 AI 解析功能",
      "优先客服支持",
      "无限制资源上传",
      "详细数据统计",
      "专属徽章标识",
    ],
    icon: <Crown size={24} />,
    color: "from-indigo-500 to-purple-500",
    gradient: "bg-gradient-to-br from-indigo-50 to-purple-50",
    isPopular: true,
    badge: "最受欢迎",
    description: "适合专业人士的高级会员",
  },
  {
    id: "enterprise",
    name: "企业会员",
    price: 499,
    originalPrice: 699,
    duration: "月",
    features: [
      "无限制资源下载",
      "企业级 AI 解析",
      "24/7 专属客服",
      "团队协作功能",
      "高级数据分析",
      "定制化服务",
      "企业认证标识",
    ],
    icon: <Shield size={24} />,
    color: "from-emerald-500 to-teal-500",
    gradient: "bg-gradient-to-br from-emerald-50 to-teal-50",
    description: "适合企业团队的顶级会员",
  },
];

const comparisonFeatures = [
  {
    name: "资源下载次数",
    basic: "10次/月",
    pro: "50次/月",
    enterprise: "无限",
  },
  { name: "AI 解析功能", basic: "基础", pro: "高级", enterprise: "企业级" },
  { name: "社区发帖权限", basic: true, pro: true, enterprise: true },
  { name: "资源上传权限", basic: true, pro: true, enterprise: true },
  { name: "客服支持", basic: "标准", pro: "优先", enterprise: "专属24/7" },
  { name: "数据统计", basic: "基础", pro: "详细", enterprise: "高级分析" },
  { name: "专属标识", basic: false, pro: true, enterprise: true },
  { name: "团队协作", basic: false, pro: false, enterprise: true },
  { name: "定制化服务", basic: false, pro: false, enterprise: true },
];

const memberBenefits = [
  {
    icon: <Download size={20} />,
    title: "无限下载",
    desc: "海量资源随心下载",
    color: "text-indigo-600",
    bg: "bg-indigo-100",
  },
  {
    icon: <Sparkles size={20} />,
    title: "AI 助手",
    desc: "智能解析与创作",
    color: "text-purple-600",
    bg: "bg-purple-100",
  },
  {
    icon: <Zap size={20} />,
    title: "极速响应",
    desc: "优先客服通道",
    color: "text-amber-600",
    bg: "bg-amber-100",
  },
  {
    icon: <Shield size={20} />,
    title: "安全可靠",
    desc: "企业级数据保护",
    color: "text-emerald-600",
    bg: "bg-emerald-100",
  },
];

const vipTestimonials = [
  {
    name: "张明",
    role: "前端工程师",
    avatar: "user1",
    content:
      "成为会员后，我可以无限制下载高质量资源，AI解析功能也非常强大，大大提升了我的工作效率。",
    rating: 5,
  },
  {
    name: "李静",
    role: "产品经理",
    avatar: "user2",
    content:
      "企业会员的团队协作功能非常实用，我们团队可以共享资源和数据，客服支持也很及时，值得推荐！",
    rating: 5,
  },
  {
    name: "王强",
    role: "独立开发者",
    avatar: "user3",
    content:
      "作为一名独立开发者，会员特权让我能够专注于创作，不用担心资源问题。",
    rating: 5,
  },
];

const faqs = [
  {
    q: "如何取消会员订阅？",
    a: "您可以在个人中心的会员管理页面取消订阅，取消后会员权益将持续到当前计费周期结束。",
  },
  {
    q: "会员特权何时生效？",
    a: "会员特权在支付成功后立即生效，您可以立即享受所有会员权益。",
  },
  {
    q: "可以升级或降级会员等级吗？",
    a: "是的，您可以随时升级或降级会员等级，系统会根据剩余天数进行费用计算。",
  },
  {
    q: "会员到期后会自动续费吗？",
    a: "默认情况下，会员会自动续费。您可以在会员管理页面关闭自动续费功能。",
  },
];

const memberStats = [
  {
    value: "12,500+",
    label: "活跃会员",
    icon: <Users size={20} />,
    color: "text-indigo-600",
    bg: "bg-indigo-100",
  },
  {
    value: "98%",
    label: "会员满意度",
    icon: <Heart size={20} />,
    color: "text-rose-600",
    bg: "bg-rose-100",
  },
  {
    value: "1.2M+",
    label: "资源下载量",
    icon: <Download size={20} />,
    color: "text-amber-600",
    bg: "bg-amber-100",
  },
  {
    value: "500+",
    label: "专属活动",
    icon: <PartyPopper size={20} />,
    color: "text-purple-600",
    bg: "bg-purple-100",
  },
];

export default function VipPage() {
  const router = useRouter();
  const { requireAuth } = useAuth();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const handleSubscribe = (plan: VipPlan) => {
    requireAuth(() => {
      toast.info(`订阅 ${plan.name} 功能开发中`);
    }, "请先登录后订阅会员");
  };

  return (
    <div className="flex min-h-screen flex-col bg-white font-sans">
      <Navbar variant="white" />

      <main className="flex-1 pt-[72px]">
        <div className="relative overflow-hidden bg-gradient-to-r from-amber-50 via-white to-indigo-50 py-16">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -left-20 top-0 h-60 w-60 rounded-full bg-amber-400/20 blur-[80px]" />
            <div className="absolute right-0 top-0 h-60 w-60 rounded-full bg-indigo-400/20 blur-[80px]" />
          </div>

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-white/80 px-4 py-2 shadow-sm backdrop-blur-sm">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-500">
                  <Crown className="h-4 w-4 text-white" />
                </div>
                <span className="text-base font-bold text-amber-600">
                  会员中心
                </span>
              </div>
              <h1 className="mb-4 text-4xl font-black text-slate-800 sm:text-5xl">
                开启
                <span className="bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">
                  VIP
                </span>
                专属特权
              </h1>
              <p className="mx-auto mb-8 max-w-2xl text-lg text-slate-600">
                成为会员，享受无限下载、AI智能助手、优先客服等专属特权，让学习和工作更加高效。
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <button
                  onClick={() =>
                    document
                      .getElementById("plans")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-8 py-4 text-base font-bold text-white shadow-lg shadow-amber-500/25 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/30"
                >
                  <Rocket size={20} /> 立即开通会员
                </button>
                <button className="flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-8 py-4 text-base font-bold text-slate-700 transition-all hover:-translate-y-1 hover:border-indigo-300 hover:bg-indigo-50">
                  了解更多
                </button>
              </div>
            </div>
          </div>
        </div>

        <div
          id="benefits"
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
        >
          <div className="mb-10 text-center">
            <h2 className="mb-3 text-2xl font-black text-slate-800">
              会员专属权益
            </h2>
            <p className="mx-auto max-w-xl text-base text-slate-500">
              成为会员，解锁更多高级功能，让您的学习和工作更加高效
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {memberBenefits.map((benefit, index) => (
              <div
                key={index}
                className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:border-amber-200 hover:shadow-lg hover:shadow-amber-500/10"
              >
                <div
                  className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${benefit.bg} ${benefit.color}`}
                >
                  {benefit.icon}
                </div>
                <h3 className="mb-1 text-base font-bold text-slate-800">
                  {benefit.title}
                </h3>
                <p className="text-sm text-slate-500">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div
          id="plans"
          className="bg-gradient-to-b from-white to-slate-50 py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 text-center">
              <h2 className="mb-3 text-2xl font-black text-slate-800">
                选择适合您的会员
              </h2>
              <p className="mx-auto max-w-xl text-base text-slate-500">
                三种会员等级，满足不同用户的需求
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {vipPlans.map((plan) => (
                <div
                  key={plan.id}
                  className={`relative overflow-hidden rounded-2xl border-2 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                    plan.isPopular
                      ? "border-indigo-500 shadow-lg shadow-indigo-500/15"
                      : "border-slate-100 hover:border-amber-200"
                  }`}
                >
                  {plan.isPopular && (
                    <div className="absolute left-0 right-0 top-0 z-10 flex justify-center">
                      <div className="rounded-b-2xl bg-gradient-to-r from-indigo-500 to-purple-500 px-6 py-2 text-sm font-bold text-white shadow-lg">
                        {plan.badge}
                      </div>
                    </div>
                  )}
                  {plan.id === "basic" && (
                    <div className="absolute right-3 top-3 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1 text-xs font-bold text-white">
                      特惠
                    </div>
                  )}

                  <div className={`p-6 ${plan.isPopular ? "pt-14" : "pt-6"}`}>
                    <div
                      className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${plan.color} text-white shadow-lg`}
                    >
                      {plan.icon}
                    </div>
                    <h3 className="mb-2 text-xl font-black text-slate-800">
                      {plan.name}
                    </h3>
                    <p className="mb-5 text-sm text-slate-500">
                      {plan.description}
                    </p>

                    <div className="mb-5">
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-black text-slate-800">
                          ¥{plan.price}
                        </span>
                        <span className="text-base font-bold text-slate-500">
                          /{plan.duration}
                        </span>
                      </div>
                      <div className="mt-1 text-sm text-slate-400 line-through">
                        原价 ¥{plan.originalPrice}/{plan.duration}
                      </div>
                    </div>

                    <ul className="mb-6 space-y-3">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle2
                            size={18}
                            className="mt-0.5 flex-shrink-0 text-emerald-500"
                          />
                          <span className="text-sm text-slate-600">
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <button
                      onClick={() => handleSubscribe(plan)}
                      className={`flex w-full items-center justify-center gap-2 rounded-md py-3.5 text-base font-bold transition-all ${
                        plan.isPopular
                          ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30"
                          : "border-2 border-amber-300 bg-white text-amber-600 hover:bg-amber-50"
                      }`}
                    >
                      立即开通 <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="mb-3 text-2xl font-black text-slate-800">
              特权详细对比
            </h2>
            <p className="mx-auto max-w-xl text-base text-slate-500">
              清晰了解各等级会员的权益差异
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="px-6 py-4 text-left text-sm font-bold text-slate-700">
                    特权内容
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-bold text-slate-700">
                    <div className="flex flex-col items-center">
                      <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white">
                        <Star size={18} />
                      </div>
                      <span>基础会员</span>
                    </div>
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-bold text-indigo-600">
                    <div className="flex flex-col items-center">
                      <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 text-white">
                        <Crown size={18} />
                      </div>
                      <span>专业会员</span>
                    </div>
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-bold text-slate-700">
                    <div className="flex flex-col items-center">
                      <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white">
                        <Shield size={18} />
                      </div>
                      <span>企业会员</span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {comparisonFeatures.map((feature, index) => (
                  <tr
                    key={index}
                    className="border-b border-slate-50 hover:bg-slate-50/50"
                  >
                    <td className="px-6 py-4 text-sm font-medium text-slate-700">
                      {feature.name}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {typeof feature.basic === "boolean" ? (
                        feature.basic ? (
                          <CheckCircle2
                            size={20}
                            className="mx-auto text-emerald-500"
                          />
                        ) : (
                          <Lock size={18} className="mx-auto text-slate-300" />
                        )
                      ) : (
                        <span className="text-sm text-slate-600">
                          {feature.basic}
                        </span>
                      )}
                    </td>
                    <td className="bg-indigo-50/30 px-6 py-4 text-center">
                      {typeof feature.pro === "boolean" ? (
                        feature.pro ? (
                          <CheckCircle2
                            size={20}
                            className="mx-auto text-indigo-500"
                          />
                        ) : (
                          <Lock size={18} className="mx-auto text-slate-300" />
                        )
                      ) : (
                        <span className="text-sm font-bold text-indigo-600">
                          {feature.pro}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {typeof feature.enterprise === "boolean" ? (
                        feature.enterprise ? (
                          <CheckCircle2
                            size={20}
                            className="mx-auto text-emerald-500"
                          />
                        ) : (
                          <Lock size={18} className="mx-auto text-slate-300" />
                        )
                      ) : (
                        <span className="text-sm text-slate-600">
                          {feature.enterprise}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-slate-50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 text-center">
              <h2 className="mb-3 text-2xl font-black text-slate-800">
                会员数据
              </h2>
              <p className="mx-auto max-w-xl text-base text-slate-500">
                已有上万用户加入我们的会员大家庭
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {memberStats.map((stat, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm"
                >
                  <div
                    className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
                  >
                    {stat.icon}
                  </div>
                  <h3 className="mb-1 text-2xl font-black text-slate-800">
                    {stat.value}
                  </h3>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="mb-3 text-2xl font-black text-slate-800">
              会员评价
            </h2>
            <p className="mx-auto max-w-xl text-base text-slate-500">
              听听会员们的真实体验
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {vipTestimonials.map((testimonial, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all hover:shadow-lg"
              >
                <div className="mb-4 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={14}
                      className="fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <p className="mb-5 text-sm leading-relaxed text-slate-600">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center gap-3">
                  <img
                    src={`https://api.dicebear.com/9.x/avataaars/svg?seed=${testimonial.avatar}`}
                    alt={testimonial.name}
                    className="h-11 w-11 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">
                      {testimonial.name}
                    </h4>
                    <p className="text-xs text-slate-400">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-50 py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="mb-10 text-center">
              <h2 className="mb-3 text-2xl font-black text-slate-800">
                常见问题
              </h2>
              <p className="mx-auto max-w-xl text-base text-slate-500">
                关于会员服务的常见问题解答
              </p>
            </div>
            <div className="space-y-3">
              {faqs.map((faq, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="flex w-full items-center justify-between p-4 text-left"
                  >
                    <span className="text-base font-bold text-slate-800">
                      {faq.q}
                    </span>
                    {openFaq === index ? (
                      <ChevronUp size={18} className="text-slate-400" />
                    ) : (
                      <ChevronDown size={18} className="text-slate-400" />
                    )}
                  </button>
                  {openFaq === index && (
                    <div className="border-t border-slate-100 p-4">
                      <p className="text-sm text-slate-600">{faq.a}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-amber-500 to-orange-500 py-10">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <h2 className="mb-2 text-2xl font-black text-white">
              立即成为 VIP 会员
            </h2>
            <p className="mb-6 text-base text-white/90">
              现在开通，享受限时优惠，让学习和工作更高效
            </p>
            <button
              onClick={() =>
                document
                  .getElementById("plans")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-amber-600 shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl"
            >
              <Rocket size={16} /> 立即开通会员
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
