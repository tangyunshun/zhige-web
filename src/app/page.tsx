"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

import {
  Search,
  ChevronRight,
  Sparkles,
  Users,
  Layers,
  X,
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
  Lock as LockIcon, // ✅ 仅修改此处别名防崩溃，其余原封不动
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
} from "lucide-react";
import { toast } from "sonner";
// 引入后端逻辑
import { registerAction, loginAction, logoutAction } from "@/actions/auth";
// 引入后端数据获取函数
import { getHomeData } from "@/actions/fetch";
// 引入个人资料获取函数
import { getUserProfile } from "@/actions/profile";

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
  role: "user" | "creator" | "admin" | "super_admin";
  token: string;
  id: string;
  avatarColor?: string;
  job?: string;
  bio?: string;
  avatar?: string;
  nickname?: string;
  level?: number;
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

export default function Home() {
  const router = useRouter();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  // --- 弹窗状态管理 ---
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isRequestOpen, setIsRequestOpen] = useState(false);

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
  const [uploadProgress, setUploadProgress] = useState(0);

  // --- 首页数据状态 ---
  const [hotFiles, setHotFiles] = useState<any[]>([]);
  const [latestPosts, setLatestPosts] = useState<any[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);

  // --- 其他页面数据状态 ---
  const [featuresCore, setFeaturesCore] = useState([
    {
      icon: Layers,
      title: "文件管理",
      desc: "支持多种格式文件的上传、存储和管理，让你的文件井井有条",
      color: "text-blue-600",
      bg: "bg-blue-100",
      gradient: "bg-[#E1F5FE]",
    },
    {
      icon: Wallet,
      title: "知识分享",
      desc: "将你的知识和经验分享给更多人，帮助他人的同时获得收益",
      color: "text-green-600",
      bg: "bg-green-100",
      gradient: "bg-[#E8F5E8]",
    },
    {
      icon: Users,
      title: "社区互动",
      desc: "加入志同道合的社区，与他人交流学习，共同成长",
      color: "text-purple-600",
      bg: "bg-purple-100",
      gradient: "bg-[#F3E5F5]",
    },
  ]);

  const [platformFeatures, setPlatformFeatures] = useState([
    {
      icon: Zap,
      title: "简单高效",
      desc: "直观的界面设计，让管理变得轻松简单",
      color: "text-blue-600",
      bg: "bg-[#E1F5FE]",
    },
    {
      icon: Shield,
      title: "版权保护",
      desc: "区块链存证，全网监测侵权行为",
      color: "text-green-600",
      bg: "bg-[#E8F5E8]",
    },
    {
      icon: Database,
      title: "无限空间",
      desc: "会员专享无限存储，大文件秒传",
      color: "text-purple-600",
      bg: "bg-[#F3E5F5]",
    },
    {
      icon: Globe,
      title: "全网分发",
      desc: "一键同步到多个平台，最大化影响力",
      color: "text-orange-600",
      bg: "bg-[#FFF3E0]",
    },
  ]);

  const [stats, setStats] = useState([
    {
      icon: Database,
      num: "10GB+",
      label: "存储空间",
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      icon: FileText,
      num: "多种",
      label: "格式支持",
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      icon: Shield,
      num: "安全",
      label: "版权保护",
      color: "text-purple-600",
      bg: "bg-purple-100",
    },
    {
      icon: Zap,
      num: "高效",
      label: "极速处理",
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
        "平台使用起来非常方便，上传文件速度快，收益也很可观，是一个非常好的知识变现平台。",
      bg: "bg-[#E1F5FE]",
    },
    {
      id: 2,
      name: "李女士",
      avatar: "bg-purple-500",
      letter: "李",
      rating: 5,
      content:
        "在这里不仅可以分享知识，还能认识很多志同道合的朋友，社区氛围非常好。",
      bg: "bg-[#F3E5F5]",
    },
    {
      id: 3,
      name: "王先生",
      avatar: "bg-green-500",
      letter: "王",
      rating: 4,
      content:
        "版权保护功能很实用，让我不用担心自己的原创内容被侵权，非常安心。",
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

  // --- 系统设置 ---
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    workingHours: { start: "9:00", end: "21:00" },
    site_name: "知阁 ZhiGe",
    contact_phone: "029-123456",
    contact_email: "yunshun@zhige.com",
  });

  // --- 🆕 完善信息 (Gamification) 状态 ---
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
    "AI 学习入门基础",
    "Python 自动化办公脚本",
    "咖啡店创业计划书",
    "大厂面试题库 Java版",
  ];

  // --- 已移除所有硬编码数据，现在使用状态变量和数据库查询 ---

  // --- 初始化: 检查 Session ---
  useEffect(() => {
    const storedUser = localStorage.getItem("zhige_user");
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);

        // 同步用户头像数据
        const syncUserAvatar = async () => {
          try {
            const profileRes = await getUserProfile();
            if (
              profileRes.success &&
              profileRes.data &&
              profileRes.data.avatar
            ) {
              // 更新用户对象，添加头像数据
              const updatedUser = {
                ...userData,
                avatar: profileRes.data.avatar,
              };
              setUser(updatedUser);
              localStorage.setItem("zhige_user", JSON.stringify(updatedUser));
            }
          } catch (error) {
            console.error("同步用户头像失败:", error);
          }
        };

        syncUserAvatar();
      } catch (e) {
        console.error("解析用户数据失败:", e);
        localStorage.removeItem("zhige_user");
      }
    }
  }, []);

  // --- 初始化: 获取首页数据 ---
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setIsDataLoading(true);
        setDataError(null);

        console.log("=== 开始获取首页数据 ===");

        // 调用后端 API 获取真实数据
        const result = await getHomeData();

        if (result.success && result.data) {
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
            console.log("状态更新完成，使用后端数据");
          }, 100);
        } else {
          console.error("后端返回失败:", result);
          setDataError("获取数据失败，显示空数据");
          setHotFiles([]);
          setLatestPosts([]);
          console.log("使用空数据初始化首页内容 (后端返回失败)");
        }
      } catch (error) {
        console.error("获取首页数据失败:", error);
        setDataError("获取数据失败，显示空数据");
        setHotFiles([]);
        setLatestPosts([]);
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
        description: "登录后即可使用该功能，畅享更多权益",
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
      if (value.length < 3) {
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
        setValidation((prev) => ({
          ...prev,
          account: { valid: true, message: "手机号格式正确" },
        }));
      } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        setValidation((prev) => ({
          ...prev,
          account: { valid: true, message: "邮箱格式正确" },
        }));
      } else if (value.includes("@")) {
        // 如果包含@符号，认为用户正在输入邮箱
        setValidation((prev) => ({
          ...prev,
          account: { valid: false, message: "请输入完整的邮箱地址" },
        }));
      } else if (authType === "login") {
        // 登录页面支持用户名输入，3-20个字符，支持字母、数字、下划线
        if (value.length < 3) {
          setValidation((prev) => ({
            ...prev,
            account: { valid: false, message: "用户名至少3个字符" },
          }));
        } else if (value.length > 20) {
          setValidation((prev) => ({
            ...prev,
            account: { valid: false, message: "用户名最多20个字符" },
          }));
        } else if (!/^[a-zA-Z0-9_]+$/.test(value)) {
          setValidation((prev) => ({
            ...prev,
            account: {
              valid: false,
              message: "用户名只能包含字母、数字和下划线",
            },
          }));
        } else {
          setValidation((prev) => ({
            ...prev,
            account: { valid: true, message: "用户名格式正确" },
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
    if (!formData.account || !/^\d{11}$/.test(formData.account)) {
      return setError("请输入有效的手机号");
    }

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

    // 模拟发送验证码
    toast.info("验证码已发送，测试验证码：123456");
  };

  const handleAuthSubmit = async () => {
    setError("");

    if (authType === "login" && !formData.account)
      return setError("请输入账号");

    // 登录验证
    if (authType === "login") {
      // 验证码登录验证
      if (loginMode === "sms" && /^\d{11}$/.test(formData.account)) {
        if (!smsCode) return setError("请输入验证码");
        if (smsCode.length !== 6) return setError("验证码格式错误");
      } else {
        // 密码登录验证
        if (!formData.password) return setError("请输入密码");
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
        authFormData.append("username", formData.account);
      }

      // 验证码登录或密码登录
      if (authType === "login") {
        if (loginMode === "sms" && /^\d{11}$/.test(formData.account)) {
          authFormData.append("smsCode", smsCode);
          authFormData.append("loginMode", "sms");
        } else {
          authFormData.append("password", formData.password);
          authFormData.append("loginMode", "password");
        }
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
        result = await loginAction(authFormData);
      } else {
        result = await registerAction(authFormData);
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
            localStorage.setItem("zhige_user", JSON.stringify(userData));
            localStorage.setItem("zhige_token", result.user.id);
            setUser(userData);
            setIsLoginOpen(false);
            toast.success(result.message);
            router.refresh();
          }
        }
      } else {
        setError(result.message);
      }
    } catch (error) {
      setIsLoading(false);
      console.error("认证失败:", error);
      setError("系统繁忙，请稍后再试");
    }
  };

  // --- 2. 完善信息/跳过逻辑 (跳转登录) ---
  const handleCompleteProfile = async () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setAuthStep("form");
      setAuthType("login");
      setFormData((prev) => ({ ...prev, account: prev.username }));
      toast.info("账号已就绪，请直接登录", { duration: 4000 });
    }, 500);
  };

  const handleLogout = async () => {
    await logoutAction();
    localStorage.removeItem("zhige_user");
    localStorage.removeItem("zhige_token");
    setUser(null);
    toast.info("已退出登录");
    router.refresh();
  };

  // --- 模拟操作逻辑 ---
  const handleMockUpload = () => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      setUploadProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setUploadProgress(0);
          setIsUploadOpen(false);
          toast.success("上传成功！");
        }, 500);
      }
    }, 300);
  };

  const handleRequestSubmit = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsRequestOpen(false);
      toast.success("需求发布成功！");
    }, 800);
  };

  // --- 特效 Hook ---
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
    setFormData((prev) => ({ ...prev, password: "", confirmPassword: "" }));
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#FAFAFA] font-sans selection:bg-indigo-500 selection:text-white">
      {/* ================= 1. 导航栏 (🚑 修复版：路由分流) ================= */}
      {/* ================= 1. 导航栏 (🚑 动态自适应智能版) ================= */}
      <nav
        className={`fixed top-0 z-50 w-full transition-all duration-300 ${scrolled ? "border-b border-slate-100 bg-white/90 shadow-sm backdrop-blur-md" : "bg-transparent"}`}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-10">
            {/* Logo */}
            <div className="flex cursor-pointer items-center gap-2 text-2xl font-black tracking-tight">
              <img
                src="icons/zhige.png"
                alt="知阁 Logo"
                className="h-8 w-8 rounded-lg bg-white object-cover shadow-md"
              />
              <span
                className={`font-bold transition-colors ${scrolled ? "text-slate-800" : "text-white"}`}
              >
                知阁 ZhiGe
              </span>
            </div>

            {/* 智能菜单 */}
            <div className="hidden items-center gap-8 text-[15px] md:flex">
              {[
                { name: "首页", path: "/" },
                { name: "数据仪表", path: "/data-board" },
                { name: "文件市场", path: "/market" },
                { name: "社区互动", path: "/community" },
                { name: "版块广场", path: "/forums" },
                { name: "充值中心", path: "/recharge" },
              ].map((item) => {
                const isActive =
                  pathname === item.path ||
                  (item.path !== "/" && pathname.startsWith(item.path));

                // 动态计算颜色：如果在首页顶部(未滚动)用白色，如果滚动了(或在其他页)用主题色
                const activeColor = scrolled
                  ? "text-indigo-600"
                  : "text-white font-black";
                const inactiveColor = scrolled
                  ? "text-slate-500 hover:text-indigo-600"
                  : "text-white/80 hover:text-white";
                const indicatorColor = scrolled
                  ? "bg-indigo-600 shadow-[0_2px_4px_rgba(79,70,229,0.3)]"
                  : "bg-white shadow-[0_2px_4px_rgba(255,255,255,0.3)]";

                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`relative py-2 font-bold transition-colors ${isActive ? activeColor : inactiveColor}`}
                  >
                    {item.name}
                    {isActive && (
                      <span
                        className={`absolute -bottom-1 left-1/2 h-1 w-4 -translate-x-1/2 rounded-full transition-colors ${indicatorColor}`}
                      ></span>
                    )}
                  </Link>
                );
              })}
              <Link
                href="/vip"
                className={`flex items-center gap-1 py-2 font-bold transition-colors ${scrolled ? "text-amber-500 hover:text-amber-400" : "text-yellow-400 hover:text-yellow-300"}`}
              >
                <Sparkles size={14} /> 会员
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* 功能按钮 */}
            <button
              onClick={() =>
                handleAuthCheck(
                  () => setIsRequestOpen(true),
                  "登录后才能发布需求",
                )
              }
              className={`hidden items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold transition-all md:flex ${scrolled ? "border-orange-200 text-orange-600 hover:bg-orange-50" : "border-white/30 text-white hover:bg-white/10"}`}
            >
              <FileQuestion size={14} /> 发布需求
            </button>
            <button
              onClick={() =>
                handleAuthCheck(
                  () => setIsUploadOpen(true),
                  "登录后才能上传资源",
                )
              }
              className={`flex h-9 items-center gap-2 rounded-full px-5 text-xs font-bold shadow-md transition-all hover:scale-105 active:scale-95 ${scrolled ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-white text-indigo-600 hover:bg-indigo-50"}`}
            >
              <UploadCloud size={14} /> 上传投稿
            </button>

            {user ? (
              <div className="ml-2 flex animate-fade-in items-center gap-4">
                {(user.role === "admin" ||
                  user.role === "creator" ||
                  user.role === "super_admin") && (
                  <button
                    onClick={() => router.push("/dashboard")}
                    className={`flex items-center gap-1 text-xs font-bold transition-colors ${scrolled ? "text-slate-600 hover:text-indigo-600" : "text-white hover:text-indigo-200"}`}
                  >
                    <LayoutDashboard size={14} />
                    {user.role === "admin" || user.role === "super_admin"
                      ? "管理后台"
                      : "创作中心"}
                  </button>
                )}

                {/* 用户下拉菜单 */}
                <div className="group relative py-2">
                  <div className="flex cursor-pointer items-center gap-2">
                    {user.avatar ? (
                      <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-white shadow-sm">
                        <img
                          src={user.avatar}
                          alt="用户头像"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div
                        className={`h-9 w-9 ${user.avatarColor || "bg-blue-600"} flex items-center justify-center rounded-full border-2 border-white text-xs font-bold text-white shadow-sm`}
                      >
                        {(user.nickname || user.username).charAt(0)}
                      </div>
                    )}
                  </div>

                  <div className="absolute right-0 top-full z-50 hidden w-40 animate-fade-in pt-1 group-hover:block">
                    <div className="rounded-xl border border-slate-100 bg-white p-1 shadow-xl">
                      <div className="mb-1 flex items-center gap-1 truncate border-b border-slate-50 px-3 py-2 text-xs text-slate-400">
                        {user.nickname || user.username}
                        {(user.role === "admin" ||
                          user.role === "super_admin") && (
                          <span className="font-bold text-amber-500">👑</span>
                        )}
                      </div>

                      <button
                        onClick={() => router.push("/demo/assets")}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        <Package size={14} className="text-indigo-500" />{" "}
                        我的资产
                      </button>

                      <button
                        onClick={() => router.push("/dashboard/settings")}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        <Settings size={14} className="text-slate-400" />{" "}
                        个人设置
                      </button>

                      <div className="my-1 h-px bg-slate-100"></div>

                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-bold text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                      >
                        <LogOut size={14} /> 退出登录
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => openAuth("login")}
                className={`ml-2 text-sm font-bold transition-colors ${scrolled ? "text-slate-600 hover:text-indigo-600" : "text-white/90 hover:text-white"}`}
              >
                登录
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* ================= 2. Hero 区域 ================= */}
      <div className="relative overflow-hidden pb-24 pt-36">
        <div className="absolute inset-0 z-0 bg-gradient-to-r from-[#4e54c8] via-[#8f94fb] to-[#c471ed]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
        <div className="absolute right-20 top-20 h-72 w-72 animate-pulse rounded-full bg-white/20 blur-[80px]"></div>
        <div className="absolute bottom-10 left-10 h-52 w-52 animate-bounce rounded-full bg-pink-400/20 blur-[60px] duration-[3000ms]"></div>

        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center text-white">
          <div className="mb-6 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold backdrop-blur-md transition-all hover:bg-white/20">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.8)]"></span>
            <span>V2.0 焕新上线：更懂你的知识变现</span>
            <ChevronRight size={14} />
          </div>
          <h1 className="mb-6 text-4xl font-black leading-tight tracking-tight drop-shadow-lg md:text-5xl">
            知识在这里流动，价值在这里体现
          </h1>
          <p className="mx-auto mb-12 max-w-xl text-xl font-medium leading-relaxed text-indigo-50 drop-shadow-md">
            上传文档 · 设定价格 · 坐享收益
            <br />
            <span className="text-sm font-normal opacity-80">
              国内首选的个人知识资产管理与变现平台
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
              <button className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#6366F1] px-8 font-bold text-white shadow-md transition-all hover:bg-[#4F46E5]">
                开始搜索
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ================= 3. 核心功能 ================= */}
      <div className="mx-auto max-w-7xl px-4 py-20 md:px-6">
        <div className="mb-12 text-center">
          <h2 className="mb-2 text-3xl font-black text-slate-800">核心功能</h2>
          <p className="text-slate-600">提供全方位的知识管理与变现服务</p>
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

      {/* ================= 4. 精彩内容 (🔥 恢复了所有标签和视觉细节) ================= */}
      <div className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-12 text-center">
            <h2 className="mb-2 text-3xl font-black text-slate-800">
              精彩内容
            </h2>
            <p className="text-slate-600">探索热门内容，发现知识价值</p>
          </div>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* 热销文件 */}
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
                            <span>{file.author}</span>
                            <span>{file.size}</span>
                            <span
                              className={`font-bold ${file.price > 0 ? "text-red-500" : "text-green-500"} transition-transform group-hover:scale-105`}
                            >
                              {file.price > 0 ? `¥${file.price}` : "免费"}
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
                <button className="group flex items-center gap-1 text-xs font-bold text-blue-600 transition-colors hover:text-blue-700">
                  <span>查看全部</span>{" "}
                  <ChevronRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </button>
              </div>
            </div>

            {/* 最新帖子 */}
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
                <button className="group flex items-center gap-1 text-xs font-bold text-purple-600 transition-colors hover:text-purple-700">
                  <span>查看全部</span>{" "}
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
            <p className="text-slate-600">为什么选择我们？</p>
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

      {/* ================= 8. 页脚 ================= */}
      <footer className="border-t border-slate-100 bg-[#E0F2FE] py-12 text-slate-800">
        <div className="mx-auto mb-8 max-w-7xl px-6">
          <div className="grid grid-cols-1 gap-16 md:grid-cols-2">
            <div>
              <h3 className="mb-6 text-lg font-bold text-slate-800">
                有疑问？联系我们
              </h3>
              <p className="mb-6 text-sm text-slate-500">
                如果您有任何问题或建议，欢迎通过以下方式与我们联系。我们会在24小时内回复您。
              </p>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Phone size={16} className="text-blue-400" />
                  <span className="text-sm text-slate-600">
                    客服热线 029-123-456
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail size={16} className="text-blue-400" />
                  <span className="text-sm text-slate-600">
                    电子邮箱 yunshun@zhige.com
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock size={16} className="text-blue-400" />
                  <span className="text-sm text-slate-600">
                    工作时间 周一至周五 9:00-21:00
                  </span>
                </div>
                <button
                  onClick={() =>
                    handleAuthCheck(
                      () => setIsChatOpen(true),
                      "登录后才能在线留言",
                    )
                  }
                  className="flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-bold text-white transition-all hover:bg-blue-500"
                >
                  <MessageCircle size={14} /> 在线留言
                </button>
              </div>
            </div>
            <div>
              <h3 className="mb-6 text-lg font-bold text-slate-800">
                关注我们
              </h3>
              <div className="grid grid-cols-3 gap-4">
                {["微信公众号", "微信小程序", "新浪微博"].map((txt) => (
                  <div key={txt} className="text-center">
                    <div className="mb-2 flex items-center justify-center rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                      <QrCode size={120} className="text-slate-900" />
                    </div>
                    <p className="text-xs font-medium text-slate-700">{txt}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="mx-auto max-w-7xl border-t border-slate-200 px-6 pt-8">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-8 text-sm">
              <div className="text-slate-500">
                © 2024 知阁 ZhiGe rights reserved. 陕ICP备XXXXXXXX号-1
              </div>
              <div className="flex gap-8">
                <a
                  href="#"
                  className="text-xs text-slate-500 transition-colors hover:text-blue-600"
                >
                  服务条款
                </a>
                <a
                  href="#"
                  className="text-xs text-slate-500 transition-colors hover:text-blue-600"
                >
                  隐私政策
                </a>
                <a
                  href="#"
                  className="text-xs text-slate-500 transition-colors hover:text-blue-600"
                >
                  帮助中心
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>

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
                      <div className="space-y-1.5 text-left">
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
                            placeholder={
                              authType === "login"
                                ? "用户名 / 手机号 / 邮箱"
                                : "手机号 / 邮箱"
                            }
                            value={formData.account}
                            onChange={(e) =>
                              handleInputChange("account", e.target.value)
                            }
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
                        {formData.account && validation.account.message && (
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

                        {/* 密码输入 - 登录页面只在非手机号或密码模式下显示 */}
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
                              placeholder="密码"
                              value={formData.password}
                              onChange={(e) =>
                                handleInputChange("password", e.target.value)
                              }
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
                                href="#"
                                className="mx-0.5 font-bold text-indigo-600 hover:underline"
                              >
                                《用户服务协议》
                              </a>
                              和
                              <a
                                href="#"
                                className="mx-0.5 font-bold text-indigo-600 hover:underline"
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
                              formData.account &&
                              !validation.account.valid) ||
                            (authType === "login" &&
                              loginMode === "sms" &&
                              /^\d{11}$/.test(formData.account) &&
                              !smsCode)
                          }
                          className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-xs font-bold text-white shadow-lg shadow-indigo-500/30 transition-all hover:-translate-y-0.5 hover:from-indigo-700 hover:to-purple-700 hover:shadow-indigo-500/50"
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
                      <div className="group relative mx-auto mb-4 flex h-36 w-36 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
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
                  {(loginMethod === "wechat" || loginMethod === "qq") && (
                    <div className="mt-3 flex justify-center gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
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
                      onClick={() => {
                        toast("已跳过完善，您可在【个人中心】随时补充", {
                          description: "基础注册奖励 20 积分已到账",
                        });
                        handleCompleteProfile();
                      }}
                      className="h-9 flex-1 rounded-lg border border-slate-200 text-xs font-bold text-slate-500 transition-all hover:bg-slate-50"
                    >
                      跳过
                    </button>
                    <button
                      onClick={() => {
                        const points = calculateReward();
                        toast.success(`资料提交成功！`, {
                          description: `🎉 恭喜！${points} 积分已发放到您的账户`,
                        });
                        handleCompleteProfile();
                      }}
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

      {/* ================= 12. 模拟弹窗 (上传 & 求资源) ================= */}
      {isUploadOpen && (
        <div
          className="fixed inset-0 z-[100] flex animate-fade-in items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setIsUploadOpen(false)}
        >
          <div
            className="relative w-full max-w-[360px] animate-zoom-in rounded-2xl bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsUploadOpen(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-800"
            >
              <X size={20} />
            </button>
            <div className="mb-6 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <UploadCloud size={24} />
              </div>
              <h2 className="mb-2 text-xl font-black text-slate-800">
                上传资源
              </h2>
              <p className="text-xs text-slate-500">
                上传您的首个资源，即刻解锁
                <span className="font-bold text-indigo-600">「创作中心」</span>
                权限！
              </p>
            </div>
            <div
              className="group cursor-pointer rounded-2xl border-2 border-dashed border-slate-300 p-6 text-center transition-colors hover:bg-slate-50"
              onClick={handleMockUpload}
            >
              {uploadProgress > 0 ? (
                <div className="space-y-3">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full bg-blue-600 transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                  <p className="text-xs font-bold text-blue-600">
                    正在上传... {uploadProgress}%
                  </p>
                </div>
              ) : (
                <>
                  <UploadCloud
                    size={32}
                    className="mx-auto mb-2 text-slate-300 transition-colors group-hover:text-blue-500"
                  />
                  <p className="text-sm font-bold text-slate-700">
                    点击选择文件
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    支持 PDF, PPT, Word (Max 50MB)
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {isRequestOpen && (
        <div
          className="fixed inset-0 z-[100] flex animate-fade-in items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setIsRequestOpen(false)}
        >
          <div
            className="relative w-full max-w-[360px] animate-zoom-in rounded-2xl bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsRequestOpen(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-800"
            >
              <X size={20} />
            </button>
            <div className="mb-5 text-center">
              <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-orange-50 text-orange-600">
                <FileQuestion size={20} />
              </div>
              <h2 className="text-lg font-black text-slate-800">
                发布求资源需求
              </h2>
              <p className="text-xs text-slate-500">
                找不到想要的？让万能的网友来帮你！
              </p>
            </div>
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  需求标题
                </label>
                <input
                  type="text"
                  placeholder="例如：2026年一级建造师考试真题..."
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none transition-all focus:border-orange-500 focus:bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  详细描述
                </label>
                <textarea
                  placeholder="请详细描述您需要的资源类型、格式等要求..."
                  className="h-20 w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm outline-none transition-all focus:border-orange-500 focus:bg-white"
                ></textarea>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  悬赏积分 (选填)
                </label>
                <div className="flex gap-2">
                  {[0, 10, 20, 50].map((score) => (
                    <button
                      key={score}
                      className="flex-1 rounded-lg border border-slate-200 py-1.5 text-xs font-bold text-slate-600 transition-all hover:border-orange-500 hover:bg-orange-50 hover:text-orange-600"
                    >
                      {score === 0 ? "无悬赏" : `${score} 积分`}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={handleRequestSubmit}
                disabled={isLoading}
                className="mt-2 h-9 w-full rounded-lg bg-orange-600 text-sm font-bold text-white shadow-lg shadow-orange-200 transition-all hover:bg-orange-700"
              >
                {isLoading ? "提交中..." : "立即发布"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
