"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/actions/user";
import { createLegoClipAction } from "@/actions/lego";
import { getAgreement } from "@/lib/agreement";
import { toast } from "sonner";
import {
  ChevronLeft,
  Scissors,
  Highlighter,
  Share2,
  Printer,
  FileText,
  Shield,
  Coins,
  AlertCircle,
  CheckCircle,
  Loader2,
} from "lucide-react";
import Link from "next/link";

// 协议章节类型
interface AgreementSection {
  id: string;
  title: string;
  content: string;
}

export default function PointsServiceAgreementPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [agreementTitle, setAgreementTitle] = useState("");
  const [agreementSections, setAgreementSections] = useState<
    AgreementSection[]
  >([]);
  const [selectedText, setSelectedText] = useState("");
  const [showClipButton, setShowClipButton] = useState(false);
  const [clipButtonPos, setClipButtonPos] = useState({ x: 0, y: 0 });
  const [activeSection, setActiveSection] = useState<string>("");

  // 从数据库获取协议内容
  useEffect(() => {
    const init = async () => {
      const [userRes, agreementRes] = await Promise.all([
        getCurrentUser(),
        getAgreement("points_service"),
      ]);

      if (userRes.success && userRes.user) {
        setUser(userRes.user);
      }

      if (agreementRes && agreementRes.success && agreementRes.data) {
        setAgreementTitle(agreementRes.data.title);
        // 解析协议内容为章节
        const sections = parseAgreementContent(agreementRes.data.content);
        setAgreementSections(sections);
        if (sections.length > 0) {
          setActiveSection(sections[0].id);
        }
      } else {
        toast.error("获取协议内容失败");
      }

      setLoading(false);
    };
    init();
  }, []);

  // 解析协议内容为章节
  const parseAgreementContent = (content: string): AgreementSection[] => {
    const sections: AgreementSection[] = [];
    const lines = content.split("\n");
    let currentSection: AgreementSection | null = null;
    let sectionIndex = 0;

    for (const line of lines) {
      // 匹配章节标题（如：第一条、第二条 或 前言、附录等）
      const sectionMatch = line.match(
        /^(第[一二三四五六七八九十百千]+条|前言|附录|附则)\s*[、.:\s]*(.+)?$/,
      );

      if (sectionMatch) {
        // 保存上一个章节
        if (currentSection) {
          sections.push(currentSection);
        }
        sectionIndex++;
        currentSection = {
          id: `section-${sectionIndex}`,
          title: line.trim(),
          content: "",
        };
      } else if (currentSection) {
        // 添加到当前章节内容
        currentSection.content += line + "\n";
      } else {
        // 没有匹配到章节标题前的内容，作为前言
        if (line.trim()) {
          if (!currentSection) {
            sectionIndex++;
            currentSection = {
              id: `section-${sectionIndex}`,
              title: "前言",
              content: line + "\n",
            };
          }
        }
      }
    }

    // 添加最后一个章节
    if (currentSection) {
      sections.push(currentSection);
    }

    return sections;
  };

  // 处理文本选择
  const handleTextSelection = () => {
    const selection = window.getSelection();
    const text = selection?.toString().trim();

    if (text && text.length > 0) {
      setSelectedText(text);
      const range = selection?.getRangeAt(0);
      const rect = range?.getBoundingClientRect();
      if (rect) {
        setClipButtonPos({
          x: rect.left + rect.width / 2,
          y: rect.top - 50,
        });
        setShowClipButton(true);
      }
    } else {
      setShowClipButton(false);
    }
  };

  // 处理剪藏
  const handleClip = async () => {
    if (!user) {
      toast.error("请先登录后再进行剪藏");
      return;
    }

    if (!selectedText) return;

    try {
      const result = await createLegoClipAction(
        user.id,
        0,
        selectedText,
        `来自：${agreementTitle || "知阁积分服务协议"}`,
      );

      if (result.success) {
        toast.success("剪藏成功！", {
          description: "已保存到您的知识乐高",
        });
        setShowClipButton(false);
        window.getSelection()?.removeAllRanges();
      } else {
        toast.error(result.message || "剪藏失败");
      }
    } catch (error) {
      toast.error("剪藏失败，请重试");
    }
  };

  // 滚动到指定章节
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveSection(sectionId);
    }
  };

  // 监听滚动更新当前章节
  useEffect(() => {
    const handleScroll = () => {
      for (const section of agreementSections) {
        const element = document.getElementById(section.id);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 150) {
            setActiveSection(section.id);
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [agreementSections]);

  if (loading) {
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
            <Link
              href="/"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition-all hover:scale-105 hover:bg-slate-200"
            >
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-800">
                  {agreementTitle || "知阁积分服务协议"}
                </h1>
                <p className="text-xs text-slate-500">请仔细阅读以下条款</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600 transition-all hover:bg-slate-200"
            >
              <Printer className="h-4 w-4" />
              <span className="hidden sm:inline">打印</span>
            </button>
            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: agreementTitle || "知阁积分服务协议",
                    url: window.location.href,
                  });
                } else {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success("链接已复制");
                }
              }}
              className="flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600 transition-all hover:bg-slate-200"
            >
              <Share2 className="h-4 w-4" />
              <span className="hidden sm:inline">分享</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-6 px-4 py-6">
        {/* 左侧目录 */}
        <aside className="sticky top-24 hidden h-fit w-64 shrink-0 lg:block">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
              <FileText className="h-4 w-4 text-amber-500" />
              目录
            </h3>
            <nav className="space-y-1">
              {agreementSections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  className={`w-full rounded-lg px-3 py-2 text-left text-sm transition-all ${
                    activeSection === section.id
                      ? "bg-amber-50 font-medium text-amber-700"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {section.title}
                </button>
              ))}
            </nav>
          </div>

          {/* 提示卡片 */}
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
            <div className="flex items-start gap-2">
              <Highlighter className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p className="text-xs text-amber-700">
                选中任意文本即可剪藏到您的知识乐高
              </p>
            </div>
          </div>
        </aside>

        {/* 主内容区 */}
        <main className="flex-1">
          <div
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            onMouseUp={handleTextSelection}
          >
            {/* 协议标题 */}
            <div className="mb-8 border-b border-slate-100 pb-6 text-center">
              <div className="mb-4 flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 via-orange-400 to-amber-500 shadow-lg shadow-amber-200">
                  <Coins className="h-8 w-8 text-white" />
                </div>
              </div>
              <h1 className="mb-2 text-2xl font-black text-slate-800 sm:text-3xl">
                {agreementTitle || "知阁积分服务协议"}
              </h1>
            </div>

            {/* 重要提示 */}
            <div className="mb-8 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div>
                  <h4 className="mb-1 font-bold text-amber-800">重要提示</h4>
                  <p className="text-sm text-amber-700">
                    本协议是您与知阁平台之间关于积分服务的法律协议。请您在使用积分服务前仔细阅读本协议，特别是关于
                    <span className="font-bold">
                      充值规则、退款政策、账户安全
                    </span>
                    等条款。一旦您使用积分服务，即视为您已充分理解并同意本协议的全部内容。
                  </p>
                </div>
              </div>
            </div>

            {/* 协议内容 */}
            <div className="space-y-8">
              {agreementSections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-24"
                >
                  <h2 className="mb-4 text-lg font-bold text-slate-800">
                    {section.title}
                  </h2>
                  <div className="space-y-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-600 sm:text-base sm:leading-7">
                    {section.content}
                  </div>
                </section>
              ))}
            </div>

            {/* 协议确认 */}
            <div className="mt-12 border-t border-slate-100 pt-8">
              <div className="flex items-center justify-center gap-2 rounded-xl bg-green-50 p-4 text-green-700">
                <CheckCircle className="h-5 w-5" />
                <span className="font-medium">
                  充值即表示您已阅读并同意本协议的全部内容
                </span>
              </div>
            </div>
          </div>

          {/* 底部导航 */}
          <div className="mt-6 flex items-center justify-between">
            <Link
              href="/dashboard/recharge"
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-3 font-bold text-white shadow-lg shadow-orange-200 transition-all hover:scale-105 hover:shadow-orange-300"
            >
              <Coins className="h-5 w-5" />
              去充值积分
            </Link>
            <div className="text-sm text-slate-400">如有疑问，请联系客服</div>
          </div>
        </main>
      </div>

      {/* 剪藏按钮浮动层 */}
      {showClipButton && (
        <div
          className="animate-in fade-in zoom-in fixed z-50 duration-200"
          style={{
            left: `${clipButtonPos.x}px`,
            top: `${clipButtonPos.y}px`,
            transform: "translateX(-50%)",
          }}
        >
          <button
            onClick={handleClip}
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 font-medium text-white shadow-lg shadow-orange-200 transition-all hover:scale-105"
          >
            <Scissors className="h-4 w-4" />
            剪藏到知识乐高
          </button>
        </div>
      )}
    </div>
  );
}
