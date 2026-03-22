"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  MessageSquare,
  Bot,
  X,
  Minimize2,
  User,
  Send,
  ChevronDown,
} from "lucide-react";

// 定义系统设置类型
type SystemSettings = {
  workingHours: {
    start: string;
    end: string;
  };
  site_name: string;
  contact_phone: string;
  contact_email: string;
  [key: string]: any;
};

export function SmartChatWidget() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([
    {
      id: 1,
      type: "bot",
      text: "您好！我是知阁智能助手。👋",
      isWelcome: true,
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [settings, setSettings] = useState<SystemSettings>({
    workingHours: { start: "9:00", end: "21:00" },
    site_name: "知阁",
    contact_phone: "029-123-456",
    contact_email: "yunshun@zhige.com",
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // ⚡️ 快捷问题配置
  const quickQuestions = [
    "如何上传资源？",
    "积分兑换比例是多少？",
    "提现什么时候到账？",
    "人工客服电话是多少？",
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  // 监听来自 Footer 的在线留言按钮点击事件
  useEffect(() => {
    const handleOpenChat = () => setIsOpen(true);
    window.addEventListener("openChatWidget", handleOpenChat);
    return () => window.removeEventListener("openChatWidget", handleOpenChat);
  }, []);

  // 发送消息逻辑
  const handleSend = (text: string = inputValue) => {
    if (!text.trim()) return;

    // 1. 添加用户消息
    const userMsg = { id: Date.now(), type: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");

    // 2. 模拟智能回复
    setTimeout(() => {
      let replyText = "收到您的消息！目前我还在学习中，稍后会有人工客服介入。";
      if (text.includes("上传"))
        replyText =
          "您可以点击顶部的「上传文件」按钮，支持 PDF、Word 等多种格式哦。";
      if (text.includes("积分"))
        replyText =
          "目前的积分兑换比例为 10:1 (10积分 = 1元)，具体请查看会员中心。";
      if (text.includes("电话") || text.includes("人工"))
        replyText = `我们的客服热线是：${settings.contact_phone || "暂无"}，欢迎致电。`;

      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, type: "bot", text: replyText },
      ]);
    }, 800);
  };

  // 在管理员后台不显示悬浮客服按钮
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      {/* 悬浮球 */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#6366F1] text-white shadow-lg shadow-indigo-500/30 transition-all hover:scale-110 hover:bg-[#4F46E5] active:scale-95"
        >
          <MessageSquare className="h-7 w-7 transition-transform group-hover:rotate-12" />
          <span className="absolute right-0 top-0 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500"></span>
          </span>
        </button>
      )}

      {/* 聊天窗口 */}
      {isOpen && (
        <div className="animate-in slide-in-from-bottom-10 fade-in fixed bottom-24 right-6 z-50 flex max-h-[calc(100vh-140px)] w-[380px] flex-col overflow-hidden rounded-2xl bg-[#F7F8FA] shadow-2xl ring-1 ring-black/5 duration-300">
          {/* 1. 头部区域 */}
          <div className="flex shrink-0 items-center justify-between bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/20 backdrop-blur-sm">
                  <Bot className="h-6 w-6" />
                </div>
                <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-400 ring-2 ring-[#6366F1]"></span>
              </div>
              <div>
                <h3 className="text-base font-bold tracking-wide">
                  知阁智能客服
                </h3>
                <p className="text-xs text-indigo-100 opacity-90">
                  AI 助理 24h 在线为您服务
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                title="最小化"
              >
                <Minimize2 className="h-5 w-5" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                title="关闭"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* 2. 消息列表 */}
          <div className="scrollbar-thin scrollbar-thumb-slate-200 flex-1 space-y-5 overflow-y-auto p-4">
            {/* 服务时间提示条 */}
            <div className="flex justify-center">
              <span className="rounded-full bg-slate-200/50 px-3 py-1 text-[10px] text-slate-500">
                工作时间：
                {settings.workingHours
                  ? `${settings.workingHours.start}-${settings.workingHours.end}`
                  : "9:00-21:00"}
              </span>
            </div>

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`flex max-w-[85%] items-start gap-2.5 ${msg.type === "user" ? "flex-row-reverse" : "flex-row"}`}
                >
                  {/* 头像 */}
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-sm ${msg.type === "user" ? "bg-indigo-600 text-white" : "bg-white text-[#6366F1]"}`}
                  >
                    {msg.type === "user" ? (
                      <User size={16} />
                    ) : (
                      <Bot className="h-5 w-5" />
                    )}
                  </div>

                  <div className="flex flex-col items-start gap-2">
                    {/* 气泡 */}
                    <div
                      className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                        msg.type === "user"
                          ? "rounded-tr-none bg-[#6366F1] text-white"
                          : "rounded-tl-none border border-slate-100 bg-white text-slate-700"
                      }`}
                    >
                      {msg.text}
                    </div>

                    {/*如果是欢迎语，额外显示快捷问题和联系卡片 */}
                    {msg.isWelcome && (
                      <div className="ml-1 w-full space-y-3">
                        {/* 快捷问题 Chips */}
                        <div className="flex flex-wrap gap-2">
                          {quickQuestions.map((q, idx) => (
                            <button
                              key={idx}
                              onClick={() => handleSend(q)}
                              className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-left text-xs text-indigo-600 transition-colors hover:border-indigo-200 hover:bg-indigo-100"
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* 3. 底部输入区 */}
          <div className="shrink-0 border-t border-slate-100 bg-white p-3">
            <div className="relative flex items-center gap-2 rounded-xl border border-transparent bg-slate-50 px-2 py-2 transition-all focus-within:border-indigo-200 focus-within:bg-white focus-within:shadow-sm">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="请输入您的问题..."
                className="h-9 flex-1 bg-transparent px-2 text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />
              <button
                onClick={() => handleSend()}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-all ${
                  inputValue.trim()
                    ? "bg-[#6366F1] text-white shadow-md shadow-indigo-200 hover:bg-indigo-700"
                    : "cursor-not-allowed bg-slate-200 text-slate-400"
                }`}
              >
                <Send className="ml-0.5 h-4 w-4" />
              </button>
            </div>

            {/* 底部快速关闭按钮 */}
            <div className="mt-2 flex items-center justify-between px-1 text-center">
              <p className="text-[10px] text-slate-300">知阁 AI 提供技术支持</p>
              <button
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-1 text-[10px] text-slate-400 transition-colors hover:text-slate-600"
              >
                收起 <ChevronDown size={10} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
