"use client";

import React, { useEffect, useState, useRef } from "react";
import { 
  User, Briefcase, Globe, Save, Loader2, Camera, Sparkles, 
  Phone, Smartphone, Zap, ArrowLeft, Check, Upload, Hash, 
  LayoutGrid, MapPin, ChevronDown, Award, Crown, Palette, CheckCircle2
} from "lucide-react";
import { getUserProfile, updateProfile } from "@/actions/profile";
import { toast } from "sonner"; 
import Link from "next/link";

// ----------------------
// 🌍 选项配置 (大而全的行业/职位数据)
// ----------------------
const INDUSTRIES = [
  "互联网 / AI / 大数据", "金融 / 银行 / 投资", "教育 / 培训 / 科研", 
  "文化 / 传媒 / 广告", "医疗 / 制药 / 健康", "房地产 / 建筑 / 装修",
  "电商 / 零售 / 贸易", "制造 / 硬件 / 电子", "政府 / 非盈利机构",
  "法律 / 咨询 / 服务", "旅游 / 酒店 / 餐饮", "物流 / 运输 / 供应链",
  "能源 / 环保 / 矿产", "自由职业 / 独立开发", "其他行业"
];

const POSITIONS = [
  "创始人 / CEO / 合伙人", "产品经理 (PM)", "项目经理 (PMP)",
  "全栈开发者", "前端工程师", "后端工程师", "算法/AI工程师",
  "UI/UX 设计师", "平面/视觉设计师", "运营总监/经理",
  "市场/品牌专家", "人力资源 (HR)", "财务/会计",
  "法务/律师", "销售/商务", "投资人/分析师",
  "学生 / 研究生", "自由职业者"
];

