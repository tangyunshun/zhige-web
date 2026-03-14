"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Crown, Coins, TrendingUp, Users, FileText, Gift, Star, Zap, CheckCircle2, ArrowLeft, Sparkles, AlertCircle, ChevronRight } from "lucide-react";
import { getCreatorApplicationData, submitCreatorApplication } from "@/actions/creator-application";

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

export default function CreatorApplicationPage() {
  const router = useRouter();
  const [userRole, setUserRole] = useState<string>("user");
  const [userId, setUserId] = useState<string | null>(null);
  const [applicationStatus, setApplicationStatus] = useState<
    "none" | "pending" | "approved" | "rejected"
  >("none");
  const [stats, setStats] = useState({
    uploads: 0,
    likes: 0,
    days: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const requirements = [
    { label: "上传资源数量", current: stats.uploads, required: 5, unit: "个" },
    { label: "累计获赞数", current: stats.likes, required: 50, unit: "次" },
    { label: "账号注册天数", current: stats.days, required: 7, unit: "天" },
  ];

  const isEligible = requirements.every((r) => r.current >= r.required);

  useEffect(() => {
    const fetchData = async () => {
      const storedUser = localStorage.getItem("zhige_user");
      if (storedUser) {
        const user = JSON.parse(storedUser);
        setUserRole(user.role || "user");
        setUserId(user.id || null);

        if (user.id) {
          setIsLoading(true);
          try {
            console.log("创作者申请页面 - 开始获取数据，用户ID:", user.id);
            const data = await getCreatorApplicationData(user.id);
            console.log("创作者申请页面 - 获取到的数据:", data);
            setUserRole(data.userRole);
            setApplicationStatus(data.applicationStatus);
            setStats({
              uploads: data.uploads,
              likes: data.likes,
              days: data.days,
            });
            console.log("创作者申请页面 - 设置stats:", {
              uploads: data.uploads,
              likes: data.likes,
              days: data.days,
            });
          } catch (error) {
            console.error("获取数据失败:", error);
          } finally {
            setIsLoading(false);
          }
        } else {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleApply = async () => {
    if (!isEligible || !userId) return;

    setIsSubmitting(true);
    try {
      await submitCreatorApplication(userId);
      setApplicationStatus("pending");
    } catch (error) {
      console.error("提交申请失败:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl py-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">加载中...</p>
        </div>
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="mx-auto max-w-2xl py-20 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 mb-4">请先登录</p>
          <button
            onClick={() => router.push("/login")}
            className="px-6 py-2 bg-amber-500 text-white rounded-lg font-medium"
          >
            去登录
          </button>
        </div>
      </div>
    );
  }

  if (
    userRole === "creator" ||
    userRole === "admin" ||
    userRole === "super_admin"
  ) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center gap-3">
          <button
            onClick={() => router.push("/profile/settings")}
            className="rounded-full p-2 transition-colors hover:bg-slate-100"
          >
            <ArrowLeft size={20} className="text-slate-600" />
          </button>
          <h1 className="text-xl font-bold text-slate-800">创作者中心</h1>
        </div>

        <div className="rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-6 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg">
            <Crown size={32} className="text-white" />
          </div>
          <h2 className="text-lg font-bold text-amber-800">您已是认证创作者</h2>
          <p className="mt-2 text-sm text-amber-700">
            享受创作者专属权益，持续创作优质内容
          </p>
          <button
            onClick={() => router.push("/profile/content")}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-2.5 text-sm font-bold text-white shadow-md transition-all hover:shadow-lg"
          >
            <Sparkles size={16} />
            进入创作中心
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="rounded-full p-2 transition-colors hover:bg-slate-100"
        >
          <ArrowLeft size={20} className="text-slate-600" />
        </button>
        <h1 className="text-xl font-bold text-slate-800">申请成为创作者</h1>
      </div>

      <div className="space-y-6">
        <div className="rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 shadow-md">
              <Crown size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-amber-800">创作者身份</h2>
              <p className="text-sm text-amber-700">
                开启创作之旅，享受专属权益
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
            <Star size={18} className="text-amber-500" />
            创作者专属福利
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {CREATOR_BENEFITS.map((benefit, index) => (
              <div
                key={index}
                className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3 transition-colors hover:border-amber-200 hover:bg-amber-50/50"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100">
                  <benefit.icon size={16} className="text-amber-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-800">
                    {benefit.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {benefit.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
            <Zap size={18} className="text-indigo-500" />
            申请条件
          </h3>
          <div className="space-y-3">
            {requirements.map((req, index) => {
              const met = req.current >= req.required;
              return (
                <div
                  key={index}
                  className={`flex items-center justify-between rounded-lg border p-3 ${met
                    ? "border-emerald-200 bg-emerald-50"
                    : "border-slate-200 bg-slate-50"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-6 w-6 items-center justify-center rounded-full ${met
                        ? "bg-emerald-500"
                        : "bg-slate-300"
                        }`}
                    >
                      {met ? (
                        <CheckCircle2 size={14} className="text-white" />
                      ) : (
                        <span className="text-xs font-bold text-white">
                          {index + 1}
                        </span>
                      )}
                    </div>
                    <span className="text-sm font-medium text-slate-700">
                      {req.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm font-bold ${met
                        ? "text-emerald-600"
                        : "text-slate-500"
                        }`}
                    >
                      {req.current}/{req.required}
                      {req.unit}
                    </span>
                    {!met && (
                      <span className="text-xs text-rose-500">
                        (差 {req.required - req.current}
                        {req.unit})
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4">
          <div className="flex items-start gap-3">
            <Gift className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
            <div>
              <p className="font-medium text-indigo-800">新创作者福利</p>
              <p className="mt-1 text-sm text-indigo-700">
                首次成为创作者，可获得{
                  " "
                }
                <span className="font-bold">500积分</span> 新手奖励！
              </p>
            </div>
          </div>
        </div>

        {applicationStatus === "pending" ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
              <AlertCircle size={24} className="text-amber-600" />
            </div>
            <h3 className="text-lg font-bold text-amber-800">申请审核中</h3>
            <p className="mt-2 text-sm text-amber-700">
              您的创作者申请已提交，我们将在1-3个工作日内完成审核
            </p>
          </div>
        ) : (
          <button
            onClick={handleApply}
            disabled={!isEligible || isSubmitting}
            className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold shadow-md transition-all ${
              isEligible
                ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:shadow-lg"
                : "cursor-not-allowed bg-slate-200 text-slate-400"
            }`}
          >
            {isSubmitting ? (
              "提交中..."
            ) : isEligible ? (
              <>
                <Sparkles size={18} />
                立即申请成为创作者
              </>
            ) : (
              "完成以上条件后可申请"
            )}
          </button>
        )}

        <p className="text-center text-xs text-slate-400">
          申请即表示您同意遵守
          <a
            href="/agreement/creator"
            className="mx-1 text-amber-500 hover:underline"
          >
            《创作者服务协议》
          </a>
          和
          <a
            href="/agreement/content"
            className="mx-1 text-amber-500 hover:underline"
          >
            《内容创作规范》
          </a>
        </p>
      </div>
    </div>
  );
}
