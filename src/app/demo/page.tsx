"use client";

import React, { useEffect, useState } from "react";
import { 
  User, Briefcase, Globe, FileText, Save, Loader2, 
  Camera, Sparkles, Phone, Smartphone, Hash, 
  Image as ImageIcon, Upload, Palette, CheckCircle2
} from "lucide-react";
import { getUserProfile, updateProfile } from "@/actions/profile";
import { toast } from "sonner"; 

// 模拟头像库
const PRESET_AVATARS = [
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Zack",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Molly"
];

export default function ProfileDemoPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  
  // 头像相关状态
  const [avatarUrl, setAvatarUrl] = useState(PRESET_AVATARS[0]);
  const [showAvatarOptions, setShowAvatarOptions] = useState(false);

  // 标签相关状态
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const res = await getUserProfile();
    if (res.success && res.data) {
      setProfile(res.data);
      setAvatarUrl(res.data.avatar || PRESET_AVATARS[0]);
      setTags(res.data.tags ? res.data.tags.split(",") : []);
    }
    setLoading(false);
  }

  // 计算资料完成度
  const calculateCompletion = () => {
    if (!profile) return 0;
    const fields = ['nickname', 'phone', 'industry', 'position', 'bio', 'tags'];
    let filled = 0;
    fields.forEach(f => {
       if (profile[f] && profile[f].length > 0) filled++;
    });
    // 绑定状态 (模拟)
    if (profile.wechatId) filled++; 
    
    // 简单算一下百分比 (总分 8 项)
    return Math.floor((filled / 8) * 100); 
  };
  const completionRate = calculateCompletion();

  // 处理标签添加
  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput("");
    }
  };
  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  // 模拟 AI 生成头像
  const handleAiGenerate = () => {
    toast.info("正在调用 AI 生成头像...");
    setTimeout(() => {
      const randomSeed = Math.random().toString(36).substring(7);
      setAvatarUrl(`https://api.dicebear.com/7.x/bottts/svg?seed=${randomSeed}`);
      toast.success("AI 头像生成完毕！");
    }, 1000);
  };

  async function handleSubmit(formData: FormData) {
    setSaving(true);
    
    // 把当前状态里的 avatar 和 tags 塞进 formData
    formData.set("avatar", avatarUrl);
    formData.set("tags", tags.join(","));

    const res = await updateProfile(formData);
    setSaving(false);

    if (res.success) {
      toast.success(res.message);
      loadData(); // 刷新数据
    } else {
      toast.error(res.message);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7F8FA] space-y-4">
        <Loader2 className="animate-spin text-indigo-600" size={32}/> 
        <p className="text-slate-400 text-sm font-medium">正在加载用户档案...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] py-8 px-4 md:px-8 pb-20">
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* 顶部：资料完成度卡片 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-6">
           <div className="relative w-16 h-16 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path className="text-slate-100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
                <path className="text-indigo-600 transition-all duration-1000 ease-out" strokeDasharray={`${completionRate}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
              </svg>
              <span className="absolute text-sm font-black text-slate-800">{completionRate}%</span>
           </div>
           <div className="flex-1">
              <h3 className="text-lg font-bold text-slate-800">个人资料完成度</h3>
              <p className="text-sm text-slate-500 mt-1">完善资料可提升账号信誉度，更容易获得优质资源推荐。</p>
           </div>
           <button className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg text-sm font-bold hover:bg-indigo-100 transition-colors">
              去完善
           </button>
        </div>

        <form action={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* 左侧：核心资料 (8列) */}
          <div className="lg:col-span-8 space-y-6">
             <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
                
                {/* 1. 头像设置区域 */}
                <div className="flex flex-col items-center mb-10">
                   <div className="relative group">
                      <img src={avatarUrl} alt="avatar" className="w-28 h-28 rounded-full border-4 border-slate-50 shadow-md object-cover bg-white"/>
                      <button type="button" onClick={() => setShowAvatarOptions(!showAvatarOptions)} className="absolute bottom-0 right-0 p-2 bg-slate-900 text-white rounded-full hover:bg-black transition-colors shadow-lg">
                        <Camera size={16} />
                      </button>
                   </div>
                   
                   {/* 头像操作面板 (点击相机后显示) */}
                   {showAvatarOptions && (
                     <div className="mt-4 flex gap-3 animate-fade-in-down">
                        <button type="button" className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold text-slate-700 transition-colors">
                           <Upload size={14}/> 本地上传
                        </button>
                        <button type="button" onClick={handleAiGenerate} className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-purple-500 to-indigo-500 hover:opacity-90 rounded-lg text-xs font-bold text-white transition-colors shadow-md">
                           <Sparkles size={14}/> AI 生成
                        </button>
                        <button type="button" onClick={() => setAvatarUrl(PRESET_AVATARS[Math.floor(Math.random()*PRESET_AVATARS.length)])} className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 rounded-lg text-xs font-bold text-indigo-600 transition-colors">
                           <Palette size={14}/> 系统内置
                        </button>
                     </div>
                   )}
                </div>

                {/* 2. 基础表单 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* 昵称 */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 ml-1">昵称</label>
                        <input name="nickname" defaultValue={profile?.nickname} type="text" className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 transition-all font-medium" placeholder="您的昵称"/>
                    </div>
                    
                    {/* 性别 (Select) */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 ml-1">性别</label>
                        <select name="gender" defaultValue={profile?.gender || 0} className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 transition-all font-medium text-slate-700">
                           <option value="0">保密</option>
                           <option value="1">男</option>
                           <option value="2">女</option>
                        </select>
                    </div>

                    {/* 电话 */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 ml-1">联系电话</label>
                        <div className="relative">
                            <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16}/>
                            <input name="phone" defaultValue={profile?.phone} type="text" className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 transition-all font-medium" placeholder="仅用于展示，非登录手机号"/>
                        </div>
                    </div>

                    {/* 个人主页 */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 ml-1">个人主页 / 博客</label>
                        <div className="relative">
                            <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16}/>
                            <input name="website" defaultValue={profile?.website} type="url" className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 transition-all font-medium" placeholder="https://"/>
                        </div>
                    </div>

                    {/* 行业 */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 ml-1">所在行业</label>
                        <input name="industry" defaultValue={profile?.industry} type="text" className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 transition-all font-medium" placeholder="例如：人工智能、教育"/>
                    </div>

                    {/* 岗位 */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 ml-1">当前岗位</label>
                        <div className="relative">
                            <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16}/>
                            <input name="position" defaultValue={profile?.position} type="text" className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 transition-all font-medium" placeholder="例如：高级架构师"/>
                        </div>
                    </div>
                </div>

                {/* 个人简介 */}
                <div className="space-y-1.5 mt-6">
                    <label className="text-xs font-bold text-slate-500 ml-1">个人简介</label>
                    <textarea name="bio" defaultValue={profile?.bio} rows={3} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 transition-all font-medium resize-none" placeholder="简单介绍一下您的专业背景和兴趣..."/>
                </div>

                {/* 个人标签 (Interactive) */}
                <div className="space-y-1.5 mt-6">
                    <label className="text-xs font-bold text-slate-500 ml-1">个人标签 (回车添加)</label>
                    <div className="flex flex-wrap gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all">
                        {tags.map((tag, idx) => (
                           <span key={idx} className="px-2 py-1 bg-white border border-slate-200 rounded-md text-xs font-bold text-slate-600 flex items-center gap-1 shadow-sm">
                              {tag}
                              <button type="button" onClick={() => removeTag(tag)} className="text-slate-400 hover:text-red-500">×</button>
                           </span>
                        ))}
                        <input 
                           type="text" 
                           value={tagInput}
                           onChange={(e) => setTagInput(e.target.value)}
                           onKeyDown={handleAddTag}
                           className="flex-1 bg-transparent outline-none text-sm min-w-[100px]"
                           placeholder="如：摄影, Java, 登山..."
                        />
                    </div>
                </div>
             </div>
          </div>

          {/* 右侧：社交绑定 (4列) */}
          <div className="lg:col-span-4 space-y-6">
              
              {/* 社交账号绑定 */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
                 <h3 className="text-sm font-black text-slate-900 mb-4 flex items-center gap-2">
                    <Smartphone size={18}/> 社交账号绑定
                 </h3>
                 <div className="space-y-3">
                    {/* 微信 */}
                    <div className="flex items-center justify-between p-3 rounded-xl bg-[#F6FFFA] border border-green-100">
                       <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-[#07C160] rounded-lg flex items-center justify-center text-white"><span className="font-bold">微</span></div>
                          <div>
                             <p className="text-xs font-bold text-slate-800">微信</p>
                             <p className="text-[10px] text-green-600">已绑定</p>
                          </div>
                       </div>
                       <button type="button" className="text-xs font-bold text-slate-400">解绑</button>
                    </div>

                    {/* 支付宝 */}
                    <div className="flex items-center justify-between p-3 rounded-xl bg-[#F5F8FF] border border-blue-100">
                       <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-[#1677FF] rounded-lg flex items-center justify-center text-white"><span className="font-bold">支</span></div>
                          <div>
                             <p className="text-xs font-bold text-slate-800">支付宝</p>
                             <p className="text-[10px] text-slate-400">未绑定</p>
                          </div>
                       </div>
                       <button type="button" className="text-xs font-bold text-blue-600">去绑定</button>
                    </div>

                    {/* 微博 */}
                    <div className="flex items-center justify-between p-3 rounded-xl bg-[#FFFBF7] border border-orange-100">
                       <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-[#E6162D] rounded-lg flex items-center justify-center text-white"><span className="font-bold">博</span></div>
                          <div>
                             <p className="text-xs font-bold text-slate-800">新浪微博</p>
                             <p className="text-[10px] text-slate-400">未绑定</p>
                          </div>
                       </div>
                       <button type="button" className="text-xs font-bold text-blue-600">去绑定</button>
                    </div>

                    {/* QQ */}
                    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                       <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-[#12B7F5] rounded-lg flex items-center justify-center text-white"><span className="font-bold">Q</span></div>
                          <div>
                             <p className="text-xs font-bold text-slate-800">腾讯 QQ</p>
                             <p className="text-[10px] text-slate-400">未绑定</p>
                          </div>
                       </div>
                       <button type="button" className="text-xs font-bold text-blue-600">去绑定</button>
                    </div>
                 </div>
              </div>

              {/* 保存按钮区域 */}
              <button 
                type="submit" 
                disabled={saving}
                className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-sm font-bold shadow-xl flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                {saving ? <Loader2 size={18} className="animate-spin"/> : <Save size={18}/>}
                保存所有修改
              </button>

          </div>
        </form>
      </div>
    </div>
  );
}