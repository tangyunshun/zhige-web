"use client";

import React, { useEffect, useState, useRef } from "react";
import { 
  User, Briefcase, Camera, Sparkles, Phone, Smartphone, Zap, 
  ArrowLeft, Check, Upload, Hash, LayoutGrid, ChevronDown, 
  Award, Crown, Palette, CheckCircle2, Save, Loader2, Mail, Wallet,
  Info, X, ChevronRight, Trophy, Star, Search
} from "lucide-react";
import { getUserProfile, updateProfile } from "@/actions/profile";
import { toast } from "sonner"; 
import { useRouter } from "next/navigation";

// --- 静态配置 ---
const INDUSTRIES = [ "互联网 / AI", "金融 / 投资", "教育 / 科研", "文化 / 传媒", "自由职业", "其他行业" ];
const POSITIONS = [ "创始人", "产品经理", "全栈开发者", "设计师", "运营", "学生" ];
const SYSTEM_AVATARS = [
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Alexander&backgroundColor=b6e3f4", 
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Felix&backgroundColor=d1d4f9",      
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Lisa&backgroundColor=ffdfbf",       
  "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Tiger",    
  "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Cat",
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Nolan&backgroundColor=c0aede",
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Jessica&backgroundColor=fdcce5",
  "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Bear"      
];

// 👑 等级规则定义 (知阁规范)
const LEVEL_RULES = [
  { lv: 1, xp: 0, title: "知阁萌新", color: "text-slate-500", bg: "bg-slate-500", border: "border-slate-200", privileges: ["基础下载/上传", "每日签到 +5 XP"] },
  { lv: 2, xp: 500, title: "进阶学徒", color: "text-emerald-500", bg: "bg-emerald-500", border: "border-emerald-200", privileges: ["每日签到积分 +10%", "专属身份标识"] },
  { lv: 3, xp: 2000, title: "资深行家", color: "text-blue-500", bg: "bg-blue-500", border: "border-blue-200", privileges: ["提现手续费降至 3%", "优先审核通道"] },
  { lv: 4, xp: 8000, title: "领域专家", color: "text-violet-500", bg: "bg-violet-500", border: "border-violet-200", privileges: ["购买资源 9.5 折", "专属客服"] },
  { lv: 5, xp: 20000, title: "传奇宗师", color: "text-amber-500", bg: "bg-amber-500", border: "border-amber-200", privileges: ["提现手续费 1%", "全站流量扶持", "年度礼盒"] },
];

