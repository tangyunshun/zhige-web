"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  User,
  FileText,
  CheckCircle2,
  AlertCircle,
  Clock,
  Award,
} from "lucide-react";

export default function ApplyCreatorPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    realName: "",
    idCard: "",
    phone: "",
    email: "",
    introduction: "",
    portfolio: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 检查用户是否已登录
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // 从 API 获取用户信息
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            // 用户已登录，继续显示页面
            return;
          }
        }
        // 用户未登录，重定向到首页
        const homeUrl = new URL(window.location.origin);
        homeUrl.searchParams.set("auth", "login");
        homeUrl.searchParams.set("redirect", "/profile/apply-creator");
        window.location.href = homeUrl.toString();
      } catch (error) {
        console.error("获取用户信息失败:", error);
        // 发生错误，重定向到首页
        const homeUrl = new URL(window.location.origin);
        homeUrl.searchParams.set("auth", "login");
        homeUrl.searchParams.set("redirect", "/profile/apply-creator");
        window.location.href = homeUrl.toString();
      }
    };

    checkAuth();
  }, []);

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // 清除对应字段的错误
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.realName.trim()) {
      newErrors.realName = "请输入真实姓名";
    }

    if (!formData.idCard.trim()) {
      newErrors.idCard = "请输入身份证号";
    } else if (
      !/^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[0-9Xx]$/.test(
        formData.idCard,
      )
    ) {
      newErrors.idCard = "请输入有效的身份证号";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "请输入手机号";
    } else if (!/^1[3-9]\d{9}$/.test(formData.phone)) {
      newErrors.phone = "请输入有效的手机号";
    }

    if (!formData.email.trim()) {
      newErrors.email = "请输入邮箱";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "请输入有效的邮箱";
    }

    if (!formData.introduction.trim()) {
      newErrors.introduction = "请填写个人简介";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("请完善申请信息");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/creator-application", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("申请提交成功！", {
          description: "我们将在1-3个工作日内审核您的申请，请耐心等待",
          duration: 5000,
        });

        setTimeout(() => {
          router.push("/profile/settings/creator-status");
        }, 2000);
      } else {
        toast.error(data.error || "申请提交失败，请稍后重试");
      }
    } catch (error) {
      toast.error("申请提交失败，请稍后重试");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* 导航栏会通过layout自动添加 */}

      <div className="container mx-auto px-6 py-8">
        <div className="mx-auto max-w-3xl overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
          {/* 头部 */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-6 text-white">
            <h1 className="flex items-center gap-2 text-2xl font-bold">
              <User className="h-6 w-6" />
              创作者申请
            </h1>
            <p className="mt-2 text-indigo-100">
              成为知阁创作者，分享知识，获得收益
            </p>
          </div>

          {/* 申请说明 */}
          <div className="border-b border-indigo-100 bg-indigo-50 p-6">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-indigo-800">
              <FileText className="h-5 w-5" />
              申请说明
            </h2>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                <span>申请成为创作者需要进行实名认证</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                <span>请上传能够代表您专业能力的作品</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                <span>审核周期为1-3个工作日</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                <span>审核通过后，您将获得创作者专属权限</span>
              </li>
            </ul>
          </div>

          {/* 申请表单 */}
          <form onSubmit={handleSubmit} className="p-8">
            <div className="space-y-6">
              {/* 基本信息 */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-800">
                  基本信息
                </h2>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      真实姓名 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.realName}
                      onChange={(e) =>
                        handleInputChange("realName", e.target.value)
                      }
                      className={`w-full rounded-lg border px-3 py-2 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 ${errors.realName ? "border-red-500" : "border-slate-300"}`}
                      placeholder="请输入真实姓名"
                    />
                    {errors.realName && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.realName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      身份证号 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.idCard}
                      onChange={(e) =>
                        handleInputChange("idCard", e.target.value)
                      }
                      className={`w-full rounded-lg border px-3 py-2 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 ${errors.idCard ? "border-red-500" : "border-slate-300"}`}
                      placeholder="请输入身份证号"
                    />
                    {errors.idCard && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.idCard}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      手机号 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        handleInputChange("phone", e.target.value)
                      }
                      className={`w-full rounded-lg border px-3 py-2 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 ${errors.phone ? "border-red-500" : "border-slate-300"}`}
                      placeholder="请输入手机号"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      邮箱 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        handleInputChange("email", e.target.value)
                      }
                      className={`w-full rounded-lg border px-3 py-2 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 ${errors.email ? "border-red-500" : "border-slate-300"}`}
                      placeholder="请输入邮箱"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* 个人简介 */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-800">
                  个人简介
                </h2>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    个人简介 <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={formData.introduction}
                    onChange={(e) =>
                      handleInputChange("introduction", e.target.value)
                    }
                    rows={4}
                    className={`w-full rounded-lg border px-3 py-2 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 ${errors.introduction ? "border-red-500" : "border-slate-300"}`}
                    placeholder="请简要介绍您自己、您的专业背景和擅长领域等"
                  />
                  {errors.introduction && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.introduction}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    作品集/代表作链接（可选）
                  </label>
                  <input
                    type="text"
                    value={formData.portfolio}
                    onChange={(e) =>
                      handleInputChange("portfolio", e.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                    placeholder="请输入您的作品集链接或代表作链接"
                  />
                </div>
              </div>

              {/* 提交按钮 */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`flex w-full items-center justify-center gap-2 rounded-lg py-3 font-semibold transition-all ${isSubmitting ? "cursor-not-allowed bg-indigo-400" : "bg-indigo-600 text-white shadow-md hover:bg-indigo-700 hover:shadow-lg"}`}
                >
                  {isSubmitting ? (
                    <>
                      <Clock className="h-5 w-5 animate-spin" />
                      提交中...
                    </>
                  ) : (
                    <>
                      <Award className="h-5 w-5" />
                      提交申请
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* 创作者权益说明 */}
        <div className="mx-auto mt-8 max-w-3xl rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-slate-800">
            <Award className="h-5 w-5 text-indigo-600" />
            创作者权益
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex items-start gap-3 rounded-lg bg-indigo-50 p-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100">
                <FileText className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800">内容创作</h3>
                <p className="text-sm text-slate-600">
                  上传和发布各类知识资源，设置价格
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-lg bg-indigo-50 p-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100">
                <CheckCircle2 className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800">收益获取</h3>
                <p className="text-sm text-slate-600">
                  通过资源销售、悬赏任务获得收益
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-lg bg-indigo-50 p-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100">
                <User className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800">个人品牌</h3>
                <p className="text-sm text-slate-600">
                  建立个人创作者主页，积累粉丝
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-lg bg-indigo-50 p-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100">
                <AlertCircle className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800">专属支持</h3>
                <p className="text-sm text-slate-600">
                  获得平台技术支持和内容推广
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
