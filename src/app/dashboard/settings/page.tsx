"use client";

import React, { useEffect, useState, useRef } from "react";
import { 
  User, Briefcase, Camera, Sparkles, Phone, Smartphone, Zap, 
  ArrowLeft, Check, Upload, Hash, LayoutGrid, ChevronDown, 
  Award, Crown, Palette, CheckCircle2, Save, Loader2, Mail, Wallet
} from "lucide-react";
import { getUserProfile, updateProfile } from "@/actions/profile";
import { toast } from "sonner"; 
import Link from "next/link";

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

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<any>({});
  
  // 表单状态
  const [avatarUrl, setAvatarUrl] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [socials, setSocials] = useState({ wechat: false, alipay: false, weibo: false, qq: false });
  const [completeness, setCompleteness] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { loadData(); }, []);

  // 🔥 核心逻辑：实时计算完整度 (Gamification)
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
      setSocials({
        wechat: !!res.data.wechatId,
        alipay: !!res.data.alipayId,
        weibo: !!res.data.weiboId,
        qq: !!res.data.qqId,
      });
    }
    setLoading(false);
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
    formData.set("avatar", avatarUrl);
    formData.set("tags", tags.join(","));
    // ... 模拟 social binding
    const newProfile = { ...profile };
    formData.forEach((value, key) => { if (key !== 'tags' && key !== 'avatar') newProfile[key] = value; });
    
    // 模拟升级逻辑
    if (newProfile.level < 5) newProfile.level += 1;
    setProfile(newProfile);

    const res = await updateProfile(formData);
    setSaving(false);
    
    if (res.success) {
      toast.success(res.message);
      // 🔥 同步缓存，确保全站头像更新
      const stored = localStorage.getItem('zhige_user');
      if (stored) {
          const u = JSON.parse(stored);
          localStorage.setItem('zhige_user', JSON.stringify({ ...u, avatar: avatarUrl, nickname: newProfile.nickname }));
          window.dispatchEvent(new Event("storage"));
      }
    } else {
      toast.error(res.message);
    }
  }

  // 🏆 核心规范：等级徽章逻辑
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
    <div className="space-y-6 animate-fade-in-up">
      {/* 顶部 Header */}
      <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900">个人设置</h1>
            <p className="text-sm text-slate-500 mt-1">打造您的知阁数字身份</p>
          </div>
          {/* 等级展示 */}
          <div className={`hidden md:flex items-center gap-2 text-white px-4 py-2 rounded-full shadow-lg ${levelBadge.gradient} ${levelBadge.shadow}`}>
              <BadgeIcon size={16} className="text-white/90"/>
              <span className="text-xs font-bold">{levelBadge.label} Lv.{currentLevel}</span>
          </div>
      </div>

      <form action={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* 左侧：头像 + 权益卡片 (30% 宽度) */}
          <div className="lg:col-span-4 space-y-6">
              
              {/* 1. 头像卡片 */}
              <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm flex flex-col items-center relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-slate-50 to-transparent"></div>
                  <div className="relative w-32 h-32 mb-4 group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                      <img src={avatarUrl} alt="avatar" className="w-full h-full rounded-full object-cover border-4 border-white shadow-xl group-hover:scale-105 transition-transform"/>
                      <div className="absolute bottom-0 right-0 bg-slate-900 text-white p-2 rounded-full border-2 border-white"><Camera size={14}/></div>
                      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                  </div>
                  <h3 className="text-xl font-black text-slate-800">{profile?.nickname || '新用户'}</h3>
                  <div className="flex gap-2 mt-6 w-full">
                      <button type="button" onClick={() => setAvatarUrl(SYSTEM_AVATARS[Math.floor(Math.random()*SYSTEM_AVATARS.length)])} className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs font-bold rounded-xl transition-colors"><Palette size={14} className="inline mr-1"/> 随机</button>
                      <button type="button" onClick={() => fileInputRef.current?.click()} className="flex-1 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-colors"><Upload size={14} className="inline mr-1"/> 上传</button>
                  </div>
              </div>

              {/* ✅ 1. 恢复：系统热门头像库 (修复缺失功能) */}
              <div className="bg-white/60 backdrop-blur-xl rounded-[2rem] p-6 border border-white shadow-sm">
                  <div className="flex items-center gap-2 mb-4 px-1">
                      <LayoutGrid size={16} className="text-indigo-500"/>
                      <span className="text-xs font-bold text-slate-600 uppercase tracking-wide">热门头像</span>
                  </div>
                  <div className="grid grid-cols-4 gap-3">
                      {SYSTEM_AVATARS.map((url, idx) => (
                          <div 
                            key={idx} 
                            onClick={() => setAvatarUrl(url)} 
                            className={`aspect-square rounded-xl overflow-hidden cursor-pointer hover:scale-110 transition-transform border-2 hover:border-indigo-400 shadow-sm ${avatarUrl === url ? 'border-indigo-500 ring-2 ring-indigo-100' : 'border-transparent'}`}
                          >
                              <img src={url} alt={`avatar-${idx}`} className="w-full h-full object-cover"/>
                          </div>
                      ))}
                  </div>
              </div>

              {/* 2. 权益激励卡片 (Gamification) */}
              {completeness < 100 ? (
                  <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-[2rem] p-6 text-white shadow-xl shadow-indigo-200 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                      <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-white/20 rounded-lg"><Award size={20}/></div>
                          <div>
                              <h4 className="font-bold text-sm">完善资料权益</h4>
                              <p className="text-[10px] opacity-80">Unlock SVIP Benefits</p>
                          </div>
                      </div>
                      <ul className="space-y-3 text-xs opacity-90 mb-6">
                          <li className="flex items-center gap-2"><CheckCircle2 size={12}/> 奖励 100 积分</li>
                          <li className="flex items-center gap-2"><CheckCircle2 size={12}/> 解锁 "认证创作者" 标</li>
                          <li className="flex items-center gap-2"><CheckCircle2 size={12}/> 每日下载 +5 次</li>
                      </ul>
                      <div>
                          <div className="flex justify-between text-[10px] mb-1 font-bold">
                              <span>资料完整度</span>
                              <span>{completeness}%</span>
                          </div>
                          <div className="h-1.5 bg-black/20 rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-400 transition-all duration-1000" style={{width: `${completeness}%`}}></div>
                          </div>
                      </div>
                  </div>
              ) : (
                  <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-[2rem] p-6 text-white shadow-lg flex items-center gap-3">
                      <div className="p-3 bg-white/20 rounded-full"><Crown size={24}/></div>
                      <div>
                          <h4 className="font-bold">资料已完美</h4>
                          <p className="text-xs opacity-90">您已击败 99% 的用户！</p>
                      </div>
                  </div>
              )}
          </div>

          {/* 右侧：表单详情 (70% 宽度) */}
          <div className="lg:col-span-8 bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm relative">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                 <div className="space-y-1.5">
                     <label className="text-xs font-bold text-slate-500 ml-1">昵称</label>
                     <input name="nickname" defaultValue={profile?.nickname} className="w-full h-12 px-4 bg-slate-50 border-none rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-indigo-100 transition-all placeholder:font-normal" placeholder="请输入昵称"/>
                 </div>
                 
                 {/* ✅ 2. 优化下拉菜单视觉：增加右侧箭头，增强点击感 */}
                 <div className="space-y-1.5">
                     <label className="text-xs font-bold text-slate-500 ml-1">性别</label>
                     <div className="relative">
                        <select name="gender" defaultValue={profile?.gender} className="w-full h-12 px-4 bg-slate-50 border-none rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-indigo-100 transition-all appearance-none cursor-pointer hover:bg-slate-100">
                            <option value="0">保密</option><option value="1">男</option><option value="2">女</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18}/>
                     </div>
                 </div>
                 
                 <div className="space-y-1.5">
                     <label className="text-xs font-bold text-slate-500 ml-1">职位</label>
                     <div className="relative">
                        <select name="position" defaultValue={profile?.position} className="w-full h-12 px-4 bg-slate-50 border-none rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-indigo-100 transition-all appearance-none cursor-pointer hover:bg-slate-100">
                            {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18}/>
                     </div>
                 </div>
                 
                 <div className="space-y-1.5">
                     <label className="text-xs font-bold text-slate-500 ml-1">行业</label>
                     <div className="relative">
                        <select name="industry" defaultValue={profile?.industry} className="w-full h-12 px-4 bg-slate-50 border-none rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-indigo-100 transition-all appearance-none cursor-pointer hover:bg-slate-100">
                            {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18}/>
                     </div>
                 </div>
             </div>

             <div className="space-y-1.5 mb-8">
                 <label className="text-xs font-bold text-slate-500 ml-1">个人简介</label>
                 <textarea name="bio" defaultValue={profile?.bio} className="w-full p-4 bg-slate-50 border-none rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-100 transition-all h-24 resize-none placeholder:font-normal" placeholder="简单介绍一下自己..."/>
             </div>

             <div className="space-y-1.5 mb-8">
                 <label className="text-xs font-bold text-slate-500 ml-1">标签 (回车添加)</label>
                 <div className="flex flex-wrap gap-2 p-3 bg-slate-50 rounded-xl min-h-[50px]">
                    {tags.map((t, i) => (
                      <span key={i} className="px-2 py-1 bg-white border border-slate-200 text-indigo-600 text-xs font-bold rounded-lg flex items-center gap-1 shadow-sm">
                        {t} <button type="button" onClick={() => setTags(tags.filter(x => x!==t))} className="hover:text-red-500">×</button>
                      </span>
                    ))}
                    <input type="text" value={tagInput} onChange={e=>setTagInput(e.target.value)} onKeyDown={handleAddTag} className="flex-1 bg-transparent outline-none text-sm font-bold text-slate-700 min-w-[80px]" placeholder="输入标签..."/>
                 </div>
             </div>

             <div className="border-t border-slate-100 pt-6">
                 <label className="text-xs font-bold text-slate-400 uppercase mb-4 block">社交账号绑定</label>
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { k: 'wechat', n: '微信', c: 'text-green-600', b: 'bg-green-50' },
                      { k: 'alipay', n: '支付宝', c: 'text-blue-600', b: 'bg-blue-50' },
                      { k: 'weibo', n: '微博', c: 'text-red-600', b: 'bg-red-50' },
                      { k: 'qq', n: 'QQ', c: 'text-sky-600', b: 'bg-sky-50' }
                    ].map((item) => {
                       const isBound = socials[item.k as keyof typeof socials];
                       return (
                         <div key={item.k} onClick={() => toggleSocial(item.k as keyof typeof socials)} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${isBound ? 'border-indigo-200 bg-indigo-50/50' : 'border-slate-100 hover:border-slate-300'}`}>
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${item.b} ${item.c}`}>{item.n[0]}</div>
                            <div className="flex flex-col">
                               <span className="text-xs font-bold text-slate-700">{item.n}</span>
                               <span className={`text-[10px] ${isBound ? 'text-indigo-500' : 'text-slate-400'}`}>{isBound ? '已绑定' : '去绑定'}</span>
                            </div>
                         </div>
                       )
                    })}
                 </div>
             </div>

             {/* ✅ 恢复：明亮的渐变色保存按钮 */}
             <div className="flex justify-end mt-10">
                <button disabled={saving} className="flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-2xl font-bold shadow-lg shadow-emerald-200 transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed">
                    {saving ? <Loader2 className="animate-spin" size={18}/> : <Save size={18}/>}
                    {saving ? "正在保存..." : "保存所有更改"}
                </button>
             </div>
          </div>
      </form>
    </div>
  );
}