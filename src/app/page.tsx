"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation'; 

import { 
  Search, ChevronRight, Sparkles, Users, Layers, X, Phone, PlayCircle, 
  MessageCircle, QrCode, Zap, Shield, Database, Mail, Clock, ThumbsUp, Eye, EyeOff, 
  Download, Activity, Flame, User, Briefcase, Lock, Check, ArrowUpRight,
  Send, Bot, UploadCloud, LogOut, LayoutDashboard, HelpCircle, FileQuestion, Bell,
  Wallet, FileText, Globe, CheckCircle2, AlertCircle, ShieldAlert, Minimize2, MessageSquare, ChevronDown, Book,
  Package,Settings  // ✅ 已添加 Package 图标
} from "lucide-react";
import { toast } from 'sonner';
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
  role: 'user' | 'creator' | 'admin' | 'super_admin'; 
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
  settings 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onOpen: () => void;
  settings: SystemSettings; 
}) => {
  const [messages, setMessages] = useState<any[]>([
    { 
      id: 1, 
      type: 'bot', 
      text: '您好！我是知阁智能助手。👋',
      isWelcome: true 
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // ⚡️ 快捷问题配置
  const quickQuestions = [
    "如何上传资源？",
    "积分兑换比例是多少？",
    "提现什么时候到账？",
    "人工客服电话是多少？"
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
    const userMsg = { id: Date.now(), type: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInputValue("");

    // 2. 模拟智能回复
    setTimeout(() => {
      let replyText = '收到您的消息！目前我还在学习中，稍后会有人工客服介入。';
      if (text.includes("上传")) replyText = "您可以点击顶部的「上传文件」按钮，支持 PDF、Word 等多种格式哦。";
      if (text.includes("积分")) replyText = "目前的积分兑换比例为 10:1 (10积分 = 1元)，具体请查看会员中心。";
      if (text.includes("电话") || text.includes("人工")) replyText = `我们的客服热线是：${settings.contact_phone || '暂无'}，欢迎致电。`;
      
      setMessages(prev => [...prev, { id: Date.now() + 1, type: 'bot', text: replyText }]);
    }, 800);
  };

  return (
    <>
      {/* 悬浮球 */}
      {!isOpen && (
        <button
          onClick={onOpen}
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#6366F1] text-white shadow-lg shadow-indigo-500/30 transition-all hover:scale-110 hover:bg-[#4F46E5] active:scale-95 group"
        >
          <MessageSquare className="h-7 w-7 transition-transform group-hover:rotate-12" />
          <span className="absolute top-0 right-0 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500"></span>
          </span>
        </button>
      )}

      {/* 聊天窗口 */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-[380px] overflow-hidden rounded-2xl bg-[#F7F8FA] shadow-2xl ring-1 ring-black/5 animate-in slide-in-from-bottom-10 fade-in duration-300 flex flex-col max-h-[calc(100vh-140px)]">
          
          {/* 1. 头部区域 */}
          <div className="flex items-center justify-between bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-5 py-4 text-white shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm border border-white/30">
                  <Bot className="h-6 w-6" />
                </div>
                <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-400 ring-2 ring-[#6366F1]"></span>
              </div>
              <div>
                <h3 className="text-base font-bold tracking-wide">知阁智能客服</h3>
                <p className="text-xs text-indigo-100 opacity-90">AI 助理 24h 在线为您服务</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
                <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-white/20 transition-colors text-white/80 hover:text-white" title="最小化">
                    <Minimize2 className="h-5 w-5" />
                </button>
                <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-white/20 transition-colors text-white/80 hover:text-white" title="关闭">
                    <X className="h-5 w-5" />
                </button>
            </div>
          </div>

          {/* 2. 消息列表 */}
          <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin scrollbar-thumb-slate-200">
            {/* 服务时间提示条 */}
            <div className="flex justify-center">
                <span className="bg-slate-200/50 text-slate-500 text-[10px] px-3 py-1 rounded-full">
                    工作时间：{settings.workingHours ? `${settings.workingHours.start}-${settings.workingHours.end}` : "9:00-21:00"}
                </span>
            </div>

            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex max-w-[85%] items-start gap-2.5 ${msg.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  {/* 头像 */}
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-sm ${msg.type === 'user' ? 'bg-indigo-600 text-white' : 'bg-white text-[#6366F1]'}`}>
                    {msg.type === 'user' ? <User size={16} /> : <Bot className="h-5 w-5"/>}
                  </div>
                  
                  <div className="flex flex-col gap-2 items-start">
                      {/* 气泡 */}
                      <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                        msg.type === 'user' 
                          ? 'bg-[#6366F1] text-white rounded-tr-none' 
                          : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                      }`}>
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
                                      className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-100 px-3 py-1.5 rounded-full hover:bg-indigo-100 hover:border-indigo-200 transition-colors text-left"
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
          <div className="bg-white p-3 border-t border-slate-100 shrink-0">
            <div className="relative flex items-center gap-2 rounded-xl bg-slate-50 px-2 py-2 border border-transparent focus-within:border-indigo-200 focus-within:bg-white focus-within:shadow-sm transition-all">
              <input 
                type="text" 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="请输入您的问题..."
                className="flex-1 bg-transparent text-sm px-2 outline-none placeholder:text-slate-400 text-slate-700 h-9"
              />
              <button 
                onClick={() => handleSend()}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-all ${
                    inputValue.trim() ? 'bg-[#6366F1] text-white hover:bg-indigo-700 shadow-md shadow-indigo-200' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Send className="h-4 w-4 ml-0.5" />
              </button>
            </div>
            
            {/* 底部快速关闭按钮 */}
            <div className="text-center mt-2 flex justify-between items-center px-1">
                <p className="text-[10px] text-slate-300">知阁 AI 提供技术支持</p>
                <button 
                  onClick={onClose}
                  className="text-[10px] text-slate-400 hover:text-slate-600 flex items-center gap-1 transition-colors"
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
  const [scrolled, setScrolled] = useState(false);
  
  // --- 弹窗状态管理 ---
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  
  // --- 客服聊天状态 ---
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  // --- 核心逻辑状态 ---
  const [user, setUser] = useState<UserType | null>(null);
  const [authType, setAuthType] = useState<'login' | 'register'>('register'); 
  const [authStep, setAuthStep] = useState<'form' | 'onboarding'>('form'); // 流程控制
  const [loginMethod, setLoginMethod] = useState<'form' | 'wechat' | 'qq'>('form'); 
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0); 
  
  // --- 首页数据状态 ---
  const [hotFiles, setHotFiles] = useState<any[]>([]);
  const [latestPosts, setLatestPosts] = useState<any[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  
  // --- 其他页面数据状态 ---
  const [featuresCore, setFeaturesCore] = useState([
    { icon: Layers, title: "文件管理", desc: "支持多种格式文件的上传、存储和管理，让你的文件井井有条", color: "text-blue-600", bg: "bg-blue-100", gradient: "bg-[#E1F5FE]" },
    { icon: Wallet, title: "知识分享", desc: "将你的知识和经验分享给更多人，帮助他人的同时获得收益", color: "text-green-600", bg: "bg-green-100", gradient: "bg-[#E8F5E8]" },
    { icon: Users, title: "社区互动", desc: "加入志同道合的社区，与他人交流学习，共同成长", color: "text-purple-600", bg: "bg-purple-100", gradient: "bg-[#F3E5F5]" },
  ]);
  
  const [platformFeatures, setPlatformFeatures] = useState([
    { icon: Zap, title: "简单高效", desc: "直观的界面设计，让管理变得轻松简单", color: "text-blue-600", bg: "bg-[#E1F5FE]" },
    { icon: Shield, title: "版权保护", desc: "区块链存证，全网监测侵权行为", color: "text-green-600", bg: "bg-[#E8F5E8]" },
    { icon: Database, title: "无限空间", desc: "会员专享无限存储，大文件秒传", color: "text-purple-600", bg: "bg-[#F3E5F5]" },
    { icon: Globe, title: "全网分发", desc: "一键同步到多个平台，最大化影响力", color: "text-orange-600", bg: "bg-[#FFF3E0]" },
  ]);
  
  const [stats, setStats] = useState([
    { icon: Database, num: "10GB+", label: "存储空间", color: "text-blue-600", bg: "bg-blue-100" },
    { icon: FileText, num: "多种", label: "格式支持", color: "text-green-600", bg: "bg-green-100" },
    { icon: Shield, num: "安全", label: "版权保护", color: "text-purple-600", bg: "bg-purple-100" },
    { icon: Zap, num: "高效", label: "极速处理", color: "text-orange-600", bg: "bg-orange-100" },
  ]);
  
  const [userTestimonials, setUserTestimonials] = useState([
    { id: 1, name: "张先生", avatar: "bg-blue-500", letter: "张", rating: 5, content: "平台使用起来非常方便，上传文件速度快，收益也很可观，是一个非常好的知识变现平台。", bg: "bg-[#E1F5FE]" },
    { id: 2, name: "李女士", avatar: "bg-purple-500", letter: "李", rating: 5, content: "在这里不仅可以分享知识，还能认识很多志同道合的朋友，社区氛围非常好。", bg: "bg-[#F3E5F5]" },
    { id: 3, name: "王先生", avatar: "bg-green-500", letter: "王", rating: 4, content: "版权保护功能很实用，让我不用担心自己的原创内容被侵权，非常安心。", bg: "bg-[#E8F5E8]" }
  ]);
  
  // --- 表单数据 ---  
  const [formData, setFormData] = useState({ 
    account: '', password: '', confirmPassword: '', agreement: false, rememberMe: false, username: '' 
  });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginMode, setLoginMode] = useState<'password' | 'sms'>('password');
  const [registerLoginMode, setRegisterLoginMode] = useState<'password' | 'sms'>('password');
  const [smsCode, setSmsCode] = useState('');
  const [registerSmsCode, setRegisterSmsCode] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [registerCountdown, setRegisterCountdown] = useState(0);
  const [passwordStrength, setPasswordStrength] = useState<{strength: 'weak' | 'medium' | 'strong', message: string}>({strength: 'weak', message: ''});
  const [validation, setValidation] = useState({
    username: { valid: false, message: '' },
    account: { valid: false, message: '' },
    password: { valid: false, message: '' },
    confirmPassword: { valid: false, message: '' }
  });

  // --- 系统设置 ---
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    workingHours: { start: '9:00', end: '21:00' },
    site_name: "知阁 ZhiGe",
    contact_phone: "029-123456",
    contact_email: "yunshun@zhige.com"
  });

  // --- 🆕 完善信息 (Gamification) 状态 ---
  const [onboardingData, setOnboardingData] = useState({ job: '', bio: '', skills: '' });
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
  const SEARCH_PLACEHOLDERS = ["AI 学习入门基础", "Python 自动化办公脚本", "咖啡店创业计划书", "大厂面试题库 Java版"];

  // --- 已移除所有硬编码数据，现在使用状态变量和数据库查询 ---

  // --- 初始化: 检查 Session ---
  useEffect(() => {
    const storedUser = localStorage.getItem('zhige_user');
    if (storedUser) {
        try {
            const userData = JSON.parse(storedUser);
            setUser(userData);
            
            // 同步用户头像数据
            const syncUserAvatar = async () => {
                try {
                    const profileRes = await getUserProfile();
                    if (profileRes.success && profileRes.data && profileRes.data.avatar) {
                        // 更新用户对象，添加头像数据
                        const updatedUser = {
                            ...userData,
                            avatar: profileRes.data.avatar
                        };
                        setUser(updatedUser);
                        localStorage.setItem('zhige_user', JSON.stringify(updatedUser));
                    }
                } catch (error) {
                    console.error('同步用户头像失败:', error);
                }
            };
            
            syncUserAvatar();
        } catch(e) {
            console.error('解析用户数据失败:', e);
            localStorage.removeItem('zhige_user');
        }
    }
  }, []);
  
  // --- 初始化: 获取首页数据 ---
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setIsDataLoading(true);
        setDataError(null);
        
        console.log('=== 开始获取首页数据 ===');
        
        // 调用后端 API 获取真实数据
        const result = await getHomeData();
        
        if (result.success && result.data) {
          console.log('后端数据获取成功，准备更新状态');
          console.log('热门文件数据:', result.data.hotFiles);
          console.log('最新帖子数据:', result.data.latestPosts);
          
          // 强制更新状态
          setHotFiles([]);
          setLatestPosts([]);
          
          // 使用 setTimeout 确保状态更新
          setTimeout(() => {
            setHotFiles(result.data.hotFiles);
            setLatestPosts(result.data.latestPosts);
            console.log('状态更新完成，使用后端数据');
          }, 100);
        } else {
          console.error('后端返回失败:', result);
          setDataError('获取数据失败，显示空数据');
          setHotFiles([]);
          setLatestPosts([]);
          console.log('使用空数据初始化首页内容 (后端返回失败)');
        }
        
      } catch (error) {
        console.error('获取首页数据失败:', error);
        setDataError('获取数据失败，显示空数据');
        setHotFiles([]);
        setLatestPosts([]);
        console.log('使用空数据初始化首页内容 (错误情况下)');
      } finally {
        setIsDataLoading(false);
        console.log('=== 获取首页数据完成 ===');
      }
    };
    
    fetchHomeData();
  }, []);

  // --- 🔐 核心逻辑：未登录拦截器 ---
  const handleAuthCheck = (action: () => void, unauthorizedMsg: string = "请先登录") => {
      if (!user) {
          toast.error(unauthorizedMsg, {
              description: "登录后即可使用该功能，畅享更多权益"
          });
          openAuth('login'); 
          return;
      }
      action(); 
  };

  // --- 交互: 表单处理 ---  
  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError('');

    if (field === 'username') {
      if (value.length < 3) {
        setValidation(prev => ({ ...prev, username: { valid: false, message: '用户名至少3个字符' } }));
      } else if (value.length > 20) {
        setValidation(prev => ({ ...prev, username: { valid: false, message: '用户名最多20个字符' } }));
      } else {
        setValidation(prev => ({ ...prev, username: { valid: true, message: '' } }));
      }
    }

    if (field === 'account') {
      if (!value) {
        setValidation(prev => ({ ...prev, account: { valid: false, message: '请输入用户名、手机号或邮箱' } }));
      } else if (/^\d{11}$/.test(value)) {
        setValidation(prev => ({ ...prev, account: { valid: true, message: '' } }));
      } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        setValidation(prev => ({ ...prev, account: { valid: true, message: '' } }));
      } else {
        // 用户名验证：3-20个字符，支持字母、数字、下划线
        if (value.length >= 3 && value.length <= 20 && /^[a-zA-Z0-9_]+$/.test(value)) {
          setValidation(prev => ({ ...prev, account: { valid: true, message: '' } }));
        } else {
          setValidation(prev => ({ ...prev, account: { valid: false, message: '请输入有效的用户名、手机号或邮箱' } }));
        }
      }
    }

    if (field === 'password') {
      if (value.length < 6) {
        setValidation(prev => ({ ...prev, password: { valid: false, message: '密码至少6位' } }));
        setPasswordStrength({ strength: 'weak', message: '密码强度：弱' });
      } else if (value.length < 8) {
        setValidation(prev => ({ ...prev, password: { valid: true, message: '' } }));
        setPasswordStrength({ strength: 'medium', message: '密码强度：中' });
      } else if (/[A-Z]/.test(value) && /[0-9]/.test(value) && /[^A-Za-z0-9]/.test(value)) {
        setValidation(prev => ({ ...prev, password: { valid: true, message: '' } }));
        setPasswordStrength({ strength: 'strong', message: '密码强度：强' });
      } else {
        setValidation(prev => ({ ...prev, password: { valid: true, message: '' } }));
        setPasswordStrength({ strength: 'medium', message: '密码强度：中' });
      }
    }

    if (field === 'confirmPassword') {
      if (!value) {
        setValidation(prev => ({ ...prev, confirmPassword: { valid: false, message: '请确认密码' } }));
      } else if (value !== formData.password) {
        setValidation(prev => ({ ...prev, confirmPassword: { valid: false, message: '两次密码不一致' } }));
      } else {
        setValidation(prev => ({ ...prev, confirmPassword: { valid: true, message: '' } }));
      }
    }
  };

  // --- 1. 登录/注册核心逻辑 (整合版) ---  
  const handleSendSms = async () => {
    if (!formData.account || !/^\d{11}$/.test(formData.account)) {
      return setError('请输入有效的手机号');
    }
    
    if (authType === 'login') {
      setCountdown(60);
      const timer = setInterval(() => {
        setCountdown(prev => {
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
        setRegisterCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    // 模拟发送验证码
    toast.info('验证码已发送，测试验证码：123456');
  };

  const handleAuthSubmit = async () => {
    setError('');
    
    if (authType === 'login' && !formData.account) return setError('请输入账号');
    
    // 登录验证
    if (authType === 'login') {
      // 验证码登录验证
      if (loginMode === 'sms' && /^\d{11}$/.test(formData.account)) {
        if (!smsCode) return setError('请输入验证码');
        if (smsCode.length !== 6) return setError('验证码格式错误');
      } else {
        // 密码登录验证
        if (!formData.password) return setError('请输入密码');
      }
    } else {
      // 注册验证
      if (!formData.username) return setError('请输入用户名');
      if (!formData.account) return setError('请输入手机号或邮箱');
      
      // 验证码注册验证
      if (registerLoginMode === 'sms' && /^\d{11}$/.test(formData.account)) {
        if (!registerSmsCode) return setError('请输入验证码');
        if (registerSmsCode.length !== 6) return setError('验证码格式错误');
      } else {
        // 密码注册验证
        if (!formData.password) return setError('请输入密码');
        if (formData.password.length < 6) return setError('密码长度不能少于6位');
        if (!formData.confirmPassword) return setError('请确认密码');
        if (formData.password !== formData.confirmPassword) return setError('两次密码不一致');
      }
      
      if (!formData.agreement) return setError('请阅读并同意用户协议');
    }

    setIsLoading(true);

    try {
      const authFormData = new FormData();
      if (authType === 'register') {
        authFormData.append('username', formData.username);
        authFormData.append('account', formData.account);
      } else {
        authFormData.append('username', formData.account);
      }
      
      // 验证码登录或密码登录
      if (authType === 'login') {
        if (loginMode === 'sms' && /^\d{11}$/.test(formData.account)) {
          authFormData.append('smsCode', smsCode);
          authFormData.append('loginMode', 'sms');
        } else {
          authFormData.append('password', formData.password);
          authFormData.append('loginMode', 'password');
        }
      } else {
        // 注册
        if (registerLoginMode === 'sms' && /^\d{11}$/.test(formData.account)) {
          authFormData.append('smsCode', registerSmsCode);
          authFormData.append('loginMode', 'sms');
        } else {
          authFormData.append('password', formData.password);
          authFormData.append('loginMode', 'password');
        }
      }

      let result;
      if (authType === 'login') {
        result = await loginAction(authFormData);
      } else {
        result = await registerAction(authFormData);
      }

      setIsLoading(false);

      if (result.success) {
        if (authType === 'register') {
          // 🎉 注册成功 -> 进入 Gamification 完善流程
          toast.success("注册成功！");
          setAuthStep('onboarding'); 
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
                level: result.user.level
            };
            localStorage.setItem('zhige_user', JSON.stringify(userData));
            localStorage.setItem('zhige_token', result.user.id);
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
      console.error('认证失败:', error);
      setError('系统繁忙，请稍后再试');
    }
  };

  // --- 2. 完善信息/跳过逻辑 (跳转登录) ---
  const handleCompleteProfile = async () => {
    setIsLoading(true);
    setTimeout(() => {
        setIsLoading(false);
        setAuthStep('form');
        setAuthType('login');
        setFormData(prev => ({ ...prev, account: prev.username })); 
        toast.info("账号已就绪，请直接登录", { duration: 4000 });
    }, 500);
  };

  const handleLogout = async () => {
    await logoutAction(); 
    localStorage.removeItem('zhige_user');
    localStorage.removeItem('zhige_token');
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
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const currentText = SEARCH_PLACEHOLDERS[index];
      if (isDeleting) {
        setPlaceholder(currentText.substring(0, subIndex - 1));
        setSubIndex(prev => prev - 1);
      } else {
        setPlaceholder(currentText.substring(0, subIndex + 1));
        setSubIndex(prev => prev + 1);
      }
      if (!isDeleting && subIndex === currentText.length) {
        setTimeout(() => setIsDeleting(true), 2000);
      } else if (isDeleting && subIndex === 0) {
        setIsDeleting(false);
        setIndex((prev) => (prev + 1) % SEARCH_PLACEHOLDERS.length);
      }
    }, isDeleting ? 50 : 100);
    return () => clearTimeout(timeout);
  }, [subIndex, index, isDeleting]);

  const openAuth = (type: 'login' | 'register') => {
    setAuthType(type);
    setAuthStep('form');
    setLoginMethod('form'); 
    setIsLoginOpen(true);
    setError('');
    setShowPassword(false);
    setFormData(prev => ({...prev, password: '', confirmPassword: ''})); 
  };

  return (
    <div className="min-h-screen font-sans selection:bg-indigo-500 selection:text-white relative overflow-x-hidden bg-[#FAFAFA]">
      
      {/* ================= 1. 导航栏 (🚑 修复版：路由分流) ================= */}
      <nav className={`fixed top-0 z-50 w-full transition-all duration-300 ${scrolled ? 'bg-white/90 backdrop-blur-md shadow-sm py-2' : 'bg-transparent py-4'}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-10">
            {/* Logo */}
            <div className="flex items-center gap-2 text-2xl font-black tracking-tight cursor-pointer">
              <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-md transition-colors ${scrolled ? 'bg-indigo-600 text-white' : 'bg-white text-indigo-600'}`}>阁</span>
              <span className={`transition-colors font-bold ${scrolled ? 'text-slate-800' : 'text-white'}`}>知阁 ZhiGe</span>
            </div>
            {/* 菜单 */}
            <div className={`hidden md:flex items-center gap-8 text-[15px] font-bold transition-colors ${scrolled ? 'text-slate-600' : 'text-white/90'}`}>
              <a href="#" className="hover:opacity-75 transition-opacity">首页</a>
              <a href="#" className="hover:opacity-75 transition-opacity">数据仪表</a>
              <a href="#" className="hover:opacity-75 transition-opacity">文件市场</a>
              <a href="#" className="hover:opacity-75 transition-opacity">社区互动</a>
              <a href="#" className="hover:opacity-75 transition-opacity">版块广场</a>
              <a href="#" className="hover:opacity-75 transition-opacity">充值中心</a>
              <a href="#" className="flex items-center gap-1 text-yellow-400 hover:text-yellow-300 font-bold"><Sparkles size={14}/> 会员</a>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* 功能按钮 */}
            <button onClick={() => handleAuthCheck(() => setIsRequestOpen(true), "登录后才能发布需求")} className={`hidden md:flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full border transition-all ${scrolled ? 'border-orange-200 text-orange-600 hover:bg-orange-50' : 'border-white/30 text-white hover:bg-white/10'}`}><FileQuestion size={14} /> 发布需求</button>
            <button onClick={() => handleAuthCheck(() => setIsUploadOpen(true), "登录后才能上传资源")} className={`h-9 px-5 rounded-full text-xs font-bold flex items-center gap-2 transition-all shadow-lg hover:scale-105 active:scale-95 ${scrolled ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-white text-indigo-600 hover:bg-indigo-50'}`}><UploadCloud size={14} /> 上传投稿</button>

            {user ? (
               <div className="flex items-center gap-4 animate-fade-in ml-2">
                 
                 {/* 🚨 修复点 1：管理后台/创作中心 -> 去 Dashboard 首页 */}
                 {(user.role === 'admin' || user.role === 'creator' || user.role === 'super_admin') && (
                    <button 
                      onClick={() => router.push('/dashboard')} 
                      className={`flex items-center gap-1 text-xs font-bold transition-colors ${scrolled ? 'text-slate-600 hover:text-indigo-600' : 'text-white hover:text-indigo-200'}`}
                    >
                        <LayoutDashboard size={14}/> 
                        {(user.role === 'admin' || user.role === 'super_admin') ? '管理后台' : '创作中心'}
                    </button>
                 )}

                 {/* 用户下拉菜单 */}
                 <div className="relative group py-2">
                     <div className="flex items-center gap-2 cursor-pointer">
                         {user.avatar ? (<div className="w-9 h-9 rounded-full flex items-center justify-center border-2 border-white shadow-sm overflow-hidden"><img src={user.avatar} alt="用户头像" className="w-full h-full object-cover" /></div>) : (<div className={`w-9 h-9 ${user.avatarColor || 'bg-blue-600'} rounded-full flex items-center justify-center text-white text-xs font-bold border-2 border-white shadow-sm`}>{(user.nickname || user.username).charAt(0)}</div>)}
                     </div>
                     
                     <div className="absolute right-0 top-full pt-2 w-40 hidden group-hover:block animate-fade-in z-50">
    <div className="bg-white rounded-xl shadow-xl border border-slate-100 p-1">
        {/* 1. 用户信息区 */}
        <div className="px-3 py-2 text-xs text-slate-400 border-b border-slate-50 mb-1 truncate flex items-center gap-1">
            {user.nickname || user.username}
            {(user.role === 'admin' || user.role === 'super_admin') && (
                <span className="text-yellow-500 font-bold">👑</span>
            )}
        </div>
        
        {/* 2. 消费入口 (所有人都有) */}
        <button onClick={() => router.push('/demo/assets')} className="w-full text-left px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-2 transition-colors">
            <Package size={14} className="text-indigo-500"/> 我的资产
            {/* 解释：这里去前台，看我买的东西 */}
        </button>

        {/* 3. 账号设置 (所有人都有) */}
        <button onClick={() => router.push('/dashboard/settings')} className="w-full text-left px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-2 transition-colors">
            <Settings size={14} className="text-slate-400"/> 个人设置
            {/* 解释：这里去改头像密码 */}
        </button>

        
        <div className="h-px bg-slate-100 my-1"></div>
        
        <button onClick={handleLogout} className="w-full text-left px-3 py-2.5 text-xs font-bold text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-lg flex items-center gap-2 transition-colors">
            <LogOut size={14}/> 退出登录
        </button>
           </div>
             </div>
                 </div>
               </div>
            ) : (
               <><button onClick={() => openAuth('login')} className={`font-bold transition-colors ml-2 ${scrolled ? 'text-slate-500 hover:text-indigo-600' : 'text-white/90 hover:text-white'}`}>登录</button></>
            )}
          </div>
        </div>
      </nav>

      {/* ================= 2. Hero 区域 ================= */}
      <div className="relative pt-36 pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#4e54c8] via-[#8f94fb] to-[#c471ed] z-0"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
        <div className="absolute top-20 right-20 w-72 h-72 bg-white/20 rounded-full blur-[80px] animate-pulse"></div>
        <div className="absolute bottom-10 left-10 w-52 h-52 bg-pink-400/20 rounded-full blur-[60px] animate-bounce duration-[3000ms]"></div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center text-white">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 rounded-full text-xs font-bold mb-6 hover:bg-white/20 transition-all cursor-pointer">
             <span className="bg-green-400 w-2 h-2 rounded-full animate-pulse shadow-[0_0_10px_rgba(74,222,128,0.8)]"></span>
             <span>V2.0 焕新上线：更懂你的知识变现</span>
             <ChevronRight size={14}/>
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-6 tracking-tight drop-shadow-lg leading-tight">
            知识在这里流动，价值在这里体现
          </h1>
          <p className="text-xl text-indigo-50 mb-12 font-medium max-w-xl mx-auto leading-relaxed drop-shadow-md">
            上传文档 · 设定价格 · 坐享收益<br/>
            <span className="text-sm opacity-80 font-normal">国内首选的个人知识资产管理与变现平台</span>
          </p>
          <div className="max-w-2xl mx-auto relative group">
             <div className="relative flex items-center bg-white/95 backdrop-blur-xl rounded-full p-2 pl-6 shadow-2xl transition-all hover:scale-[1.02] hover:shadow-indigo-500/20">
                <Search className="text-indigo-500 shrink-0" size={22} />
                <input type="text" className="flex-1 h-12 px-4 text-base outline-none text-slate-800 placeholder:text-slate-400 bg-transparent font-medium" placeholder={placeholder + "|"} />
                <button className="bg-[#6366F1] hover:bg-[#4F46E5] text-white px-8 h-12 rounded-full font-bold transition-all shadow-md shrink-0 flex items-center gap-2">
                   开始搜索
                </button>
             </div>
          </div>
        </div>
      </div>

      {/* ================= 3. 核心功能 ================= */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-20">
         <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-slate-800 mb-2">核心功能</h2>
            <p className="text-slate-600">提供全方位的知识管理与变现服务</p>
         </div>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuresCore.map((item, idx) => (
               <div key={idx} className={`${item.gradient} rounded-[1.5rem] p-8 hover:-translate-y-2 transition-all duration-300 group cursor-pointer h-full border border-white/60 shadow-md`}>
                  <div className={`w-16 h-16 ${item.bg} rounded-xl flex items-center justify-center mb-5`}>
                     <item.icon size={32} className={item.color} strokeWidth={2} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-3">{item.title}</h3>
                  <p className="text-slate-600 text-base leading-relaxed mb-5">{item.desc}</p>
                  <div className={`flex items-center ${item.color} font-bold text-sm gap-2 group-hover:gap-3 transition-all`}>
                     <span>了解更多</span> <ChevronRight size={16} strokeWidth={3} />
                  </div>
               </div>
            ))}
         </div>
      </div>

      {/* ================= 4. 精彩内容 (🔥 恢复了所有标签和视觉细节) ================= */}
      <div className="py-16 bg-white">
         <div className="max-w-7xl mx-auto px-4 md:px-6">
            <div className="text-center mb-12">
               <h2 className="text-3xl font-black text-slate-800 mb-2">精彩内容</h2>
               <p className="text-slate-600">探索热门内容，发现知识价值</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               {/* 热销文件 */}
               <div className="bg-white rounded-[1.5rem] p-6 shadow-md border border-slate-100">
                  <div className="flex items-center gap-3 mb-6">
                     <div className="p-2 bg-red-100 rounded-xl text-red-500"><Flame size={20} /></div>
                     <h3 className="text-xl font-bold text-slate-800">热门文件</h3>
                  </div>
                  <div className="space-y-4">
                     {/* 使用从后端获取的真实数据进行渲染 */}
                     {hotFiles.length > 0 ? (
                       hotFiles.map((file, i) => {
                        const hoverBgClass = file.color.includes('red') ? 'hover:to-red-50' : 
                                             file.color.includes('blue') ? 'hover:to-blue-50' : 
                                             file.color.includes('green') ? 'hover:to-green-50' : 
                                             'hover:to-purple-50';
                        const textColorClass = file.color.includes('red') ? 'text-red-500' : 
                                               file.color.includes('blue') ? 'text-blue-500' : 
                                               file.color.includes('green') ? 'text-green-500' : 
                                               'text-purple-500';
                        return (
                        <div key={file.id} className={`flex gap-4 items-start p-4 rounded-xl cursor-pointer group transition-all duration-300 hover:bg-gradient-to-r hover:from-white ${hoverBgClass}`}>
                           <div className={`text-xl font-bold w-6 text-center text-slate-300 group-hover:font-black transition-all duration-300 group-hover:${textColorClass}`}>{i+1}</div>
                           <div className="flex-1 group-hover:translate-x-1 transition-all duration-300">
                              <h4 className="font-bold text-slate-800 text-sm group-hover:text-indigo-600 transition-colors">{file.title}</h4>
                              <div className="flex items-center gap-3 text-xs text-slate-500 mb-2">
                                 <span>{file.author}</span>
                                 <span>{file.size}</span>
                                 <span className={`font-bold ${file.price > 0 ? 'text-red-500' : 'text-green-500'} group-hover:scale-105 transition-transform`}>{file.price > 0 ? `¥${file.price}` : '免费'}</span>
                              </div>
                              <div className="flex items-center gap-3 text-xs">
                                 <div className="flex items-center gap-1 text-blue-600 group-hover:text-blue-700 transition-colors">
                                    <Eye size={12} />
                                    <span>{file.views}</span>
                                 </div>
                                 <div className="flex items-center gap-1 text-green-600 group-hover:text-green-700 transition-colors">
                                    <Download size={12} />
                                    <span>{file.downloads}</span>
                                 </div>
                                 <div className="flex items-center gap-1 text-purple-600 group-hover:text-purple-700 transition-colors">
                                    <Wallet size={12} />
                                    <span>{file.purchases}</span>
                                 </div>
                              </div>
                           </div>
                           <div className={`text-xs font-bold px-2 py-0.5 rounded-full ${file.color} group-hover:scale-105 group-hover:shadow-md transition-all duration-300`}>{file.tag}</div>
                        </div>
                        );
                     })) : (
                       <div className="text-center py-8 text-slate-500">
                         <p>暂无热门文件</p>
                       </div>
                     )}
                  </div>
                  <div className="mt-6 flex justify-end">
                      <button className="text-blue-600 font-bold text-xs flex items-center gap-1 group hover:text-blue-700 transition-colors">
                         <span>查看全部</span> <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                      </button>
                  </div>
               </div>
               
               {/* 最新帖子 */}
               <div className="bg-white rounded-[1.5rem] p-6 shadow-md border border-slate-100">
                  <div className="flex items-center gap-3 mb-6">
                     <div className="p-2 bg-purple-100 rounded-xl text-purple-500"><Activity size={20} /></div>
                     <h3 className="text-xl font-bold text-slate-800">最新帖子</h3>
                  </div>
                  <div className="space-y-4">
                     {/* 使用从后端获取的真实数据进行渲染 */}
                     {latestPosts.length > 0 ? (
                       latestPosts.map((post) => {
                        // 判断头像类型：如果是 Base64 图片则显示图片，否则显示背景色
                        const isBase64Avatar = post.avatar && post.avatar.startsWith('data:');
                        const avatarColorClass = post.avatar && !post.avatar.startsWith('data:') ? post.avatar : 'bg-blue-500';
                        
                        // 根据头像颜色设置悬浮颜色
                        const hoverBgClass = avatarColorClass === 'bg-blue-500' ? 'hover:bg-blue-100' : 
                                             avatarColorClass === 'bg-purple-500' ? 'hover:bg-purple-100' : 
                                             avatarColorClass === 'bg-green-500' ? 'hover:bg-green-100' : 
                                             'hover:bg-orange-100';
                        const titleHoverColor = avatarColorClass === 'bg-blue-500' ? 'group-hover:text-blue-600' : 
                                                avatarColorClass === 'bg-purple-500' ? 'group-hover:text-purple-600' : 
                                                avatarColorClass === 'bg-green-500' ? 'group-hover:text-green-600' : 
                                                'group-hover:text-orange-600';
                        return (
                        <div key={post.id} className={`flex gap-4 items-start p-4 rounded-xl cursor-pointer group transition-all duration-300 ${hoverBgClass}`}>
                           <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs group-hover:scale-110 transition-transform duration-300 flex-shrink-0 overflow-hidden">
                              {isBase64Avatar ? (
                                 <img src={post.avatar} alt="用户头像" className="w-full h-full object-cover" />
                              ) : (
                                 <div className={`w-full h-full ${avatarColorClass} text-white flex items-center justify-center`}>{post.letter}</div>
                              )}
                           </div>
                           <div className="flex-1 min-w-0 group-hover:translate-x-1 transition-all duration-300">
                              <h4 className={`font-bold text-slate-800 text-sm mb-1 transition-colors ${titleHoverColor}`}>{post.title}</h4>
                              <p className="text-xs text-slate-500 mb-2 group-hover:text-slate-600 transition-colors line-clamp-2">{post.desc}</p>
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
                     })) : (
                       <div className="text-center py-8 text-slate-500">
                         <p>暂无最新帖子</p>
                       </div>
                     )}
                  </div>
                  <div className="mt-6 flex justify-end">
                      <button className="text-purple-600 font-bold text-xs flex items-center gap-1 group hover:text-purple-700 transition-colors">
                         <span>查看全部</span> <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                      </button>
                  </div>
               </div>
            </div>
         </div>
      </div>

      {/* ================= 5. 数据统计 & 平台特色 ================= */}
      <div className="py-16 bg-[#FAFAFA]">
         <div className="max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center mb-16">
               {stats.map((item, i) => (
                 <div key={i} className="flex flex-col items-center group cursor-default">
                    <div className={`w-20 h-20 ${item.bg} rounded-xl flex items-center justify-center mb-5 transition-all duration-300 group-hover:scale-110 group-hover:rotate-12`}>
                       <item.icon size={40} className={item.color} strokeWidth={2} />
                    </div>
                    <h3 className="text-4xl font-bold text-slate-800 mb-2 transition-all duration-300 group-hover:text-indigo-600">{item.num}</h3>
                    <p className="text-base text-slate-500 font-bold">{item.label}</p>
                 </div>
               ))}
            </div>
            
            <div className="text-center mb-12">
               <h2 className="text-3xl font-black text-slate-800 mb-2">平台特色</h2>
               <p className="text-slate-600">为什么选择我们？</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
               {platformFeatures.map((item, i) => (
                 <div key={i} className={`${item.bg} rounded-[1.5rem] p-8 hover:-translate-y-2 transition-all duration-300 group cursor-pointer h-full`}>
                    <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center mb-5 shadow-sm">
                       <item.icon size={32} className={item.color} strokeWidth={2} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-3">{item.title}</h3>
                    <p className="text-base text-slate-600 leading-relaxed">{item.desc}</p>
                 </div>
               ))}
            </div>
         </div>
      </div>

      {/* ================= 6. 用户评价 ================= */}
      <div className="py-16 bg-white">
         <div className="max-w-7xl mx-auto px-4 md:px-6">
            <div className="text-center mb-12">
               <h2 className="text-3xl font-black text-slate-800 mb-2">用户评价</h2>
               <p className="text-slate-600">来自真实用户的使用反馈</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               {userTestimonials.map((testimonial, i) => (
                 <div key={testimonial.id} className={`${testimonial.bg} rounded-[1.5rem] p-8 hover:-translate-y-2 transition-all duration-300`}>
                    <div className="flex items-center gap-4 mb-5">
                       <div className={`w-12 h-12 rounded-full ${testimonial.avatar} text-white flex items-center justify-center font-bold text-lg`}>{testimonial.letter}</div>
                       <div>
                          <h4 className="font-bold text-slate-800 text-base">{testimonial.name}</h4>
                          <div className="flex items-center gap-0.5 mt-1">
                             {Array.from({ length: 5 }).map((_, j) => (
                               <span key={j} className={`text-sm ${j < testimonial.rating ? 'text-yellow-500' : 'text-slate-300'}`}>★</span>
                             ))}
                          </div>
                       </div>
                    </div>
                    <p className="text-base text-slate-600 leading-relaxed">{testimonial.content}</p>
                 </div>
               ))}
            </div>
         </div>
      </div>

      {/* ================= 8. 页脚 ================= */}
      <footer className="bg-[#E0F2FE] text-slate-800 py-12 border-t border-slate-100">
         <div className="max-w-7xl mx-auto px-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
               <div>
                  <h3 className="text-lg font-bold mb-6 text-slate-800">有疑问？联系我们</h3>
                  <p className="text-slate-500 text-sm mb-6">如果您有任何问题或建议，欢迎通过以下方式与我们联系。我们会在24小时内回复您。</p>
                  <div className="space-y-4">
                     <div className="flex items-center gap-3"><Phone size={16} className="text-blue-400" /><span className="text-slate-600 text-sm">客服热线 029-123-456</span></div>
                     <div className="flex items-center gap-3"><Mail size={16} className="text-blue-400" /><span className="text-slate-600 text-sm">电子邮箱 yunshun@zhige.com</span></div>
                     <div className="flex items-center gap-3"><Clock size={16} className="text-blue-400" /><span className="text-slate-600 text-sm">工作时间 周一至周五 9:00-21:00</span></div>
                     <button onClick={() => handleAuthCheck(() => setIsChatOpen(true), "登录后才能在线留言")} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2 rounded-full transition-all text-sm">
                        <MessageCircle size={14} /> 在线留言
                     </button>
                  </div>
               </div>
               <div>
                  <h3 className="text-lg font-bold mb-6 text-slate-800">关注我们</h3>
                  <div className="grid grid-cols-3 gap-4">
                     {['微信公众号', '微信小程序', '新浪微博'].map(txt => (
                        <div key={txt} className="text-center">
                           <div className="bg-white p-4 rounded-lg mb-2 flex items-center justify-center border border-slate-200 shadow-sm"><QrCode size={120} className="text-slate-900" /></div>
                           <p className="text-slate-700 text-xs font-medium">{txt}</p>
                        </div>
                     ))}
                  </div>
               </div>
            </div>
         </div>
         <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-slate-200">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
               <div className="flex items-center gap-8 text-sm">
                  <div className="text-slate-500">© 2024 知阁 ZhiGe rights reserved. 陕ICP备XXXXXXXX号-1</div>
                  <div className="flex gap-8">
                     <a href="#" className="text-slate-500 hover:text-blue-600 text-xs transition-colors">服务条款</a>
                     <a href="#" className="text-slate-500 hover:text-blue-600 text-xs transition-colors">隐私政策</a>
                     <a href="#" className="text-slate-500 hover:text-blue-600 text-xs transition-colors">帮助中心</a>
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

      {/* ================= 10. 登录/注册/完善信息 核心弹窗 (UI紧凑版) ================= */}
      {isLoginOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setIsLoginOpen(false)}>
          <div className="bg-white rounded-[1.5rem] p-4 w-full max-w-[300px] text-center shadow-2xl relative animate-zoom-in" onClick={e => e.stopPropagation()}>
             <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
             <button onClick={() => setIsLoginOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 p-1 rounded-full bg-slate-50 hover:bg-slate-100"><X size={18}/></button>
             
             {authStep === 'form' ? (
                <>
                   <h2 className="text-lg font-black text-slate-800 mb-1 mt-2">
                      {loginMethod === 'form' ? (authType === 'login' ? '欢迎回来' : '加入知阁') : `${loginMethod === 'wechat' ? '微信' : 'QQ'}扫码${authType === 'register' ? '注册' : '登录'}`}
                   </h2>
                   <p className="text-slate-500 text-[10px] mb-3">
                      {loginMethod === 'form' ? (authType === 'login' ? '继续您的知识变现之旅' : '开启知识变现之旅') : '请使用手机扫一扫'}
                   </p>
                   {loginMethod === 'form' && (
                     <div className="animate-fade-in">
                        <div className="space-y-2">
                           {/* 用户名输入 */}
                           {authType === 'register' && (
                             <div>
                               <div className="relative">
                                   <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16}/>
                                   <input type="text" placeholder="用户名" value={formData.username} onChange={e => handleInputChange('username', e.target.value)} className="w-full h-9 pl-9 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-bold text-slate-800 placeholder:font-medium text-xs" />
                               </div>
                               {formData.username && validation.username.message && (
                                 <div className="text-red-500 text-[10px] flex items-center justify-center gap-1 bg-red-50 p-1 rounded mt-1">
                                   <AlertCircle size={10}/> {validation.username.message}
                                 </div>
                               )}
                             </div>
                           )}
                            
                           {/* 账号输入（手机号/邮箱） */}
                           <div className="relative">
                             <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14}/>
                             <input type="text" placeholder={authType === 'login' ? "用户名 / 手机号 / 邮箱" : "手机号 / 邮箱"} value={formData.account} onChange={e => handleInputChange('account', e.target.value)} className="w-full h-9 pl-9 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-bold text-slate-800 placeholder:font-medium text-xs" />
                           </div>
                           {formData.account && validation.account.message && (
                             <div className="text-red-500 text-[10px] flex items-center justify-center gap-1 bg-red-50 p-1 rounded mt-1">
                               <AlertCircle size={10}/> {validation.account.message}
                             </div>
                           )}
                           
                           {/* 密码/验证码切换 - 只在登录页面显示 */}
                           {authType === 'login' && /^\d{11}$/.test(formData.account) && (
                             <div className="flex justify-end mb-2">
                               <button 
                                 onClick={() => setLoginMode(loginMode === 'password' ? 'sms' : 'password')}
                                 className="text-xs text-indigo-600 font-medium hover:text-indigo-700 transition-colors"
                               >
                                 {loginMode === 'password' ? '使用验证码' : '使用密码'}
                               </button>
                             </div>
                           )}
                           
                           {/* 登录页面的验证码输入 - 只在输入手机号且选择验证码模式时显示 */}
                           {authType === 'login' && /^\d{11}$/.test(formData.account) && loginMode === 'sms' && (
                             <div className="relative">
                               <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14}/>
                               <div className="flex gap-1">
                                 <input 
                                   type="text" 
                                   placeholder="验证码" 
                                   value={smsCode} 
                                   onChange={e => setSmsCode(e.target.value)} 
                                   className="flex-1 h-9 pl-8 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-bold text-slate-800 placeholder:font-medium text-xs"
                                 />
                                 <button 
                                   onClick={() => handleSendSms()}
                                   disabled={countdown > 0}
                                   className="whitespace-nowrap px-1.5 h-9 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg font-medium text-[10px] transition-all disabled:bg-slate-100 disabled:text-slate-400"
                                 >
                                   {countdown > 0 ? `${countdown}s后重发` : '获取验证码'}
                                 </button>
                               </div>
                             </div>
                           )}
                           
                           {/* 密码输入 - 登录页面只在非手机号或密码模式下显示 */}
                           {authType === 'login' && (!/^\d{11}$/.test(formData.account) || loginMode === 'password') && (
                             <div className="relative">
                               <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14}/>
                               <input type={showPassword ? "text" : "password"} placeholder="密码" value={formData.password} onChange={e => handleInputChange('password', e.target.value)} className="w-full h-9 pl-9 pr-9 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-bold text-slate-800 placeholder:font-medium text-xs" />
                               <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">{showPassword ? <EyeOff size={14}/> : <Eye size={14}/>}</button>
                             </div>
                           )}
                           
                           {/* 注册页面的验证码输入 - 只在输入手机号时显示 */}
                           {authType === 'register' && /^\d{11}$/.test(formData.account) && (
                             <div className="relative">
                               <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14}/>
                               <div className="flex gap-1">
                                 <input 
                                   type="text" 
                                   placeholder="验证码" 
                                   value={registerSmsCode} 
                                   onChange={e => setRegisterSmsCode(e.target.value)} 
                                   className="flex-1 h-9 pl-8 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-bold text-slate-800 placeholder:font-medium text-xs"
                                 />
                                 <button 
                                   onClick={() => handleSendSms()}
                                   disabled={registerCountdown > 0}
                                   className="whitespace-nowrap px-1.5 h-9 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg font-medium text-[10px] transition-all disabled:bg-slate-100 disabled:text-slate-400"
                                 >
                                   {registerCountdown > 0 ? `${registerCountdown}s后重发` : '获取验证码'}
                                 </button>
                               </div>
                             </div>
                           )}
                           
                           {/* 密码输入 - 注册页面总是显示 */}
                           {authType === 'register' && (
                             <div className="relative">
                               <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14}/>
                               <input type={showPassword ? "text" : "password"} placeholder="密码" value={formData.password} onChange={e => handleInputChange('password', e.target.value)} className="w-full h-9 pl-9 pr-9 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-bold text-slate-800 placeholder:font-medium text-xs" />
                               <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">{showPassword ? <EyeOff size={14}/> : <Eye size={14}/>}</button>
                             </div>
                           )}
                            
                           {/* 密码强度检测 */}
                           {authType === 'register' && formData.password && (
                             <div className={`text-[10px] text-left px-1 ${
                               passwordStrength.strength === 'weak' ? 'text-red-500' : 
                               passwordStrength.strength === 'medium' ? 'text-yellow-500' : 'text-green-500'
                             }`}>
                               {passwordStrength.message}
                             </div>
                           )}
                           
                           {/* 非手机号登录时只显示密码输入 */}
                           {!(/^\d{11}$/.test(formData.account)) && authType === 'login' && loginMode === 'sms' && (
                             <div className="relative">
                               <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14}/>
                               <input type={showPassword ? "text" : "password"} placeholder="密码" value={formData.password} onChange={e => handleInputChange('password', e.target.value)} className="w-full h-9 pl-9 pr-9 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-bold text-slate-800 placeholder:font-medium text-xs" />
                               <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">{showPassword ? <EyeOff size={14}/> : <Eye size={14}/>}</button>
                             </div>
                           )}
                           {/* 确认密码 */}
                           {authType === 'register' && registerLoginMode === 'password' && (
                             <div className="relative">
                                 <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14}/>
                                 <input type={showPassword ? "text" : "password"} placeholder="确认密码" value={formData.confirmPassword} onChange={e => handleInputChange('confirmPassword', e.target.value)} className="w-full h-9 pl-9 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-bold text-slate-800 placeholder:font-medium text-xs" />
                             </div>
                           )}

                           {/* 用户协议勾选框 */}
                           {authType === 'register' && (
                               <div className="flex items-start gap-2 text-[10px] text-slate-500 text-left px-1 py-1">
                                   <input 
                                      type="checkbox" 
                                      id="agreement" 
                                      checked={formData.agreement} 
                                      onChange={(e) => handleInputChange('agreement', e.target.checked)}
                                      className="mt-0.5 accent-indigo-600 cursor-pointer"
                                   />
                                   <label htmlFor="agreement" className="cursor-pointer leading-tight scale-90 origin-top-left">
                                      我已阅读并同意 <a href="#" className="text-indigo-600 font-bold hover:underline">《用户服务协议》</a> 和 <a href="#" className="text-indigo-600 font-bold hover:underline">《隐私政策》</a>
                                   </label>
                               </div>
                           )}

                           {error && <div className="text-red-500 text-[10px] flex items-center justify-center gap-1 bg-red-50 p-1.5 rounded"><AlertCircle size={10}/> {error}</div>}
                            
                           <button onClick={handleAuthSubmit} disabled={isLoading} className="w-full h-9 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold shadow-lg mt-1 text-sm transition-all active:scale-95">{isLoading ? '处理中...' : (authType === 'login' ? (loginMode === 'sms' ? '验证码登录' : '立即登录') : (registerLoginMode === 'sms' ? '验证码注册' : '注册账号'))}</button>
                        </div>

                        <div className="my-3 flex items-center gap-3"><div className="h-[1px] bg-slate-100 flex-1"></div><span className="text-[10px] text-slate-400 font-bold">{authType === 'login' ? '快捷登录' : '快捷注册'}</span><div className="h-[1px] bg-slate-100 flex-1"></div></div>
                        
                        <div className="flex justify-center gap-6">
                           <button onClick={() => setLoginMethod('wechat')} className="group flex flex-col items-center gap-1">
                              <div className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center group-hover:scale-110 transition-all bg-white p-[6px]">
                                <img src="/icons/wechat.png" alt="WeChat" className="w-full h-full object-cover rounded-md" />
                              </div>
                              <span className="text-[10px] text-slate-400">微信</span>
                           </button>
                           <button onClick={() => setLoginMethod('qq')} className="group flex flex-col items-center gap-1">
                              <div className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center group-hover:scale-110 transition-all bg-white p-[4px]">
                                <img src="/icons/qq.png" alt="QQ" className="w-full h-full object-contain" />
                              </div>
                              <span className="text-[10px] text-slate-400">QQ</span>
                           </button>
                        </div>
                     </div>
                   )}
                   {(loginMethod === 'wechat' || loginMethod === 'qq') && (
                     <div className="animate-zoom-in py-2">
                        <div className="w-36 h-36 bg-slate-100 mx-auto rounded-xl flex items-center justify-center border border-slate-200 mb-4 relative overflow-hidden group cursor-pointer">
                           <QrCode size={80} className="text-slate-800 group-hover:opacity-10 transition-opacity" />
                           <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 text-white font-bold opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm text-xs">点击模拟扫码成功</div>
                        </div>
                        <button onClick={() => setLoginMethod('form')} className="text-xs text-indigo-600 font-bold hover:underline">&larr; 返回账号密码登录</button>
                        <div className="mt-3 pt-3 border-t border-slate-100 flex justify-center gap-2 text-xs text-slate-500">
                           {authType === 'login' ? <>还没有账号？ <span onClick={() => { setAuthType('register'); setError(''); }} className="text-indigo-600 font-bold cursor-pointer hover:underline">去注册</span></> : <>已有账号？ <span onClick={() => { setAuthType('login'); setError(''); }} className="text-indigo-600 font-bold cursor-pointer hover:underline">去登录</span></>}
                        </div>
                     </div>
                   )}
                   {loginMethod === 'form' && (
                     <div className="mt-4 pt-3 border-t border-slate-100 flex justify-center gap-2 text-xs text-slate-500">
                        {authType === 'login' ? <>还没有账号？ <span onClick={() => { setAuthType('register'); setError(''); }} className="text-indigo-600 font-bold cursor-pointer hover:underline">去注册</span></> : <>已有账号？ <span onClick={() => { setAuthType('login'); setError(''); }} className="text-indigo-600 font-bold cursor-pointer hover:underline">去登录</span></>}
                     </div>
                   )}
                </>
             ) : (
                <div className="animate-fade-in py-1 text-left">
                   {/* 完善信息引导页 (Gamification) */}
                   <div className="text-center mb-5">
                       <div className="w-14 h-14 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg animate-bounce">
                           <CheckCircle2 size={28} />
                       </div>
                       <h3 className="text-xl font-black text-slate-900">注册成功！</h3>
                       <p className="text-xs text-slate-500 mt-1">完善个人资料，最高可获 <span className="text-orange-500 font-bold">100 积分</span></p>
                   </div>

                   <div className="space-y-3 px-2">
                     <div>
                         <label className="text-[10px] font-bold text-slate-500 mb-1 block">您的职业 (奖励20积分)</label>
                         <div className="relative">
                             <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14}/>
                             <select 
                               value={onboardingData.job}
                               onChange={(e) => setOnboardingData({...onboardingData, job: e.target.value})}
                               className="w-full h-9 pl-9 bg-slate-50 border border-slate-200 rounded-lg outline-none text-xs font-bold text-slate-800 focus:border-indigo-500 transition-all appearance-none"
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
                         <label className="text-[10px] font-bold text-slate-500 mb-1 block">一句话介绍 (奖励30积分)</label>
                         <textarea 
                             value={onboardingData.bio}
                             onChange={(e) => setOnboardingData({...onboardingData, bio: e.target.value})}
                             placeholder="例如：专注Java后端的全栈开发者..."
                             className="w-full h-16 p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none text-xs text-slate-800 focus:border-indigo-500 transition-all resize-none"
                         />
                     </div>

                     <div className="bg-orange-50 rounded-lg p-2 flex items-center justify-between">
                         <span className="text-[10px] text-orange-600 font-bold">当前预计奖励</span>
                         <span className="text-sm font-black text-orange-600 flex items-center gap-1">
                            <Wallet size={14}/> +{calculateReward()}
                         </span>
                     </div>
                   </div>

                   <div className="mt-6 flex gap-3">
                      <button 
                          onClick={() => {
                              toast("已跳过完善，您可在【个人中心】随时补充", { description: "基础注册奖励 20 积分已到账" });
                              handleCompleteProfile(); 
                          }} 
                          className="flex-1 h-9 border border-slate-200 text-slate-500 rounded-lg font-bold text-xs hover:bg-slate-50 transition-all"
                      >
                          跳过
                      </button>
                      <button 
                          onClick={() => {
                              const points = calculateReward();
                              toast.success(`资料提交成功！`, { description: `🎉 恭喜！${points} 积分已发放到您的账户` });
                              handleCompleteProfile(); 
                          }} 
                          className="flex-[2] h-9 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold shadow-lg transition-all text-xs flex items-center justify-center gap-2"
                      >
                          领取奖励并登录 <ArrowUpRight size={14}/>
                      </button>
                   </div>
                </div>
             )}
          </div>
        </div>
      )}

      {/* ================= 12. 模拟弹窗 (上传 & 求资源) ================= */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setIsUploadOpen(false)}>
           <div className="bg-white rounded-2xl w-full max-w-[360px] p-6 relative animate-zoom-in" onClick={e => e.stopPropagation()}>
              <button onClick={() => setIsUploadOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800"><X size={20}/></button>
              <div className="text-center mb-6">
                 <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3"><UploadCloud size={24} /></div>
                 <h2 className="text-xl font-black text-slate-800 mb-2">上传资源</h2>
                 <p className="text-slate-500 text-xs">上传您的首个资源，即刻解锁<span className="text-indigo-600 font-bold">「创作中心」</span>权限！</p>
              </div>
              <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center hover:bg-slate-50 transition-colors cursor-pointer group" onClick={handleMockUpload}>
                 {uploadProgress > 0 ? (
                    <div className="space-y-3">
                       <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div></div>
                       <p className="text-xs font-bold text-blue-600">正在上传... {uploadProgress}%</p>
                    </div>
                 ) : (
                    <>
                       <UploadCloud size={32} className="mx-auto text-slate-300 group-hover:text-blue-500 transition-colors mb-2" />
                       <p className="font-bold text-slate-700 text-sm">点击选择文件</p>
                       <p className="text-xs text-slate-400 mt-1">支持 PDF, PPT, Word (Max 50MB)</p>
                    </>
                 )}
              </div>
           </div>
        </div>
      )}

      {isRequestOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setIsRequestOpen(false)}>
           <div className="bg-white rounded-2xl w-full max-w-[360px] p-6 relative animate-zoom-in" onClick={e => e.stopPropagation()}>
              <button onClick={() => setIsRequestOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800"><X size={20}/></button>
              <div className="text-center mb-5">
                 <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-2"><FileQuestion size={20} /></div>
                 <h2 className="text-lg font-black text-slate-800">发布求资源需求</h2>
                 <p className="text-slate-500 text-xs">找不到想要的？让万能的网友来帮你！</p>
              </div>
              <div className="space-y-3">
                 <div className="space-y-1"><label className="text-xs font-bold text-slate-700">需求标题</label><input type="text" placeholder="例如：2026年一级建造师考试真题..." className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:border-orange-500 focus:bg-white transition-all" /></div>
                 <div className="space-y-1"><label className="text-xs font-bold text-slate-700">详细描述</label><textarea placeholder="请详细描述您需要的资源类型、格式等要求..." className="w-full h-20 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:border-orange-500 focus:bg-white transition-all resize-none"></textarea></div>
                 <div className="space-y-1"><label className="text-xs font-bold text-slate-700">悬赏积分 (选填)</label><div className="flex gap-2">{[0, 10, 20, 50].map(score => (<button key={score} className="flex-1 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:border-orange-500 hover:text-orange-600 hover:bg-orange-50 transition-all">{score === 0 ? '无悬赏' : `${score} 积分`}</button>))}</div></div>
                 <button onClick={handleRequestSubmit} disabled={isLoading} className="w-full h-9 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-bold shadow-lg shadow-orange-200 mt-2 text-sm transition-all">{isLoading ? '提交中...' : '立即发布'}</button>
              </div>
           </div>
        </div>
      )}

    </div>
  );
}