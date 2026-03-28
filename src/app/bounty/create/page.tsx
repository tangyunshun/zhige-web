"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Target,
  Plus,
  Upload,
  Calendar,
  Tag,
  Users,
  Clock,
  AlertTriangle,
  Phone,
  Lock,
  Unlock,
  FileText,
  HelpCircle,
  Package,
  MessageSquare,
  Lightbulb,
  Zap,
  X,
  AlertCircle,
  CircleHelp,
  ArrowLeft,
  Sparkles,
  LayoutDashboard,
} from "lucide-react";
import { toast } from "sonner";
import { getCurrentUser } from "@/actions/user";
import { createBountyAction } from "@/actions/bounty";
import { useAuth } from "@/components/auth/AuthProvider";
import { checkPermission } from "@/hooks/usePermission";
import PermissionRequestModal from "@/components/PermissionRequestModal";

const typeConfig: Record<
  string,
  { label: string; icon: React.ReactElement; color: string; desc: string }
> = {
  help: {
    label: "技术求助",
    icon: <HelpCircle className="h-5 w-5" />,
    color: "from-blue-500 to-cyan-500",
    desc: "遇到技术难题，寻求大牛解答",
  },
  resource: {
    label: "资源求购",
    icon: <FileText className="h-5 w-5" />,
    color: "from-purple-500 to-pink-500",
    desc: "寻找特定资料、模板、源码",
  },
  question: {
    label: "经验问答",
    icon: <Lightbulb className="h-5 w-5" />,
    color: "from-amber-500 to-orange-500",
    desc: "咨询行业经验、求职建议",
  },
  challenge: {
    label: "挑战任务",
    icon: <Zap className="h-5 w-5" />,
    color: "from-red-500 to-rose-500",
    desc: "发布编程挑战、算法题",
  },
};

function IconComponent({
  icon,
  className,
}: {
  icon: React.ReactElement;
  className?: string;
}) {
  return React.cloneElement(icon, { className } as any);
}

const suggestedTags = [
  "前端",
  "后端",
  "Node.js",
  "React",
  "Vue",
  "Python",
  "Java",
  "数据库",
  "算法",
  "UI设计",
  "产品经理",
  "面试",
  "求职",
];

