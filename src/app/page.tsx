"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation'; 
import { 
  Search, ChevronRight, Sparkles, Users, Layers, X, Phone, PlayCircle, 
  MessageCircle, QrCode, Zap, Shield, Database, Mail, Clock, ThumbsUp, Eye, EyeOff, 
  Download, Activity, Flame, User, Briefcase, Lock, Check, ArrowUpRight,
  Send, Bot, UploadCloud, LogOut, LayoutDashboard, HelpCircle, FileQuestion, Bell,
  Wallet, FileText, Globe, CheckCircle2, AlertCircle, ShieldAlert 
} from "lucide-react";
import { toast } from 'sonner';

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
  role: 'user' | 'creator' | 'admin'; // ✨ 新增 admin 角色
  token: string;
  id: string;
  avatarColor?: string;
};

export default function Home() {
  const router = useRouter(); 
  const [scrolled, setScrolled] = useState(false);
  
  // --- 弹窗状态管理 ---
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  
  // --- 客服聊天状态 ---
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, text: "您好！我是知阁智能助手，有什么可以帮您？👋", isUser: false, time: "刚刚" }
  ]);
  const chatEndRef = useRef<HTMLDivElement>(null); 

  // --- 核心逻辑状态 ---
  const [user, setUser] = useState<UserType | null>(null);
  const [authType, setAuthType] = useState<'login' | 'register'>('register'); 
  const [authStep, setAuthStep] = useState<'form' | 'onboarding'>('form'); 
  const [loginMethod, setLoginMethod] = useState<'form' | 'wechat' | 'qq'>('form'); 
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0); 
  
  // --- 表单数据 ---
  const [formData, setFormData] = useState({ 
    account: '', password: '', confirmPassword: '', agreement: false, rememberMe: false, username: '' 
  });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // --- 打字机特效状态 ---
  const [placeholder, setPlaceholder] = useState("");
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const SEARCH_PLACEHOLDERS = ["AI 学习入门基础", "Python 自动化办公脚本", "咖啡店创业计划书", "大厂面试题库 Java版"];

  // --- 静态数据 (保持不变) ---
  const HOT_FILES = [
    { id: 1, title: "2026 AIGC 产业落地白皮书.pdf", author: "智库研究", size: "15MB", price: 19.9, ext: "PDF", tag: "🔥 热销", color: "text-red-500 bg-red-100", views: 5234, downloads: 1234, purchases: 892 },
    { id: 2, title: "SaaS 产品经理进阶图谱 (高清版).png", author: "老K", size: "5MB", price: 9.9, ext: "IMG", tag: "⭐ 推荐", color: "text-blue-500 bg-blue-100", views: 3456, downloads: 892, purchases: 567 },
    { id: 3, title: "互联网大厂薪资职级表_2025最新版.xlsx", author: "HR老王", size: "2.1MB", price: 29.9, ext: "XLS", tag: "🚀 爆款", color: "text-green-500 bg-green-100", views: 8923, downloads: 2345, purchases: 1567 },
    { id: 4, title: "商业配音素材包合集 (无损音质).zip", author: "配音组", size: "2GB", price: 0, ext: "ZIP", tag: "� 免费", color: "text-green-500 bg-green-100", views: 2134, downloads: 567, purchases: 0 },
  ];
  const LATEST_POSTS = [
    { id: 1, title: "独立开发者如何冷启动？", desc: "从0到1万月活...", author: "SuperIndie", time: "2h前", avatar: "bg-blue-500", letter: "S", views: 1234, likes: 89, bookmarks: 45, isNew: true },
    { id: 2, title: "Next.js 15 踩坑指南", desc: "关于服务端渲染...", author: "全栈哥", time: "5h前", avatar: "bg-purple-500", letter: "Z", views: 2345, likes: 156, bookmarks: 78, isNew: true },
    { id: 3, title: "如何提高知识变现转化率？", desc: "从内容创作到营销推广...", author: "变现专家", time: "1天前", avatar: "bg-green-500", letter: "B", views: 3456, likes: 234, bookmarks: 123 },
    { id: 4, title: "如何打造个人知识品牌？", desc: "从内容定位到粉丝运营...", author: "品牌专家", time: "2天前", avatar: "bg-orange-500", letter: "P", views: 1890, likes: 123, bookmarks: 67 },
  ];
  const FEATURES_CORE = [
    { icon: Layers, title: "文件管理", desc: "支持多种格式文件的上传、存储和管理，让你的文件井井有条", color: "text-blue-600", bg: "bg-blue-100", gradient: "bg-[#E1F5FE]" },
    { icon: Wallet, title: "知识分享", desc: "将你的知识和经验分享给更多人，帮助他人的同时获得收益", color: "text-green-600", bg: "bg-green-100", gradient: "bg-[#E8F5E8]" },
    { icon: Users, title: "社区互动", desc: "加入志同道合的社区，与他人交流学习，共同成长", color: "text-purple-600", bg: "bg-purple-100", gradient: "bg-[#F3E5F5]" },
  ];
  const PLATFORM_FEATURES = [
    { icon: Zap, title: "简单高效", desc: "直观的界面设计，让管理变得轻松简单", color: "text-blue-600", bg: "bg-[#E1F5FE]" },
    { icon: Shield, title: "版权保护", desc: "区块链存证，全网监测侵权行为", color: "text-green-600", bg: "bg-[#E8F5E8]" },
    { icon: Database, title: "无限空间", desc: "会员专享无限存储，大文件秒传", color: "text-purple-600", bg: "bg-[#F3E5F5]" },
    { icon: Globe, title: "全网分发", desc: "一键同步到多个平台，最大化影响力", color: "text-orange-600", bg: "bg-[#FFF3E0]" },
  ];
  const STATS = [
    { icon: Database, num: "10GB+", label: "存储空间", color: "text-blue-600", bg: "bg-blue-100" },
    { icon: FileText, num: "多种", label: "格式支持", color: "text-green-600", bg: "bg-green-100" },
    { icon: Shield, num: "安全", label: "版权保护", color: "text-purple-600", bg: "bg-purple-100" },
    { icon: Zap, num: "高效", label: "极速处理", color: "text-orange-600", bg: "bg-orange-100" },
  ];

  // 用户评价数据
  const USER_TESTIMONIALS = [
    {
      id: 1,
      name: "张先生",
      avatar: "bg-blue-500",
      letter: "张",
      rating: 5,
      content: "平台使用起来非常方便，上传文件速度快，收益也很可观，是一个非常好的知识变现平台。",
      bg: "bg-[#E1F5FE]"
    },
    {
      id: 2,
      name: "李女士",
      avatar: "bg-purple-500",
      letter: "李",
      rating: 5,
      content: "在这里不仅可以分享知识，还能认识很多志同道合的朋友，社区氛围非常好。",
      bg: "bg-[#F3E5F5]"
    },
    {
      id: 3,
      name: "王先生",
      avatar: "bg-green-500",
      letter: "王",
      rating: 4,
      content: "版权保护功能很实用，让我不用担心自己的原创内容被侵权，非常安心。",
      bg: "bg-[#E8F5E8]"
    }
  ];

  // --- Effect: 自动滚动到底部 (客服) ---
  useEffect(() => {
    if (isChatOpen) {
        setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    }
  }, [messages, isChatOpen]);

  // --- 初始化: 检查 Session ---
  useEffect(() => {
    const storedUser = localStorage.getItem('zhige_user');
    if (storedUser) {
        try {
            setUser(JSON.parse(storedUser));
        } catch(e) {}
    }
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
  };

  // --- 1. 登录逻辑 (包含管理员判断) ---
  const handleAuthSubmit = async () => {
    setError('');
    if (!formData.account) return setError('请输入账号');
    if (!formData.password) return setError('请输入密码');
    
    if (authType === 'register') {
       if (!formData.username) return setError('请输入用户名');
       if (formData.password !== formData.confirmPassword) return setError('两次密码不一致');
       if (!formData.agreement) return setError('请阅读并同意用户协议');
    }

    setIsLoading(true);

    setTimeout(() => {
        setIsLoading(false);
        
        // 🚨 管理员账号判断 (Hardcoded for demo)
        if (formData.account === 'admin' && formData.password === 'admin') {
            const adminUser: UserType = {
                username: "SystemAdmin",
                role: 'admin',
                token: "admin-secret-token",
                id: "001",
                avatarColor: "bg-red-600"
            };
            localStorage.setItem('zhige_user', JSON.stringify(adminUser));
            localStorage.setItem('zhige_token', adminUser.token);
            setUser(adminUser);
            setIsLoginOpen(false);
            toast.success("管理员登录成功", { description: "您已进入管理模式，点击右上角进入后台" });
            return; // ❌ 不跳转，留在首页
        }

        // 普通用户登录
        const mockUser: UserType = {
            username: authType === 'register' ? formData.username : "测试用户",
            role: 'user', 
            token: "mock-jwt-token-xyz-123",
            id: "88293",
            avatarColor: "bg-blue-600"
        };
        localStorage.setItem('zhige_user', JSON.stringify(mockUser));
        localStorage.setItem('zhige_token', mockUser.token);
        setUser(mockUser);
        setIsLoginOpen(false);
        toast.success(`登录成功！欢迎回来，${mockUser.username}`);
    }, 1000);
  };

  const handleCompleteProfile = async () => {
    setIsLoading(true);
    setTimeout(() => {
        setIsLoading(false);
        toast.success("🎉 100 积分已到账！");
        setIsLoginOpen(false); 
        setAuthStep('form');
    }, 800);
  };

  const handleLogout = () => {
    localStorage.removeItem('zhige_user');
    localStorage.removeItem('zhige_token');
    setUser(null);
    toast.info("已退出登录");
    router.push('/');
  };

  // --- 2. 模拟文件上传与权限升级 ---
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
                  
                  if (user && user.role === 'user') {
                      const upgradedUser: UserType = { ...user, role: 'creator' };
                      setUser(upgradedUser);
                      localStorage.setItem('zhige_user', JSON.stringify(upgradedUser));
                      toast.success("恭喜！首个文件上传成功", {
                          description: "🎉 您已解锁【创作中心】权限，快去管理后台看看吧！"
                      });
                  } else {
                      toast.success("上传成功！");
                  }
              }, 500);
          }
      }, 300);
  };

  // --- 3. 模拟发布需求 ---
  const handleRequestSubmit = () => {
      setIsLoading(true);
      setTimeout(() => {
          setIsLoading(false);
          setIsRequestOpen(false);
          toast.success("需求发布成功！", {
              description: "审核通过后将展示在悬赏大厅，请留意通知。"
          });
      }, 800);
  };

  // --- 客服发送消息逻辑 ---
  const handleSendMessage = (text: string = chatInput) => {
    if (!text.trim()) return;
    
    const newUserMsg: Message = {
      id: Date.now(),
      text: text,
      isUser: true,
      time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
    };
    setMessages(prev => [...prev, newUserMsg]);
    setChatInput(""); 

    setTimeout(() => {
      let replyText = "感谢您的反馈，我们会继续改进！";
      if (text.includes("后台")) replyText = "上传任意文件后，系统会自动为您开通管理后台权限。🚀";
      else if (text.includes("充值")) replyText = "您可以在【个人中心】->【我的钱包】中进行充值。💰";
      else replyText = "收到您的消息，人工客服稍后介入。";

      const newBotMsg: Message = {
        id: Date.now() + 1,
        text: replyText,
        isUser: false,
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
      };
      setMessages(prev => [...prev, newBotMsg]);
    }, 600); 
  };

  // --- 特效 ---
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
      
      {/* ================= 1. 导航栏 ================= */}
      <nav className={`fixed top-0 z-50 w-full transition-all duration-300 ${scrolled ? 'bg-white/90 backdrop-blur-md shadow-sm py-2' : 'bg-transparent py-4'}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-10">
            <div className="flex items-center gap-2 text-2xl font-black tracking-tight cursor-pointer">
              <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-md transition-colors ${scrolled ? 'bg-indigo-600 text-white' : 'bg-white text-indigo-600'}`}>阁</span>
              <span className={`transition-colors font-bold ${scrolled ? 'text-slate-800' : 'text-white'}`}>知阁 ZhiGe</span>
            </div>
            <div className={`hidden md:flex items-center gap-8 text-[15px] font-bold transition-colors ${scrolled ? 'text-slate-600' : 'text-white/90'}`}>
              <a href="#" className="hover:opacity-75 transition-opacity">首页</a>
              <a href="#" className="hover:opacity-75 transition-opacity">数据仪表</a>
              <a href="#" className="hover:opacity-75 transition-opacity">文件市场</a>
              <a href="#" className="hover:opacity-75 transition-opacity">社区互动</a>
              <a href="#" className="hover:opacity-75 transition-opacity">版块广场</a>
              <a href="#" className="hover:opacity-75 transition-opacity">充值中心</a>
              <a href="#" className="hover:opacity-75 transition-opacity">更多功能</a>
              <a href="#" className="flex items-center gap-1 text-yellow-400 hover:text-yellow-300 font-bold"><Sparkles size={14}/> 会员</a>
            </div>
          </div>
          <div className="flex items-center gap-4">
            
            {/* 引流功能：发布需求 */}
            <button 
                onClick={() => handleAuthCheck(() => setIsRequestOpen(true), "登录后才能发布需求")}
                className={`hidden md:flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full border transition-all ${scrolled ? 'border-orange-200 text-orange-600 hover:bg-orange-50' : 'border-white/30 text-white hover:bg-white/10'}`}
            >
                <FileQuestion size={14} /> 发布需求
            </button>

            {/* 核心功能：上传投稿 */}
            <button 
                onClick={() => handleAuthCheck(() => setIsUploadOpen(true), "登录后才能上传资源")}
                className={`h-9 px-5 rounded-full text-xs font-bold flex items-center gap-2 transition-all shadow-lg hover:scale-105 active:scale-95 ${scrolled ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-white text-indigo-600 hover:bg-indigo-50'}`}
            >
                <UploadCloud size={14} /> 上传投稿
            </button>

            {user ? (
               <div className="flex items-center gap-4 animate-fade-in ml-2">
                  
                  {/* 🚨 管理员专属入口 */}
                  {user.role === 'admin' && (
                      <button 
                        onClick={() => router.push('/admin')}
                        className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-all flex items-center gap-1 bg-red-600 text-white border-red-600 hover:bg-red-700 shadow-md`}
                        title="进入总控台"
                      >
                        <ShieldAlert size={14}/> 管理后台
                      </button>
                  )}

                  {/* 创作者入口 */}
                  {user.role === 'creator' && (
                      <button 
                        onClick={() => router.push('/dashboard')}
                        className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-all flex items-center gap-1 ${scrolled ? 'border-indigo-600 text-indigo-600 hover:bg-indigo-50' : 'border-white/50 text-white hover:bg-white/10'}`}
                        title="进入创作中心"
                      >
                        <LayoutDashboard size={14}/> 创作中心
                      </button>
                  )}

                  {/* 用户下拉菜单 */}
                  <div className="relative group py-2">
                      <div className="flex items-center gap-2 cursor-pointer">
                          <div className={`w-9 h-9 ${user.avatarColor || 'bg-blue-600'} rounded-full flex items-center justify-center text-white text-xs font-bold border-2 border-white shadow-sm`}>
                              {user.username.charAt(0)}
                          </div>
                      </div>
                      
                      <div className="absolute right-0 top-full pt-2 w-32 hidden group-hover:block animate-fade-in z-50">
                          <div className="bg-white rounded-xl shadow-xl border border-slate-100 p-1">
                              <div className="px-3 py-2 text-xs text-slate-400 border-b border-slate-50 mb-1 truncate">
                                  {user.username}
                              </div>
                              <button onClick={handleLogout} className="w-full text-left px-3 py-2 text-xs font-bold text-slate-500 hover:bg-red-50 hover:text-red-600 rounded-lg flex items-center gap-2 transition-colors">
                                  <LogOut size={12}/> 退出登录
                              </button>
                          </div>
                      </div>
                  </div>
               </div>
            ) : (
               <>
                 <button onClick={() => openAuth('login')} className={`font-bold transition-colors ml-2 ${scrolled ? 'text-slate-500 hover:text-indigo-600' : 'text-white/90 hover:text-white'}`}>登录</button>
               </>
            )}
          </div>
        </div>
      </nav>

      {/* ================= 2. Hero 区域 (保持不变) ================= */}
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
            {FEATURES_CORE.map((item, idx) => (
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

      {/* ================= 4. 精彩内容 ================= */}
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
                     {HOT_FILES.map((file, i) => (
                        <div key={file.id} className="flex gap-4 items-start p-3 rounded-xl hover:bg-slate-50 transition-all cursor-pointer">
                           <div className="text-xl font-bold w-6 text-center text-slate-300">{i+1}</div>
                           <div className="flex-1">
                              <h4 className="font-bold text-slate-800 text-sm">{file.title}</h4>
                              <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                                 <span>{file.size}</span>
                                 <span className={`font-bold ${file.price > 0 ? 'text-red-500' : 'text-green-500'}`}>{file.price > 0 ? `¥${file.price}` : '免费'}</span>
                              </div>
                              <div className="flex items-center gap-3 text-xs mt-1">
                                 <div className="flex items-center gap-1 text-blue-600">
                                    <Eye size={12} />
                                    <span>{file.views}</span>
                                 </div>
                                 <div className="flex items-center gap-1 text-green-600">
                                    <Download size={12} />
                                    <span>{file.downloads}</span>
                                 </div>
                                 <div className="flex items-center gap-1 text-purple-600">
                                    <Wallet size={12} />
                                    <span>{file.purchases}</span>
                                 </div>
                              </div>
                           </div>
                           <div className={`text-xs font-bold px-2 py-0.5 rounded-full ${file.color}`}>{file.tag}</div>
                        </div>
                     ))}
                  </div>
                  <div className="mt-6 text-right">
                     <button className="text-blue-600 font-bold text-xs flex items-center gap-1 justify-end">
                        <span>查看全部</span> <ChevronRight size={14} />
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
                     {LATEST_POSTS.map((post) => (
                        <div key={post.id} className="flex gap-4 items-start p-3 rounded-xl hover:bg-slate-50 transition-all cursor-pointer">
                           <div className={`w-8 h-8 rounded-full ${post.avatar} text-white flex items-center justify-center font-bold text-xs`}>{post.letter}</div>
                           <div className="flex-1">
                              <div className="flex items-center gap-2">
                                 <h4 className="font-bold text-slate-800 text-sm">{post.title}</h4>
                                 {post.isNew && (
                                    <span className="text-xs font-bold px-2 py-0.5 bg-red-500 text-white rounded-full shadow-md animate-pulse">NEW</span>
                                 )}
                              </div>
                              <p className="text-xs text-slate-500 mt-1">{post.desc}</p>
                              <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                                 <span>{post.author}</span>
                                 <span>·</span>
                                 <span>{post.time}</span>
                              </div>
                           </div>
                           <div className="flex items-center gap-3 px-3 py-2 bg-slate-50 rounded-full">
                              <div className="flex items-center gap-1 text-xs text-blue-600">
                                 <Eye size={12} />
                                 <span>{post.views}</span>
                              </div>
                              <div className="flex items-center gap-1 text-xs text-red-500">
                                 <ThumbsUp size={12} />
                                 <span>{post.likes}</span>
                              </div>
                              <div className="flex items-center gap-1 text-xs text-purple-600">
                                 <FileText size={12} />
                                 <span>{post.bookmarks}</span>
                              </div>
                           </div>
                        </div>
                     ))}
                  </div>
                  <div className="mt-6 text-right">
                     <button className="text-purple-600 font-bold text-xs flex items-center gap-1 justify-end">
                        <span>查看全部</span> <ChevronRight size={14} />
                     </button>
                  </div>
               </div>
            </div>
         </div>
      </div>

      {/* ================= 5. 数据统计 ================= */}
      <div className="py-16 bg-white">
         <div className="max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
               {STATS.map((item, i) => (
                 <div key={i} className="flex flex-col items-center group cursor-default transition-all duration-300 hover:scale-105 hover:shadow-lg animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
                    <div className={`w-20 h-20 ${item.bg} rounded-xl flex items-center justify-center mb-5 transition-all duration-300 group-hover:rotate-12 group-hover:scale-110`}>
                       <item.icon size={40} className={item.color} strokeWidth={2} />
                    </div>
                    <h3 className="text-4xl font-bold text-slate-800 mb-2 transition-all duration-300 group-hover:text-indigo-600">{item.num}</h3>
                    <p className="text-base text-slate-500 font-bold transition-all duration-300 group-hover:text-indigo-600">{item.label}</p>
                 </div>
               ))}
            </div>
         </div>
      </div>

      {/* ================= 6. 平台特色 ================= */}
      <div className="py-16 bg-white">
         <div className="max-w-7xl mx-auto px-4 md:px-6">
            <div className="text-center mb-12">
               <h2 className="text-3xl font-black text-slate-800 mb-2">平台特色</h2>
               <p className="text-slate-600">为什么选择我们？</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
               {PLATFORM_FEATURES.map((item, i) => (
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

      {/* ================= 7. 用户评价 ================= */}
      <div className="py-16 bg-white">
         <div className="max-w-7xl mx-auto px-4 md:px-6">
            <div className="text-center mb-12">
               <h2 className="text-3xl font-black text-slate-800 mb-2">用户评价</h2>
               <p className="text-slate-600">来自真实用户的使用反馈</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               {USER_TESTIMONIALS.map((testimonial, i) => (
                 <div key={testimonial.id} className={`${testimonial.bg} rounded-[1.5rem] p-8 hover:-translate-y-2 transition-all duration-300`}>
                    <div className="flex items-center gap-4 mb-5">
                       <div className={`w-12 h-12 rounded-full ${testimonial.avatar} text-white flex items-center justify-center font-bold text-lg`}>
                          {testimonial.letter}
                       </div>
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
      
         {/* 中间联系和关注区域 */}
         <div className="max-w-7xl mx-auto px-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
               {/* 联系我们 */}
               <div>
                  <h3 className="text-lg font-bold mb-6 text-slate-800">有疑问？联系我们</h3>
                  <p className="text-slate-500 text-sm mb-6">如果您有任何问题或建议，欢迎通过以下方式与我们联系。我们会在24小时内回复您。</p>
                  <div className="space-y-4">
                     <div className="flex items-center gap-3">
                        <Phone size={16} className="text-blue-400" />
                        <span className="text-slate-600 text-sm">客服热线 029-123-4567</span>
                     </div>
                     <div className="flex items-center gap-3">
                        <Mail size={16} className="text-blue-400" />
                        <span className="text-slate-600 text-sm">电子邮箱 yunshun@zhige.com</span>
                     </div>
                     <div className="flex items-center gap-3">
                        <Clock size={16} className="text-blue-400" />
                        <span className="text-slate-600 text-sm">工作时间 周一至周五 9:00-21:00</span>
                     </div>
                     <button 
                        onClick={() => handleAuthCheck(() => setIsContactOpen(true), "登录后才能在线留言")}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2 rounded-full transition-all text-sm"
                     >
                        <MessageCircle size={14} />
                        在线留言
                     </button>
                  </div>
               </div>
               
               {/* 关注我们 */}
               <div>
                  <h3 className="text-lg font-bold mb-6 text-slate-800">关注我们</h3>
                  <div className="grid grid-cols-3 gap-4">
                     <div className="text-center">
                        <div className="bg-white p-4 rounded-lg mb-2 flex items-center justify-center border border-slate-200 shadow-sm">
                           <QrCode size={120} className="text-slate-900" />
                        </div>
                        <p className="text-slate-700 text-xs font-medium">微信公众号</p>
                        <p className="text-slate-500 text-xs">关注我们的微信公众号</p>
                     </div>
                     <div className="text-center">
                        <div className="bg-white p-4 rounded-lg mb-2 flex items-center justify-center border border-slate-200 shadow-sm">
                           <QrCode size={120} className="text-slate-900" />
                        </div>
                        <p className="text-slate-700 text-xs font-medium">微信小程序</p>
                        <p className="text-slate-500 text-xs">使用我们的微信小程序</p>
                     </div>
                     <div className="text-center">
                        <div className="bg-white p-4 rounded-lg mb-2 flex items-center justify-center border border-slate-200 shadow-sm">
                           <QrCode size={120} className="text-slate-900" />
                        </div>
                        <p className="text-slate-700 text-xs font-medium">新浪微博</p>
                        <p className="text-slate-500 text-xs">关注我们的新浪微博</p>
                     </div>
                  </div>
               </div>
            </div>
         </div>
         
         {/* 底部版权区域 */}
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
      {isChatOpen && (
        <div className="fixed bottom-24 right-10 w-[320px] h-[450px] bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-slide-up origin-bottom-right z-[999] flex flex-col">
           <div className="bg-indigo-600 p-3 flex justify-between items-center text-white shrink-0">
              <div className="flex items-center gap-2">
                 <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm"><Bot size={18}/></div>
                 <div><h3 className="font-bold text-sm">知阁智能客服</h3><div className="flex items-center gap-1 opacity-80"><span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span><span className="text-[10px]">在线中</span></div></div>
              </div>
              <button onClick={() => setIsChatOpen(false)} className="p-1.5 hover:bg-white/20 rounded-full"><X size={16}/></button>
           </div>
           <div className="flex-1 bg-slate-50 p-3 overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:bg-slate-200 [&::-webkit-scrollbar-track]:bg-transparent">
              <div className="space-y-3 pb-2">
                  {messages.map((msg) => (
                     <div key={msg.id} className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed shadow-sm ${msg.isUser ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'}`}>{msg.text}</div>
                     </div>
                  ))}
              </div>
              <div className="mt-4 mb-2">
                 <p className="text-[10px] text-slate-400 mb-2 px-1">猜您想问：</p>
                 <div className="flex flex-wrap gap-2">
                    {["💰 如何充值?", "⏳ 审核要多久?", "🚀 如何开通后台?", "💸 怎么提现?"].map((q, i) => (
                       <button key={i} onClick={() => handleSendMessage(q)} className="text-[10px] bg-white border border-indigo-100 text-indigo-600 px-2 py-1 rounded-full hover:bg-indigo-50 shadow-sm active:scale-95">{q}</button>
                    ))}
                 </div>
              </div>
              <div ref={chatEndRef} />
           </div>
           <div className="bg-white px-4 py-2 border-t border-slate-100 grid gap-1.5 shrink-0 relative z-10">
              <div className="flex items-center gap-2 text-[10px] text-slate-400"><Clock size={12} className="text-indigo-500"/><span>周一到周五 9:00-21:00</span></div>
              <div className="flex items-center gap-2 text-[10px] text-slate-400"><Phone size={12} className="text-indigo-500"/><span>029-123456</span></div>
              <div className="flex items-center gap-2 text-[10px] text-slate-400"><Mail size={12} className="text-indigo-500"/><span>yunshun@163.com</span></div>
           </div>
           <div className="p-3 bg-slate-50 border-t border-slate-100 shrink-0">
              <div className="relative flex items-center gap-2">
                 <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()} placeholder="输入问题..." className="flex-1 h-9 pl-3 pr-10 bg-white rounded-full border border-slate-200 outline-none focus:border-indigo-500 text-xs text-slate-800" />
                 <button onClick={() => handleSendMessage()} className="absolute right-1 top-1 w-7 h-7 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center shadow-md active:scale-90"><Send size={14} className="ml-0.5" /></button>
              </div>
           </div>
        </div>
      )}
      <div className="fixed bottom-10 right-10 z-40">
         <button onClick={() => setIsChatOpen(!isChatOpen)} className={`w-14 h-14 rounded-full shadow-[0_4px_20px_0_rgba(99,102,241,0.5)] flex items-center justify-center hover:scale-110 transition-transform group animate-bounce-slow ${isChatOpen ? 'bg-white text-indigo-600 rotate-90' : 'bg-indigo-600 hover:bg-indigo-500 text-white'}`}>
            {isChatOpen ? <X size={28} /> : <MessageCircle size={28} />}
         </button>
      </div>

      {/* ================= 10. 登录/注册弹窗 ================= */}
      {isLoginOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setIsLoginOpen(false)}>
          <div className="bg-white rounded-[1.5rem] p-6 w-full max-w-[320px] max-h-[85vh] overflow-y-auto text-center shadow-2xl relative animate-zoom-in [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:bg-slate-200 [&::-webkit-scrollbar-track]:bg-transparent" onClick={e => e.stopPropagation()}>
             <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
             <button onClick={() => setIsLoginOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 p-1 rounded-full bg-slate-50 hover:bg-slate-100"><X size={18}/></button>
             
             {authStep === 'form' ? (
                <>
                   <h2 className="text-lg font-black text-slate-800 mb-1 mt-1">
                      {loginMethod === 'form' ? (authType === 'login' ? '欢迎回来' : '加入知阁') : `${loginMethod === 'wechat' ? '微信' : 'QQ'}扫码${authType === 'register' ? '注册' : '登录'}`}
                   </h2>
                   <p className="text-slate-500 text-[10px] mb-5">
                      {loginMethod === 'form' ? (authType === 'login' ? '继续您的知识变现之旅' : '开启知识变现之旅') : '请使用手机扫一扫'}
                   </p>
                   {loginMethod === 'form' && (
                     <div className="animate-fade-in">
                        <div className="space-y-2.5">
                            {authType === 'register' && (
                              <div className="relative">
                                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16}/>
                                  <input type="text" placeholder="用户名" value={formData.username} onChange={e => handleInputChange('username', e.target.value)} className="w-full h-10 pl-9 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-bold text-slate-800 placeholder:font-medium text-xs" />
                              </div>
                            )}
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16}/>
                                <input type="text" placeholder="手机号 / 邮箱" value={formData.account} onChange={e => handleInputChange('account', e.target.value)} className="w-full h-10 pl-9 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-bold text-slate-800 placeholder:font-medium text-xs" />
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16}/>
                                <input type={showPassword ? "text" : "password"} placeholder="密码" value={formData.password} onChange={e => handleInputChange('password', e.target.value)} className="w-full h-10 pl-9 pr-9 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-bold text-slate-800 placeholder:font-medium text-xs" />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">{showPassword ? <EyeOff size={14}/> : <Eye size={14}/>}</button>
                            </div>
                            {authType === 'register' && (
                              <div className="relative">
                                  <CheckCircle2 className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16}/>
                                  <input type="password" placeholder="确认密码" value={formData.confirmPassword} onChange={e => handleInputChange('confirmPassword', e.target.value)} className="w-full h-10 pl-9 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-bold text-slate-800 placeholder:font-medium text-xs" />
                              </div>
                            )}
                            {error && <div className="text-red-500 text-[10px] flex items-center justify-center gap-1 bg-red-50 p-1.5 rounded"><AlertCircle size={10}/> {error}</div>}
                            <button onClick={handleAuthSubmit} disabled={isLoading} className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold shadow-lg mt-2 text-sm">{isLoading ? '处理中...' : (authType === 'login' ? '立即登录' : '注册账号')}</button>
                        </div>
                        <div className="my-5 flex items-center gap-3"><div className="h-[1px] bg-slate-100 flex-1"></div><span className="text-[10px] text-slate-400 font-bold">{authType === 'login' ? '快捷登录' : '快捷注册'}</span><div className="h-[1px] bg-slate-100 flex-1"></div></div>
                        <div className="flex justify-center gap-6">
                            <button onClick={() => setLoginMethod('wechat')} className="group flex flex-col items-center gap-1"><div className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center group-hover:scale-110 transition-all bg-white p-[6px]"><img src="/微信图标.jpg" alt="WeChat" className="w-full h-full object-cover rounded-md" /></div><span className="text-[10px] text-slate-400">微信</span></button>
                            <button onClick={() => setLoginMethod('qq')} className="group flex flex-col items-center gap-1"><div className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center group-hover:scale-110 transition-all bg-white p-[4px]"><img src="/QQ图标.jpeg" alt="QQ" className="w-full h-full object-contain" /></div><span className="text-[10px] text-slate-400">QQ</span></button>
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
                     </div>
                   )}
                   {loginMethod === 'form' && (
                     <div className="mt-5 pt-3 border-t border-slate-100 flex justify-center gap-2 text-xs text-slate-500">
                        {authType === 'login' ? <>还没有账号？ <span onClick={() => { setAuthType('register'); setError(''); }} className="text-indigo-600 font-bold cursor-pointer hover:underline">去注册</span></> : <>已有账号？ <span onClick={() => { setAuthType('login'); setError(''); }} className="text-indigo-600 font-bold cursor-pointer hover:underline">去登录</span></>}
                     </div>
                   )}
                </>
             ) : (
                <div className="animate-fade-in py-2">
                   <div className="w-14 h-14 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg animate-bounce"><CheckCircle2 size={28} /></div>
                   <h3 className="text-lg font-black text-slate-900 mb-1">注册成功！</h3>
                   <div className="space-y-3">
                      <div className="relative"><Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16}/><select className="w-full h-10 pl-9 bg-slate-50 border border-slate-200 rounded-lg outline-none text-xs font-bold text-slate-800"><option>选择您的职业</option><option>开发者</option><option>设计师</option></select></div>
                      <button onClick={handleCompleteProfile} disabled={isLoading} className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold shadow-lg transition-all text-sm">进入首页</button>
                   </div>
                </div>
             )}
          </div>
        </div>
      )}

      {/* ================= 12. 文件上传弹窗 (模拟升级) ================= */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setIsUploadOpen(false)}>
           <div className="bg-white rounded-2xl w-full max-w-md p-8 relative animate-zoom-in" onClick={e => e.stopPropagation()}>
              <button onClick={() => setIsUploadOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800"><X size={20}/></button>
              
              <div className="text-center mb-8">
                 <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <UploadCloud size={32} />
                 </div>
                 <h2 className="text-2xl font-black text-slate-800 mb-2">上传资源</h2>
                 <p className="text-slate-500 text-sm">上传您的首个资源，即刻解锁<span className="text-indigo-600 font-bold">「创作中心」</span>权限！</p>
              </div>

              <div className="border-2 border-dashed border-slate-300 rounded-2xl p-10 text-center hover:bg-slate-50 transition-colors cursor-pointer group" onClick={handleMockUpload}>
                 {uploadProgress > 0 ? (
                    <div className="space-y-3">
                       <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                       </div>
                       <p className="text-xs font-bold text-blue-600">正在上传... {uploadProgress}%</p>
                    </div>
                 ) : (
                    <>
                       <UploadCloud size={40} className="mx-auto text-slate-300 group-hover:text-blue-500 transition-colors mb-3" />
                       <p className="font-bold text-slate-700">点击选择文件</p>
                       <p className="text-xs text-slate-400 mt-1">支持 PDF, PPT, Word (Max 50MB)</p>
                    </>
                 )}
              </div>
           </div>
        </div>
      )}

      {/* ================= 13. 求资源弹窗 (新增) ================= */}
      {isRequestOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setIsRequestOpen(false)}>
           <div className="bg-white rounded-2xl w-full max-w-md p-8 relative animate-zoom-in" onClick={e => e.stopPropagation()}>
              <button onClick={() => setIsRequestOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800"><X size={20}/></button>
              
              <div className="text-center mb-6">
                 <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <FileQuestion size={24} />
                 </div>
                 <h2 className="text-xl font-black text-slate-800">发布求资源需求</h2>
                 <p className="text-slate-500 text-xs">找不到想要的？让万能的网友来帮你！</p>
              </div>

              <div className="space-y-4">
                 <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">需求标题</label>
                    <input type="text" placeholder="例如：2026年一级建造师考试真题..." className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:border-orange-500 focus:bg-white transition-all" />
                 </div>
                 <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">详细描述</label>
                    <textarea placeholder="请详细描述您需要的资源类型、格式等要求..." className="w-full h-24 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:border-orange-500 focus:bg-white transition-all resize-none"></textarea>
                 </div>
                 <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">悬赏积分 (选填)</label>
                    <div className="flex gap-2">
                       {[0, 10, 20, 50].map(score => (
                          <button key={score} className="flex-1 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:border-orange-500 hover:text-orange-600 hover:bg-orange-50 transition-all">{score === 0 ? '无悬赏' : `${score} 积分`}</button>
                       ))}
                    </div>
                 </div>
                 
                 <button onClick={handleRequestSubmit} disabled={isLoading} className="w-full h-10 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-bold shadow-lg shadow-orange-200 mt-2 text-sm transition-all">
                    {isLoading ? '提交中...' : '立即发布'}
                 </button>
              </div>
           </div>
        </div>
      )}

    </div>
  );
}