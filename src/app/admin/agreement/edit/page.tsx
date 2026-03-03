"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getCurrentUser } from "@/actions/user";
import { getAgreementAction, updateAgreementAction } from "@/actions/agreement";
import { toast } from "sonner";
import {
  ArrowLeft,
  Save,
  Loader2,
  FileText,
  Eye,
  Clock,
  User,
  Coins,
  Shield,
  ScrollText,
} from "lucide-react";

const AgreementEditPage: React.FC = () => {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <div className="flex items-center gap-2 text-slate-600">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>加载中...</span>
          </div>
        </div>
      }
    >
      <AgreementEditContent />
    </Suspense>
  );
};

const AgreementEditContent: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const type = searchParams.get("type") || "terms";

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [originalContent, setOriginalContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  // 获取协议类型信息
  const getAgreementInfo = (type: string) => {
    switch (type) {
      case "terms":
        return {
          title: "用户服务协议",
          icon: <FileText className="h-5 w-5 text-blue-500" />,
          desc: "规定用户与平台的权利义务关系",
        };
      case "privacy":
        return {
          title: "隐私政策",
          icon: <Shield className="h-5 w-5 text-green-500" />,
          desc: "说明如何收集、使用和保护用户信息",
        };
      case "points_service":
        return {
          title: "积分服务协议",
          icon: <Coins className="h-5 w-5 text-amber-500" />,
          desc: "规定积分的充值、使用、退款等规则",
        };
      default:
        return {
          title: "新协议",
          icon: <ScrollText className="h-5 w-5 text-slate-500" />,
          desc: "创建新的协议内容",
        };
    }
  };

  const agreementInfo = getAgreementInfo(type);

  // 初始化
  useEffect(() => {
    const init = async () => {
      const userRes = await getCurrentUser();
      if (!userRes.success || !userRes.user) {
        toast.error("请先登录");
        router.push("/");
        return;
      }

      // 检查是否为管理员
      if (
        userRes.user.role !== "admin" &&
        userRes.user.role !== "super_admin"
      ) {
        toast.error("您没有权限访问此页面");
        router.push("/");
        return;
      }

      setUser(userRes.user);

      // 获取协议内容
      if (type !== "new") {
        const agreementRes = await getAgreementAction(type);
        if (agreementRes.success && agreementRes.data) {
          setTitle(agreementRes.data.title);
          setContent(agreementRes.data.content);
          setOriginalContent(agreementRes.data.content);
          setLastUpdated(new Date(agreementRes.data.updatedAt));
        } else {
          // 如果是新协议类型，设置默认标题
          setTitle(agreementInfo.title);
        }
      } else {
        setTitle("");
      }

      setIsLoading(false);
    };
    init();
  }, [type, router, agreementInfo.title]);

  // 保存协议内容
  const handleSave = async () => {
    if (!user) {
      toast.error("请先登录");
      return;
    }

    if (!title.trim()) {
      toast.error("请输入协议标题");
      return;
    }

    if (!content.trim()) {
      toast.error("请输入协议内容");
      return;
    }

    setIsSaving(true);

    try {
      const result = await updateAgreementAction(
        type === "new" ? `custom_${Date.now()}` : type,
        title,
        content,
        user.id,
      );

      if (result.success) {
        toast.success("保存成功！");
        setOriginalContent(content);
        setLastUpdated(new Date());
      } else {
        toast.error(result.message || "保存失败");
      }
    } catch (error) {
      toast.error("保存失败，请重试");
    } finally {
      setIsSaving(false);
    }
  };

  // 检查是否有修改
  const hasChanges = content !== originalContent;

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-2 text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>加载中...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/admin/agreement")}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition-all hover:bg-slate-200"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100">
                {agreementInfo.icon}
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-800">
                  编辑{agreementInfo.title}
                </h1>
                <p className="text-xs text-slate-500">{agreementInfo.desc}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600 transition-all hover:bg-slate-200"
            >
              <Eye className="h-4 w-4" />
              {showPreview ? "隐藏预览" : "预览"}
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving || !hasChanges}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition-all hover:scale-105 hover:bg-indigo-700 disabled:scale-100 disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  保存中...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  保存
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-6 px-4 py-6">
        {/* 左侧编辑区 */}
        <div className={`flex-1 ${showPreview ? "hidden lg:block" : ""}`}>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {/* 标题输入 */}
            <div className="mb-6">
              <label className="mb-2 block text-sm font-bold text-slate-700">
                协议标题
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="请输入协议标题"
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-base font-bold text-slate-800 outline-none transition-all focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {/* 内容编辑 */}
            <div className="mb-4">
              <div className="mb-2 flex items-center justify-between">
                <label className="block text-sm font-bold text-slate-700">
                  协议内容
                </label>
                <span className="text-xs text-slate-400">
                  支持纯文本格式，使用换行分隔段落
                </span>
              </div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={`请输入协议内容...

建议格式：
第一条 标题
1.1 内容说明
1.2 内容说明

第二条 标题
2.1 内容说明`}
                className="min-h-[500px] w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm leading-relaxed text-slate-700 outline-none transition-all focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {/* 字数统计 */}
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>共 {content.length} 字符</span>
              {hasChanges && (
                <span className="font-medium text-amber-600">
                  有未保存的修改
                </span>
              )}
            </div>
          </div>

          {/* 信息卡片 */}
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-4 text-sm">
              {lastUpdated && (
                <div className="flex items-center gap-1.5 text-slate-500">
                  <Clock className="h-4 w-4" />
                  <span>最后更新：{lastUpdated.toLocaleString("zh-CN")}</span>
                </div>
              )}
              {user && (
                <div className="flex items-center gap-1.5 text-slate-500">
                  <User className="h-4 w-4" />
                  <span>编辑者：{user.username}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 右侧预览区 */}
        {showPreview && (
          <div className="flex-1">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-700">
                <Eye className="h-4 w-4" />
                预览效果
              </h3>
              <div className="max-h-[600px] overflow-y-auto rounded-xl bg-slate-50 p-4">
                {content ? (
                  <div className="space-y-4 text-sm text-slate-700">
                    <h2 className="text-center text-lg font-bold">
                      {title || "协议标题"}
                    </h2>
                    <div className="whitespace-pre-wrap leading-relaxed">
                      {content}
                    </div>
                  </div>
                ) : (
                  <div className="flex h-40 items-center justify-center text-slate-400">
                    <p>暂无内容，请在左侧编辑</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AgreementEditPage;
