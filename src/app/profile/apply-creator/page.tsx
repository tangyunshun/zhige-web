"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  User,
  FileText,
  CheckCircle2,
  AlertCircle,
  Upload,
  Clock,
  Award,
} from "lucide-react";

export default function ApplyCreatorPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    realName: "",
    idNumber: "",
    industry: "",
    expertise: "",
    experience: "",
    sampleWork: null as File | null,
    motivation: "",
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData((prev) => ({ ...prev, sampleWork: e.target.files[0] }));
      // 清除文件字段的错误
      if (errors.sampleWork) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors.sampleWork;
          return newErrors;
        });
      }
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.realName.trim()) {
      newErrors.realName = "请输入真实姓名";
    }

    if (!formData.idNumber.trim()) {
      newErrors.idNumber = "请输入身份证号";
    } else if (
      !/^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[0-9Xx]$/.test(
        formData.idNumber,
      )
    ) {
      newErrors.idNumber = "请输入有效的身份证号";
    }

    if (!formData.industry.trim()) {
      newErrors.industry = "请选择所属行业";
    }

    if (!formData.expertise.trim()) {
      newErrors.expertise = "请输入专业领域";
    }

    if (!formData.experience.trim()) {
      newErrors.experience = "请描述相关经验";
    }

    if (!formData.sampleWork) {
      newErrors.sampleWork = "请上传代表作品";
    }

    if (!formData.motivation.trim()) {
      newErrors.motivation = "请说明申请动机";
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
      // 模拟API调用
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // 模拟申请成功
      toast.success("申请提交成功！", {
        description: "我们将在1-3个工作日内审核您的申请，请耐心等待",
        duration: 5000,
      });

      // 跳转到个人工作台
      setTimeout(() => {
        router.push("/dashboard");
      }, 2000);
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
                      value={formData.idNumber}
                      onChange={(e) =>
                        handleInputChange("idNumber", e.target.value)
                      }
                      className={`w-full rounded-lg border px-3 py-2 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 ${errors.idNumber ? "border-red-500" : "border-slate-300"}`}
                      placeholder="请输入身份证号"
                    />
                    {errors.idNumber && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.idNumber}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* 专业信息 */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-800">
                  专业信息
                </h2>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    所属行业 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.industry}
                    onChange={(e) =>
                      handleInputChange("industry", e.target.value)
                    }
                    className={`w-full rounded-lg border px-3 py-2 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 ${errors.industry ? "border-red-500" : "border-slate-300"}`}
                  >
                    <option value="">请选择行业</option>
                    <option value="IT/互联网">IT/互联网</option>
                    <option value="教育/培训">教育/培训</option>
                    <option value="金融/投资">金融/投资</option>
                    <option value="医疗/健康">医疗/健康</option>
                    <option value="法律/咨询">法律/咨询</option>
                    <option value="其他">其他</option>
                  </select>
                  {errors.industry && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.industry}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    专业领域 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.expertise}
                    onChange={(e) =>
                      handleInputChange("expertise", e.target.value)
                    }
                    className={`w-full rounded-lg border px-3 py-2 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 ${errors.expertise ? "border-red-500" : "border-slate-300"}`}
                    placeholder="例如：前端开发、数据分析、心理咨询等"
                  />
                  {errors.expertise && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.expertise}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    相关经验 <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={formData.experience}
                    onChange={(e) =>
                      handleInputChange("experience", e.target.value)
                    }
                    rows={3}
                    className={`w-full rounded-lg border px-3 py-2 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 ${errors.experience ? "border-red-500" : "border-slate-300"}`}
                    placeholder="请描述您在相关领域的工作经验或项目经历"
                  />
                  {errors.experience && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.experience}
                    </p>
                  )}
                </div>
              </div>

              {/* 代表作品 */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-800">
                  代表作品
                </h2>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    上传作品 <span className="text-red-500">*</span>
                  </label>
                  <div
                    className={`rounded-lg border-2 border-dashed p-6 text-center ${errors.sampleWork ? "border-red-500" : "border-slate-300 hover:border-indigo-500"}`}
                  >
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.png"
                      onChange={handleFileChange}
                      className="hidden"
                      id="sampleWork"
                    />
                    <label
                      htmlFor="sampleWork"
                      className="flex cursor-pointer flex-col items-center gap-2"
                    >
                      <Upload className="h-10 w-10 text-slate-400" />
                      <p className="text-sm text-slate-600">
                        {formData.sampleWork
                          ? `已选择：${formData.sampleWork.name}`
                          : "点击或拖拽文件到此处上传"}
                      </p>
                      <p className="text-xs text-slate-400">
                        支持 PDF、Word、PPT、图片等格式，文件大小不超过10MB
                      </p>
                    </label>
                  </div>
                  {errors.sampleWork && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.sampleWork}
                    </p>
                  )}
                </div>
              </div>

              {/* 申请动机 */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-800">
                  申请动机
                </h2>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    请说明您申请成为创作者的原因{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={formData.motivation}
                    onChange={(e) =>
                      handleInputChange("motivation", e.target.value)
                    }
                    rows={4}
                    className={`w-full rounded-lg border px-3 py-2 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 ${errors.motivation ? "border-red-500" : "border-slate-300"}`}
                    placeholder="请简要说明您希望成为创作者的原因、您能为平台带来什么价值等"
                  />
                  {errors.motivation && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.motivation}
                    </p>
                  )}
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
