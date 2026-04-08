"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";

import {
  Search,
  ChevronRight,
  Sparkles,
  Users,
  Layers,
  X,
  Menu,
  Phone,
  PlayCircle,
  MessageCircle,
  QrCode,
  Zap,
  Shield,
  Database,
  Mail,
  Clock,
  ThumbsUp,
  Eye,
  EyeOff,
  Download,
  Activity,
  Flame,
  User,
  Briefcase,
  Lock as LockIcon,
  Check,
  ArrowUpRight,
  Send,
  Bot,
  UploadCloud,
  LogOut,
  LayoutDashboard,
  HelpCircle,
  FileQuestion,
  Bell,
  Wallet,
  FileText,
  Globe,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Minimize2,
  MessageSquare,
  ChevronDown,
  Book,
  Package,
  Settings,
  Gift,
  Timer,
  TrendingUp,
  Scissors,
  Gavel,
  ArrowRight,
  Loader2,
  Crown,
} from "lucide-react";
import { toast } from "sonner";
// 引入后端逻辑
import {
  registerAction,
  loginAction,
  logoutAction,
  checkAccountExistsAction,
  socialLoginAction,
} from "@/actions/auth";
// 引入后端数据获取函数
// import { getHomeData } from "@/actions/fetch";
// 引入个人资料获取函数
import { getUserProfile } from "@/actions/profile";
// 引入内容处理 Action
import { createResourceAction } from "@/actions/content";
import { createBountyAction } from "@/actions/bounty";
// 引入获取当前用户 Action
import { getCurrentUser } from "@/actions/user";
// 引入智能上传组件
import SmartUploader from "@/components/upload/SmartUploader";

// 定义客服消息类型
type Message = {
  id: number;
  text: string;
  isUser: boolean;
  time: string;
};

// 定义用户类型
type UserType = {
  username: string;
  role: string; // 支持任意格式（大写、小写、下划线）
  token?: string;
  id: string;
  avatarColor?: string;
  job?: string;
  bio?: string;
  avatar?: string | null;
  nickname?: string;
  level?: number;
  balance?: string;
};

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

// 悬赏类型配置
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
    icon: <FileQuestion className="h-5 w-5" />,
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

// 图标组件包装器
function IconComponent({
  icon,
  className,
}: {
  icon: React.ReactElement;
  className?: string;
}) {
  return React.cloneElement(icon, { className } as any);
}

// 推荐标签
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

// 安全存储用户信息到 localStorage（避免配额超限）
const safeSetUserToStorage = (user: any) => {
  const minimalUser = {
    id: user.id,
    username: user.username,
    role: user.role,
    avatar: user.avatar,
    nickname: user.nickname,
    level: user.level,
    token: user.token,
  };
  try {
    localStorage.setItem("zhige_user", JSON.stringify(minimalUser));
  } catch (e) {
    console.warn("localStorage 存储失败，清理旧数据:", e);
    localStorage.removeItem("zhige_user");
    localStorage.removeItem("zhige_token");
    try {
      localStorage.setItem("zhige_user", JSON.stringify(minimalUser));
    } catch (e2) {
      console.warn("localStorage 仍然存储失败:", e2);
    }
  }
};

