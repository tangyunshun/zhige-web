"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/actions/user";
import { getUserLegoClipsAction } from "@/actions/lego";
import { toast } from "sonner";
import {
  Scissors,
  Layers,
  Sparkles,
  Quote,
  Clock,
  FileText,
  ArrowRight,
  Lightbulb,
  Wand2,
  BookOpen,
  Puzzle,
} from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

// 乐高碎片类型
interface LegoClip {
  id: string;
  content: string;
  note: string | null;
  createdAt: string;
  resourceId: number | null;
  resource: {
    title: string;
    id: number;
  } | null;
}

export default function LegoBasePage() {
  const router = useRouter();
  const [clips, setClips] = useState<LegoClip[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  // 获取当前用户和乐高碎片
  useEffect(() => {
    const init = async () => {
      const userRes = await getCurrentUser();
      if (userRes.success && userRes.user) {
        setUser(userRes.user);
        const clipsRes = await getUserLegoClipsAction(userRes.user.id);
        if (clipsRes.success && clipsRes.data) {
          setClips(clipsRes.data);
        }
      }
      setLoading(false);
    };
    init();
  }, []);

  // 格式化日期（本地时间）
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("zh-CN", {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20">
      <Navbar />

      {/* Hero Section - 更紧凑 */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-amber-500 pt-[72px]">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-3xl"></div>
        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-amber-400/20 blur-3xl"></div>

        <div className="relative mx-auto max-w-5xl px-4 py-10">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-white/20 shadow-xl backdrop-blur-sm">
              <Puzzle className="h-7 w-7 text-white" />
            </div>
            <h1 className="mb-2 text-2xl font-black text-white md:text-3xl">
              知识乐高
            </h1>
            <p className="mb-5 max-w-md text-sm text-white/80">
              将碎片化的知识剪藏、拼装、重构，让学习像搭积木一样有趣
            </p>
            <div className="flex gap-3">
              <Link
                href="/market"
                className="flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-sm font-bold text-indigo-600 shadow-md transition-all hover:shadow-lg"
              >
                <Scissors className="h-4 w-4" />
                开始剪藏
              </Link>
              {user && (
                <Link
                  href="/dashboard/lego"
                  className="flex items-center gap-1.5 rounded-lg bg-white/20 px-4 py-2 text-sm font-bold text-white backdrop-blur-sm transition-all hover:bg-white/30"
                >
                  <Wand2 className="h-4 w-4" />
                  管理碎片
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Features Section - 更精致 */}
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-8 text-center">
          <h2 className="mb-1 text-lg font-bold text-slate-800">
            三步构建知识体系
          </h2>
          <p className="text-xs text-slate-500">
            像玩乐高一样，将知识碎片拼装成完整的认知模型
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {/* Step 1 */}
          <div className="group relative overflow-hidden rounded-xl bg-white p-4 shadow-md transition-all hover:shadow-lg">
            <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-amber-100 transition-transform group-hover:scale-150"></div>
            <div className="relative">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-white shadow-md">
                <Scissors className="h-4 w-4" />
              </div>
              <h3 className="mb-1 text-sm font-bold text-slate-800">
                1. 划线剪藏
              </h3>
              <p className="text-xs leading-relaxed text-slate-500">
                在资源详情页中，选中感兴趣的文本，一键剪藏至你的知识乐高库
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="group relative overflow-hidden rounded-xl bg-white p-4 shadow-md transition-all hover:shadow-lg">
            <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-indigo-100 transition-transform group-hover:scale-150"></div>
            <div className="relative">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500 text-white shadow-md">
                <Layers className="h-4 w-4" />
              </div>
              <h3 className="mb-1 text-sm font-bold text-slate-800">
                2. 分类管理
              </h3>
              <p className="text-xs leading-relaxed text-slate-500">
                在管理台中查看所有碎片，添加批注，建立标签，让知识井然有序
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="group relative overflow-hidden rounded-xl bg-white p-4 shadow-md transition-all hover:shadow-lg">
            <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-purple-100 transition-transform group-hover:scale-150"></div>
            <div className="relative">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500 text-white shadow-md">
                <Sparkles className="h-4 w-4" />
              </div>
              <h3 className="mb-1 text-sm font-bold text-slate-800">
                3. AI 拼装
              </h3>
              <p className="text-xs leading-relaxed text-slate-500">
                选择多个碎片，让 AI 帮你总结、关联、生成思维导图或新文档
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Clips Section - 更小巧 */}
      <div className="border-t border-slate-200 bg-white/50 py-10">
        <div className="mx-auto max-w-5xl px-4">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="mb-0.5 text-lg font-bold text-slate-800">
                最近剪藏
              </h2>
              <p className="text-xs text-slate-500">
                {loading
                  ? "加载中..."
                  : clips.length > 0
                    ? `共 ${clips.length} 个知识碎片`
                    : "还没有剪藏内容"}
              </p>
            </div>
            {user && clips.length > 0 && (
              <Link
                href="/dashboard/lego"
                className="flex items-center gap-1 rounded-md bg-indigo-500 px-3 py-1.5 text-xs font-bold text-white transition-all hover:bg-indigo-600"
              >
                查看全部
                <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </div>

          {loading ? (
            <div className="flex h-28 items-center justify-center">
              <div className="flex animate-pulse flex-col items-center gap-2">
                <Layers className="h-6 w-6 text-indigo-300" />
                <p className="text-xs text-slate-400">加载中...</p>
              </div>
            </div>
          ) : clips.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/50 py-10">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                <BookOpen className="h-6 w-6 text-slate-300" />
              </div>
              <p className="mb-1 text-sm text-slate-600">还没有知识碎片</p>
              <p className="mb-3 text-xs text-slate-400">
                去灵感文库浏览资源，开始你的第一次剪藏
              </p>
              <Link
                href="/market"
                className="flex items-center gap-1 rounded-md bg-indigo-500 px-3 py-1.5 text-xs font-bold text-white transition-all hover:bg-indigo-600"
              >
                <FileText className="h-3 w-3" />
                浏览资源
              </Link>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {clips.slice(0, 6).map((clip) => (
                <div
                  key={clip.id}
                  className="group relative overflow-hidden rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm transition-all hover:shadow-md"
                >
                  <div className="mb-2 flex items-start gap-1.5">
                    <Quote className="mt-0.5 h-3 w-3 flex-shrink-0 text-amber-400" />
                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-700">
                      {clip.content}
                    </p>
                  </div>

                  {clip.note && (
                    <div className="mb-2 flex items-start gap-1.5 rounded-md bg-amber-50 px-2 py-1.5">
                      <Lightbulb className="mt-0.5 h-2.5 w-2.5 flex-shrink-0 text-amber-500" />
                      <p className="text-[10px] text-amber-700">{clip.note}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    {clip.resource ? (
                      <Link
                        href={`/market/${clip.resource.id}`}
                        className="flex items-center gap-0.5 text-indigo-500 hover:text-indigo-600"
                      >
                        <FileText className="h-2.5 w-2.5" />
                        <span className="max-w-[100px] truncate">
                          {clip.resource.title}
                        </span>
                      </Link>
                    ) : (
                      <span></span>
                    )}
                    <span className="flex items-center gap-0.5">
                      <Clock className="h-2.5 w-2.5" />
                      {formatDate(clip.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CTA Section - 更紧凑 */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 py-10">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="mb-2 text-xl font-bold text-white">
            开始构建你的知识宝库
          </h2>
          <p className="mb-5 text-sm text-white/80">
            每一次剪藏都是知识的积累，每一次拼装都是认知的升华
          </p>
          <Link
            href="/market"
            className="inline-flex items-center rounded-lg bg-white px-5 py-2 text-sm font-bold text-indigo-600 shadow-md transition-all hover:shadow-lg"
          >
            立即开始
          </Link>
        </div>
      </div>
    </div>
  );
}
