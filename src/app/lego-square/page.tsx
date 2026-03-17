"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getPublicLegoClipsAction, forkLegoClipAction } from "@/actions/lego";
import { getCurrentUser } from "@/actions/user";
import { toast } from "sonner";
import {
  Puzzle,
  Quote,
  Clock,
  FileText,
  User,
  Copy,
  Check,
  Sparkles,
  Users,
  Layers,
  ExternalLink,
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
  user: {
    id: string;
    username: string;
    userProfile: {
      nickname: string | null;
      avatar: string | null;
    } | null;
  };
}

export default function LegoSquarePage() {
  const router = useRouter();
  const [clips, setClips] = useState<LegoClip[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [forkingId, setForkingId] = useState<string | null>(null);

  // 获取公开碎片和当前用户
  useEffect(() => {
    const init = async () => {
      try {
        // 获取当前用户（如果已登录）
        const userRes = await getCurrentUser();
        console.log("用户响应:", userRes);
        if (userRes.success && userRes.user) {
          setUser(userRes.user);
        }

        // 获取公开碎片
        console.log("开始获取公开碎片...");
        const clipsRes = await getPublicLegoClipsAction();
        console.log("碎片响应:", clipsRes);
        if (clipsRes.success && clipsRes.data) {
          setClips(clipsRes.data);
          console.log("获取到碎片数量:", clipsRes.data.length);
        } else {
          console.error("获取碎片失败:", clipsRes.message);
          toast.error(clipsRes.message || "获取广场数据失败");
        }
      } catch (error) {
        console.error("初始化失败:", error);
        toast.error("加载失败，请刷新页面重试");
      } finally {
        setLoading(false);
      }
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

  // 转存碎片
  const handleFork = async (clipId: string) => {
    if (!user) {
      toast.error("请先登录");
      router.push("/");
      return;
    }

    setForkingId(clipId);
    const res = await forkLegoClipAction({ clipId, userId: user.id });
    if (res.success) {
      toast.success(res.message);
    } else {
      toast.error(res.message || "转存失败");
    }
    setForkingId(null);
  };

  // 复制内容
  const handleCopy = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      toast.success("已复制到剪贴板");
    } catch {
      toast.error("复制失败");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20">
      <Navbar />

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-amber-500 pt-[72px]">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-3xl"></div>
        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-amber-400/20 blur-3xl"></div>

        <div className="relative mx-auto max-w-5xl px-4 py-10">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-white/20 shadow-xl backdrop-blur-sm">
              <Sparkles className="h-7 w-7 text-white" />
            </div>
            <h1 className="mb-2 text-2xl font-black text-white md:text-3xl">
              知识乐高 · 灵感广场
            </h1>
            <p className="mb-5 max-w-md text-sm text-white/80">
              发现全站用户的智慧剪藏，一键转存，构建你的知识宝库
            </p>
            <div className="flex items-center gap-4 text-white/70">
              <div className="flex items-center gap-1.5">
                <Users className="h-4 w-4" />
                <span className="text-xs">全站共享</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Layers className="h-4 w-4" />
                <span className="text-xs">{clips.length} 个碎片</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 碎片广场 */}
      <div className="mx-auto max-w-5xl px-4 py-10">
        {loading ? (
          <div className="flex h-40 items-center justify-center">
            <div className="flex animate-pulse flex-col items-center gap-3">
              <Puzzle className="h-10 w-10 text-indigo-300" />
              <p className="text-sm text-slate-400">正在加载灵感碎片...</p>
            </div>
          </div>
        ) : clips.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 py-16">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
              <Puzzle className="h-8 w-8 text-slate-300" />
            </div>
            <p className="text-slate-600">暂无公开碎片</p>
            <p className="text-sm text-slate-400">成为第一个分享知识的人吧</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {clips.map((clip) => (
              <div
                key={clip.id}
                className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:shadow-lg"
              >
                {/* 引用内容 */}
                <div className="mb-4 flex items-start gap-2">
                  <Quote className="mt-1 h-4 w-4 flex-shrink-0 text-indigo-400" />
                  <p className="line-clamp-4 text-sm leading-relaxed text-slate-700">
                    {clip.content}
                  </p>
                </div>

                {/* 来源信息 */}
                {clip.resource && (
                  <div className="mb-3 flex items-center gap-1.5 text-xs">
                    <FileText className="h-3 w-3 text-slate-400" />
                    <Link
                      href={`/market/${clip.resource.id}`}
                      className="max-w-[200px] truncate text-indigo-500 hover:text-indigo-600 hover:underline"
                    >
                      {clip.resource.title}
                    </Link>
                  </div>
                )}

                {/* 底部信息栏 */}
                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  {/* 剪藏者信息 */}
                  <div className="flex items-center gap-2">
                    {clip.user.userProfile?.avatar ? (
                      <img
                        src={clip.user.userProfile.avatar}
                        alt="头像"
                        className="h-6 w-6 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-[10px] font-bold text-white">
                        {(
                          clip.user.userProfile?.nickname ||
                          clip.user.username ||
                          "U"
                        ).charAt(0)}
                      </div>
                    )}
                    <span className="text-xs text-slate-500">
                      {clip.user.userProfile?.nickname || clip.user.username}
                    </span>
                    <span className="text-xs text-slate-300">|</span>
                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <Clock className="h-3 w-3" />
                      {formatDate(clip.createdAt)}
                    </span>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex items-center gap-2">
                    {/* 复制按钮 */}
                    <button
                      onClick={() => handleCopy(clip.content)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-slate-100 hover:text-slate-600"
                      title="复制内容"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>

                    {/* 转存按钮 */}
                    <button
                      onClick={() => handleFork(clip.id)}
                      disabled={forkingId === clip.id}
                      className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition-all hover:shadow-md disabled:opacity-50"
                    >
                      {forkingId === clip.id ? (
                        <>
                          <div className="h-3 w-3 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                          转存中...
                        </>
                      ) : (
                        <>
                          <ExternalLink className="h-3 w-3" />
                          转存
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 py-10">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="mb-2 text-xl font-bold text-white">
            发现更多知识灵感
          </h2>
          <p className="mb-5 text-sm text-white/80">
            浏览灵感文库，剪藏你感兴趣的文本片段
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/market"
              className="rounded-lg bg-white px-5 py-2 text-sm font-bold text-indigo-600 shadow-md transition-all hover:shadow-lg"
            >
              浏览资源
            </Link>
            {user && (
              <Link
                href="/dashboard/lego"
                className="rounded-lg bg-white/20 px-5 py-2 text-sm font-bold text-white backdrop-blur-sm transition-all hover:bg-white/30"
              >
                我的乐高库
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