// ==========================================
// 💬 智能客服组件
// ==========================================
const SmartChatWidget = ({
  isOpen,
  onClose,
  onOpen,
  settings,
}: {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
  settings: SystemSettings;
}) => {
  const [messages, setMessages] = useState<any[]>([
    {
      id: 1,
      type: "bot",
      text: "您好！我是知阁智能助手。👋",
      isWelcome: true,
    },
  ]);
  const [inputValue, setInputValue] = useState("");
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

  return (
    <>
      {/* 悬浮球 */}
      {!isOpen && (
        <button
          onClick={onOpen}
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
                onClick={onClose}
                className="rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                title="最小化"
              >
                <Minimize2 className="h-5 w-5" />
              </button>
              <button
                onClick={onClose}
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
                onClick={onClose}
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
};

function HomeContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // --- 弹窗状态管理 ---
  // 检查 URL 参数是否包含 login=true，如果是则自动打开登录模态框
  const [isLoginOpen, setIsLoginOpen] = useState(
    searchParams.get("login") === "true",
  );

  // 监听 searchParams 变化，当 login 参数变化时更新登录模态框状态
  useEffect(() => {
    if (searchParams.get("login") === "true") {
      setIsLoginOpen(true);
    }
  }, [searchParams]);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isRequestOpen, setIsRequestOpen] = useState(false);

  // 🆕 新增盲盒弹窗状态
  const [isBlindBoxOpen, setIsBlindBoxOpen] = useState(false);

  // 新增 State (放在 page.tsx 顶部的状态区)
  const [resourceForm, setResourceForm] = useState({
    title: "",
    description: "",
    price: "0",
  });
  const [resourceValidation, setResourceValidation] = useState({
    title: { valid: true, message: "" },
    file: { valid: true, message: "" },
  });
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [bountyForm, setBountyForm] = useState({
    title: "",
    content: "",
    amount: 50,
    type: "help",
    tags: [] as string[],
    deadline: "7" as string,
    urgency: "normal",
    contact: "",
    isPublic: true,
    attachmentRequired: false,
  });
  const [bountyValidation, setBountyValidation] = useState({
    title: { valid: true, message: "" },
    content: { valid: true, message: "" },
  });
  const [userPoints, setUserPoints] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- 客服聊天状态 ---
  const [isChatOpen, setIsChatOpen] = useState(false);

  // --- 核心逻辑状态 ---
  const [user, setUser] = useState<UserType | null>(null);
  const [authType, setAuthType] = useState<"login" | "register">("register");
  const [authStep, setAuthStep] = useState<"form" | "onboarding">("form"); // 流程控制
  const [loginMethod, setLoginMethod] = useState<"form" | "wechat" | "qq">(
    "form",
  );
  const [isLoading, setIsLoading] = useState(false);

  // --- 首页数据状态 (完全保留您的接口逻辑) ---
  const [hotFiles, setHotFiles] = useState<any[]>([]);
  const [latestPosts, setLatestPosts] = useState<any[]>([]);
  const [flashSaleItems, setFlashSaleItems] = useState<any[]>([]);
  const [bountyFeeds, setBountyFeeds] = useState<any[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);

  const experts = [
    {
      id: 401,
      name: "李律师",
      label: "前红圈所合伙人",
      service: "劳务/商业合同深度审阅及避坑",
      price: "¥49",
      avatar: "bg-indigo-600",
      stats: "已诊断 342 份",
    },
    {
      id: 402,
      name: "大厂 HR 喵姐",
      label: "阅人无数",
      service: "求职简历无情毒舌诊断+修改建议",
      price: "¥29",
      avatar: "bg-pink-500",
      stats: "已诊断 891 份",
    },
    {
      id: 403,
      name: "老王PPT",
      label: "500强御用",
      service: "重要汇报/发布会 PPT 骨架梳理",
      price: "¥99",
      avatar: "bg-amber-500",
      stats: "已诊断 156 份",
    },
  ];

  // --- 🆕 倒计时状态与格式化函数 (修复的核心点) ---
  const [flashTime, setFlashTime] = useState(2 * 3600 + 14 * 60 + 59); // 2:14:59

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600)
      .toString()
      .padStart(2, "0");
    const m = Math.floor((seconds % 3600) / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${h} : ${m} : ${s}`;
  };

  useEffect(() => {
    const timer = setInterval(
      () => setFlashTime((prev) => (prev > 0 ? prev - 1 : 0)),
      1000,
    );
    return () => clearInterval(timer);
  }, []);

  // --- 其他页面数据状态 (文案已升级为新平台定位) ---
  const [featuresCore, setFeaturesCore] = useState([
    {
      icon: Bot,
      title: "AI 伴读与拆书",
      desc: "面对百页长文不再头疼，AI 助手一键提取核心摘要与数据，让知识获取效率提升300%。",
      color: "text-blue-600",
      bg: "bg-blue-100",
      gradient: "bg-[#E1F5FE]",
    },
    {
      icon: Scissors,
      title: "知识乐高剪藏",
      desc: "遇到有用的段落直接“喀嚓”剪藏入库，无需下载整个冗余文档，打造你的专属灵感库。",
      color: "text-green-600",
      bg: "bg-green-100",
      gradient: "bg-[#E8F5E8]",
    },
    {
      icon: TrendingUp,
      title: "悬赏众筹大盘",
      desc: "遇到难题全网摇人，众人“跟投”做大赏金池，重赏之下必有大牛为你量身解答。",
      color: "text-purple-600",
      bg: "bg-purple-100",
      gradient: "bg-[#F3E5F5]",
    },
  ]);

  const [platformFeatures, setPlatformFeatures] = useState([
    {
      icon: Zap,
      title: "全局AI提效",
      desc: "降低技术门槛，小白也能用AI重塑阅读体验",
      color: "text-blue-600",
      bg: "bg-[#E1F5FE]",
    },
    {
      icon: Shield,
      title: "动态时光机",
      desc: "作者更新版本，你的收藏库自动同步不过时",
      color: "text-green-600",
      bg: "bg-[#E8F5E8]",
    },
    {
      icon: Database,
      title: "轻量级沉淀",
      desc: "告别庞大的本地文件，云端碎片化管理知识",
      color: "text-purple-600",
      bg: "bg-[#F3E5F5]",
    },
    {
      icon: Globe,
      title: "多维体面变现",
      desc: "从买卖资料升级为悬赏、赞赏与1V1轻咨询",
      color: "text-orange-600",
      bg: "bg-[#FFF3E0]",
    },
  ]);

  const [stats, setStats] = useState([
    {
      icon: Database,
      num: "10W+",
      label: "智能解析文献",
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      icon: Scissors,
      num: "50W+",
      label: "被剪藏知识碎片",
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      icon: TrendingUp,
      num: "¥2M+",
      label: "累计悬赏解决金",
      color: "text-purple-600",
      bg: "bg-purple-100",
    },
    {
      icon: Zap,
      num: "0手续费",
      label: "积分内循环生态",
      color: "text-orange-600",
      bg: "bg-orange-100",
    },
  ]);

  const [userTestimonials, setUserTestimonials] = useState([
    {
      id: 1,
      name: "张先生",
      avatar: "bg-blue-500",
      letter: "张",
      rating: 5,
      content:
        "AI 伴读功能真的太神了！以前找一份报告里的关键数据要翻半小时，现在在知阁只要问一句就出来了。",
      bg: "bg-[#E1F5FE]",
    },
    {
      id: 2,
      name: "李女士",
      avatar: "bg-purple-500",
      letter: "李",
      rating: 5,
      content:
        "知识乐高功能解决了我大麻烦，我把不同文档里有用的模板直接剪藏拼接到一起，太丝滑了。",
      bg: "bg-[#F3E5F5]",
    },
    {
      id: 3,
      name: "王先生",
      avatar: "bg-green-500",
      letter: "王",
      rating: 4,
      content:
        "发了个冷门悬赏，没想到大家纷纷跟投把赏金做大，不到半天就有行业大牛把绝版资料丢给我了！",
      bg: "bg-[#E8F5E8]",
    },
  ]);

  // --- 表单数据 ---
  const [formData, setFormData] = useState({
    account: "",
    password: "",
    confirmPassword: "",
    agreement: false,
    rememberMe: false,
    username: "",
  });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginMode, setLoginMode] = useState<"password" | "sms">("password");
  const [registerLoginMode, setRegisterLoginMode] = useState<
    "password" | "sms"
  >("password");
  const [smsCode, setSmsCode] = useState("");
  const [registerSmsCode, setRegisterSmsCode] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [registerCountdown, setRegisterCountdown] = useState(0);
  const [passwordStrength, setPasswordStrength] = useState<{
    strength: "weak" | "medium" | "strong";
    message: string;
  }>({ strength: "weak", message: "" });
  const [validation, setValidation] = useState({
    username: { valid: false, message: "" },
    account: { valid: false, message: "" },
    password: { valid: false, message: "" },
    confirmPassword: { valid: false, message: "" },
  });
  // 邮箱下拉选项
  const [emailSuggestions, setEmailSuggestions] = useState<string[]>([]);
  const [showEmailSuggestions, setShowEmailSuggestions] = useState(false);

  // 账号实时检查状态
  const [isCheckingAccount, setIsCheckingAccount] = useState(false);
  const [accountCheckResult, setAccountCheckResult] = useState<{
    exists: boolean;
    message: string;
  } | null>(null);
  // 检查密码重置状态
  const [showPasswordResetTip, setShowPasswordResetTip] = useState(false);

  // --- 系统设置 ---
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    workingHours: { start: "9:00", end: "21:00" },
    site_name: "知阁 ZhiGe",
    contact_phone: "029-123456",
    contact_email: "yunshun@zhige.com",
  });

  // --- 完善信息 (Gamification) 状态 ---
  const [onboardingData, setOnboardingData] = useState({
    job: "",
    bio: "",
    skills: "",
  });

  // 计算奖励积分
  const calculateReward = () => {
    let points = 20;
    if (onboardingData.job) points += 20;
    if (onboardingData.bio) points += 30;
    return points;
  };

  // --- 打字机特效状态 ---
  const [placeholder, setPlaceholder] = useState("");
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const SEARCH_PLACEHOLDERS = [
    "搜 AI大模型落地应用报告",
    "搜 离职证明模板/劳动合同",
    "搜 2026 互联网面经合集",
    "搜 自媒体涨粉底层逻辑",
  ];

  // --- 初始化: 检查 Session ---
  useEffect(() => {
    // 从后端获取正确的用户信息
    const fetchCurrentUser = async () => {
      try {
        const result = await getCurrentUser();
        if (result.success && result.user) {
          setUser(result.user);
          // 设置用户积分
          if (result.user.userProfile?.points) {
            setUserPoints(result.user.userProfile.points);
          }
          // 只存储必要的用户信息到 localStorage，避免配额超限
          const minimalUser = {
            id: result.user.id,
            username: result.user.username,
            role: result.user.role,
            avatar: result.user.avatar,
            nickname: result.user.nickname,
            level: result.user.level,
          };
          try {
            localStorage.setItem("zhige_user", JSON.stringify(minimalUser));
          } catch (e) {
            console.warn("localStorage 存储失败，清理旧数据:", e);
            localStorage.removeItem("zhige_user");
            localStorage.removeItem("zhige_token");
          }

          // 同步用户头像数据
          const syncUserAvatar = async () => {
            try {
              const profileRes = await getUserProfile();
              if (profileRes.success && profileRes.data) {
                const updatedUser = {
                  ...result.user,
                  avatar: profileRes.data.avatar,
                  role: result.user.role,
                };
                setUser(updatedUser);
                // 只存储必要的用户信息
                const minimalUpdatedUser = {
                  id: updatedUser.id,
                  username: updatedUser.username,
                  role: updatedUser.role,
                  avatar: updatedUser.avatar,
                  nickname: updatedUser.nickname,
                  level: updatedUser.level,
                };
                try {
                  localStorage.setItem(
                    "zhige_user",
                    JSON.stringify(minimalUpdatedUser),
                  );
                } catch (e) {
                  console.warn("localStorage 存储失败:", e);
                }
              } else if (
                !profileRes.success &&
                profileRes.message === "用户不存在"
              ) {
                // 用户不存在，清除本地存储的用户数据
                localStorage.removeItem("zhige_user");
                localStorage.removeItem("zhige_token");
                setUser(null);
                // 弹出登录/注册模态框
                toast.error("用户不存在，请注册账号", {
                  description: "1秒注册，即刻畅享知阁全部特权",
                });
                openAuth("register");
              }
            } catch (error) {
              console.error("同步用户头像失败:", error);
            }
          };
          syncUserAvatar();
        } else {
          // 未登录或获取失败，清除本地存储
          localStorage.removeItem("zhige_user");
          setUser(null);
        }
      } catch (error) {
        console.error("获取当前用户失败:", error);
        localStorage.removeItem("zhige_user");
        setUser(null);
      }
    };

    fetchCurrentUser();
  }, []);

  // --- 监听 storage 事件，当其他页面更新用户信息时同步更新 ---
  useEffect(() => {
    const handleStorageChange = () => {
      const storedUser = localStorage.getItem("zhige_user");
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setUser(userData);
        } catch (e) {
          console.error("解析用户数据失败:", e);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // --- 初始化: 获取首页数据 (完全保留您的后端拉取逻辑) ---
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setIsDataLoading(true);
        setDataError(null);

        console.log("=== 开始获取首页数据 ===");
        console.log("准备调用 API...");

        // 调用 API 获取真实数据
        const response = await fetch("/api/home");
        const result = await response.json();

        console.log("API 返回结果:", result);
        console.log("result.success:", result?.success);
        console.log("result.data:", result?.data);

        if (result && result.success && result.data) {
          console.log("后端数据获取成功，准备更新状态");
          console.log("热门文件数据:", result.data.hotFiles);
          console.log("最新帖子数据:", result.data.latestPosts);

          // 强制更新状态
          setHotFiles([]);
          setLatestPosts([]);

          // 使用 setTimeout 确保状态更新
          setTimeout(() => {
            setHotFiles(result.data.hotFiles);
            setLatestPosts(result.data.latestPosts);
            setFlashSaleItems(result.data.flashSaleItems || []);
            setBountyFeeds(result.data.bountyFeeds || []);
            console.log("状态更新完成，使用后端数据");
          }, 100);
        } else {
          console.error("后端返回失败:", result);
          console.error("result 类型:", typeof result);
          console.error("result 键值:", Object.keys(result || {}));
          setDataError("获取数据失败，显示空数据");
          setHotFiles([]);
          setLatestPosts([]);
          setFlashSaleItems([]);
          setBountyFeeds([]);
          console.log("使用空数据初始化首页内容 (后端返回失败)");
        }
      } catch (error) {
        console.error("获取首页数据失败:", error);
        setDataError("获取数据失败，显示空数据");
        setHotFiles([]);
        setLatestPosts([]);
        setFlashSaleItems([]);
        setBountyFeeds([]);
        console.log("使用空数据初始化首页内容 (错误情况下)");
      } finally {
        setIsDataLoading(false);
        console.log("=== 获取首页数据完成 ===");
      }
    };

    fetchHomeData();
  }, []);

  // --- 🔐 核心逻辑：未登录拦截器 ---
  const handleAuthCheck = (
    action: () => void,
    unauthorizedMsg: string = "请先登录",
  ) => {
    if (!user) {
      toast.error(unauthorizedMsg, {
        description: "1秒登录，即刻畅享知阁全部特权",
      });
      openAuth("login");
      return;
    }
    action();
  };

  // ✅ 原封不动：表单处理逻辑完全保留您的原始代码
  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError("");

    // 邮箱下拉选项逻辑
    if (field === "account") {
      if (value.includes("@")) {
        const emailPrefix = value.split("@")[0];
        const commonEmailDomains = [
          "qq.com",
          "163.com",
          "gmail.com",
          "126.com",
          "sina.com",
        ];
        const suggestions = commonEmailDomains.map(
          (domain) => `${emailPrefix}@${domain}`,
        );
        setEmailSuggestions(suggestions);
        setShowEmailSuggestions(true);
      } else {
        setShowEmailSuggestions(false);
        setEmailSuggestions([]);
      }
    }

    if (field === "username") {
      // 先验证字符合法性，再验证长度
      if (!/^[a-zA-Z0-9_\-@\u4e00-\u9fa5]+$/.test(value)) {
        setValidation((prev) => ({
          ...prev,
          username: {
            valid: false,
            message: "用户名只能包含汉字、字母、数字、下划线、连字符和@符号",
          },
        }));
      } else if (value.length < 3) {
        setValidation((prev) => ({
          ...prev,
          username: { valid: false, message: "用户名至少3个字符" },
        }));
      } else if (value.length > 20) {
        setValidation((prev) => ({
          ...prev,
          username: { valid: false, message: "用户名最多20个字符" },
        }));
      } else {
        setValidation((prev) => ({
          ...prev,
          username: { valid: true, message: "" },
        }));
      }
    }

    if (field === "account") {
      if (!value) {
        setValidation((prev) => ({
          ...prev,
          account: { valid: false, message: "请输入手机号或邮箱" },
        }));
      } else if (/^1[3-9]\d{9}$/.test(value)) {
        // 验证手机号格式：1开头，第二位3-9，共11位
        // 格式正确时不显示消息，让实时检查来显示结果
        setValidation((prev) => ({
          ...prev,
          account: { valid: true, message: "" },
        }));
      } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        // 验证邮箱格式
        // 格式正确时不显示消息，让实时检查来显示结果
        setValidation((prev) => ({
          ...prev,
          account: { valid: true, message: "" },
        }));
      } else if (value.includes("@")) {
        // 如果包含@符号，认为用户正在输入邮箱
        setValidation((prev) => ({
          ...prev,
          account: { valid: false, message: "请输入完整的邮箱地址" },
        }));
      } else if (authType === "login") {
        // 登录页面支持用户名输入，先验证字符合法性，再验证长度
        if (!/^[a-zA-Z0-9_\-@\u4e00-\u9fa5]+$/.test(value)) {
          setValidation((prev) => ({
            ...prev,
            account: {
              valid: false,
              message: "用户名只能包含汉字、字母、数字、下划线、连字符和@符号",
            },
          }));
        } else if (value.length < 3) {
          setValidation((prev) => ({
            ...prev,
            account: { valid: false, message: "用户名至少3个字符" },
          }));
        } else if (value.length > 20) {
          setValidation((prev) => ({
            ...prev,
            account: { valid: false, message: "用户名最多20个字符" },
          }));
        } else {
          setValidation((prev) => ({
            ...prev,
            account: { valid: true, message: "" },
          }));
        }
      } else {
        // 注册页面只支持手机号或邮箱
        setValidation((prev) => ({
          ...prev,
          account: { valid: false, message: "请输入有效的手机号或邮箱" },
        }));
      }
    }

    if (field === "password") {
      if (value.length < 6) {
        setValidation((prev) => ({
          ...prev,
          password: { valid: false, message: "密码至少6位" },
        }));
        setPasswordStrength({ strength: "weak", message: "密码强度：弱" });
      } else if (value.length < 8) {
        setValidation((prev) => ({
          ...prev,
          password: { valid: true, message: "" },
        }));
        setPasswordStrength({ strength: "medium", message: "密码强度：中" });
      } else if (
        /[A-Z]/.test(value) &&
        /[0-9]/.test(value) &&
        /[^A-Za-z0-9]/.test(value)
      ) {
        setValidation((prev) => ({
          ...prev,
          password: { valid: true, message: "" },
        }));
        setPasswordStrength({ strength: "strong", message: "密码强度：强" });
      } else {
        setValidation((prev) => ({
          ...prev,
          password: { valid: true, message: "" },
        }));
        setPasswordStrength({ strength: "medium", message: "密码强度：中" });
      }
    }

    if (field === "confirmPassword") {
      if (!value) {
        setValidation((prev) => ({
          ...prev,
          confirmPassword: { valid: false, message: "请确认密码" },
        }));
      } else if (value !== formData.password) {
        setValidation((prev) => ({
          ...prev,
          confirmPassword: { valid: false, message: "两次密码不一致" },
        }));
      } else {
        setValidation((prev) => ({
          ...prev,
          confirmPassword: { valid: true, message: "" },
        }));
      }
    }
  };

  // ✅ 原封不动：发送验证码与提交逻辑
  const handleSendSms = async () => {
    // 获取输入框的实际值（处理浏览器自动填充）
    const accountInput = document.querySelector(
      'input[name="account"]',
    ) as HTMLInputElement;
    const actualAccount = accountInput?.value || formData.account;

    if (!actualAccount || !/^\d{11}$/.test(actualAccount)) {
      return setError("请输入有效的手机号");
    }

    try {
      // 调用发送验证码 API
      const response = await fetch("/api/sms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          account: actualAccount,
          type: authType, // 'login' or 'register'
        }),
      });

      const result = await response.json();

      if (!result.success) {
        setError(result.message || "发送验证码失败");
        return;
      }

      // 启动倒计时
      if (authType === "login") {
        setCountdown(60);
        const timer = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        setRegisterCountdown(60);
        const timer = setInterval(() => {
          setRegisterCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }

      toast.success(
        result.message + (result.code ? `，测试验证码：${result.code}` : ""),
      );
    } catch (error) {
      console.error("发送验证码失败:", error);
      setError("发送验证码失败，请稍后重试");
    }
  };

  const handleAuthSubmit = async () => {
    setError("");

    // 获取输入框的实际值（处理浏览器自动填充）
    const accountInput = document.querySelector(
      'input[name="account"]',
    ) as HTMLInputElement;
    const passwordInput = document.querySelector(
      'input[name="password"]',
    ) as HTMLInputElement;

    // 使用输入框的实际值或 state 中的值
    const actualAccount = accountInput?.value || formData.account;
    const actualPassword = passwordInput?.value || formData.password;

    // 同步更新 state
    if (actualAccount && actualAccount !== formData.account) {
      setFormData((prev) => ({ ...prev, account: actualAccount }));
    }
    if (actualPassword && actualPassword !== formData.password) {
      setFormData((prev) => ({ ...prev, password: actualPassword }));
    }

    if (authType === "login" && !actualAccount) return setError("请输入账号");

    // 登录验证
    if (authType === "login") {
      // 根据账号格式自动判断登录方式：11位数字用手机号验证码，其他用密码
      const isPhoneNumber = /^\d{11}$/.test(actualAccount);

      if (isPhoneNumber) {
        // 手机号验证码登录验证
        if (!smsCode) return setError("请输入验证码");
        if (smsCode.length !== 6) return setError("验证码格式错误");
      } else {
        // 密码登录验证
        if (!actualPassword) return setError("请输入密码");
      }
    } else {
      // 注册验证
      if (!formData.username) return setError("请输入用户名");
      if (!formData.account) return setError("请输入手机号或邮箱");

      // 验证码注册验证
      if (registerLoginMode === "sms" && /^\d{11}$/.test(formData.account)) {
        if (!registerSmsCode) return setError("请输入验证码");
        if (registerSmsCode.length !== 6) return setError("验证码格式错误");
      } else {
        // 密码注册验证
        if (!formData.password) return setError("请输入密码");
        if (formData.password.length < 6)
          return setError("密码长度不能少于6位");
        if (!formData.confirmPassword) return setError("请确认密码");
        if (formData.password !== formData.confirmPassword)
          return setError("两次密码不一致");
      }

      if (!formData.agreement) return setError("请阅读并同意用户协议");
    }

    setIsLoading(true);

    try {
      const authFormData = new FormData();
      if (authType === "register") {
        authFormData.append("username", formData.username);
        authFormData.append("account", formData.account);
      } else {
        // 使用实际获取的账号值
        authFormData.append("username", actualAccount);
      }

      // 验证码登录或密码登录
      if (authType === "login") {
        // 根据账号格式自动判断登录方式
        const isPhoneNumber = /^\d{11}$/.test(actualAccount);

        if (isPhoneNumber) {
          authFormData.append("smsCode", smsCode);
          authFormData.append("loginMode", "sms");
        } else {
          // 使用实际获取的密码值
          authFormData.append("password", actualPassword);
          authFormData.append("loginMode", "password");
        }
        // 添加记住我选项
        authFormData.append("rememberMe", formData.rememberMe.toString());
      } else {
        // 注册
        if (registerLoginMode === "sms" && /^\d{11}$/.test(formData.account)) {
          authFormData.append("smsCode", registerSmsCode);
          authFormData.append("loginMode", "sms");
        } else {
          authFormData.append("password", formData.password);
          authFormData.append("loginMode", "password");
        }
      }

      let result;
      if (authType === "login") {
        console.log("=== 登录请求开始 ===");
        console.log("登录请求 - 账号:", formData.account);
        console.log("登录请求 - 密码:", formData.password);
        console.log("登录请求 - 登录方式:", loginMode);
        console.log(
          "登录请求 - FormData:",
          Object.fromEntries(authFormData.entries()),
        );
        result = await loginAction(authFormData);
        console.log("登录请求 - 结果:", result);
      } else {
        console.log("=== 注册请求开始 ===");
        console.log("注册请求 - 用户名:", formData.username);
        console.log("注册请求 - 账号:", formData.account);
        console.log("注册请求 - 密码:", formData.password);
        console.log("注册请求 - 登录方式:", registerLoginMode);
        console.log(
          "注册请求 - FormData:",
          Object.fromEntries(authFormData.entries()),
        );
        result = await registerAction(authFormData);
        console.log("注册请求 - 结果:", result);
      }

      setIsLoading(false);

      if (result.success) {
        if (authType === "register") {
          // 🎉 注册成功 -> 进入 Gamification 完善流程
          toast.success("注册成功！");
          setAuthStep("onboarding");
        } else {
          // 🎉 登录成功 -> 存信息 -> 关弹窗
          if (result.user) {
            const userData: UserType = {
              username: result.user.username,
              role: result.user.role as any,
              token: "mock-token",
              id: result.user.id,
              avatarColor: "bg-blue-600",
              avatar: result.user.avatar,
              nickname: result.user.nickname,
              level: result.user.level,
            };
            safeSetUserToStorage(userData);
            // 存储完整的token格式：userId:role:sessionToken
            const tokenValue = `${result.user.id}:${result.user.role}:${result.user.sessionToken}`;
            localStorage.setItem("zhige_token", tokenValue);
            // 同时设置 zhige_token cookie
            document.cookie = `zhige_token=${tokenValue}; path=/; max-age=604800;`;
            setUser(userData);
            setIsLoginOpen(false);

            // 检查是否是密码重置用户
            if (result.user.passwordReset) {
              // 密码重置用户，显示特殊提示
              toast.success("登录成功！", {
                description: "您的密码已被管理员重置，请立即修改密码！",
                action: {
                  label: "去修改",
                  onClick: () => {
                    router.push("/profile/security");
                  },
                },
                duration: 10000,
              });
            } else {
              toast.success(result.message);
            }

            // 触发自定义事件通知 Navbar 更新
            window.dispatchEvent(new Event("userLogin"));
            router.refresh();
          }
        }
      } else {
        console.log("认证失败 - 错误信息:", result.message);
        setError(result.message);
      }
    } catch (error) {
      setIsLoading(false);
      console.error("认证失败:", error);
      setError("系统繁忙，请稍后再试");
    }
  };

  // --- 2. 完善信息/跳过逻辑 (自动登录) ---
  const handleCompleteProfile = async () => {
    setIsLoading(true);
    try {
      const { completeOnboarding } = await import("@/actions/profile");

      const result = await completeOnboarding(onboardingData);

      if (result.success) {
        const { loginAction } = await import("@/actions/auth");
        const loginFormData = new FormData();
        // 使用 account（手机号/邮箱）登录，而不是 username
        loginFormData.append("account", formData.account);
        loginFormData.append("password", formData.password);
        loginFormData.append("loginMode", "password");
        loginFormData.append("rememberMe", "true");

        const loginResult = await loginAction(loginFormData);

        if (loginResult.success && loginResult.user) {
          const userData: UserType = {
            username: loginResult.user.username,
            role: loginResult.user.role as any,
            token: "mock-token",
            id: loginResult.user.id,
            avatarColor: "bg-blue-600",
            avatar: loginResult.user.avatar,
            nickname: loginResult.user.nickname,
            level: loginResult.user.level,
          };
          safeSetUserToStorage(userData);
          // 存储完整的token格式：userId:role:sessionToken
          const tokenValue = `${loginResult.user.id}:${loginResult.user.role}:${loginResult.user.sessionToken}`;
          localStorage.setItem("zhige_token", tokenValue);
          // 同时设置 zhige_token cookie
          document.cookie = `zhige_token=${tokenValue}; path=/; max-age=604800;`;
          setUser(userData);
          setIsLoginOpen(false);
          toast.success(loginResult.message);
          // 触发自定义事件通知 Navbar 更新
          window.dispatchEvent(new Event("userLogin"));
          router.refresh();
        } else {
          toast.error(loginResult.message || "自动登录失败，请手动登录");
          setAuthStep("form");
          setAuthType("login");
          setFormData((prev) => ({
            ...prev,
            account: prev.username,
          }));
        }
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error("完善信息失败:", error);
      toast.error("完善信息失败，请稍后再试");
      setAuthStep("form");
      setAuthType("login");
      setFormData((prev) => ({
        ...prev,
        account: prev.username,
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await logoutAction();
    localStorage.removeItem("zhige_user");
    localStorage.removeItem("zhige_token");
    setUser(null);
    toast.info("已退出登录");
    router.refresh();
  };

  // --- 社交账号登录/注册 ---
  const handleSocialLogin = async (platform: "wechat" | "qq") => {
    setIsLoading(true);
    try {
      // 模拟扫码成功，生成一个随机的社交账号ID
      const socialId = `${platform}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // 调用社交账号登录/注册接口
      const result = await socialLoginAction({
        platform,
        socialId,
        type: authType, // "login" 或 "register"
      });

      if (result.success) {
        toast.success(
          `${platform === "wechat" ? "微信" : "QQ"}${authType === "register" ? "注册" : "登录"}成功！`,
        );

        // 保存用户信息到本地存储
        if (result.data) {
          const userWithToken = {
            ...result.data,
            token: result.data.id || "",
            job: result.data.job || undefined,
            bio: result.data.bio || undefined,
            avatar: result.data.avatar || undefined,
            nickname: result.data.nickname || undefined,
          };
          safeSetUserToStorage(userWithToken);
          localStorage.setItem("zhige_token", result.data.id || "");
          setUser(userWithToken);
          // 触发自定义事件通知 Navbar 更新
          window.dispatchEvent(new Event("userLogin"));
        }

        // 登录成功，跳转到工作台
        router.push("/dashboard");
      } else {
        toast.error(
          result.message || `${authType === "register" ? "注册" : "登录"}失败`,
        );
      }
    } catch (error) {
      console.error("社交账号登录失败:", error);
      toast.error("操作失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  // --- 真实操作逻辑 ---
  // 真实上传提交逻辑
  const handleRealUpload = async () => {
    if (!user) return openAuth("login");

    // 验证表单
    let isValid = true;
    const newValidation = { ...resourceValidation };

    if (!uploadedFile) {
      newValidation.file = { valid: false, message: "请上传文件" };
      isValid = false;
    } else {
      newValidation.file = { valid: true, message: "" };
    }

    if (!resourceForm.title) {
      newValidation.title = { valid: false, message: "请输入资源标题" };
      isValid = false;
    } else {
      newValidation.title = { valid: true, message: "" };
    }

    setResourceValidation(newValidation);

    if (!isValid) {
      return;
    }

    // 从后端获取正确的用户 ID
    const currentUserRes = await getCurrentUser();
    if (!currentUserRes.success || !currentUserRes.user) {
      toast.error("获取用户信息失败，请重新登录");
      setIsLoading(false);
      return;
    }
    const currentUserId = currentUserRes.user.id;

    setIsLoading(true);
    const formData = new FormData();
    formData.append("title", resourceForm.title);
    formData.append("description", resourceForm.description);
    formData.append("fileDescription", "");
    formData.append("price", resourceForm.price || "0");
    formData.append("userId", currentUserId);
    formData.append("authorName", user.nickname || user.username);
    if (uploadedFile) {
      formData.append("file", uploadedFile);
    }
    formData.append("fileType", uploadedFile ? uploadedFile.type : "file");
    formData.append(
      "fileSize",
      uploadedFile ? `${Math.round(uploadedFile.size / 1024)} KB` : "0 KB",
    );

    const res = await createResourceAction(formData);
    setIsLoading(false);

    if (res.success) {
      toast.success(res.message);
      setIsUploadOpen(false);
      setResourceForm({ title: "", description: "", price: "0" });
      setUploadedFile(null);
      setResourceValidation({
        title: { valid: true, message: "" },
        file: { valid: true, message: "" },
      });
      router.refresh(); // 强制刷新，让首页去数据库拉取最新数据
    } else {
      toast.error(res.message);
    }
  };

  // 验证表单
  const validateForm = () => {
    const newValidation = {
      title: {
        valid: bountyForm.title.trim().length >= 5,
        message:
          bountyForm.title.trim().length < 5 ? "标题至少需要5个字符" : "",
      },
      content: {
        valid: bountyForm.content.trim().length >= 10,
        message:
          bountyForm.content.trim().length < 10 ? "描述至少需要10个字符" : "",
      },
    };
    setBountyValidation(newValidation);
    return newValidation.title.valid && newValidation.content.valid;
  };

  // 真实悬赏提交逻辑
  const handleRealBountySubmit = async () => {
    if (!user) {
      toast.error("请先登录");
      router.push("/?login=true");
      return;
    }

    if (!validateForm()) {
      toast.error("请完善表单信息");
      return;
    }

    if (bountyForm.amount > 0 && bountyForm.amount > userPoints) {
      toast.error("积分不足，请先充值");
      return;
    }

    setIsSubmitting(true);
    try {
      // 计算截止时间
      const deadline = new Date();
      deadline.setDate(deadline.getDate() + parseInt(bountyForm.deadline));

      const res = await createBountyAction(
        user.id,
        bountyForm.title,
        bountyForm.content,
        bountyForm.amount,
        bountyForm.type,
        deadline,
      );

      if (res.success) {
        toast.success("悬赏发布成功！");
        setIsRequestOpen(false);
        setBountyForm({
          title: "",
          content: "",
          amount: 50,
          type: "help",
          tags: [],
          deadline: "7",
          urgency: "normal",
          contact: "",
          isPublic: true,
          attachmentRequired: false,
        });
        setBountyValidation({
          title: { valid: true, message: "" },
          content: { valid: true, message: "" },
        });
        // 更新用户积分
        if (bountyForm.amount > 0) {
          setUserPoints((prev) => prev - bountyForm.amount);
        }
        router.refresh();
      } else {
        toast.error(res.message || "发布失败");
      }
    } catch (error) {
      toast.error("发布失败，请重试");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 标签切换
  const toggleTag = (tag: string) => {
    setBountyForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag].slice(0, 5), // 最多5个标签
    }));
  };

  // --- 当悬赏弹窗打开时，刷新用户积分 ---
  useEffect(() => {
    if (isRequestOpen && user) {
      const refreshPoints = async () => {
        const userRes = await getCurrentUser();
        if (
          userRes.success &&
          userRes.user?.userProfile?.points !== undefined
        ) {
          setUserPoints(userRes.user.userProfile.points);
        }
      };
      refreshPoints();
    }
  }, [isRequestOpen, user]);

  // --- 从URL参数读取登录状态和账号 ---
  useEffect(() => {
    const shouldLogin = searchParams.get("login");
    const accountFromUrl = searchParams.get("account");
    const shouldOpenBounty = searchParams.get("bounty");

    if (shouldLogin === "true") {
      setIsLoginOpen(true);
      setAuthType("login");

      if (accountFromUrl) {
        const decodedAccount = decodeURIComponent(accountFromUrl);
        setFormData((prev) => ({ ...prev, account: decodedAccount }));
        // 验证账号格式
        const phoneRegex = /^1[3-9]\d{9}$/;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const isPhone = phoneRegex.test(decodedAccount);
        const isEmail = emailRegex.test(decodedAccount);

        setValidation((prev) => ({
          ...prev,
          account: {
            valid: isPhone || isEmail,
            message: isPhone ? "手机号格式正确" : isEmail ? "邮箱格式正确" : "",
          },
        }));
      }

      // 清除URL参数
      router.replace("/", { scroll: false });
    }

    // 处理发布悬赏参数
    if (shouldOpenBounty === "true") {
      setIsRequestOpen(true);
      // 清除URL参数
      router.replace("/", { scroll: false });
    }
  }, [searchParams, router]);

  // --- 注册页面：实时检查账号是否存在 ---
  useEffect(() => {
    const checkAccount = async () => {
      // 只在注册页面且账号格式正确时检查
      if (authType !== "register") return;

      const account = formData.account.trim();
      const isPhone = /^1[3-9]\d{9}$/.test(account);
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account);

      if (!isPhone && !isEmail) {
        setAccountCheckResult(null);
        return;
      }

      setIsCheckingAccount(true);
      try {
        const formData = new FormData();
        formData.append("account", account);
        const result = await checkAccountExistsAction(formData);

        if (!result.success) {
          setAccountCheckResult({ exists: true, message: result.message });
          setValidation((prev) => ({
            ...prev,
            account: { valid: false, message: result.message },
          }));
        } else {
          setAccountCheckResult({ exists: false, message: "账号可用" });
          setValidation((prev) => ({
            ...prev,
            account: {
              valid: true,
              message: isPhone
                ? "手机号格式正确，账号可用"
                : "邮箱格式正确，账号可用",
            },
          }));
        }
      } catch (error) {
        console.error("检查账号失败:", error);
      } finally {
        setIsCheckingAccount(false);
      }
    };

    // 延迟检查，避免频繁请求
    const timer = setTimeout(checkAccount, 500);
    return () => clearTimeout(timer);
  }, [formData.account, authType]);

  useEffect(() => {
    const timeout = setTimeout(
      () => {
        const currentText = SEARCH_PLACEHOLDERS[index];
        if (isDeleting) {
          setPlaceholder(currentText.substring(0, subIndex - 1));
          setSubIndex((prev) => prev - 1);
        } else {
          setPlaceholder(currentText.substring(0, subIndex + 1));
          setSubIndex((prev) => prev + 1);
        }
        if (!isDeleting && subIndex === currentText.length) {
          setTimeout(() => setIsDeleting(true), 2000);
        } else if (isDeleting && subIndex === 0) {
          setIsDeleting(false);
          setIndex((prev) => (prev + 1) % SEARCH_PLACEHOLDERS.length);
        }
      },
      isDeleting ? 50 : 100,
    );
    return () => clearTimeout(timeout);
  }, [subIndex, index, isDeleting]);

  const openAuth = (type: "login" | "register") => {
    setAuthType(type);
    setAuthStep("form");
    setLoginMethod("form");
    setIsLoginOpen(true);
    setError("");
    setShowPassword(false);
    setShowPasswordResetTip(false);
    setFormData((prev) => ({ ...prev, password: "", confirmPassword: "" }));
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#FAFAFA] font-sans selection:bg-indigo-500 selection:text-white">
      {/* ================= 1. 导航栏 (使用统一 Navbar 组件) ================= */}
      <Navbar variant="transparent" />

      {/* ================= 2. 升级版 Hero 区域 (含盲盒与AI文案) ================= */}
      <div className="relative overflow-hidden pb-24 pt-36">
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-[#4e54c8] via-[#8f94fb] to-indigo-900"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
        <div className="absolute right-20 top-20 h-72 w-72 animate-pulse rounded-full bg-white/20 blur-[80px]"></div>
        <div className="absolute bottom-10 left-10 h-52 w-52 animate-bounce rounded-full bg-cyan-400/20 blur-[60px] duration-[3000ms]"></div>

        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center text-white">
          <div className="mb-6 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold backdrop-blur-md transition-all hover:bg-white/20">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.8)]"></span>
            <span> 知阁 V2.0：不仅是下载，更是智能阅读</span>
          </div>
          <h1 className="mb-6 text-4xl font-black leading-tight tracking-tight drop-shadow-lg md:text-5xl">
            全网干货 · 一搜即得 · 一键拆解
          </h1>
          <p className="mx-auto mb-12 max-w-xl text-lg font-medium leading-relaxed text-indigo-50 drop-shadow-md">
            沉浸式预览 · 智能 AI 伴读 · 高维碎片剪藏
            <br />
            <span className="mt-1 block text-sm font-normal opacity-80">
              让 80% 的优质知识无偿流转，让 20% 的专业服务实现价值
            </span>
          </p>
          <div className="group relative mx-auto max-w-2xl">
            <div className="relative flex items-center rounded-full bg-white/95 p-2 pl-6 shadow-2xl backdrop-blur-xl transition-all hover:scale-[1.02] hover:shadow-indigo-500/20">
              <Search className="shrink-0 text-indigo-500" size={22} />
              <input
                type="text"
                className="h-12 flex-1 bg-transparent px-4 text-base font-medium text-slate-800 outline-none placeholder:text-slate-400"
                placeholder={placeholder + "|"}
              />
              <button
                onClick={() =>
                  handleAuthCheck(
                    () => router.push("/search"),
                    "请先登录开启极速搜索",
                  )
                }
                className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#6366F1] px-8 font-bold text-white shadow-md transition-all hover:bg-[#4F46E5]"
              >
                探索知识
              </button>
            </div>
          </div>
        </div>

        {/* 🎁 爽点：每日知识盲盒悬浮 (引流钩子) */}
        <div
          className="absolute right-10 top-32 z-20 hidden animate-bounce lg:block"
          style={{ animationDuration: "3s" }}
        >
          <button
            onClick={() =>
              handleAuthCheck(
                () => setIsBlindBoxOpen(true),
                "登录手机号，一键抽取今日绝密干货！",
              )
            }
            className="group relative flex flex-col items-center"
          >
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-white/20 bg-gradient-to-br from-amber-300 to-orange-500 shadow-xl shadow-orange-500/40 transition-transform group-hover:rotate-12 group-hover:scale-110">
              <Gift size={32} className="text-white drop-shadow-md" />
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-black text-white shadow">
                1
              </span>
            </div>
            <span className="mt-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white ring-1 ring-white/20 backdrop-blur-md">
              抽干货盲盒
            </span>
          </button>
        </div>
      </div>

      {/* ================= 🌟 插入模块 A：荷尔蒙大盘 (快闪秒杀 vs 悬赏众筹) ================= */}
      <div className="relative z-20 mx-auto -mt-8 max-w-7xl px-4 py-12 md:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* 左侧：爽点3 限时快闪区 */}
          <div className="relative overflow-hidden rounded-[1.5rem] bg-white p-6 shadow-xl shadow-slate-200/50 ring-1 ring-slate-100">
            <div className="absolute right-0 top-0 -z-0 h-32 w-32 rounded-bl-full bg-red-50"></div>
            <div className="relative z-10 mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <Flame className="text-red-500" size={24} />
                <h2 className="text-xl font-black text-slate-800">
                  晚间快闪秒杀
                </h2>
              </div>
              <div className="flex items-center gap-2 text-sm font-bold">
                <span className="text-slate-500">距结束</span>
                <span className="rounded bg-red-500 px-2 py-1 text-xs tracking-wider text-white shadow-sm">
                  {formatTime(flashTime)}
                </span>
              </div>
            </div>

            <div className="relative z-10 space-y-4">
              {flashSaleItems.map((item) => (
                <div
                  key={item.id}
                  className="group flex cursor-pointer items-center justify-between rounded-2xl border border-transparent p-3 transition-all hover:border-red-100 hover:bg-red-50/30"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`flex h-12 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${item.color} text-xs font-black uppercase text-white shadow-md shadow-red-500/20`}
                    >
                      {item.type}
                    </div>
                    <div>
                      <h4 className="line-clamp-1 text-sm font-bold text-slate-800 transition-colors group-hover:text-red-600">
                        {item.title}
                      </h4>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">
                          {item.tag}
                        </span>
                        <span>{item.reads} 人已抢</span>
                      </div>
                    </div>
                  </div>
                  <div className="ml-4 flex shrink-0 flex-col items-end gap-1">
                    <span className="text-xs text-slate-400 line-through">
                      {item.oldPrice}
                    </span>
                    <span className="text-lg font-black text-red-600">
                      {item.price}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() =>
                handleAuthCheck(() => toast.success("秒杀成功！已加入资产库"))
              }
              className="mt-4 w-full rounded-xl bg-red-50 py-2.5 text-sm font-bold text-red-600 transition-all hover:bg-red-500 hover:text-white"
            >
              一键抢入资料库
            </button>
          </div>

          {/* 右侧：爽点4 众筹悬赏大盘 */}
          <div className="relative overflow-hidden rounded-[1.5rem] bg-white p-6 shadow-xl shadow-slate-200/50 ring-1 ring-slate-100">
            <div className="absolute right-0 top-0 -z-0 h-32 w-32 rounded-bl-full bg-indigo-50"></div>
            <div className="relative z-10 mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="text-indigo-500" size={24} />
                <h2 className="text-xl font-black text-slate-800">
                  全网求助悬赏池
                </h2>
              </div>
              <span className="text-sm font-bold text-slate-500">
                快速解决难题
              </span>
            </div>

            <div className="relative z-10 space-y-4">
              {bountyFeeds.map((feed) => (
                <div
                  key={feed.id}
                  className="group flex cursor-pointer flex-col justify-between gap-3 rounded-2xl border border-transparent p-3 transition-all hover:border-indigo-100 hover:bg-indigo-50/50 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-10 w-10 shrink-0 rounded-full ${feed.avatar} flex items-center justify-center border-2 border-white text-xs font-bold text-white shadow-sm`}
                    >
                      {feed.user.charAt(0)}
                    </div>
                    <div>
                      <div className="mb-0.5 text-[11px] text-slate-500">
                        {feed.user} 正在重金求助：
                      </div>
                      <h4 className="line-clamp-1 text-sm font-bold text-slate-800 transition-colors group-hover:text-indigo-700">
                        {feed.request}
                      </h4>
                    </div>
                  </div>
                  <div className="mt-2 flex shrink-0 items-center justify-between gap-1 border-t border-slate-100 pt-2 sm:mt-0 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                    <span className="text-base font-black text-amber-500">
                      {feed.bounty}
                    </span>
                    <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-400">
                      {feed.joined} 人跟投做大赏金
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() =>
                handleAuthCheck(
                  () => window.open("/bounty/create", "_blank"),
                  "登录即可发布悬赏拿资料",
                )
              }
              className="mt-4 w-full rounded-xl bg-indigo-50 py-3 text-sm font-bold text-indigo-600 transition-all hover:bg-indigo-600 hover:text-white"
            >
              发布我的求助
            </button>
          </div>
        </div>
      </div>

      {/* ================= 3. 核心功能 (文案升级版) ================= */}
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 md:px-6">
        <div className="mb-12 text-center">
          <h2 className="mb-2 text-3xl font-black text-slate-800">核心功能</h2>
          <p className="text-slate-600">为什么知阁会让你“上头”？</p>
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {featuresCore.map((item, idx) => (
            <div
              key={idx}
              className={`${item.gradient} group h-full cursor-pointer rounded-[1.5rem] border border-white/60 p-8 shadow-md transition-all duration-300 hover:-translate-y-2`}
            >
              <div
                className={`h-16 w-16 ${item.bg} mb-5 flex items-center justify-center rounded-xl`}
              >
                <item.icon size={32} className={item.color} strokeWidth={2} />
              </div>
              <h3 className="mb-3 text-xl font-bold text-slate-800">
                {item.title}
              </h3>
              <p className="mb-5 text-base leading-relaxed text-slate-600">
                {item.desc}
              </p>
              <div
                className={`flex items-center ${item.color} gap-2 text-sm font-bold transition-all group-hover:gap-3`}
              >
                <span>了解更多</span> <ChevronRight size={16} strokeWidth={3} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ================= 4. 精彩内容 (🔥 完全保留您的逻辑，只将标题改名) ================= */}
      <div className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-12 text-center">
            <h2 className="mb-2 text-3xl font-black text-slate-800">
              智能灵感文库 & 社区动态
            </h2>
            <p className="text-slate-600">探索热门内容，发现知识价值</p>
          </div>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* 热销文件 (完全采用您接口返回的 hotFiles 数据渲染) */}
            <div className="rounded-[1.5rem] border border-slate-100 bg-white p-6 shadow-md">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-red-100 p-2 text-red-500">
                  <Flame size={20} />
                </div>
                <h3 className="text-xl font-bold text-slate-800">热门文件</h3>
              </div>
              <div className="space-y-4">
                {/* 使用从后端获取的真实数据进行渲染 */}
                {hotFiles.length > 0 ? (
                  hotFiles.map((file, i) => {
                    const hoverBgClass = file.color.includes("red")
                      ? "hover:to-red-50"
                      : file.color.includes("blue")
                        ? "hover:to-blue-50"
                        : file.color.includes("green")
                          ? "hover:to-green-50"
                          : "hover:to-purple-50";
                    const textColorClass = file.color.includes("red")
                      ? "text-red-500"
                      : file.color.includes("blue")
                        ? "text-blue-500"
                        : file.color.includes("green")
                          ? "text-green-500"
                          : "text-purple-500";
                    return (
                      <div
                        key={file.id}
                        onClick={() =>
                          handleAuthCheck(() => {
                            router.push(`/market/${file.id}`);
                          })
                        }
                        className={`group flex cursor-pointer items-start gap-4 rounded-xl p-4 transition-all duration-300 hover:bg-gradient-to-r hover:from-white ${hoverBgClass}`}
                      >
                        <div
                          className={`w-6 text-center text-xl font-bold text-slate-300 transition-all duration-300 group-hover:font-black group-hover:${textColorClass}`}
                        >
                          {i + 1}
                        </div>
                        <div className="flex-1 transition-all duration-300 group-hover:translate-x-1">
                          <h4 className="text-sm font-bold text-slate-800 transition-colors group-hover:text-indigo-600">
                            {file.title}
                          </h4>
                          <div className="mb-2 flex items-center gap-3 text-xs text-slate-500">
                            {file.authorAvatar && (
                              <img
                                src={file.authorAvatar}
                                alt={file.author}
                                className="h-5 w-5 rounded-full object-cover"
                              />
                            )}
                            <span>{file.author}</span>
                            <span>{file.size}</span>
                            <span
                              className={`font-bold ${file.price > 0 ? "text-amber-500" : "text-emerald-500"} transition-transform group-hover:scale-105`}
                            >
                              {file.price > 0 ? `${file.price} 积分` : "免费"}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-xs">
                            <div className="flex items-center gap-1 text-blue-600 transition-colors group-hover:text-blue-700">
                              <Eye size={12} />
                              <span>{file.views}</span>
                            </div>
                            <div className="flex items-center gap-1 text-green-600 transition-colors group-hover:text-green-700">
                              <Download size={12} />
                              <span>{file.downloads}</span>
                            </div>
                            <div className="flex items-center gap-1 text-purple-600 transition-colors group-hover:text-purple-700">
                              <Wallet size={12} />
                              <span>{file.purchases}</span>
                            </div>
                          </div>
                        </div>
                        <div
                          className={`rounded-full px-2 py-0.5 text-xs font-bold ${file.color} transition-all duration-300 group-hover:scale-105 group-hover:shadow-md`}
                        >
                          {file.tag}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-8 text-center text-slate-500">
                    <p>暂无热门文件</p>
                  </div>
                )}
              </div>
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => router.push("/market")}
                  className="group flex items-center gap-1 text-xs font-bold text-blue-600 transition-colors hover:text-blue-700"
                >
                  <span>查看全部文库</span>{" "}
                  <ChevronRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </button>
              </div>
            </div>

            {/* 最新帖子 (完全采用您接口返回的 latestPosts 数据渲染) */}
            <div className="rounded-[1.5rem] border border-slate-100 bg-white p-6 shadow-md">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-purple-100 p-2 text-purple-500">
                  <Activity size={20} />
                </div>
                <h3 className="text-xl font-bold text-slate-800">最新帖子</h3>
              </div>
              <div className="space-y-4">
                {/* 使用从后端获取的真实数据进行渲染 */}
                {latestPosts.length > 0 ? (
                  latestPosts.map((post) => {
                    // 判断头像类型：如果是 Base64 图片则显示图片，否则显示背景色
                    const isBase64Avatar =
                      post.avatar && post.avatar.startsWith("data:");
                    const avatarColorClass =
                      post.avatar && !post.avatar.startsWith("data:")
                        ? post.avatar
                        : "bg-blue-500";

                    // 根据头像颜色设置悬浮颜色
                    const hoverBgClass =
                      avatarColorClass === "bg-blue-500"
                        ? "hover:bg-blue-100"
                        : avatarColorClass === "bg-purple-500"
                          ? "hover:bg-purple-100"
                          : avatarColorClass === "bg-green-500"
                            ? "hover:bg-green-100"
                            : "hover:bg-orange-100";
                    const titleHoverColor =
                      avatarColorClass === "bg-blue-500"
                        ? "group-hover:text-blue-600"
                        : avatarColorClass === "bg-purple-500"
                          ? "group-hover:text-purple-600"
                          : avatarColorClass === "bg-green-500"
                            ? "group-hover:text-green-600"
                            : "group-hover:text-orange-600";
                    return (
                      <div
                        key={post.id}
                        className={`group flex cursor-pointer items-start gap-4 rounded-xl p-4 transition-all duration-300 ${hoverBgClass}`}
                      >
                        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-bold transition-transform duration-300 group-hover:scale-110">
                          {isBase64Avatar ? (
                            <img
                              src={post.avatar}
                              alt="用户头像"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div
                              className={`h-full w-full ${avatarColorClass} flex items-center justify-center text-white`}
                            >
                              {post.letter}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1 transition-all duration-300 group-hover:translate-x-1">
                          <h4
                            className={`mb-1 text-sm font-bold text-slate-800 transition-colors ${titleHoverColor}`}
                          >
                            {post.title}
                          </h4>
                          <p className="mb-2 line-clamp-2 text-xs text-slate-500 transition-colors group-hover:text-slate-600">
                            {post.desc}
                          </p>
                          <div className="flex items-center gap-3 text-xs">
                            <span className="flex items-center gap-1 text-slate-500">
                              <span className="font-medium">{post.author}</span>
                            </span>
                            <span className="flex items-center gap-1 text-slate-500">
                              <Eye size={12} />
                              <span>{post.views}</span>
                            </span>
                            <span className="flex items-center gap-1 text-slate-500">
                              <ThumbsUp size={12} />
                              <span>{post.likes}</span>
                            </span>
                            <span className="flex items-center gap-1 text-slate-500">
                              <Book size={12} />
                              <span>{post.bookmarks}</span>
                            </span>
                            <span className="text-slate-400">{post.time}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-8 text-center text-slate-500">
                    <p>暂无最新帖子</p>
                  </div>
                )}
              </div>
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => router.push("/community")}
                  className="group flex items-center gap-1 text-xs font-bold text-purple-600 transition-colors hover:text-purple-700"
                >
                  <span>逛逛社区</span>{" "}
                  <ChevronRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= 🌟 插入模块 B：大牛坐诊台 (专家1V1高客单变现) ================= */}
      <div className="relative overflow-hidden bg-slate-900 py-20">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay"></div>
        <div className="absolute left-1/2 top-1/2 h-[800px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/20 blur-[150px]"></div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-12 flex flex-col items-center text-center">
            <span className="mb-3 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amber-400">
              Premium Service
            </span>
            <h2 className="text-3xl font-black tracking-tight text-white md:text-4xl">
              大牛坐诊台
            </h2>
            <p className="mt-4 max-w-2xl text-indigo-200">
              不仅仅是下载干瘪的模板。连线各行业认证资深大佬，为您提供
              <span className="mx-1 font-bold text-white">
                1V1 划线批注与修改建议
              </span>
              。
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {experts.map((exp) => (
              <div
                key={exp.id}
                className="group rounded-[2rem] border border-white/10 bg-white/10 p-6 backdrop-blur-xl transition-all hover:bg-white/20"
              >
                <div className="mb-6 flex items-start gap-4">
                  <div
                    className={`h-14 w-14 rounded-2xl ${exp.avatar} flex -rotate-6 transform items-center justify-center text-xl font-black text-white shadow-lg transition-transform group-hover:rotate-0`}
                  >
                    {exp.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="mb-1 flex items-center gap-1 text-lg font-bold text-white">
                      {exp.name}{" "}
                      <CheckCircle2 size={14} className="text-blue-400" />
                    </h4>
                    <span className="rounded bg-white/20 px-2 py-0.5 text-xs font-medium text-indigo-100">
                      {exp.label}
                    </span>
                  </div>
                </div>
                <div className="mb-6 rounded-xl border border-white/5 bg-slate-900/50 p-4">
                  <p className="mb-3 flex items-start gap-2 text-sm font-medium text-slate-300">
                    <Gavel
                      size={16}
                      className="mt-0.5 shrink-0 text-amber-400"
                    />
                    {exp.service}
                  </p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-indigo-300">{exp.stats}</span>
                    <div className="flex items-center text-lg font-bold text-amber-400">
                      {exp.price}{" "}
                      <span className="ml-1 text-[10px] font-normal text-slate-400">
                        / 次
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() =>
                    handleAuthCheck(() => toast.info("正在唤起支付收银台..."))
                  }
                  className="w-full rounded-xl bg-white py-3 text-sm font-black text-slate-900 shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-colors hover:bg-indigo-50"
                >
                  立即挂号提问
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ================= 5. 数据统计 & 平台特色 ================= */}
      <div className="bg-[#FAFAFA] py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-16 grid grid-cols-2 gap-8 text-center md:grid-cols-4">
            {stats.map((item, i) => (
              <div
                key={i}
                className="group flex cursor-default flex-col items-center"
              >
                <div
                  className={`h-20 w-20 ${item.bg} mb-5 flex items-center justify-center rounded-xl transition-all duration-300 group-hover:rotate-12 group-hover:scale-110`}
                >
                  <item.icon size={40} className={item.color} strokeWidth={2} />
                </div>
                <h3 className="mb-2 text-4xl font-bold text-slate-800 transition-all duration-300 group-hover:text-indigo-600">
                  {item.num}
                </h3>
                <p className="text-base font-bold text-slate-500">
                  {item.label}
                </p>
              </div>
            ))}
          </div>

          <div className="mb-12 text-center">
            <h2 className="mb-2 text-3xl font-black text-slate-800">
              平台特色
            </h2>
            <p className="text-slate-600">科技与社区的完美融合</p>
          </div>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {platformFeatures.map((item, i) => (
              <div
                key={i}
                className={`${item.bg} group h-full cursor-pointer rounded-[1.5rem] p-8 transition-all duration-300 hover:-translate-y-2`}
              >
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-xl bg-white shadow-sm">
                  <item.icon size={32} className={item.color} strokeWidth={2} />
                </div>
                <h3 className="mb-3 text-xl font-bold text-slate-800">
                  {item.title}
                </h3>
                <p className="text-base leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ================= 6. 用户评价 ================= */}
      <div className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-12 text-center">
            <h2 className="mb-2 text-3xl font-black text-slate-800">
              用户评价
            </h2>
            <p className="text-slate-600">来自真实用户的使用反馈</p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {userTestimonials.map((testimonial, i) => (
              <div
                key={testimonial.id}
                className={`${testimonial.bg} rounded-[1.5rem] p-8 transition-all duration-300 hover:-translate-y-2`}
              >
                <div className="mb-5 flex items-center gap-4">
                  <div
                    className={`h-12 w-12 rounded-full ${testimonial.avatar} flex items-center justify-center text-lg font-bold text-white`}
                  >
                    {testimonial.letter}
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-800">
                      {testimonial.name}
                    </h4>
                    <div className="mt-1 flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <span
                          key={j}
                          className={`text-sm ${j < testimonial.rating ? "text-yellow-500" : "text-slate-300"}`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-base leading-relaxed text-slate-600">
                  {testimonial.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ================= 9. 智能客服悬浮窗 ================= */}
      <SmartChatWidget
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        onOpen={() => setIsChatOpen(true)}
        settings={systemSettings}
      />

      {/* ================= 10. 登录/注册/完善信息 核心弹窗 ================= */}
      {isLoginOpen && (
        <div
          className="fixed inset-0 z-[100] flex animate-fade-in items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setIsLoginOpen(false)}
        >
          {/* 🔥 核心修复：添加 flex-col 和 max-h-[85vh] 来限制最大高度，并让内部区域滚动 */}
          <div
            className="relative flex max-h-[85vh] w-full max-w-[360px] animate-zoom-in flex-col overflow-hidden rounded-[1.5rem] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 绝对定位的顶部装饰条和关闭按钮 */}
            <div className="absolute left-0 top-0 z-10 h-1.5 w-full bg-gradient-to-r from-indigo-500 to-purple-500"></div>
            <button
              onClick={() => setIsLoginOpen(false)}
              className="absolute right-4 top-4 z-20 rounded-full bg-slate-50 p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-800"
            >
              <X size={16} />
            </button>

            {/* 🔥 内部滚动区域：完全隐藏原生滚动条，确保长表单不会被截断 */}
            <div className="flex-1 overflow-y-auto px-5 pb-5 pt-6 text-center [-ms-overflow-style:'none'] [scrollbar-width:'none'] [&::-webkit-scrollbar]:hidden">
              {authStep === "form" ? (
                <>
                  {/* ==== 以下为您原本 100% 原始的逻辑与文本内容 ==== */}
                  <h2 className="mb-0.5 mt-1 text-base font-black text-slate-800">
                    {loginMethod === "form"
                      ? authType === "login"
                        ? "欢迎回来"
                        : "加入知阁"
                      : `${loginMethod === "wechat" ? "微信" : "QQ"}扫码${authType === "register" ? "注册" : "登录"}`}
                  </h2>
                  <p className="mb-3 text-[10px] text-slate-500">
                    {loginMethod === "form"
                      ? authType === "login"
                        ? "继续您的知识学习之旅"
                        : "开启知识学习之旅"
                      : "请使用手机扫一扫"}
                  </p>

                  {loginMethod === "form" && (
                    <div className="animate-fade-in">
                      <div className="space-y-3 text-left">
                        {/* 用户名输入 */}
                        {authType === "register" && (
                          <div>
                            <div className="relative">
                              <User
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                size={14}
                              />
                              <input
                                type="text"
                                placeholder="用户名"
                                value={formData.username}
                                onChange={(e) =>
                                  handleInputChange("username", e.target.value)
                                }
                                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                              />
                            </div>
                            {formData.username &&
                              validation.username.message && (
                                <div className="mt-1 flex items-center justify-center gap-1 rounded bg-red-50 p-1 text-[10px] text-red-500">
                                  <AlertCircle size={10} />{" "}
                                  {validation.username.message}
                                </div>
                              )}
                          </div>
                        )}

                        {/* 账号输入（手机号/邮箱） */}
                        <div className="relative">
                          {authType === "register" ? (
                            <Phone
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                              size={14}
                            />
                          ) : (
                            <User
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                              size={14}
                            />
                          )}
                          <input
                            type="text"
                            name="account"
                            placeholder={
                              authType === "login"
                                ? "用户名 / 手机号 / 邮箱"
                                : "手机号 / 邮箱"
                            }
                            value={formData.account}
                            onChange={(e) =>
                              handleInputChange("account", e.target.value)
                            }
                            onBlur={async (e) => {
                              if (authType === "login") {
                                const account = e.target.value;
                                if (!account || account.trim() === "") {
                                  setShowPasswordResetTip(false);
                                  return;
                                }

                                try {
                                  const response = await fetch(
                                    "/api/auth/check-password-reset",
                                    {
                                      method: "POST",
                                      headers: {
                                        "Content-Type": "application/json",
                                      },
                                      body: JSON.stringify({ account }),
                                    },
                                  );
                                  const data = await response.json();
                                  setShowPasswordResetTip(
                                    data.success && data.passwordReset,
                                  );
                                } catch (error) {
                                  console.error("检查密码重置状态失败:", error);
                                  setShowPasswordResetTip(false);
                                }
                              }
                            }}
                            autoComplete="username"
                            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                          />

                          {showEmailSuggestions &&
                            emailSuggestions.length > 0 && (
                              <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
                                {emailSuggestions.map((suggestion, index) => (
                                  <div
                                    key={index}
                                    className="cursor-pointer px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                    onClick={() => {
                                      setFormData((prev) => ({
                                        ...prev,
                                        account: suggestion,
                                      }));
                                      handleInputChange("account", suggestion);
                                      setTimeout(() => {
                                        setShowEmailSuggestions(false);
                                        setEmailSuggestions([]);
                                      }, 0);
                                    }}
                                  >
                                    {suggestion}
                                  </div>
                                ))}
                              </div>
                            )}
                        </div>

                        {/* 密码重置提示 - 只在登录页面显示 */}
                        {showPasswordResetTip && (
                          <div className="mt-3 flex items-start gap-2 rounded-xl border-2 border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-4 shadow-sm">
                            <AlertCircle
                              size={20}
                              className="mt-0.5 shrink-0 text-amber-600"
                            />
                            <div className="flex-1 text-left">
                              <p className="mb-1 text-sm font-bold text-amber-800">
                                ⚠️ 您的密码已被管理员重置
                              </p>
                              <p className="text-xs text-amber-700">
                                请使用管理员提供的临时密码登录
                              </p>
                              <p className="mt-1 text-[11px] text-amber-600">
                                登录成功后请立即修改密码
                              </p>
                            </div>
                          </div>
                        )}

                        {/* 只在注册时显示验证消息，登录时不显示 */}
                        {authType === "register" &&
                          formData.account &&
                          validation.account.message && (
                            <div
                              className={`mt-1 flex items-center justify-center gap-1 rounded p-1 text-[10px] ${
                                validation.account.valid
                                  ? "bg-green-50 text-green-500"
                                  : "bg-red-50 text-red-500"
                              }`}
                            >
                              {validation.account.valid ? (
                                <CheckCircle2 size={10} />
                              ) : (
                                <AlertCircle size={10} />
                              )}{" "}
                              {validation.account.message}
                            </div>
                          )}

                        {/* 密码/验证码切换 - 只在登录页面显示 */}
                        {authType === "login" &&
                          /^\d{11}$/.test(formData.account) && (
                            <div className="mb-2 flex justify-end">
                              <button
                                onClick={() =>
                                  setLoginMode(
                                    loginMode === "password"
                                      ? "sms"
                                      : "password",
                                  )
                                }
                                className="text-xs font-medium text-indigo-600 transition-colors hover:text-indigo-700"
                              >
                                {loginMode === "password"
                                  ? "使用验证码登录"
                                  : "使用密码登录"}
                              </button>
                            </div>
                          )}

                        {/* 登录页面的验证码输入 - 只在输入手机号且选择验证码模式时显示 */}
                        {((authType === "login" &&
                          /^\d{11}$/.test(formData.account) &&
                          loginMode === "sms") ||
                          (authType === "register" &&
                            /^\d{11}$/.test(formData.account))) && (
                          <div className="relative">
                            <MessageSquare
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                              size={14}
                            />
                            <div className="flex gap-2">
                              <input
                                type="text"
                                placeholder="验证码"
                                value={
                                  authType === "login"
                                    ? smsCode
                                    : registerSmsCode
                                }
                                onChange={(e) =>
                                  authType === "login"
                                    ? setSmsCode(e.target.value)
                                    : setRegisterSmsCode(e.target.value)
                                }
                                className="h-10 flex-1 rounded-lg border border-slate-200 bg-slate-50 pl-8 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                              />
                              <button
                                onClick={() => handleSendSms()}
                                disabled={
                                  (authType === "login"
                                    ? countdown
                                    : registerCountdown) > 0
                                }
                                className="h-10 min-w-[80px] whitespace-nowrap rounded-lg bg-indigo-50 px-3 text-xs font-medium text-indigo-600 transition-all hover:bg-indigo-100 disabled:bg-slate-100 disabled:text-slate-400"
                              >
                                {(authType === "login"
                                  ? countdown
                                  : registerCountdown) > 0
                                  ? `${authType === "login" ? countdown : registerCountdown}s后重发`
                                  : "获取验证码"}
                              </button>
                            </div>
                          </div>
                        )}

                        {/* 密码输入 (非免密时显示) */}
                        {(authType === "register" ||
                          (authType === "login" &&
                            (!/^\d{11}$/.test(formData.account) ||
                              loginMode === "password"))) && (
                          <div className="relative">
                            <LockIcon
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                              size={14}
                            />
                            <input
                              type={showPassword ? "text" : "password"}
                              name="password"
                              placeholder="密码"
                              value={formData.password}
                              onChange={(e) =>
                                handleInputChange("password", e.target.value)
                              }
                              autoComplete="current-password"
                              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-12 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                              {showPassword ? (
                                <EyeOff size={18} />
                              ) : (
                                <Eye size={18} />
                              )}
                            </button>
                          </div>
                        )}

                        {/* 🌟 融合：记住我 & 忘记密码 (仅在登录模式+密码模式下显示) */}
                        {authType === "login" && loginMode === "password" && (
                          <div className="flex items-center justify-between px-1">
                            <div className="flex items-center gap-2">
                              <div
                                className={`flex h-4 w-4 cursor-pointer items-center justify-center rounded border transition-all ${
                                  formData.rememberMe
                                    ? "border-indigo-600 bg-indigo-600"
                                    : "border-slate-300 bg-white hover:border-indigo-400"
                                }`}
                                onClick={() =>
                                  handleInputChange(
                                    "rememberMe",
                                    !formData.rememberMe,
                                  )
                                }
                              >
                                {formData.rememberMe && (
                                  <Check
                                    size={12}
                                    className="text-white"
                                    strokeWidth={3}
                                  />
                                )}
                              </div>
                              <label
                                className="cursor-pointer text-xs font-medium text-slate-600"
                                onClick={() =>
                                  handleInputChange(
                                    "rememberMe",
                                    !formData.rememberMe,
                                  )
                                }
                              >
                                记住我
                              </label>
                            </div>
                            <Link
                              href={`/forgot-password/step1${formData.account ? `?username=${encodeURIComponent(formData.account)}` : ""}`}
                              className="text-xs font-bold text-indigo-600 transition-colors hover:text-indigo-800"
                            >
                              忘记密码？
                            </Link>
                          </div>
                        )}

                        {/* 原封不动的验证错误块 */}
                        {authType === "register" &&
                          formData.password &&
                          validation.password.message && (
                            <div className="ml-2 text-left text-xs text-red-500">
                              {validation.password.message}
                            </div>
                          )}
                        {authType === "register" && formData.password && (
                          <div
                            className={`ml-2 text-left text-xs ${
                              passwordStrength.strength === "weak"
                                ? "text-red-500"
                                : passwordStrength.strength === "medium"
                                  ? "text-yellow-500"
                                  : "text-green-500"
                            }`}
                          >
                            {passwordStrength.message}
                          </div>
                        )}

                        {/* 确认密码 */}
                        {authType === "register" &&
                          registerLoginMode === "password" && (
                            <div className="relative">
                              <LockIcon
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                size={14}
                              />
                              <input
                                type={showPassword ? "text" : "password"}
                                placeholder="确认密码"
                                value={formData.confirmPassword}
                                onChange={(e) =>
                                  handleInputChange(
                                    "confirmPassword",
                                    e.target.value,
                                  )
                                }
                                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                              />
                            </div>
                          )}

                        {authType === "register" &&
                          formData.confirmPassword &&
                          validation.confirmPassword.message && (
                            <div className="ml-2 text-left text-xs text-red-500">
                              {validation.confirmPassword.message}
                            </div>
                          )}

                        {/* 用户协议勾选框 */}
                        {authType === "register" && (
                          <div className="group flex items-start gap-2 px-1 py-1.5 text-left text-[10px] text-slate-600">
                            <div
                              className={`mt-0.5 flex h-4 w-4 flex-shrink-0 cursor-pointer items-center justify-center rounded border transition-all ${formData.agreement ? "border-indigo-600 bg-indigo-600" : "border-slate-300 bg-white group-hover:border-indigo-400"}`}
                              onClick={() =>
                                handleInputChange(
                                  "agreement",
                                  !formData.agreement,
                                )
                              }
                            >
                              {formData.agreement && (
                                <Check size={12} className="text-white" />
                              )}
                            </div>
                            <label className="cursor-pointer leading-none">
                              我已阅读并同意
                              <a
                                href="/agreement?type=terms"
                                className="mx-0.5 font-bold text-indigo-600 hover:underline"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                《用户服务协议》
                              </a>
                              和
                              <a
                                href="/agreement?type=privacy"
                                className="mx-0.5 font-bold text-indigo-600 hover:underline"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                《隐私政策》
                              </a>
                            </label>
                          </div>
                        )}

                        {/* 原封不动的提交报错块 */}
                        {error && (
                          <div className="flex items-center justify-center gap-1 rounded bg-red-50 p-1 text-[9px] text-red-500">
                            <AlertCircle size={9} /> {error}
                          </div>
                        )}

                        <button
                          onClick={handleAuthSubmit}
                          disabled={
                            isLoading ||
                            (authType === "login" &&
                              loginMode === "sms" &&
                              !smsCode)
                          }
                          className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-xs font-bold text-white shadow-lg shadow-indigo-500/30 transition-all hover:-translate-y-0.5 hover:from-indigo-700 hover:to-purple-700 hover:shadow-indigo-500/50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isLoading ? (
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                          ) : authType === "login" ? (
                            loginMode === "sms" ? (
                              "验证码登录"
                            ) : (
                              "立即登录"
                            )
                          ) : registerLoginMode === "sms" ? (
                            "验证码注册"
                          ) : (
                            "注册账号"
                          )}
                        </button>
                      </div>

                      <div className="my-4 flex items-center gap-3">
                        <div className="h-[1px] flex-1 bg-slate-100"></div>
                        <span className="text-[10px] font-bold text-slate-500">
                          {authType === "login" ? "快捷登录" : "快捷注册"}
                        </span>
                        <div className="h-[1px] flex-1 bg-slate-100"></div>
                      </div>

                      <div className="flex justify-center gap-5">
                        <button
                          onClick={() => setLoginMethod("wechat")}
                          className="group flex flex-col items-center gap-1"
                        >
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white p-[5px] transition-all group-hover:scale-110">
                            <img
                              src="/icons/wechat.png"
                              alt="WeChat"
                              className="h-full w-full rounded-md object-cover"
                            />
                          </div>
                          <span className="text-[10px] text-slate-500">
                            微信
                          </span>
                        </button>
                        <button
                          onClick={() => setLoginMethod("qq")}
                          className="group flex flex-col items-center gap-1"
                        >
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white p-[3px] transition-all group-hover:scale-110">
                            <img
                              src="/icons/qq.png"
                              alt="QQ"
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <span className="text-[10px] text-slate-500">QQ</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {(loginMethod === "wechat" || loginMethod === "qq") && (
                    <div className="animate-zoom-in py-2">
                      <div
                        onClick={() => handleSocialLogin(loginMethod)}
                        className="group relative mx-auto mb-4 flex h-36 w-36 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                      >
                        <QrCode
                          size={80}
                          className="text-slate-800 transition-opacity group-hover:opacity-10"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 text-xs font-bold text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                          点击模拟扫码成功
                        </div>
                      </div>
                      <button
                        onClick={() => setLoginMethod("form")}
                        className="text-xs font-bold text-indigo-600 hover:underline"
                      >
                        &larr; 返回账号密码
                        {authType === "login" ? "登录" : "注册"}
                      </button>
                    </div>
                  )}

                  {loginMethod === "form" && (
                    <div className="mt-4 flex justify-center gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-600">
                      {authType === "login" ? (
                        <>
                          还没有账号？{" "}
                          <span
                            onClick={() => {
                              setAuthType("register");
                              setError("");
                              setFormData((prev) => ({
                                ...prev,
                                username: prev.account,
                                account: "",
                              }));
                            }}
                            className="cursor-pointer font-bold text-indigo-600 hover:underline"
                          >
                            去注册
                          </span>
                        </>
                      ) : (
                        <>
                          已有账号？{" "}
                          <span
                            onClick={() => {
                              setAuthType("login");
                              setError("");
                            }}
                            className="cursor-pointer font-bold text-indigo-600 hover:underline"
                          >
                            去登录
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </>
              ) : (
                /* ================= 完善信息引导页 ================= */
                <div className="animate-fade-in py-1 text-left">
                  <div className="mb-5 text-center">
                    <div className="mx-auto mb-3 flex h-14 w-14 animate-bounce items-center justify-center rounded-full bg-green-100 text-green-500 shadow-lg">
                      <CheckCircle2 size={28} />
                    </div>
                    <h3 className="text-xl font-black text-slate-900">
                      注册成功！
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      完善个人资料，最高可获{" "}
                      <span className="font-bold text-orange-500">
                        100 积分
                      </span>
                    </p>
                  </div>

                  <div className="space-y-3 px-2">
                    <div>
                      <label className="mb-1 block text-[10px] font-bold text-slate-500">
                        您的职业 (奖励20积分)
                      </label>
                      <div className="relative">
                        <Briefcase
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                          size={14}
                        />
                        <select
                          value={onboardingData.job}
                          onChange={(e) =>
                            setOnboardingData({
                              ...onboardingData,
                              job: e.target.value,
                            })
                          }
                          className="h-9 w-full appearance-none rounded-lg border border-slate-200 bg-slate-50 pl-9 text-xs font-bold text-slate-800 outline-none transition-all focus:border-indigo-500"
                        >
                          <option value="">请选择职业...</option>
                          <option value="developer">程序员 / 开发者</option>
                          <option value="designer">设计师 / 美工</option>
                          <option value="product">产品经理 / 运营</option>
                          <option value="student">学生 / 研究生</option>
                          <option value="other">其他</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[10px] font-bold text-slate-500">
                        一句话介绍 (奖励30积分)
                      </label>
                      <textarea
                        value={onboardingData.bio}
                        onChange={(e) =>
                          setOnboardingData({
                            ...onboardingData,
                            bio: e.target.value,
                          })
                        }
                        placeholder="例如：专注Java后端的全栈开发者..."
                        className="h-16 w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800 outline-none transition-all focus:border-indigo-500"
                      />
                    </div>

                    <div className="flex items-center justify-between rounded-lg bg-orange-50 p-2">
                      <span className="text-[10px] font-bold text-orange-600">
                        当前预计奖励
                      </span>
                      <span className="flex items-center gap-1 text-sm font-black text-orange-600">
                        <Wallet size={14} /> +{calculateReward()}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 flex gap-3">
                    <button
                      onClick={handleCompleteProfile}
                      className="h-9 flex-1 rounded-lg border border-slate-200 text-xs font-bold text-slate-500 transition-all hover:bg-slate-50"
                    >
                      跳过
                    </button>
                    <button
                      onClick={handleCompleteProfile}
                      className="flex h-9 flex-[2] items-center justify-center gap-2 rounded-lg bg-indigo-600 text-xs font-bold text-white shadow-lg transition-all hover:bg-indigo-700"
                    >
                      领取奖励并登录 <ArrowUpRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= 11. 上传资源模态框 (使用 SmartUploader 组件) ================= */}
      {isUploadOpen && (
        <div
          className="fixed inset-0 z-[100] flex animate-fade-in items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setIsUploadOpen(false)}
        >
          <div
            className="relative flex max-h-[85vh] w-full max-w-[420px] animate-zoom-in flex-col overflow-hidden rounded-[1.5rem] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <SmartUploader
              onClose={() => setIsUploadOpen(false)}
              onSuccess={() => {
                toast.success("资源上传成功，已入库！");
                router.refresh();
              }}
            />
          </div>
        </div>
      )}

      {/* ================= 12. 发布需求悬赏模态框 - 与悬赏大厅同步设计 ================= */}
      {isRequestOpen && (
        <div
          className="fixed inset-0 z-[100] flex animate-fade-in items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => {
            setIsRequestOpen(false);
            setBountyForm({
              title: "",
              content: "",
              amount: 50,
              type: "help",
              tags: [],
              deadline: "7",
              urgency: "normal",
              contact: "",
              isPublic: true,
              attachmentRequired: false,
            });
          }}
        >
          <div
            className="relative flex max-h-[85vh] w-full max-w-[500px] animate-zoom-in flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 头部 - shrink-0 */}
            <div className="shrink-0 border-b border-slate-100 p-5">
              <button
                onClick={() => {
                  setIsRequestOpen(false);
                  setBountyForm({
                    title: "",
                    content: "",
                    amount: 50,
                    type: "help",
                    tags: [],
                    deadline: "7",
                    urgency: "normal",
                    contact: "",
                    isPublic: true,
                    attachmentRequired: false,
                  });
                }}
                className="absolute right-4 top-4 rounded-full bg-slate-50 p-1.5 text-slate-400 transition-colors hover:text-slate-600"
              >
                <X size={16} />
              </button>
              <div className="text-center">
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md">
                  <HelpCircle size={20} />
                </div>
                <h3 className="text-lg font-black text-slate-800">
                  全网求助悬赏
                </h3>
                <p className="text-[11px] text-slate-500">
                  重赏之下，必有大牛为你解答！
                </p>
              </div>
            </div>

            {/* 内容区 - flex-1 overflow-y-auto */}
            <div className="custom-scrollbar flex-1 overflow-y-auto p-5">
              <div className="space-y-4">
                {/* 类型选择 */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-700">
                    悬赏类型
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(typeConfig).map(([key, config]) => (
                      <button
                        key={key}
                        onClick={() =>
                          setBountyForm({ ...bountyForm, type: key })
                        }
                        className={`flex items-center gap-2 rounded-lg border p-2.5 text-left transition-all ${
                          bountyForm.type === key
                            ? "border-amber-500 bg-amber-50"
                            : "border-slate-200 hover:border-amber-300 hover:bg-amber-50/30"
                        }`}
                      >
                        <div
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-gradient-to-r ${config.color} text-white`}
                        >
                          <IconComponent
                            icon={config.icon}
                            className="h-3.5 w-3.5"
                          />
                        </div>
                        <div>
                          <div className="text-[11px] font-bold text-slate-700">
                            {config.label}
                          </div>
                          <div className="text-[9px] text-slate-400">
                            {config.desc.slice(0, 6)}...
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 标题 */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-700">
                    需求一句话标题<span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={bountyForm.title}
                    onChange={(e) => {
                      setBountyForm({ ...bountyForm, title: e.target.value });
                      if (e.target.value.trim().length >= 5) {
                        setBountyValidation({
                          ...bountyValidation,
                          title: { valid: true, message: "" },
                        });
                      }
                    }}
                    placeholder="例：求一份2026年XX行业尽调报告..."
                    className={`h-9 w-full rounded-lg border px-3 text-xs font-medium outline-none transition-all focus:ring-2 focus:ring-amber-100 ${
                      bountyValidation.title.valid
                        ? "border-slate-200 bg-slate-50 focus:border-amber-500 focus:bg-white"
                        : "border-red-300 bg-red-50 focus:border-red-500"
                    }`}
                  />
                  {!bountyValidation.title.valid && (
                    <p className="text-[10px] text-red-500">
                      {bountyValidation.title.message}
                    </p>
                  )}
                </div>

                {/* 详细描述 */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-700">
                    详细描述补充
                  </label>
                  <textarea
                    value={bountyForm.content}
                    onChange={(e) =>
                      setBountyForm({ ...bountyForm, content: e.target.value })
                    }
                    placeholder="请详细描述您需要的资料格式、特定年份或解答要求..."
                    rows={3}
                    className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs font-medium outline-none transition-all focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-100"
                  />
                </div>

                {/* 标签选择 */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-700">
                    添加标签（最多5个）
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {suggestedTags.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        className={`rounded-full px-2.5 py-1 text-[10px] font-medium transition-all ${
                          bountyForm.tags.includes(tag)
                            ? "bg-amber-500 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-amber-100 hover:text-amber-600"
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                  {bountyForm.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {bountyForm.tags.map((tag) => (
                        <span
                          key={tag}
                          className="flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700"
                        >
                          {tag}
                          <button
                            onClick={() => toggleTag(tag)}
                            className="hover:text-amber-900"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* 紧急程度 */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-700">
                    紧急程度
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: "low", label: "不急", icon: "😊" },
                      { value: "normal", label: "正常", icon: "🙂" },
                      { value: "urgent", label: "加急", icon: "🔥" },
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() =>
                          setBountyForm({
                            ...bountyForm,
                            urgency: option.value,
                          })
                        }
                        className={`flex flex-col items-center gap-1 rounded-lg border p-2 transition-all ${
                          bountyForm.urgency === option.value
                            ? "border-amber-500 bg-amber-50"
                            : "border-slate-200 hover:border-amber-300 hover:bg-amber-50/30"
                        }`}
                      >
                        <span className="text-lg">{option.icon}</span>
                        <span className="text-[9px] font-bold">
                          {option.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 联系方式 */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-700">
                    联系方式（可选）
                  </label>
                  <input
                    type="text"
                    value={bountyForm.contact}
                    onChange={(e) =>
                      setBountyForm({ ...bountyForm, contact: e.target.value })
                    }
                    placeholder="微信/邮箱/电话等"
                    className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-[10px] font-medium outline-none transition-all focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-100"
                  />
                  <p className="text-[9px] text-slate-400">
                    仅接受者可见，方便后续沟通
                  </p>
                </div>

                {/* 附加选项 */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <label className="text-[11px] font-bold text-slate-700">
                    附加选项
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={bountyForm.isPublic}
                        onChange={(e) =>
                          setBountyForm({
                            ...bountyForm,
                            isPublic: e.target.checked,
                          })
                        }
                        className="h-3.5 w-3.5 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                      />
                      <span className="text-[10px] text-slate-600">
                        公开悬赏（所有人可见）
                      </span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={bountyForm.attachmentRequired}
                        onChange={(e) =>
                          setBountyForm({
                            ...bountyForm,
                            attachmentRequired: e.target.checked,
                          })
                        }
                        className="h-3.5 w-3.5 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                      />
                      <span className="text-[10px] text-slate-600">
                        需要提供文件/资料
                      </span>
                    </label>
                  </div>
                </div>

                {/* 截止时间 */}
                <div className="space-y-2">
                  <label className="flex items-center gap-1 text-[11px] font-bold text-slate-700">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    悬赏有效期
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
                        onClick={() =>
                          setBountyForm({
                            ...bountyForm,
                            deadline: option.value,
                          })
                        }
                        className={`rounded-lg py-1.5 text-[10px] font-bold transition-all ${
                          bountyForm.deadline === option.value
                            ? "bg-amber-500 text-white shadow-sm"
                            : "border border-slate-200 bg-white text-slate-600 hover:border-amber-300"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-[9px] text-slate-400">
                    超过有效期后悬赏将自动关闭，积分将退还给您
                  </p>
                </div>

                {/* 赏金设置 */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <label className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                    <span>诚意悬赏（知阁积分）</span>
                    <span className="text-[10px] font-normal text-slate-400">
                      可用余额: {userPoints}
                    </span>
                  </label>

                  {/* 快捷选择 */}
                  <div className="grid grid-cols-5 gap-2">
                    {[0, 10, 50, 100, 200].map((amount) => (
                      <button
                        key={amount}
                        onClick={() => setBountyForm({ ...bountyForm, amount })}
                        className={`rounded-lg py-2 text-[10px] font-bold transition-all ${
                          bountyForm.amount === amount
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

                  {/* 自定义输入 */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500">
                      或自定义：
                    </span>
                    <div className="relative flex-1">
                      <input
                        type="number"
                        value={bountyForm.amount || ""}
                        onChange={(e) =>
                          setBountyForm({
                            ...bountyForm,
                            amount: Number(e.target.value || 0),
                          })
                        }
                        min={0}
                        placeholder="输入积分数量"
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-medium outline-none transition-all focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-100"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
                        积分
                      </span>
                    </div>
                  </div>

                  {/* 积分不足提示 */}
                  {bountyForm.amount > userPoints && (
                    <div className="flex items-center gap-1.5 rounded-md bg-red-50 px-2 py-1.5 text-[10px] text-red-600">
                      <AlertCircle className="h-3.5 w-3.5" />
                      积分不足，
                      <button
                        onClick={() => router.push("/dashboard/wallet")}
                        className="font-bold underline"
                      >
                        去充值
                      </button>
                    </div>
                  )}
                </div>

                {/* 悬赏小贴士 */}
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="mb-1 flex items-center gap-1 text-[10px] font-bold text-slate-600">
                    <Sparkles className="h-3 w-3 text-amber-500" />
                    悬赏小贴士
                  </p>
                  <ul className="ml-4 list-disc space-y-0.5 text-[9px] text-slate-500">
                    <li>设置合理赏金能更快获得优质回答</li>
                    <li>赏金将在采纳答案后自动发放</li>
                    <li>超期无人回答，赏金自动退回</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* 底部按钮区 - shrink-0 */}
            <div className="shrink-0 border-t border-slate-100 p-5">
              <button
                onClick={handleRealBountySubmit}
                disabled={
                  isSubmitting ||
                  bountyForm.amount > userPoints ||
                  !bountyForm.title.trim()
                }
                className="flex h-10 w-full items-center justify-center rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-xs font-black text-white shadow-lg shadow-orange-500/20 transition-all hover:scale-[1.02] hover:shadow-orange-500/40 disabled:scale-100 disabled:opacity-70"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <span className="flex items-center gap-1.5">
                    <Crown className="h-4 w-4" />
                    {bountyForm.amount > 0
                      ? `立即发布悬赏帖 · ${bountyForm.amount}积分`
                      : "立即发布悬赏帖"}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Loading...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