export default function SettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<any>({
    nickname: '',
    gender: 0,
    position: '',
    industry: '',
    bio: '',
    phone: ''
  });
  const [refreshKey, setRefreshKey] = useState(0);
  
  const [avatarUrl, setAvatarUrl] = useState(SYSTEM_AVATARS[0]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [socials, setSocials] = useState({ wechat: false, alipay: false, weibo: false, qq: false });
  
  // 游戏化状态
  const [completeness, setCompleteness] = useState(0);
  const [currentXP, setCurrentXP] = useState(0); 
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { loadData(); }, []);

  // 🔥 核心逻辑：实时计算完整度
  useEffect(() => {
    let score = 0;
    const totalWeight = 8;
    if (profile.nickname) score++;
    if (profile.industry) score++;
    if (profile.position) score++;
    if (profile.phone) score++;
    if (profile.bio) score++;
    if (tags.length > 0) score++;
    if (profile.gender !== 0) score++;
    if (Object.values(socials).some(Boolean)) score++;
    
    const comp = Math.floor((score / totalWeight) * 100);
    setCompleteness(comp);
    setCurrentXP(200 + (comp * 10)); 
  }, [profile, tags, socials]);

  async function loadData(forceUpdate = false) {
    setLoading(true);
    try {
      // 从服务器获取最新用户资料
      const res = await getUserProfile();
      if (res.success && res.data) {
        console.log('✅ [Server] 已加载服务器最新数据:', res.data);
        const userData = res.data;
        
        // 更新状态
        if (userData.avatar) setAvatarUrl(userData.avatar);
        setProfile(prev => ({ ...prev, ...userData }));
        
        if (userData.tags) {
          setTags(typeof userData.tags === 'string' ? userData.tags.split(",") : userData.tags || []);
        }
        
        // 从数据库读取社交账号绑定状态
        setSocials({
          wechat: !!userData.wechatId, 
          alipay: !!userData.alipayId, 
          weibo: !!userData.weiboId, 
          qq: !!userData.qqId
        });
        
        // 更新本地缓存
        const storedUser = localStorage.getItem('zhige_user');
        if (storedUser) {
          const localUser = JSON.parse(storedUser);
          localStorage.setItem('zhige_user', JSON.stringify({ ...localUser, ...userData }));
        }
      } else {
        // 用户未登录或资料不存在，跳转到登录页
        toast.error(res.message || "加载用户资料失败，请先登录");
        router.push('/auth/login');
        return;
      }
    } catch (error) {
      console.error("❌ 加载数据失败:", error);
      toast.error("网络请求失败，请检查网络连接");
    } finally {
      setLoading(false);
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5* 1024 * 1024) return toast.error("图片需小于 5MB");
      const reader = new FileReader();
      reader.onloadend = () => { setAvatarUrl(reader.result as string); toast.success("图片读取成功"); };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const toggleSocial = (key: keyof typeof socials) => {
    setSocials(prev => ({ ...prev, [key]: !prev[key] }));
    toast.info(socials[key] ? "已解除绑定" : "模拟授权成功");
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  async function handleSubmit(formData: FormData) {
    setSaving(true);
    
    // 直接从当前状态获取数据，确保数据完整
    const submitData = {
      avatar: avatarUrl,
      tags: tags.join(","),
      nickname: profile.nickname,
      gender: profile.gender,
      position: profile.position,
      industry: profile.industry,
      bio: profile.bio,
      phone: profile.phone,
      wechatId: socials.wechat ? 'bound' : '',
      alipayId: socials.alipay ? 'bound' : '',
      weiboId: socials.weibo ? 'bound' : '',
      qqId: socials.qq ? 'bound' : '',
    };
    
    // 构建 FormData 用于提交
    formData.set("avatar", submitData.avatar);
    formData.set("tags", submitData.tags);
    formData.set("nickname", submitData.nickname);
    formData.set("gender", Number(submitData.gender).toString());
    formData.set("position", submitData.position);
    formData.set("industry", submitData.industry);
    formData.set("bio", submitData.bio);
    formData.set("phone", submitData.phone);
    formData.set("wechatId", submitData.wechatId);
    formData.set("alipayId", submitData.alipayId);
    formData.set("weiboId", submitData.weiboId);
    formData.set("qqId", submitData.qqId);
    
    // 确保 UserId 存在
    const storedUser = localStorage.getItem('zhige_user');
    if (!storedUser) {
      toast.error("用户未登录，请重新登录");
      router.push('/auth/login');
      setSaving(false);
      return;
    }
    const user = JSON.parse(storedUser);
    if (!user.id) {
      toast.error("用户信息不完整，请重新登录");
      router.push('/auth/login');
      setSaving(false);
      return;
    }
    const userId = user.id;
    formData.set("userId", userId);
    
    // 立即更新 React 状态
    setProfile(prev => ({
      ...prev,
      nickname: submitData.nickname,
      gender: submitData.gender,
      position: submitData.position,
      industry: submitData.industry,
      bio: submitData.bio,
      phone: submitData.phone
    }));

    // 尝试请求服务器
    let isSuccess = false;
    try {
        const res = await updateProfile(formData);
        if (res.success) {
            isSuccess = true;
            toast.success(res.message);
        } else {
            console.error("Server update failed:", res.message);
            toast.error(res.message || "保存失败，请稍后重试");
        }
    } catch (error) {
        console.error("Request failed", error);
        toast.error("网络请求失败，请检查网络连接");
    }

    setSaving(false);
    
    // 只有服务器更新成功后，才更新本地缓存
    if (isSuccess) {
      const stored = localStorage.getItem('zhige_user');
      let baseUser = stored ? JSON.parse(stored) : { id: userId };
      
      const updatedUser = { 
        ...baseUser, 
        ...submitData,
        id: userId
      };
      
      console.log('💾 持久化到本地:', updatedUser);
      localStorage.setItem('zhige_user', JSON.stringify(updatedUser));
      
      // 强制更新状态，使用新对象触发 React 重新渲染
      const newProfile = { ...updatedUser };
      setProfile(newProfile);
      
      // 强制表单重新渲染
      setRefreshKey(prev => prev + 1);
      
      // 触发全局事件，通知 Header 等组件更新头像
      window.dispatchEvent(new Event("storage"));
      
      // 重新加载服务器最新数据
      loadData(true);
    }
  }

  const calcLevelInfo = (xp: number, role: string = 'USER') => {
      if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
        // 管理员直接返回最高等级
        return { 
          cur: LEVEL_RULES[4], // 最高等级
          next: null 
        };
      }
      const cur = [...LEVEL_RULES].reverse().find(r => xp >= r.xp) || LEVEL_RULES[0];
      const next = LEVEL_RULES.find(r => r.lv === cur.lv + 1);
      return { cur, next };
  };

  // 使用 useState 和 useEffect 来安全获取用户角色
  const [userRole, setUserRole] = useState('USER');
  const [levelInfo, setLevelInfo] = useState({ cur: LEVEL_RULES[0], next: LEVEL_RULES[1] });
  
  useEffect(() => {
    // 只在浏览器环境中访问 localStorage
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('zhige_user');
      if (storedUser) {
        try {
          const user = JSON.parse(storedUser);
          setUserRole(user.role || 'USER');
        } catch (error) {
          console.error('解析用户信息失败:', error);
        }
      }
    }
  }, []);
  
  useEffect(() => {
    const info = calcLevelInfo(currentXP, userRole);
    setLevelInfo(info);
  }, [currentXP, userRole]);
  
  const curLvl = levelInfo.cur;
  const nextLvl = levelInfo.next;
  const progressPercent = nextLvl 
    ? Math.min(100, Math.max(0, ((currentXP - curLvl.xp) / (nextLvl.xp - curLvl.xp)) * 100)) 
    : 100;

  const LevelRulesModal = () => (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setShowLevelModal(false)}>
          <div className="bg-white rounded-[2rem] w-full max-w-lg p-6 shadow-2xl animate-zoom-in relative max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
              <button onClick={() => setShowLevelModal(false)} className="absolute top-4 right-4 p-2 hover:bg-slate-100 rounded-full text-slate-400"><X size={20}/></button>
              <div className="text-center mb-6 shrink-0">
                  <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white shadow-lg shadow-indigo-200"><Crown size={32}/></div>
                  <h3 className="text-xl font-black text-slate-800">知阁等级权益体系</h3>
                  <p className="text-xs text-slate-500 mt-1">通过发布资源、消费积分、完善资料获取 XP 经验值</p>
              </div>
              
              {/* 等级规则 */}
              <div className="space-y-3 overflow-y-auto custom-scrollbar pr-2 flex-1 mb-4">
                  <h4 className="text-sm font-bold text-slate-700 mb-2">等级规则</h4>
                  {LEVEL_RULES.map((rule, index) => {
                      const nextLevel = LEVEL_RULES[index + 1];
                      const xpRange = nextLevel ? `${rule.xp} - ${nextLevel.xp - 1} XP` : `${rule.xp}+ XP`;
                      return (
                          <div key={rule.lv} className={`flex items-center p-4 rounded-xl border transition-all ${currentXP >= rule.xp ? 'bg-slate-50 border-indigo-200 ring-1 ring-indigo-100' : 'bg-white border-slate-100 opacity-60'}`}>
                              <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0 shadow-md ${rule.bg}`}>Lv.{rule.lv}</div>
                              <div className="ml-4 flex-1">
                                  <div className="flex justify-between items-center mb-1">
                                      <h4 className={`font-bold ${rule.color}`}>{rule.title}</h4>
                                      <span className="text-[10px] bg-white border px-2 py-0.5 rounded text-slate-500 font-mono">{xpRange}</span>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                      {rule.privileges.map((p, i) => (
                                          <span key={i} className="text-[10px] px-1.5 py-0.5 border rounded-md text-slate-600 bg-white font-medium">{p}</span>
                                      ))}
                                  </div>
                              </div>
                              {currentXP >= rule.xp && <div className="ml-2 text-emerald-500"><CheckCircle2 size={16}/></div>}
                          </div>
                      );
                  })}
              </div>
              
              {/* 经验值获取途径 */}
              <div className="space-y-2 mb-4">
                  <h4 className="text-sm font-bold text-slate-700">经验值获取途径</h4>
                  <div className="bg-slate-50 p-3 rounded-xl">
                      <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="flex justify-between">
                              <span className="text-slate-600">完善个人资料</span>
                              <span className="font-bold text-indigo-600">50-200 XP</span>
                          </div>
                          <div className="flex justify-between">
                              <span className="text-slate-600">发布资源</span>
                              <span className="font-bold text-indigo-600">100-500 XP/篇</span>
                          </div>
                          <div className="flex justify-between">
                              <span className="text-slate-600">资源被下载</span>
                              <span className="font-bold text-indigo-600">10-50 XP/次</span>
                          </div>
                          <div className="flex justify-between">
                              <span className="text-slate-600">每日签到</span>
                              <span className="font-bold text-indigo-600">5-10 XP</span>
                          </div>
                          <div className="flex justify-between">
                              <span className="text-slate-600">社交账号绑定</span>
                              <span className="font-bold text-indigo-600">100-150 XP/个</span>
                          </div>
                      </div>
                  </div>
              </div>
              
              {/* 等级调整规则 */}
              <div className="space-y-2 mb-4">
                  <h4 className="text-sm font-bold text-slate-700">等级调整规则</h4>
                  <div className="bg-slate-50 p-3 rounded-xl text-xs text-slate-600">
                      <p className="mb-1"><strong>升级：</strong>经验值达到对应等级要求自动升级</p>
                      <p><strong>降级：</strong>30天不活跃或违规行为将导致等级下降</p>
                  </div>
              </div>
              
              <div className="mt-6 pt-4 border-t border-slate-100 text-center shrink-0">
                  <p className="text-xs text-slate-400">您当前经验值：<span className="font-bold text-indigo-600 text-lg mx-1">{currentXP} XP</span></p>
                  <div className="w-full bg-slate-100 h-2 rounded-full mt-2 overflow-hidden"><div className="bg-indigo-500 h-full transition-all duration-1000" style={{width: `${Math.min(100, (currentXP / 20000) * 100)}%`}}></div></div>
              </div>
          </div>
      </div>
  );

  const AvatarModal = () => (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fade-in" onClick={() => setShowAvatarModal(false)}>
          <div className="bg-white rounded-[1rem] p-4 shadow-2xl animate-zoom-in relative max-w-2xl w-full" onClick={e => e.stopPropagation()}>
              <button onClick={() => setShowAvatarModal(false)} className="absolute top-4 right-4 p-2 hover:bg-slate-100 rounded-full text-slate-400 z-10"><X size={20}/></button>
              <div className="flex items-center justify-center">
                  <img src={avatarUrl} alt="放大头像" className="max-w-full max-h-[80vh] object-contain rounded-lg"/>
              </div>
          </div>
      </div>
  );

  if (loading) return <div className="h-screen flex items-center justify-center text-indigo-500"><Loader2 className="animate-spin" size={40}/></div>;

  return (
    <div className="space-y-6 animate-fade-in-up pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div><h1 className="text-2xl font-black text-slate-900">个人设置</h1><p className="text-sm text-slate-500 mt-1">完善资料以提升账号安全与等级</p></div>
          <div onClick={() => setShowLevelModal(true)} className="flex items-center gap-3 bg-white border border-slate-200 pl-2 pr-4 py-2 rounded-full shadow-sm cursor-pointer hover:shadow-md transition-all group">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-black ${curLvl.bg}`}>v{curLvl.lv}</div>
              <div className="flex flex-col">
                  <div className="flex items-center gap-2"><span className={`text-xs font-bold ${curLvl.color}`}>{curLvl.title}</span><ChevronRight size={12} className="text-slate-300 group-hover:translate-x-1 transition-transform"/></div>
                  {nextLvl ? (<div className="w-24 h-1 bg-slate-100 rounded-full mt-1 overflow-hidden"><div className={`h-full ${curLvl.bg}`} style={{width: `${progressPercent}%`}}></div></div>) : (<span className="text-[10px] text-amber-500 font-bold">MAX LEVEL</span>)}
              </div>
          </div>
      </div>

      <form key={refreshKey} action={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm flex flex-col items-center relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-slate-50 to-transparent"></div>
                  <div className="relative w-32 h-32 mb-4 group cursor-pointer" onClick={() => setShowAvatarModal(true)}>
                      <img src={avatarUrl} alt="avatar" className={`w-full h-full rounded-full object-cover border-4 border-white shadow-xl group-hover:scale-105 transition-transform ${curLvl.lv >= 5 ? 'ring-2 ring-amber-400 ring-offset-2' : ''}`}/>
                      {curLvl.lv >= 5 && <div className="absolute -top-2 -right-2 bg-amber-500 text-white p-1.5 rounded-full border-2 border-white shadow-lg z-10 animate-bounce"><Crown size={14}/></div>}
                      <div className="absolute bottom-0 right-0 bg-slate-900 text-white p-2 rounded-full border-2 border-white" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}><Search size={14}/></div>
                      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                  </div>
                  <h3 className="text-xl font-black text-slate-800">{profile?.nickname || '新用户'}</h3>
                  <div className="flex gap-2 mt-6 w-full">
                      <button type="button" onClick={() => setAvatarUrl(SYSTEM_AVATARS[Math.floor(Math.random()*SYSTEM_AVATARS.length)])} className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs font-bold rounded-xl transition-colors"><Palette size={14} className="inline mr-1"/> 随机</button>
                      <button type="button" onClick={() => fileInputRef.current?.click()} className="flex-1 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-colors"><Upload size={14} className="inline mr-1"/> 上传图像</button>
                  </div>
              </div>

              <div className="bg-white/60 backdrop-blur-xl rounded-[2rem] p-6 border border-white shadow-sm">
                  <div className="flex items-center gap-2 mb-4 px-1"><LayoutGrid size={16} className="text-indigo-500"/><span className="text-xs font-bold text-slate-600 uppercase tracking-wide">热门头像</span></div>
                  <div className="grid grid-cols-4 gap-3">{SYSTEM_AVATARS.map((url, idx) => (<div key={idx} onClick={() => setAvatarUrl(url)} className={`aspect-square rounded-xl overflow-hidden cursor-pointer hover:scale-110 transition-transform border-2 hover:border-indigo-400 shadow-sm ${avatarUrl === url ? 'border-indigo-500 ring-2 ring-indigo-100' : 'border-transparent'}`}><img src={url} alt={`avatar-${idx}`} className="w-full h-full object-cover"/></div>))}</div>
              </div>

              <div className={`rounded-[2rem] p-6 text-white shadow-xl relative overflow-hidden transition-all ${completeness >= 100 ? 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-200' : 'bg-gradient-to-br from-indigo-600 to-purple-600 shadow-indigo-200'}`}>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                  <div className="flex items-center justify-between mb-4 relative z-10">
                      <div className="flex items-center gap-3"><div className="p-2 bg-white/20 rounded-lg"><Trophy size={20}/></div><div><h4 className="font-bold text-sm">{nextLvl ? '升级挑战' : '已达巅峰'}</h4><p className="text-[10px] opacity-80">{nextLvl ? `目标：Lv.${nextLvl.lv} ${nextLvl.title}` : '您是知阁传奇！'}</p></div></div>
                      <div className="text-right"><span className="text-2xl font-black">{currentXP}</span><span className="text-[10px] block opacity-60">/ {nextLvl ? nextLvl.xp : 'MAX'} XP</span></div>
                  </div>
                  <div className="relative h-2 bg-black/20 rounded-full overflow-hidden mb-4"><div className="absolute top-0 left-0 h-full bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)] transition-all duration-1000" style={{width: `${progressPercent}%`}}></div></div>
                  {completeness < 100 ? (<div className="bg-black/20 rounded-xl p-3 backdrop-blur-sm"><div className="flex justify-between text-[10px] mb-1 font-bold"><span>资料完整度 ({completeness}%)</span><span className="text-yellow-300">+100 XP 奖励</span></div><p className="text-[10px] opacity-70">完善资料可快速升级，解锁 Lv2 身份标识！</p></div>) : (<div className="flex items-center gap-2 text-xs font-bold text-emerald-100"><CheckCircle2 size={14}/> 资料奖励已领取</div>)}
                  <button type="button" onClick={() => setShowLevelModal(true)} className="w-full mt-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1"><Info size={12}/> 查看等级权益表</button>
              </div>
          </div>

          <div className="lg:col-span-8 bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm relative">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                 <div className="space-y-1.5"><label className="text-xs font-bold text-slate-500 ml-1">昵称</label><input name="nickname" value={profile?.nickname || ''} onChange={handleInputChange} className="w-full h-12 px-4 bg-slate-50 border-none rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-indigo-100 transition-all placeholder:font-normal" placeholder="请输入昵称"/></div>
                 <div className="space-y-1.5"><label className="text-xs font-bold text-slate-500 ml-1">性别</label><div className="relative"><select name="gender" value={profile?.gender || '0'} onChange={handleSelectChange} className="w-full h-12 px-4 bg-slate-50 border-none rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-indigo-100 transition-all appearance-none cursor-pointer hover:bg-slate-100"><option value="0">保密</option><option value="1">男</option><option value="2">女</option></select><ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18}/></div></div>
                 <div className="space-y-1.5"><label className="text-xs font-bold text-slate-500 ml-1">职位</label><div className="relative"><select name="position" value={profile?.position || ''} onChange={handleSelectChange} className="w-full h-12 px-4 bg-slate-50 border-none rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-indigo-100 transition-all appearance-none cursor-pointer hover:bg-slate-100">{POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}</select><ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18}/></div></div>
                 <div className="space-y-1.5"><label className="text-xs font-bold text-slate-500 ml-1">行业</label><div className="relative"><select name="industry" value={profile?.industry || ''} onChange={handleSelectChange} className="w-full h-12 px-4 bg-slate-50 border-none rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-indigo-100 transition-all appearance-none cursor-pointer hover:bg-slate-100">{INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}</select><ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18}/></div></div>
             </div>
             <div className="space-y-1.5 mb-8"><label className="text-xs font-bold text-slate-500 ml-1">个人简介</label><textarea name="bio" value={profile?.bio || ''} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border-none rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-100 transition-all h-24 resize-none placeholder:font-normal" placeholder="简单介绍一下自己..."/></div>
             <div className="space-y-1.5 mb-8"><label className="text-xs font-bold text-slate-500 ml-1">标签 (回车添加)</label><div className="flex flex-wrap gap-2 p-3 bg-slate-50 rounded-xl min-h-[50px]">{tags.map((t, i) => (<span key={i} className="px-2 py-1 bg-white border border-slate-200 text-indigo-600 text-xs font-bold rounded-lg flex items-center gap-1 shadow-sm">{t} <button type="button" onClick={() => setTags(tags.filter(x => x!==t))} className="hover:text-red-500">×</button></span>))}<input type="text" value={tagInput} onChange={e=>setTagInput(e.target.value)} onKeyDown={handleAddTag} className="flex-1 bg-transparent outline-none text-sm font-bold text-slate-700 min-w-[80px]" placeholder="输入标签..."/></div></div>
             <div className="border-t border-slate-100 pt-6"><label className="text-xs font-bold text-slate-400 uppercase mb-4 block">社交账号绑定 (提升账号安全分)</label><div className="grid grid-cols-2 md:grid-cols-4 gap-4">{[{ k: 'wechat', n: '微信', icon: '/icons/wechat.png', c: 'text-green-600', b: 'bg-green-50' }, { k: 'alipay', n: '支付宝', icon: '/icons/alipay.png', c: 'text-blue-600', b: 'bg-blue-50' }, { k: 'weibo', n: '微博', icon: '/icons/xinlang.png', c: 'text-red-600', b: 'bg-red-50' }, { k: 'qq', n: 'QQ', icon: '/icons/qq.png', c: 'text-sky-600', b: 'bg-sky-50' }].map((item) => { const isBound = socials[item.k as keyof typeof socials]; return (<div key={item.k} onClick={() => toggleSocial(item.k as keyof typeof socials)} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${isBound ? 'border-indigo-200 bg-indigo-50/50' : 'border-slate-100 hover:border-slate-300'}`}><img src={item.icon} alt={item.n} className="w-8 h-8 rounded-lg"/><div className="flex flex-col"><span className="text-xs font-bold text-slate-700">{item.n}</span><span className={`text-[10px] ${isBound ? 'text-indigo-500' : 'text-slate-400'}`}>{isBound ? '已绑定' : '去绑定'}</span></div></div>)})}</div></div>
             <div className="flex justify-end mt-10"><button disabled={saving} className="flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-2xl font-bold shadow-lg shadow-emerald-200 transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed">{saving ? <Loader2 className="animate-spin" size={18}/> : <Save size={18/>}{saving ? "正在保存..." : "保存所有更改"}</button></div>
          </div>
      </form>
      {showLevelModal && <LevelRulesModal />}
      {showAvatarModal && <AvatarModal />}
    </div>
  );
}
