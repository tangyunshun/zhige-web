"use client";

import { useEffect, useState } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useRouter, useParams } from "next/navigation";

export default function AgreementPage() {
  const router = useRouter();
  const params = useParams();
  const type = params.type as string;

  const [agreement, setAgreement] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAgreement = async () => {
      if (!type || typeof type !== "string") {
        notFound();
        return;
      }

      try {
        const response = await fetch(`/api/agreement?type=${type}`);
        if (!response.ok) {
          throw new Error("获取协议内容失败");
        }
        const data = await response.json();
        setAgreement(data);
        setIsLoading(false);
      } catch (error) {
        console.error("获取协议内容失败:", error);
        notFound();
      }
    };

    fetchAgreement();
  }, [type]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-amber-200 border-t-amber-500"></div>
          <p className="text-slate-600">加载中...</p>
        </div>
      </div>
    );
  }

  if (!agreement) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100">
        <div className="text-center">
          <p className="text-slate-600">协议不存在</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* 顶部导航栏 */}
      <nav className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 shadow-sm backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center">
              <button
                onClick={() => router.push("/profile/settings/creator")}
                className="flex items-center gap-2 text-slate-700 transition-colors hover:text-amber-500"
              >
                <ArrowLeft size={20} />
                <span className="font-medium">返回申请页面</span>
              </button>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-500">
                最后更新：{new Date(agreement.updatedAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* 主要内容 */}
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl bg-white shadow-lg">
          {/* 页面头部 */}
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-8">
            <h1 className="mb-2 text-2xl font-bold text-white sm:text-3xl">
              {agreement.title}
            </h1>
            <div className="flex items-center gap-2 text-sm text-white/90">
              <span className="rounded-full bg-white/20 px-2 py-0.5">
                {type === "creator" ? "服务协议" : "创作规范"}
              </span>
              <span>知阁平台</span>
            </div>
          </div>

          {/* 协议内容 */}
          <div className="p-6 sm:p-8">
            <div className="prose max-w-none text-slate-700">
              {agreement.content
                .split("\n")
                .map((paragraph: string, index: number) => {
                  // 检查是否是标题行（以数字和中文顿号开头）
                  if (/^[0-9]+、/.test(paragraph)) {
                    return (
                      <h3
                        key={index}
                        className="mb-3 mt-6 text-lg font-semibold text-slate-800"
                      >
                        {paragraph}
                      </h3>
                    );
                  }
                  // 检查是否是子标题行（以中文数字和中文顿号开头）
                  else if (/^[一二三四五六七八九十]+、/.test(paragraph)) {
                    return (
                      <h4
                        key={index}
                        className="text-md mb-2 mt-4 font-semibold text-slate-700"
                      >
                        {paragraph}
                      </h4>
                    );
                  }
                  // 检查是否是列表项（以破折号开头）
                  else if (paragraph.startsWith("   - ")) {
                    return (
                      <li
                        key={index}
                        className="mb-1 ml-6 list-disc text-slate-600"
                      >
                        {paragraph.substring(4)}
                      </li>
                    );
                  }
                  // 普通段落
                  else if (paragraph.trim()) {
                    return (
                      <p
                        key={index}
                        className="mb-4 leading-relaxed text-slate-600"
                      >
                        {paragraph}
                      </p>
                    );
                  }
                  return null;
                })}
            </div>
          </div>

          {/* 底部操作区 */}
          <div className="flex justify-center border-t border-slate-200 p-6">
            <button
              onClick={() => router.push("/profile/settings/creator")}
              className="flex items-center gap-2 rounded-lg bg-amber-500 px-6 py-3 font-medium text-white shadow-sm transition-colors hover:bg-amber-600 hover:shadow"
            >
              <ArrowLeft size={18} />
              返回申请成为创作者
            </button>
          </div>
        </div>

        {/* 底部提示 */}
        <div className="mt-6 text-center text-sm text-slate-500">
          <p>© 2026 知阁平台 版权所有</p>
        </div>
      </main>
    </div>
  );
}