// 🎨 找回丢失的：12宫格内置头像库
const SYSTEM_AVATARS = [
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Zack",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Molly",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Jack",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Bella",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Coco",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Rocky",
  "https://api.dicebear.com/7.x/notionists/svg?seed=Lili",
  "https://api.dicebear.com/7.x/notionists/svg?seed=Mimi",
  "https://api.dicebear.com/7.x/bottts/svg?seed=Robot1",
  "https://api.dicebear.com/7.x/bottts/svg?seed=Robot2"
];

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<any>({});
  
  // 状态管理
  const [avatarUrl, setAvatarUrl] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [socials, setSocials] = useState({ wechat: false, alipay: false, weibo: false, qq: false });
  // ✨ 新增：完整度状态
  const [completeness, setCompleteness] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { loadData(); }, []);

  // 🧠 逻辑核心：实时计算完整度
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
    setCompleteness(Math.floor((score / totalWeight) * 100));
  }, [profile, tags, socials]);

  async function loadData() {
    const res = await getUserProfile();
    if (res.success && res.data) {
      setProfile(res.data);
      setAvatarUrl(res.data.avatar || SYSTEM_AVATARS[0]);
      setTags(res.data.tags ? res.data.tags.split(",") : []);
      // 只要数据库里有 ID，就算已绑定
      setSocials({
        wechat: !!res.data.wechatId,
        alipay: !!res.data.alipayId,
        weibo: !!res.data.weiboId,
        qq: !!res.data.qqId,
      });
    }
    setLoading(false);
  }

  // ✨ 真实上传逻辑：转 Base64 存储
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("图片太大了，请上传 2MB 以内的图片");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setAvatarUrl(base64); 
        toast.success("图片已读取，请点击底部保存按钮");
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleSocial = (key: keyof typeof socials) => {
    if (socials[key]) {
      setSocials(prev => ({ ...prev, [key]: false }));
      toast.info(`已解除绑定 (需点击保存生效)`);
    } else {
      const loadingToast = toast.loading("正在跳转授权...");
      setTimeout(() => {
        setSocials(prev => ({ ...prev, [key]: true }));
        toast.dismiss(loadingToast);
        toast.success("🎉 授权成功！(需点击保存生效)");
      }, 800);
    }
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
    formData.set("avatar", avatarUrl);
    formData.set("tags", tags.join(","));
    formData.set("wechatId", socials.wechat ? "bound" : "");
    formData.set("alipayId", socials.alipay ? "bound" : "");
    formData.set("weiboId", socials.weibo ? "bound" : "");
    formData.set("qqId", socials.qq ? "bound" : "");

    // 乐观更新：立刻让用户看到变化
    const newProfile = { ...profile };
    formData.forEach((value, key) => {
        if (key !== 'tags' && key !== 'avatar') newProfile[key] = value;
    });
    // 模拟升级效果 (如果未满级)
    if (newProfile.level < 5) newProfile.level += 1;
    setProfile(newProfile);

    const res = await updateProfile(formData);
    setSaving(false);
    
    if (res.success) {
      toast.success(res.message);
      loadData();
    } else {
      toast.error(res.message);
    }
  }

  // 💎 逻辑核心：等级徽章样式定义
  const getLevelBadge = (level: number) => {
     if (level >= 5) return { label: '尊贵 SVIP', gradient: 'bg-gradient-to-r from-fuchsia-600 to-purple-600', shadow: 'shadow-purple-200', icon: Crown };
     if (level >= 3) return { label: '高级会员', gradient: 'bg-gradient-to-r from-blue-500 to-indigo-600', shadow: 'shadow-indigo-200', icon: Sparkles };
     return { label: '普通用户', gradient: 'bg-slate-400', shadow: 'shadow-slate-200', icon: User };
  };
  const currentLevel = profile?.level || 1;
  const levelBadge = getLevelBadge(currentLevel);
  const BadgeIcon = levelBadge.icon;

  if (loading) return <div className="h-screen flex items-center justify-center text-indigo-500"><Loader2 className="animate-spin" size={40}/></div>;

  return (
    <div className="min-h-screen bg-[#F8F9FC] relative flex justify-center py-10 px-4 font-sans selection:bg-indigo-100 selection:text-indigo-700">
      
      {/* 🎨 背景：高级弥散光 (拒绝死灰) */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
         <div className="absolute top-[-10%] left-[-10%] w-[50rem] h-[50rem] bg-violet-200/40 rounded-full blur-[120px] mix-blend-multiply"></div>
         <div className="absolute top-[0%] right-[-10%] w-[40rem] h-[40rem] bg-sky-200/40 rounded-full blur-[120px] mix-blend-multiply"></div>
         <div className="absolute bottom-[-20%] left-[20%] w-[45rem] h-[45rem] bg-rose-100/50 rounded-full blur-[120px] mix-blend-multiply"></div>
      </div>

      <div className="relative z-10 w-full max-w-6xl animate-fade-in-up">
        
        {/* 顶部导航 */}
        <div className="flex items-center justify-between mb-8 px-2">
            <div className="flex items-center gap-4">
                <Link href="/dashboard" className="p-3 bg-white rounded-2xl hover:bg-white/80 text-slate-500 hover:text-indigo-600 transition-all shadow-sm border border-white hover:scale-105 active:scale-95">
                    <ArrowLeft size={22}/>
                </Link>
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">个人资料设置</h1>
                    <p className="text-sm font-medium text-slate-500 mt-1">Design Your Digital Identity</p>
                </div>
            </div>
            
            {/* 💎 动态会员勋章 */}
            <div className={`hidden md:flex items-center gap-2 text-white px-5 py-2.5 rounded-full shadow-lg cursor-help group relative ${levelBadge.gradient} ${levelBadge.shadow}`}>
                <BadgeIcon size={18} className="text-white/90 fill-white/20"/>
                <span className="text-sm font-bold">{levelBadge.label}</span>
                {/* Tooltip */}
                <div className="absolute top-full right-0 mt-3 w-64 bg-white p-4 rounded-2xl shadow-xl border border-slate-100 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 text-slate-700">
                    <h4 className="text-xs font-black mb-2 text-slate-900">等级规则</h4>
                    <p className="text-[10px]">完善资料、发布内容可积累经验值升级。</p>
                    <div className="mt-2 h-1 bg-slate-100 rounded-full overflow-hidden">
                       <div className="h-full bg-indigo-500 w-1/3"></div>
                    </div>
                    <p className="text-[10px] text-right mt-1 text-indigo-500 font-bold">Lv.{currentLevel}</p>
                </div>
            </div>
        </div>

        <form action={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* =======================
                左侧：视觉中心 (头像 + 提醒 + 样式库)
               ======================= */}
            <div className="lg:col-span-4 space-y-6">
                
                {/* 1. 核心头像卡片 */}
                <div className="bg-white/70 backdrop-blur-2xl rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white p-8 flex flex-col items-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-indigo-50 to-transparent"></div>
                    
                    <div className="relative w-36 h-36 mb-6 mt-4 group">
                        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-full blur opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
                        <img src={avatarUrl} alt="avatar" className="relative w-full h-full rounded-full object-cover border-[6px] border-white shadow-2xl"/>
                        
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute bottom-2 right-2 bg-slate-900 text-white p-2.5 rounded-full border-4 border-white shadow-xl hover:scale-110 active:scale-95 transition-transform cursor-pointer z-10">
                            <Camera size={18}/>
                        </button>
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                    </div>

                    <h3 className="text-2xl font-black text-slate-800 tracking-tight">{profile?.nickname || '新用户'}</h3>
                    <div className="flex items-center gap-2 mt-2">
                        <span className={`px-3 py-1 text-white text-xs font-bold rounded-full ${levelBadge.gradient}`}>
                             Lv.{currentLevel}
                        </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 w-full mt-8">
                         <button type="button" onClick={() => setAvatarUrl(SYSTEM_AVATARS[Math.floor(Math.random()*SYSTEM_AVATARS.length)])} className="py-3 bg-white hover:bg-slate-50 text-slate-700 hover:text-indigo-600 text-sm font-bold rounded-2xl transition-all border border-slate-200 shadow-sm flex items-center justify-center gap-2">
                             <Palette size={16}/> 随机一下
                         </button>
                         <button type="button" onClick={() => fileInputRef.current?.click()} className="py-3 bg-slate-900 text-white text-sm font-bold rounded-2xl hover:bg-black transition-all shadow-lg shadow-slate-300 flex items-center justify-center gap-2">
                             <Upload size={16}/> 本地上传
                         </button>
                    </div>
                </div>
      {/* 3. 找回丢失的：系统内置头像库 (12宫格) */}
                <div className="bg-white/60 backdrop-blur-xl rounded-[2.5rem] p-6 border border-white shadow-sm">
                    <div className="flex items-center gap-2 mb-4 px-2">
                        <LayoutGrid size={18} className="text-indigo-500"/>
                        <span className="font-bold text-slate-700">系统热门头像库</span>
                    </div>
                    {/* 使用 flex-wrap 确保头像网格不塌陷 */}
                    <div className="flex flex-wrap gap-3">
                        {SYSTEM_AVATARS.map((url, idx) => (
                            <div key={idx} onClick={() => setAvatarUrl(url)} className="w-[60px] h-[60px] rounded-2xl overflow-hidden cursor-pointer hover:scale-110 transition-transform border-2 border-transparent hover:border-indigo-400 shadow-sm hover:shadow-md bg-white">
                                <img src={url} alt="preset" className="w-full h-full object-cover"/>
                            </div>
                        ))}
                    </div>
                </div>
                
                {/* 2. ✨ 智能提醒：会员权益卡片 (未填完资料时显示) */}
                {completeness < 100 ? (
                    <div className="bg-gradient-to-br from-fuchsia-500 to-purple-600 rounded-[2.5rem] p-8 text-white shadow-xl shadow-purple-200 relative overflow-hidden group">
                        {/* 装饰 */}
                        <div className="absolute top-[-20%] right-[-10%] w-32 h-32 bg-white opacity-10 rounded-full blur-2xl group-hover:scale-110 transition-transform"></div>
                        
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm"><Award size={22} className="text-white"/></div>
                            <div>
                                <h4 className="font-bold text-lg leading-tight">完善资料权益</h4>
                                <p className="text-[10px] opacity-80">Unlock SVIP Benefits</p>
                            </div>
                        </div>
                        
                        <ul className="space-y-4 text-sm font-medium text-purple-50">
                            <li className="flex items-center gap-3">
                                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold text-white">1</div>
                                <span>奖励 <b className="text-white">100 积分</b> (可提现)</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold text-white">2</div>
                                <span>解锁 <b className="text-white">"认证创作者"</b> 标识</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold text-white">3</div>
                                <span>每日免费下载次数 <b className="text-white">+5</b></span>
                            </li>
                        </ul>
                        
                        {/* 进度条提示 */}
                        <div className="mt-6 pt-4 border-t border-white/10">
                            <div className="flex justify-between text-xs mb-1 opacity-90">
                                <span>当前完整度</span>
                                <span className="font-bold">{completeness}%</span>
                            </div>
                            <div className="h-1.5 bg-black/20 rounded-full overflow-hidden">
                                <div className="h-full bg-white w-[85%]"></div>
                            </div>
                        </div>
                    </div>
                ) : (
                    // 填满后显示庆祝卡片
                    <div className="bg-gradient-to-br from-emerald-400 to-teal-500 rounded-[2.5rem] p-6 text-white shadow-lg relative overflow-hidden animate-fade-in">
                        <div className="flex items-center gap-2 font-bold text-lg">
                            <CheckCircle2/> 资料已完美
                        </div>
                        <p className="text-sm mt-2 opacity-90">您已击败了 99% 的用户！</p>
                    </div>
                )}

             
            </div>

            {/* =======================
                右侧：表单详情
               ======================= */}
            <div className="lg:col-span-8 space-y-6">
                <div className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-[0_20px_40px_-12px_rgba(0,0,0,0.05)] border border-white p-8 md:p-10 relative">
                    
                    {/* 装饰：右上角光斑 */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-indigo-50 to-transparent rounded-bl-[100px] opacity-50 pointer-events-none"></div>

                    {/* 📊 悬浮：资料完整度仪表盘 (右上角) */}
                    <div className="absolute top-8 right-8 flex flex-col items-end z-20">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">资料完整度</span>
                            <span className={`text-xl font-black ${completeness === 100 ? 'text-emerald-500' : 'text-indigo-600'}`}>{completeness}%</span>
                        </div>
                        {/* 进度条 */}
                        <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                                className={`h-full rounded-full transition-all duration-1000 ${completeness === 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-indigo-500 to-purple-500'}`} 
                                style={{ width: `${completeness}%` }}
                            ></div>
                        </div>
                    </div>

                    {/* 表单内容 */}
                    <div className="mt-8">
                        {/* 第一行：昵称 & 性别 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 relative z-10">
                            <div className="space-y-2 group">
                               <label className="text-xs font-bold text-indigo-400 uppercase ml-1 tracking-wider">您的昵称</label>
                               <div className="relative">
                                  <User size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors"/>
                                  <input name="nickname" defaultValue={profile?.nickname} className="w-full h-14 pl-12 pr-4 bg-slate-50 hover:bg-white focus:bg-white border-none rounded-2xl text-base font-bold text-slate-800 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none placeholder:text-slate-300" placeholder="请输入昵称" />
                               </div>
                            </div>
                            <div className="space-y-2 group">
                               <label className="text-xs font-bold text-indigo-400 uppercase ml-1 tracking-wider">性别</label>
                               <div className="relative h-14">
                                  <select name="gender" defaultValue={profile?.gender || 0} className="w-full h-full px-5 bg-slate-50 hover:bg-white focus:bg-white border-none rounded-2xl text-base font-bold text-slate-800 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none appearance-none cursor-pointer">
                                     <option value="0">保密</option>
                                     <option value="1">男</option>
                                     <option value="2">女</option>
                                  </select>
                                  <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={20}/>
                               </div>
                            </div>
                        </div>

                        {/* 第二行：行业 & 岗位 (海量数据) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 relative z-10">
                            <div className="space-y-2 group">
                               <label className="text-xs font-bold text-indigo-400 uppercase ml-1 tracking-wider">所在行业</label>
                               <div className="relative h-14">
                                  <LayoutGrid size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors pointer-events-none"/>
                                  <select name="industry" defaultValue={profile?.industry || INDUSTRIES[0]} className="w-full h-full pl-12 pr-10 bg-slate-50 hover:bg-white focus:bg-white border-none rounded-2xl text-base font-bold text-slate-800 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none appearance-none cursor-pointer truncate">
                                     {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                                  </select>
                                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={20}/>
                               </div>
                            </div>
                            <div className="space-y-2 group">
                               <label className="text-xs font-bold text-indigo-400 uppercase ml-1 tracking-wider">职位头衔</label>
                               <div className="relative h-14">
                                  <Briefcase size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors pointer-events-none"/>
                                  <select name="position" defaultValue={profile?.position || POSITIONS[0]} className="w-full h-full pl-12 pr-10 bg-slate-50 hover:bg-white focus:bg-white border-none rounded-2xl text-base font-bold text-slate-800 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none appearance-none cursor-pointer truncate">
                                     {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
                                  </select>
                                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={20}/>
                               </div>
                            </div>
                        </div>

                        {/* 第三行：手机号 & 简介 */}
                        <div className="space-y-8 relative z-10">
                            <div className="space-y-2 group">
                               <label className="text-xs font-bold text-indigo-400 uppercase ml-1 tracking-wider">手机号码</label>
                               <div className="relative">
                                  <Phone size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors"/>
                                  <input name="phone" defaultValue={profile?.phone} className="w-full h-14 pl-12 pr-4 bg-slate-50 hover:bg-white focus:bg-white border-none rounded-2xl text-base font-bold text-slate-800 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none placeholder:text-slate-300" placeholder="138****0000" />
                               </div>
                            </div>

                            <div className="space-y-2 group">
                               <label className="text-xs font-bold text-indigo-400 uppercase ml-1 tracking-wider">个人简介</label>
                               <textarea name="bio" defaultValue={profile?.bio} rows={3} className="w-full p-5 bg-slate-50 hover:bg-white focus:bg-white border-none rounded-2xl text-base font-medium text-slate-700 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none resize-none leading-relaxed placeholder:text-slate-300" placeholder="介绍一下你自己..."/>
                            </div>

                            {/* 标签 (🔥 修复：使用橙色渐变) */}
                            <div className="space-y-2 group">
                               <label className="text-xs font-bold text-indigo-400 uppercase ml-1 tracking-wider">
                                   个人标签 <span className="normal-case opacity-50 font-normal text-slate-400">(回车生成)</span>
                               </label>
                               <div className="flex flex-wrap gap-2 p-3 bg-slate-50 hover:bg-white focus-within:bg-white rounded-2xl focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all min-h-[60px]">
                                  {tags.map((t, i) => (
                                    <span key={i} className="px-3 py-1.5 bg-gradient-to-r from-orange-400 to-amber-500 text-white text-sm font-bold rounded-xl shadow-md shadow-orange-200 flex items-center gap-1 animate-scale-in">
                                      <Hash size={12} className="opacity-50"/> {t} 
                                      <button type="button" onClick={() => setTags(tags.filter(x => x!==t))} className="hover:text-red-100 ml-1 transition-colors">×</button>
                                    </span>
                                  ))}
                                  <input type="text" value={tagInput} onChange={e=>setTagInput(e.target.value)} onKeyDown={handleAddTag} className="flex-1 min-w-[100px] bg-transparent outline-none text-base font-bold text-slate-700 px-2 placeholder:text-slate-400 placeholder:font-normal" placeholder="输入标签..."/>
                               </div>
                            </div>
                        </div>

                        <div className="my-10 h-px bg-slate-100 w-full"></div>

                        {/* 社交绑定 (🔥 修复：未绑定也是彩色的，不显示灰色) */}
                        <div>
                            <label className="text-xs font-bold text-indigo-400 uppercase ml-1 mb-5 block tracking-wider">社交账号关联 (点击图标绑定)</label>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                               {[
                                 { key: 'wechat', name: '微信', color: 'text-[#07C160]', bg: 'bg-[#07C160]/10', icon: '微' },
                                 { key: 'alipay', name: '支付宝', color: 'text-[#1677FF]', bg: 'bg-[#1677FF]/10', icon: '支' },
                                 { key: 'weibo', name: '微博', color: 'text-[#E6162D]', bg: 'bg-[#E6162D]/10', icon: '博' },
                                 { key: 'qq', name: 'QQ', color: 'text-[#12B7F5]', bg: 'bg-[#12B7F5]/10', icon: 'Q' }
                               ].map((item) => {
                                 const isBound = socials[item.key as keyof typeof socials];
                                 return (
                                   <div key={item.key} onClick={() => toggleSocial(item.key as keyof typeof socials)} className={`relative overflow-hidden flex flex-col items-center justify-center gap-3 p-4 rounded-3xl border-2 transition-all cursor-pointer group h-32 ${isBound ? 'bg-white border-transparent shadow-lg shadow-indigo-100' : 'bg-white border-slate-100 hover:border-indigo-200 hover:shadow-md'}`}>
                                      {/* 背景装饰球 (始终有颜色) */}
                                      <div className={`absolute -top-10 -right-10 w-24 h-24 rounded-full opacity-20 transition-transform group-hover:scale-150 ${item.bg.replace('/10','/30')}`}></div>
                                      
                                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-black shadow-sm transition-transform group-hover:scale-110 ${item.bg} ${item.color}`}>
                                         {item.icon}
                                      </div>
                                      <div className="flex flex-col items-center z-10">
                                          <span className="text-sm font-bold text-slate-700">{item.name}</span>
                                          <span className={`text-[10px] font-bold mt-1 px-2 py-0.5 rounded-full ${isBound ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-500 transition-colors'}`}>
                                            {isBound ? '已绑定' : '去绑定'}
                                          </span>
                                      </div>
                                   </div>
                                 );
                               })}
                            </div>
                        </div>
                    </div>
                </div>

                {/* 底部悬浮保存条 (翠绿醒目) */}
                <div className="flex justify-end pt-6 pb-10">
                   <button disabled={saving} className="w-full md:w-auto px-12 py-4 bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 text-white rounded-3xl text-lg font-bold shadow-[0_20px_40px_-10px_rgba(16,185,129,0.4)] transition-all flex items-center justify-center gap-3 active:scale-95 hover:-translate-y-1 ring-4 ring-emerald-100">
                      {saving ? <Loader2 size={24} className="animate-spin"/> : <Save size={24}/>}
                      保存所有更改
                   </button>
                </div>
            </div>

        </form>
      </div>
    </div>
  );
}