export default function CreateBountyPage() {
  const router = useRouter();
  const { requireAuth } = useAuth();
  const [user, setUser] = useState<any>(null);
  const [userPoints, setUserPoints] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    bountyAmount: 50,
    type: "help",
    tags: [] as string[],
    deadline: "7",
    customDeadline: "",
    urgency: "normal",
    contact: "",
    isPublic: true,
    attachmentRequired: false,
    // 类型特定字段
    techField: [] as string[],
    techStack: [] as string[],
    resourceType: [] as string[],
    formatRequirement: [] as string[],
    industry: [] as string[],
    experienceYears: [] as string[],
    difficulty: [] as string[],
    completionRequirement: "",
  });

  const [validation, setValidation] = useState({
    title: { valid: true, message: "" },
    content: { valid: true, message: "" },
    tags: { valid: true, message: "" },
    deadline: { valid: true, message: "" },
    urgency: { valid: true, message: "" },
    contact: { valid: true, message: "" },
    bountyAmount: { valid: true, message: "" },
  });

  useEffect(() => {
    const init = async () => {
      const hasAuth = requireAuth(() => {}, "请先登录后发布悬赏");
      if (!hasAuth) {
        setLoading(false);
        return;
      }

      const permissionResult = await checkPermission("bounty:create");
      if (!permissionResult.hasPermission) {
        setShowPermissionModal(true);
        setLoading(false);
        return;
      }

      try {
        const userRes = await getCurrentUser();
        if (userRes.success && userRes.user) {
          setUser(userRes.user);
          if (userRes.user.userProfile?.points) {
            setUserPoints(userRes.user.userProfile.points);
          }
        } else {
          toast.error("获取用户信息失败");
        }
      } catch (error) {
        console.error("初始化失败:", error);
        toast.error("初始化失败，请刷新页面重试");
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const validateForm = () => {
    const newValidation = {
      title: {
        valid: formData.title.trim().length >= 5,
        message: formData.title.trim().length < 5 ? "标题至少需要5个字符" : "",
      },
      content: {
        valid: formData.content.trim().length >= 10,
        message:
          formData.content.trim().length < 10 ? "描述至少需要10个字符" : "",
      },
      tags: {
        valid: formData.tags.length > 0,
        message: formData.tags.length === 0 ? "请至少选择一个标签" : "",
      },
      deadline: {
        valid: formData.deadline !== "" || formData.customDeadline !== "",
        message: "请设置悬赏有效期",
      },
      urgency: {
        valid: formData.urgency !== "",
        message: "请选择紧急程度",
      },
      contact: {
        valid: formData.contact.trim().length > 0,
        message: "请填写联系方式",
      },
      bountyAmount: {
        valid: formData.bountyAmount >= 0,
        message: "请设置合理的悬赏金额",
      },
      // 类型特定字段验证
      techField: {
        valid: formData.type !== "help" || formData.techField.length > 0,
        message:
          formData.type === "help" && formData.techField.length === 0
            ? "请选择技术领域"
            : "",
      },
      techStack: {
        valid: formData.type !== "help" || formData.techStack.length > 0,
        message:
          formData.type === "help" && formData.techStack.length === 0
            ? "请选择技术栈"
            : "",
      },
      resourceType: {
        valid: formData.type !== "resource" || formData.resourceType.length > 0,
        message:
          formData.type === "resource" && formData.resourceType.length === 0
            ? "请选择资源类型"
            : "",
      },
      formatRequirement: {
        valid:
          formData.type !== "resource" || formData.formatRequirement.length > 0,
        message:
          formData.type === "resource" &&
          formData.formatRequirement.length === 0
            ? "请选择格式要求"
            : "",
      },
      industry: {
        valid: formData.type !== "question" || formData.industry.length > 0,
        message:
          formData.type === "question" && formData.industry.length === 0
            ? "请选择行业领域"
            : "",
      },
      experienceYears: {
        valid:
          formData.type !== "question" || formData.experienceYears.length > 0,
        message:
          formData.type === "question" && formData.experienceYears.length === 0
            ? "请选择经验年限"
            : "",
      },
      difficulty: {
        valid: formData.type !== "challenge" || formData.difficulty.length > 0,
        message:
          formData.type === "challenge" && formData.difficulty.length === 0
            ? "请选择难度等级"
            : "",
      },
    };
    setValidation(newValidation);
    return Object.values(newValidation).every((v) => v.valid);
  };

  const toggleTag = (tag: string) => {
    if (formData.tags.includes(tag)) {
      setFormData({
        ...formData,
        tags: formData.tags.filter((t) => t !== tag),
      });
    } else if (formData.tags.length < 5) {
      setFormData({ ...formData, tags: [...formData.tags, tag] });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error("请先登录");
      return;
    }

    if (!validateForm()) {
      toast.error("请完善表单信息");
      return;
    }

    if (formData.bountyAmount > 0 && formData.bountyAmount > userPoints) {
      toast.error("积分不足，请先充值");
      return;
    }

    setIsSubmitting(true);
    try {
      const deadline = new Date();
      const days = formData.customDeadline
        ? parseInt(formData.customDeadline)
        : parseInt(formData.deadline);
      deadline.setDate(deadline.getDate() + days);

      const res = await createBountyAction(
        user.id,
        formData.title,
        formData.content,
        formData.bountyAmount,
        formData.type,
        deadline,
      );

      if (res.success) {
        toast.success("悬赏发布成功！");
        setFormData({
          title: "",
          content: "",
          bountyAmount: 50,
          type: "help",
          tags: [],
          deadline: "7",
          customDeadline: "",
          urgency: "normal",
          contact: "",
          isPublic: true,
          attachmentRequired: false,
          techField: [],
          techStack: [],
          resourceType: [],
          formatRequirement: [],
          industry: [],
          experienceYears: [],
          difficulty: [],
          completionRequirement: "",
        });
        setShowSuccessModal(true);
      } else {
        toast.error(res.message || "发布失败");
      }
    } catch (error) {
      console.error("发布失败:", error);
      toast.error("发布失败，请重试");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoToBountyHall = () => {
    setShowSuccessModal(false);
    window.open("/bounty", "_blank");
  };

  const handleGoToMyBounties = () => {
    setShowSuccessModal(false);
    window.open("/profile/bounty", "_blank");
  };

  const handleContinuePublish = () => {
    setShowSuccessModal(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-b-2 border-t-2 border-indigo-600"></div>
          <p className="mt-4 text-slate-600">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50/20 to-orange-50/10">
      {/* 顶部导航栏 */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => window.close()}
            className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-amber-600"
          >
            <ArrowLeft size={16} /> 返回
          </button>
          <div className="h-4 w-px bg-slate-200"></div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-black text-slate-800">发布悬赏</h1>
            <span className="hidden rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-700 sm:inline-flex sm:items-center sm:gap-1">
              <Sparkles size={12} /> 重赏之下必有勇夫
            </span>
          </div>
        </div>
      </div>

      {/* 顶部横幅 */}
      <div className="mb-6 overflow-hidden bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 px-4 py-4 text-white shadow-lg">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20">
              <Target size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-base font-black">🚀 发布悬赏，解决难题</h2>
              <p className="mt-0.5 text-xs text-white/90">
                重赏之下必有勇夫，快速获得专业解答！100积分 = 1元
              </p>
            </div>
          </div>
          {user && (
            <div className="rounded-lg bg-white/10 px-3 py-1.5 text-center">
              <p className="text-lg font-black">{userPoints}</p>
              <p className="text-xs text-white/80">可用积分</p>
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="rounded-2xl bg-white p-6 shadow-xl md:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">
                悬赏类型
              </label>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {Object.entries(typeConfig).map(([key, config]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFormData({ ...formData, type: key })}
                    className={`flex items-center gap-2 rounded-xl border p-3 text-left transition-all ${
                      formData.type === key
                        ? "border-amber-500 bg-amber-50"
                        : "border-slate-200 hover:border-amber-300 hover:bg-amber-50/30"
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-r ${config.color} text-white`}
                    >
                      <IconComponent icon={config.icon} className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-700">
                        {config.label}
                      </div>
                      <div className="truncate text-[10px] text-slate-400">
                        {config.desc.slice(0, 8)}...
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 类型特定字段 */}
            {formData.type === "help" && (
              <div className="space-y-3 border-t border-slate-100 pt-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    技术领域 <span className="text-red-500">*</span>
                  </label>
                  <div className="min-h-10 rounded-lg border border-slate-200 bg-slate-50 p-2">
                    {formData.techField.length === 0 ? (
                      <p className="text-sm text-slate-400">
                        选择技术领域（最多3个）
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {formData.techField.map((field) => (
                          <div
                            key={field}
                            className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700"
                          >
                            {field}
                            <button
                              type="button"
                              onClick={() =>
                                setFormData({
                                  ...formData,
                                  techField: formData.techField.filter(
                                    (f) => f !== field,
                                  ),
                                })
                              }
                              className="text-amber-500 transition-colors hover:text-amber-700"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "前端",
                      "后端",
                      "移动端",
                      "AI/机器学习",
                      "大数据",
                      "DevOps",
                      "区块链",
                    ].map(
                      (field) =>
                        !formData.techField.includes(field) &&
                        formData.techField.length < 3 && (
                          <button
                            key={field}
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                techField: [...formData.techField, field],
                              })
                            }
                            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 transition-all hover:bg-amber-100 hover:text-amber-700"
                          >
                            {field}
                          </button>
                        ),
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    技术栈 <span className="text-red-500">*</span>
                  </label>
                  <div className="min-h-10 rounded-lg border border-slate-200 bg-slate-50 p-2">
                    {formData.techStack.length === 0 ? (
                      <p className="text-sm text-slate-400">
                        选择技术栈（最多3个）
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {formData.techStack.map((stack) => (
                          <div
                            key={stack}
                            className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700"
                          >
                            {stack}
                            <button
                              type="button"
                              onClick={() =>
                                setFormData({
                                  ...formData,
                                  techStack: formData.techStack.filter(
                                    (s) => s !== stack,
                                  ),
                                })
                              }
                              className="text-amber-500 transition-colors hover:text-amber-700"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "React",
                      "Vue",
                      "Angular",
                      "Node.js",
                      "Python",
                      "Java",
                      "Go",
                      "PHP",
                      "C++",
                      "TypeScript",
                    ].map(
                      (stack) =>
                        !formData.techStack.includes(stack) &&
                        formData.techStack.length < 3 && (
                          <button
                            key={stack}
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                techStack: [...formData.techStack, stack],
                              })
                            }
                            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 transition-all hover:bg-amber-100 hover:text-amber-700"
                          >
                            {stack}
                          </button>
                        ),
                    )}
                  </div>
                </div>
              </div>
            )}

            {formData.type === "resource" && (
              <div className="space-y-3 border-t border-slate-100 pt-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    资源类型 <span className="text-red-500">*</span>
                  </label>
                  <div className="min-h-10 rounded-lg border border-slate-200 bg-slate-50 p-2">
                    {formData.resourceType.length === 0 ? (
                      <p className="text-sm text-slate-400">
                        选择资源类型（最多3个）
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {formData.resourceType.map((type) => (
                          <div
                            key={type}
                            className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700"
                          >
                            {type}
                            <button
                              type="button"
                              onClick={() =>
                                setFormData({
                                  ...formData,
                                  resourceType: formData.resourceType.filter(
                                    (t) => t !== type,
                                  ),
                                })
                              }
                              className="text-amber-500 transition-colors hover:text-amber-700"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "文档",
                      "代码",
                      "模板",
                      "数据集",
                      "教程",
                      "工具",
                      "插件",
                      "其他",
                    ].map(
                      (type) =>
                        !formData.resourceType.includes(type) &&
                        formData.resourceType.length < 3 && (
                          <button
                            key={type}
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                resourceType: [...formData.resourceType, type],
                              })
                            }
                            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 transition-all hover:bg-amber-100 hover:text-amber-700"
                          >
                            {type}
                          </button>
                        ),
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    格式要求 <span className="text-red-500">*</span>
                  </label>
                  <div className="min-h-10 rounded-lg border border-slate-200 bg-slate-50 p-2">
                    {formData.formatRequirement.length === 0 ? (
                      <p className="text-sm text-slate-400">
                        选择格式要求（最多3个）
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {formData.formatRequirement.map((format) => (
                          <div
                            key={format}
                            className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700"
                          >
                            {format}
                            <button
                              type="button"
                              onClick={() =>
                                setFormData({
                                  ...formData,
                                  formatRequirement:
                                    formData.formatRequirement.filter(
                                      (f) => f !== format,
                                    ),
                                })
                              }
                              className="text-amber-500 transition-colors hover:text-amber-700"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "PDF",
                      "Word",
                      "Excel",
                      "PPT",
                      "代码文件",
                      "图片",
                      "视频",
                      "音频",
                    ].map(
                      (format) =>
                        !formData.formatRequirement.includes(format) &&
                        formData.formatRequirement.length < 3 && (
                          <button
                            key={format}
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                formatRequirement: [
                                  ...formData.formatRequirement,
                                  format,
                                ],
                              })
                            }
                            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 transition-all hover:bg-amber-100 hover:text-amber-700"
                          >
                            {format}
                          </button>
                        ),
                    )}
                  </div>
                </div>
              </div>
            )}

            {formData.type === "question" && (
              <div className="space-y-3 border-t border-slate-100 pt-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    行业领域 <span className="text-red-500">*</span>
                  </label>
                  <div className="min-h-10 rounded-lg border border-slate-200 bg-slate-50 p-2">
                    {formData.industry.length === 0 ? (
                      <p className="text-sm text-slate-400">
                        选择行业领域（最多3个）
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {formData.industry.map((industry) => (
                          <div
                            key={industry}
                            className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700"
                          >
                            {industry}
                            <button
                              type="button"
                              onClick={() =>
                                setFormData({
                                  ...formData,
                                  industry: formData.industry.filter(
                                    (i) => i !== industry,
                                  ),
                                })
                              }
                              className="text-amber-500 transition-colors hover:text-amber-700"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "互联网",
                      "金融",
                      "教育",
                      "医疗",
                      "制造业",
                      "零售",
                      "咨询",
                      "其他",
                    ].map(
                      (industry) =>
                        !formData.industry.includes(industry) &&
                        formData.industry.length < 3 && (
                          <button
                            key={industry}
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                industry: [...formData.industry, industry],
                              })
                            }
                            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 transition-all hover:bg-amber-100 hover:text-amber-700"
                          >
                            {industry}
                          </button>
                        ),
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    经验年限 <span className="text-red-500">*</span>
                  </label>
                  <div className="min-h-10 rounded-lg border border-slate-200 bg-slate-50 p-2">
                    {formData.experienceYears.length === 0 ? (
                      <p className="text-sm text-slate-400">
                        选择经验年限（最多3个）
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {formData.experienceYears.map((year) => (
                          <div
                            key={year}
                            className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700"
                          >
                            {year}
                            <button
                              type="button"
                              onClick={() =>
                                setFormData({
                                  ...formData,
                                  experienceYears:
                                    formData.experienceYears.filter(
                                      (y) => y !== year,
                                    ),
                                })
                              }
                              className="text-amber-500 transition-colors hover:text-amber-700"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {["1年以下", "1-3年", "3-5年", "5-10年", "10年以上"].map(
                      (years) =>
                        !formData.experienceYears.includes(years) &&
                        formData.experienceYears.length < 3 && (
                          <button
                            key={years}
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                experienceYears: [
                                  ...formData.experienceYears,
                                  years,
                                ],
                              })
                            }
                            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 transition-all hover:bg-amber-100 hover:text-amber-700"
                          >
                            {years}
                          </button>
                        ),
                    )}
                  </div>
                </div>
              </div>
            )}

            {formData.type === "challenge" && (
              <div className="space-y-3 border-t border-slate-100 pt-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    难度等级 <span className="text-red-500">*</span>
                  </label>
                  <div className="min-h-10 rounded-lg border border-slate-200 bg-slate-50 p-2">
                    {formData.difficulty.length === 0 ? (
                      <p className="text-sm text-slate-400">
                        选择难度等级（最多3个）
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {formData.difficulty.map((level) => (
                          <div
                            key={level}
                            className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700"
                          >
                            {level}
                            <button
                              type="button"
                              onClick={() =>
                                setFormData({
                                  ...formData,
                                  difficulty: formData.difficulty.filter(
                                    (d) => d !== level,
                                  ),
                                })
                              }
                              className="text-amber-500 transition-colors hover:text-amber-700"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {["初级", "中级", "高级", "专家级"].map(
                      (level) =>
                        !formData.difficulty.includes(level) &&
                        formData.difficulty.length < 3 && (
                          <button
                            key={level}
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                difficulty: [...formData.difficulty, level],
                              })
                            }
                            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 transition-all hover:bg-amber-100 hover:text-amber-700"
                          >
                            {level}
                          </button>
                        ),
                    )}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    完成要求 <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={formData.completionRequirement}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        completionRequirement: e.target.value,
                      })
                    }
                    placeholder="详细描述任务完成的具体要求和验收标准..."
                    rows={3}
                    className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm font-medium outline-none transition-all focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-100"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                需求一句话标题 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => {
                  setFormData({ ...formData, title: e.target.value });
                  if (e.target.value.trim().length >= 5) {
                    setValidation({
                      ...validation,
                      title: { valid: true, message: "" },
                    });
                  }
                }}
                placeholder="例：求一份2026年XX行业尽调报告..."
                className={`h-10 w-full rounded-lg border px-3 text-sm font-medium outline-none transition-all focus:ring-2 focus:ring-amber-100 ${
                  validation.title.valid
                    ? "border-slate-200 bg-slate-50 focus:border-amber-500 focus:bg-white"
                    : "border-red-300 bg-red-50 focus:border-red-500"
                }`}
              />
              {!validation.title.valid && (
                <p className="text-xs text-red-500">
                  {validation.title.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                详细描述补充 <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.content}
                onChange={(e) => {
                  setFormData({ ...formData, content: e.target.value });
                  if (e.target.value.trim().length >= 10) {
                    setValidation({
                      ...validation,
                      content: { valid: true, message: "" },
                    });
                  }
                }}
                placeholder="请详细描述您需要的资料格式、特定年份或解答要求..."
                rows={4}
                className={`w-full resize-none rounded-lg border px-3 py-2 text-sm font-medium outline-none transition-all focus:ring-2 focus:ring-amber-100 ${
                  validation.content.valid
                    ? "border-slate-200 bg-slate-50 focus:border-amber-500 focus:bg-white"
                    : "border-red-300 bg-red-50 focus:border-red-500"
                }`}
              />
              {!validation.content.valid && (
                <p className="text-xs text-red-500">
                  {validation.content.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">
                添加标签（最多5个） <span className="text-red-500">*</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {suggestedTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                      formData.tags.includes(tag)
                        ? "bg-amber-500 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-amber-100 hover:text-amber-600"
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              {formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {formData.tags.map((tag) => (
                    <span
                      key={tag}
                      className="flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className="hover:text-amber-900"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              {!validation.tags.valid && (
                <p className="text-xs text-red-500">
                  {validation.tags.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">
                紧急程度 <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  {
                    value: "low",
                    label: "不急",
                    icon: "😊",
                    color: "bg-slate-100 text-slate-600",
                  },
                  {
                    value: "normal",
                    label: "正常",
                    icon: "🙂",
                    color: "bg-blue-100 text-blue-600",
                  },
                  {
                    value: "urgent",
                    label: "加急",
                    icon: "🔥",
                    color: "bg-red-100 text-red-600",
                  },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setFormData({ ...formData, urgency: option.value });
                      setValidation({
                        ...validation,
                        urgency: { valid: true, message: "" },
                      });
                    }}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-3 transition-all ${
                      formData.urgency === option.value
                        ? `border-amber-500 bg-amber-50 ${option.color}`
                        : "border-slate-200 hover:border-amber-300 hover:bg-amber-50/30"
                    }`}
                  >
                    <span className="text-xl">{option.icon}</span>
                    <span className="text-xs font-bold">{option.label}</span>
                  </button>
                ))}
              </div>
              {!validation.urgency.valid && (
                <p className="text-xs text-red-500">
                  {validation.urgency.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                联系方式 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.contact}
                onChange={(e) => {
                  setFormData({ ...formData, contact: e.target.value });
                  if (e.target.value.trim().length > 0) {
                    setValidation({
                      ...validation,
                      contact: { valid: true, message: "" },
                    });
                  }
                }}
                placeholder="微信/邮箱/电话等"
                className={`h-10 w-full rounded-lg border px-3 text-sm font-medium outline-none transition-all focus:ring-2 focus:ring-amber-100 ${
                  validation.contact.valid
                    ? "border-slate-200 bg-slate-50 focus:border-amber-500 focus:bg-white"
                    : "border-red-300 bg-red-50 focus:border-red-500"
                }`}
              />
              <p className="text-xs text-slate-400">
                仅接受者可见，方便后续沟通
              </p>
              {!validation.contact.valid && (
                <p className="text-xs text-red-500">
                  {validation.contact.message}
                </p>
              )}
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-4">
              <label className="text-xs font-bold text-slate-700">
                附加选项
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.isPublic}
                    onChange={(e) =>
                      setFormData({ ...formData, isPublic: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                  />
                  <span className="text-sm text-slate-600">
                    公开悬赏（所有人可见）
                  </span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.attachmentRequired}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        attachmentRequired: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                  />
                  <span className="text-sm text-slate-600">
                    需要提供文件/资料
                  </span>
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-1 text-xs font-bold text-slate-700">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                悬赏有效期 <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { value: "3", label: "3天" },
                  { value: "7", label: "7天" },
                  { value: "15", label: "15天" },
                  { value: "30", label: "30天" },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setFormData({
                        ...formData,
                        deadline: option.value,
                        customDeadline: "",
                      });
                      setValidation({
                        ...validation,
                        deadline: { valid: true, message: "" },
                      });
                    }}
                    className={`rounded-lg py-2 text-sm font-bold transition-all ${
                      formData.deadline === option.value &&
                      formData.customDeadline === ""
                        ? "bg-amber-500 text-white shadow-sm"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-amber-300"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  自定义有效期（天）
                </label>
                <input
                  type="number"
                  value={formData.customDeadline}
                  onChange={(e) => {
                    const value = e.target.value;
                    setFormData({
                      ...formData,
                      customDeadline: value,
                      deadline: value ? "" : formData.deadline,
                    });
                    if (value && parseInt(value) > 0 && parseInt(value) <= 30) {
                      setValidation({
                        ...validation,
                        deadline: { valid: true, message: "" },
                      });
                    }
                  }}
                  min="1"
                  max="30"
                  placeholder="1-30天"
                  className={`h-10 w-full rounded-lg border px-3 text-sm font-medium outline-none transition-all focus:ring-2 focus:ring-amber-100 ${
                    validation.deadline.valid
                      ? "border-slate-200 bg-slate-50 focus:border-amber-500 focus:bg-white"
                      : "border-red-300 bg-red-50 focus:border-red-500"
                  }`}
                />
                <p className="text-xs text-slate-400">
                  自定义有效期不能超过30天
                </p>
                {!validation.deadline.valid && (
                  <p className="text-xs text-red-500">
                    {validation.deadline.message}
                  </p>
                )}
              </div>
              <p className="text-xs text-slate-400">
                超过有效期后悬赏将自动关闭，积分将退还给您
              </p>
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-4">
              <label className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>
                  诚意悬赏（知阁积分） <span className="text-red-500">*</span>
                </span>
                <span className="text-xs font-normal text-slate-400">
                  可用余额: {userPoints}
                </span>
              </label>

              <div className="grid grid-cols-5 gap-2">
                {[0, 10, 50, 100, 200].map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => {
                      setFormData({ ...formData, bountyAmount: amount });
                      setValidation({
                        ...validation,
                        bountyAmount: { valid: true, message: "" },
                      });
                    }}
                    className={`rounded-lg py-2 text-sm font-bold transition-all ${
                      formData.bountyAmount === amount
                        ? "bg-amber-500 text-white shadow-sm"
                        : amount === 0
                          ? "border border-slate-200 bg-white text-slate-500 hover:border-amber-300"
                          : "border border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:text-amber-600"
                    }`}
                  >
                    {amount === 0 ? "无悬赏" : `${amount}`}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">或自定义：</span>
                <div className="relative flex-1">
                  <input
                    type="number"
                    value={formData.bountyAmount || ""}
                    onChange={(e) => {
                      const value = Number(e.target.value || 0);
                      setFormData({
                        ...formData,
                        bountyAmount: value,
                      });
                      if (value >= 0) {
                        setValidation({
                          ...validation,
                          bountyAmount: { valid: true, message: "" },
                        });
                      }
                    }}
                    min={0}
                    placeholder="输入积分数量"
                    className={`h-9 w-full rounded-lg border px-3 pr-10 text-sm font-medium outline-none transition-all focus:ring-2 focus:ring-amber-100 ${
                      validation.bountyAmount.valid
                        ? "border-slate-200 bg-slate-50 focus:border-amber-500 focus:bg-white"
                        : "border-red-300 bg-red-50 focus:border-red-500"
                    }`}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    积分
                  </span>
                </div>
              </div>

              {formData.bountyAmount > userPoints && (
                <div className="flex items-center gap-2 rounded-md bg-red-50 px-3 py-2 text-xs text-red-600">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>积分不足，请先充值</span>
                  <button
                    type="button"
                    onClick={() => window.open("/profile", "_blank")}
                    className="rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-white transition-colors hover:bg-amber-600"
                  >
                    去充值
                  </button>
                </div>
              )}
              {!validation.bountyAmount.valid && (
                <p className="text-xs text-red-500">
                  {validation.bountyAmount.message}
                </p>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => router.push("/bounty")}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 px-6 py-3 text-sm font-medium text-slate-700 transition-all hover:bg-slate-50"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-3 text-sm font-bold text-white shadow-lg transition-all hover:from-amber-600 hover:to-orange-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    发布中...
                  </>
                ) : (
                  <>
                    <Plus size={18} />
                    发布悬赏
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <PermissionRequestModal
        isOpen={showPermissionModal}
        onClose={() => setShowPermissionModal(false)}
        permissionId="bounty:create"
        permissionName="发布悬赏"
        onSuccess={() => {
          setShowPermissionModal(false);
          window.location.reload();
        }}
      />

      {/* 发布成功弹窗 */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="animate-in zoom-in-95 mx-4 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="text-center">
              <div className="mb-4 flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-amber-500 to-orange-500 shadow-lg">
                  <Target className="h-8 w-8 text-white" />
                </div>
              </div>
              <h3 className="mb-2 text-xl font-black text-slate-800">
                悬赏发布成功！🎉
              </h3>
              <p className="mb-6 text-sm text-slate-600">
                您的悬赏已经成功发布，等待大神来接单～
              </p>

              <div className="mb-4 grid grid-cols-2 gap-2">
                <button
                  onClick={handleGoToBountyHall}
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 py-2 text-xs font-bold text-white transition-all hover:from-amber-600 hover:to-orange-600 hover:shadow-md"
                >
                  <Package size={14} />
                  悬赏大厅
                </button>
                <button
                  onClick={handleGoToMyBounties}
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 py-2 text-xs font-bold text-white transition-all hover:from-emerald-600 hover:to-teal-600 hover:shadow-md"
                >
                  <LayoutDashboard size={14} />
                  我的悬赏
                </button>
              </div>

              <button
                onClick={handleContinuePublish}
                className="w-full rounded-lg bg-slate-100 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-200"
              >
                继续发布
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
