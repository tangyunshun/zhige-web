"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Crown,
  Coins,
  TrendingUp,
  Users,
  FileText,
  CheckCircle2,
  ArrowRight,
  X,
  Gift,
  Star,
  Zap,
} from "lucide-react";

interface CreatorUpgradePromptProps {
  trigger?: "dashboard" | "upload" | "settings" | "auto";
  currentUploads?: number;
  requiredUploads?: number;
  onClose?: () => void;
}

const CREATOR_BENEFITS = [
  {
    icon: Coins,
    title: "积分收益",
    description: "上传资源获得积分奖励，优质内容持续分成",
    highlight: "最高70%分成",
  },
  {
    icon: TrendingUp,
    title: "流量扶持",
    description: "专属流量池推荐，优质内容优先曝光",
    highlight: "曝光量提升300%",
  },
  {
    icon: Crown,
    title: "专属标识",
    description: "创作者认证标识，提升个人品牌影响力",
    highlight: "金色认证徽章",
  },
  {
    icon: FileText,
    title: "创作工具",
    description: "解锁高级创作工具，数据分析、内容排期等",
    highlight: "专业数据看板",
  },
  {
    icon: Users,
    title: "粉丝运营",
    description: "建立粉丝社群，精准触达目标用户",
    highlight: "私域流量池",
  },
  {
    icon: Gift,
    title: "专属活动",
    description: "参与创作者专属活动，赢取丰厚奖励",
    highlight: "月度创作者激励",
  },
];

const UPGRADE_REQUIREMENTS = [
  { label: "上传资源数量", current: 0, required: 5, unit: "个" },
  { label: "累计获赞数", current: 0, required: 50, unit: "次" },
  { label: "账号注册天数", current: 0, required: 7, unit: "天" },
];

export default function CreatorUpgradePrompt({
  trigger = "auto",
  currentUploads = 0,
  requiredUploads = 5,
  onClose,
}: CreatorUpgradePromptProps) {
  const router = useRouter();
  const [showDetails, setShowDetails] = useState(false);

  const progress = Math.min((currentUploads / requiredUploads) * 100, 100);
  const isEligible = currentUploads >= requiredUploads;

  if (showDetails) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
          <div className="relative overflow-hidden bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 p-6 text-white">
            <button
              onClick={() => setShowDetails(false)}
              className="absolute right-4 top-4 rounded-full p-1 transition-colors hover:bg-white/20"
            >
              <X size={20} />
            </button>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                <Crown size={24} className="text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold">成为创作者</h2>
                <p className="text-sm text-white/80">开启您的创作之旅，享受专属权益</p>
              </div>
            </div>
          </div>

          <div className="max-h-[60vh] overflow-y-auto p-6">
            <div className="mb-6">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-800">
                <Star size={20} className="text-amber-500" />
                创作者专属福利
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {CREATOR_BENEFITS.map((benefit, index) => (
                  <div
                    key={index}
                    className="group rounded-xl border border-slate-100 bg-gradient-to-br from-white to-slate-50 p-4 transition-all hover:border-amber-200 hover:shadow-md"
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
                        <benefit.icon size={16} className="text-amber-600" />
                      </div>
                      <span className="font-bold text-slate-800">{benefit.title}</span>
                    </div>
                    <p className="mb-2 text-sm text-slate-500">{benefit.description}</p>
                    <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                      {benefit.highlight}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-800">
                <Zap size={20} className="text-indigo-500" />
                升级条件
              </h3>
              <div className="space-y-3">
                {UPGRADE_REQUIREMENTS.map((req, index) => (
                  <div key={index} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-700">{req.label}</span>
                      <span className="text-sm text-slate-500">
                        {req.current}/{req.required}{req.unit}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all"
                        style={{ width: `${Math.min((req.current / req.required) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-start gap-3">
                <Gift className="mt-0.5 h-5 w-5 text-amber-600" />
                <div>
                  <p className="font-medium text-amber-800">新创作者福利</p>
                  <p className="mt-1 text-sm text-amber-700">
                    首次成为创作者，可获得 <span className="font-bold">500积分</span> 新手奖励！
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 bg-slate-50 p-4">
            <div className="flex gap-3">
              <button
                onClick={() => setShowDetails(false)}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
              >
                稍后再说
              </button>
              <button
                onClick={() => {
                  setShowDetails(false);
                  router.push("/dashboard/settings/creator");
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-sm font-bold text-white shadow-md transition-all hover:shadow-lg"
              >
                <Sparkles size={16} />
                立即申请
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-4 shadow-sm">
      <button
        onClick={onClose}
        className="absolute right-2 top-2 rounded-full p-1 text-amber-400 transition-colors hover:bg-amber-100 hover:text-amber-600"
      >
        <X size={16} />
      </button>

      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 shadow-md">
          <Crown size={20} className="text-white" />
        </div>
        <div className="min-w-0 flex-1 pr-6">
          <h3 className="text-sm font-bold text-amber-800">
            {isEligible ? "🎉 恭喜！您已满足创作者申请条件" : "升级为创作者，享受更多权益"}
          </h3>
          <p className="mt-1 text-xs text-amber-700">
            {isEligible
              ? "立即申请，开启创作之旅，获得500积分新手奖励！"
              : `再上传 ${requiredUploads - currentUploads} 个资源即可申请创作者身份`}
          </p>

          {!isEligible && (
            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="text-amber-600">升级进度</span>
                <span className="font-medium text-amber-700">
                  {currentUploads}/{requiredUploads}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-amber-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => setShowDetails(true)}
              className="flex items-center gap-1 rounded-lg bg-white/80 px-3 py-1.5 text-xs font-medium text-amber-700 shadow-sm transition-all hover:bg-white hover:shadow-md"
            >
              查看福利详情
              <ArrowRight size={12} />
            </button>
            {isEligible && (
              <button
                onClick={() => router.push("/dashboard/settings/creator")}
                className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition-all hover:shadow-md"
              >
                <Sparkles size={12} />
                立即申请
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
