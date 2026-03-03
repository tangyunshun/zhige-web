"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/actions/user";
import { getUserLegoClipsAction, deleteLegoClipAction } from "@/actions/lego";
import { processKnowledgeClipsAction } from "@/actions/ai";
import { toast } from "sonner";
import {
  Scissors,
  Trash2,
  ExternalLink,
  Sparkles,
  Layers,
  Clock,
  FileText,
  Bot,
  Send,
  X,
  ChevronRight,
  Quote,
  Lightbulb,
  Wand2,
  Loader2,
} from "lucide-react";
import Link from "next/link";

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

export default function LegoManagementPage() {
  const router = useRouter();
  const [clips, setClips] = useState<LegoClip[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [selectedClips, setSelectedClips] = useState<string[]>([]);
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);
  const [aiInput, setAiInput] = useState("");
  const [aiMessages, setAiMessages] = useState<
    { role: string; content: string }[]
  >([
    {
      role: "assistant",
      content:
        "你好！我是你的 AI 知识拼装助手。我已经看到你选择的知识碎片（显示在下方），请告诉我你想如何分析、总结或重新组织这些内容？",
    },
  ]);

  // 获取当前用户和乐高碎片
  useEffect(() => {
    const init = async () => {
      try {
        const userRes = await getCurrentUser();
        console.log("我的乐高 - 用户响应:", userRes);
        if (!userRes.success || !userRes.user) {
          toast.error("请先登录");
          router.push("/");
          return;
        }
        setUser(userRes.user);

        console.log("我的乐高 - 开始获取碎片，用户ID:", userRes.user.id);
        const clipsRes = await getUserLegoClipsAction(userRes.user.id);
        console.log("我的乐高 - 碎片响应:", clipsRes);
        if (clipsRes.success && clipsRes.data) {
          setClips(clipsRes.data);
          console.log("我的乐高 - 获取到碎片数量:", clipsRes.data.length);
        } else {
          console.error("我的乐高 - 获取碎片失败:", clipsRes.message);
          toast.error(clipsRes.message || "获取碎片失败");
        }
      } catch (error) {
        console.error("我的乐高 - 初始化失败:", error);
        toast.error("加载失败，请刷新页面重试");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [router]);

  // 删除碎片
  const handleDelete = async (clipId: string) => {
    if (!confirm("确定要删除这个知识碎片吗？")) return;

    const res = await deleteLegoClipAction(clipId, user.id);
    if (res.success) {
      toast.success("碎片已删除");
      setClips(clips.filter((c) => c.id !== clipId));
      setSelectedClips(selectedClips.filter((id) => id !== clipId));
    } else {
      toast.error(res.message || "删除失败");
    }
  };

  // 切换选中状态
  const toggleSelect = (clipId: string) => {
    setSelectedClips((prev) =>
      prev.includes(clipId)
        ? prev.filter((id) => id !== clipId)
        : [...prev, clipId],
    );
  };

  // 全选/取消全选
  const toggleSelectAll = () => {
    if (selectedClips.length === clips.length) {
      setSelectedClips([]);
    } else {
      setSelectedClips(clips.map((c) => c.id));
    }
  };

  // 发送 AI 消息
  const [isAIProcessing, setIsAIProcessing] = useState(false);

  const handleSendMessage = async () => {
    if (!aiInput.trim() || isAIProcessing) return;

    const selectedContents = clips
      .filter((c) => selectedClips.includes(c.id))
      .map((c) => c.content);

    if (selectedContents.length === 0) {
      toast.error("请先选择至少一个知识碎片");
      return;
    }

    const newMessages = [...aiMessages, { role: "user", content: aiInput }];
    setAiMessages(newMessages);
    setAiInput("");
    setIsAIProcessing(true);

    try {
      // 调用真实的 AI 处理
      const res = await processKnowledgeClipsAction(selectedContents, aiInput);

      if (res.success && res.content) {
        setAiMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: res.content,
          },
        ]);
      } else {
        toast.error(res.error || "AI 处理失败，请重试");
        setAiMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "抱歉，处理过程中出现了错误。请稍后重试，或者尝试简化您的问题。",
          },
        ]);
      }
    } catch (error) {
      console.error("AI 处理错误:", error);
      toast.error("AI 处理失败，请重试");
      setAiMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "抱歉，处理过程中出现了错误。请稍后重试。",
        },
      ]);
    } finally {
      setIsAIProcessing(false);
    }
  };

  // 格式化日期
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("zh-CN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex animate-pulse flex-col items-center gap-3">
          <Layers className="h-10 w-10 text-indigo-300" />
          <p className="text-sm font-medium text-slate-400">
            正在加载知识碎片...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* 顶部标题栏 */}
      <div className="flex items-center justify-between border-b border-slate-200/60 bg-white/50 px-6 py-4 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-orange-200">
            <Scissors className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">知识乐高</h1>
            <p className="text-xs text-slate-500">
              管理你的知识碎片，AI 智能拼装
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {selectedClips.length > 0 && (
            <button
              onClick={() => setIsAIChatOpen(true)}
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 px-4 py-2 text-sm font-bold text-white shadow-md shadow-indigo-200 transition-all hover:shadow-lg"
            >
              <Bot className="h-4 w-4" />
              AI 拼装 ({selectedClips.length})
            </button>
          )}
          <div className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
            共 {clips.length} 个碎片
          </div>
        </div>
      </div>

      {/* 主体内容区 */}
      <div className="flex-1 overflow-hidden">
        {clips.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center p-8">
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
              <Layers className="h-10 w-10 text-slate-300" />
            </div>
            <h3 className="mb-2 text-lg font-bold text-slate-700">
              还没有知识碎片
            </h3>
            <p className="mb-4 max-w-sm text-center text-sm text-slate-500">
              在资源详情页中使用"剪藏至乐高"功能，将精彩内容保存到这里
            </p>
            <Link
              href="/market"
              className="flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-bold text-white transition-all hover:bg-indigo-600"
            >
              <ExternalLink className="h-4 w-4" />
              去浏览资源
            </Link>
          </div>
        ) : (
          <div className="h-full overflow-y-auto p-6">
            {/* 批量操作栏 */}
            <div className="mb-4 flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={
                    selectedClips.length === clips.length && clips.length > 0
                  }
                  onChange={toggleSelectAll}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-500 focus:ring-indigo-500"
                />
                全选
              </label>
              {selectedClips.length > 0 && (
                <span className="text-xs text-indigo-500">
                  已选择 {selectedClips.length} 个碎片
                </span>
              )}
            </div>

            {/* 碎片列表 */}
            <div className="grid gap-3">
              {clips.map((clip) => (
                <div
                  key={clip.id}
                  className={`group relative flex gap-3 rounded-xl border bg-white p-4 transition-all hover:shadow-md ${
                    selectedClips.includes(clip.id)
                      ? "border-indigo-300 bg-indigo-50/30 shadow-md"
                      : "border-slate-200"
                  }`}
                >
                  {/* 选择框 */}
                  <div className="flex flex-col items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      checked={selectedClips.includes(clip.id)}
                      onChange={() => toggleSelect(clip.id)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-500 focus:ring-indigo-500"
                    />
                  </div>

                  {/* 内容区 */}
                  <div className="min-w-0 flex-1">
                    {/* 引用内容 */}
                    <div className="mb-3 flex items-start gap-2">
                      <Quote className="mt-1 h-4 w-4 flex-shrink-0 text-amber-400" />
                      <p className="line-clamp-3 text-sm leading-relaxed text-slate-700">
                        {clip.content}
                      </p>
                    </div>

                    {/* 批注 */}
                    {clip.note && (
                      <div className="mb-3 flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2">
                        <Lightbulb className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-amber-500" />
                        <p className="text-xs text-amber-700">{clip.note}</p>
                      </div>
                    )}

                    {/* 来源和时间 */}
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      {clip.resource && (
                        <Link
                          href={`/market/${clip.resource.id}`}
                          className="flex items-center gap-1 text-indigo-500 hover:text-indigo-600"
                        >
                          <FileText className="h-3 w-3" />
                          {clip.resource.title.slice(0, 20)}
                          {clip.resource.title.length > 20 && "..."}
                        </Link>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDate(clip.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex flex-col gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={() => handleDelete(clip.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500"
                      title="删除"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* AI 拼装助手弹窗 */}
      {isAIChatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* 头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
                  <Wand2 className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    AI 知识拼装
                  </h3>
                  <p className="text-xs text-white/70">
                    已选择 {selectedClips.length} 个碎片
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAIChatOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 对话内容 */}
            <div className="flex-1 overflow-y-auto bg-slate-50 p-4">
              <div className="space-y-4">
                {aiMessages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                        msg.role === "user"
                          ? "bg-indigo-600 text-white"
                          : "border border-slate-100 bg-white text-slate-700 shadow-sm"
                      }`}
                    >
                      {msg.role === "assistant" && (
                        <div className="mb-2 flex items-center gap-2">
                          <Bot className="h-4 w-4 text-indigo-500" />
                          <span className="text-xs font-medium text-indigo-500">
                            AI 助手
                          </span>
                        </div>
                      )}
                      <div className="whitespace-pre-line">{msg.content}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* 已选中的碎片列表 - 显示在对话下方 */}
              {selectedClips.length > 0 && (
                <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3">
                  <div className="mb-2 flex items-center gap-2 text-xs font-bold text-indigo-600">
                    <Scissors className="h-3.5 w-3.5" />
                    已选中的 {selectedClips.length} 个碎片：
                  </div>
                  <div className="custom-scrollbar max-h-[150px] space-y-2 overflow-y-auto">
                    {clips
                      .filter((c) => selectedClips.includes(c.id))
                      .map((clip, index) => (
                        <div
                          key={clip.id}
                          className="rounded-lg border border-indigo-100 bg-white px-3 py-2 text-xs text-slate-600"
                        >
                          <div className="mb-1 flex items-center gap-1 text-[10px] text-slate-400">
                            <span className="rounded bg-indigo-100 px-1.5 py-0.5 font-bold text-indigo-600">
                              #{index + 1}
                            </span>
                            <span>
                              来自：{clip.resource?.title || "未知资源"}
                            </span>
                          </div>
                          <div className="line-clamp-2">{clip.content}</div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>

            {/* 输入区 */}
            <div className="shrink-0 border-t border-slate-100 bg-white p-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  disabled={isAIProcessing}
                  placeholder={
                    isAIProcessing
                      ? "AI 正在处理中..."
                      : "告诉 AI 你想如何拼装这些知识碎片..."
                  }
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none transition-all focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-200 disabled:opacity-50"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!aiInput.trim() || isAIProcessing}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 text-white transition-all hover:bg-indigo-600 disabled:opacity-50"
                >
                  {isAIProcessing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </button>
              </div>
              <div className="mt-2 flex gap-2">
                {[
                  "总结核心观点",
                  "建立知识关联",
                  "生成思维导图",
                  "创建新文档",
                ].map((action) => (
                  <button
                    key={action}
                    onClick={() => setAiInput(action)}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 transition-all hover:border-indigo-300 hover:text-indigo-600"
                  >
                    {action}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
