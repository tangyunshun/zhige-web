"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  LayoutDashboard, FileText, Wallet, BarChart3, Settings, LogOut, 
  Bell, Search, Plus, ChevronRight, User, HelpCircle, Layers, 
  Upload, Trash2, Edit2, CreditCard, Lock, Mail, Phone, 
  CheckCircle2, AlertCircle, Clock, Filter, Download, MoreHorizontal,
  Home, ChevronDown, Briefcase, Shield, RefreshCw, CornerUpLeft, X, AlertTriangle,
  Camera, Award, Heart
} from "lucide-react";
import { toast } from 'sonner';
// 引入组件和后端动作
import { RechargeCard } from '@/components/RechargeCard';
import { updateProfile } from "@/actions/profile";

export default function Dashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');
  const [userInfo, setUserInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // --- 🔐 权限检查 & 初始化 ---
  useEffect(() => {
    const token = localStorage.getItem('zhige_token');
    const storedUser = localStorage.getItem('zhige_user');

    if (!token || !storedUser) {
        toast.error("访问受限，请先登录");
        router.push('/');
        return;
    }

    try {
        const parsedUser = JSON.parse(storedUser);
        // 这里可以加 role 判断，如果必须是创作者才能进，可以解开下面注释
        // if (parsedUser.role !== 'creator' && parsedUser.role !== 'admin') { ... }

        setUserInfo({
            ...parsedUser,
            // 如果本地没有这些字段，给个默认值防止报错
            id: parsedUser.id || "user-id-placeholder",
            avatarColor: parsedUser.avatarColor || "bg-blue-600",
            balance: parsedUser.balance || 0,
            job: parsedUser.job || '',
            bio: parsedUser.bio || '',
            // 模拟的数据 (实际项目中应从 API 获取最新数据)
            totalRevenue: 5680.00,
            assetCount: 24,
            pendingAudit: 2
        });
    } catch (e) {
        router.push('/');
    } finally {
        setIsLoading(false);
    }
  }, [router]);

  // --- 🏠 返回官网 ---
  const handleBackToHome = () => {
      router.push('/'); 
  };

  // --- 🚪 退出逻辑 ---
  const handleLogoutClick = () => setShowLogoutModal(true);

  const confirmLogout = () => {
      localStorage.removeItem('zhige_token');
      localStorage.removeItem('zhige_user');
      setShowLogoutModal(false);
      toast.success("已安全退出");
      router.push('/');
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-[#F0F2F5] text-slate-500 text-sm font-medium animate-pulse">正在加载工作台...</div>;
  if (!userInfo) return null;

  // --- 渲染内容分发 ---
  const renderContent = () => {
    switch (activeTab) {
      case 'overview': return <OverviewTab userInfo={userInfo} />;
      case 'files': return <ResourcesTab />;
      case 'wallet': return <WalletTab userInfo={userInfo} />;
      case 'analytics': return <AnalyticsTab />;
      case 'profile': return <ProfileTab userInfo={userInfo} />; // 🔥 这里使用的是升级版组件
      case 'settings': return <SettingsTab />;
      default: return <OverviewTab userInfo={userInfo} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex font-sans text-slate-800">
      
      {/* ================= 左侧导航栏 ================= */}
      <aside className="w-64 bg-gradient-to-b from-[#1E293B] to-[#0F172A] flex flex-col fixed h-full z-20 text-white shadow-xl transition-all duration-300 md:w-64 w-0 lg:w-64">
        {/* Logo */}
        <div className="h-16 flex items-center gap-3 px-6 bg-white/5 backdrop-blur-sm select-none shadow-md z-30 border-b border-white/10">
          <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center font-bold text-lg shadow-lg shadow-indigo-500/30">阁</div>
          <span className="text-lg font-bold tracking-wide opacity-90">知阁创作中心</span>
        </div>

        {/* 导航菜单 */}
        <div className="flex-1 py-6 space-y-1 px-3 overflow-y-auto custom-scrollbar">
          
          <button 
              onClick={handleBackToHome}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-indigo-300 hover:text-white hover:bg-white/5 rounded-xl transition-all mb-6 border border-dashed border-indigo-800/50 group"
          >
              <CornerUpLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
              <span className="font-bold">返回官网首页</span>
          </button>

          <MenuSection title="工作台" />
          <NavItem icon={LayoutDashboard} label="概览" active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} />
          <NavItem icon={FileText} label="资源管理" active={activeTab === 'files'} onClick={() => setActiveTab('files')} badge={userInfo.pendingAudit > 0 ? userInfo.pendingAudit : null} />
          <NavItem icon={Wallet} label="我的钱包" active={activeTab === 'wallet'} onClick={() => setActiveTab('wallet')} />
          
          <MenuSection title="设置" />
          <NavItem icon={BarChart3} label="数据报表" active={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')} />
          <NavItem icon={User} label="个人中心" active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} />
          <NavItem icon={Settings} label="系统设置" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
        </div>

        {/* 底部用户信息 */}
        <div className="p-4 border-t border-white/10 bg-white/5">
          <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group">
              <div className={`w-10 h-10 ${userInfo.avatarColor} rounded-full flex items-center justify-center text-white text-sm font-bold border-2 border-white/20 shadow-sm`}>
                 {userInfo.username.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                 <p className="text-sm font-bold text-slate-200 truncate">{userInfo.username}</p>
                 <div className="flex items-center gap-1.5 mt-0.5">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                    <p className="text-xs text-slate-400 truncate">在线</p>
                 </div>
              </div>
              <button 
                 onClick={handleLogoutClick}
                 className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                 title="退出登录"
              >
                 <LogOut size={18} />
              </button>
          </div>
        </div>
      </aside>

      {/* ================= 右侧主内容区 ================= */}
      <main className="flex-1 ml-64 md:ml-64 ml-0 lg:ml-64 flex flex-col min-h-screen transition-all duration-300">
        
        {/* 顶部 Header */}
        <header className="h-16 bg-white/90 backdrop-blur-md shadow-sm px-8 flex justify-between items-center sticky top-0 z-10 border-b border-slate-200/60">
           <div className="flex items-center gap-3 text-sm">
              <div className="flex items-center gap-2">
                 <Home size={16} className="hover:text-indigo-600 cursor-pointer transition-colors" onClick={handleBackToHome}/>
                 <ChevronRight size={16} className="text-slate-300" />
                 <span className="text-slate-800 font-bold">
                    {activeTab === 'overview' && '工作台概览'}
                    {activeTab === 'files' && '资源管理'}
                    {activeTab === 'wallet' && '财务中心'}
                    {activeTab === 'analytics' && '数据报表'}
                    {activeTab === 'profile' && '个人中心'}
                    {activeTab === 'settings' && '系统设置'}
                 </span>
              </div>
           </div>
           
           <div className="flex items-center gap-6">
              <div className="relative w-48 hidden md:block">
                 <input type="text" placeholder="搜索资源、文件..." className="w-full h-9 pl-9 pr-4 rounded-full bg-white border border-slate-200 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all" />
                 <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              </div>
              <div className="flex items-center gap-3">
                 <button className="relative p-2.5 hover:bg-slate-100 rounded-full transition-colors text-slate-600 group">
                    <Bell size={18} className="group-hover:text-indigo-600" />
                    <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                 </button>
                 <button className="relative p-2.5 hover:bg-slate-100 rounded-full transition-colors text-slate-600 group">
                    <HelpCircle size={18} className="group-hover:text-indigo-600" />
                 </button>
              </div>
              <div className="h-5 w-[1px] bg-slate-200"></div>
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full border border-indigo-100">PRO 版</span>
           </div>
        </header>

        {/* 内容区域 */}
        <div className="p-6 md:p-8 flex-1 overflow-y-auto">
           {renderContent()}
        </div>

      </main>

      {/* ================= 退出确认弹窗 ================= */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in" onClick={() => setShowLogoutModal(false)}>
           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-zoom-in" onClick={e => e.stopPropagation()}>
              <div className="p-8 text-center">
                 <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-5">
                    <AlertTriangle size={32} />
                 </div>
                 <h3 className="text-xl font-black text-slate-800 mb-2">确认退出登录？</h3>
                 <p className="text-sm text-slate-500 mb-8 px-4 leading-relaxed">退出后您需要重新登录才能管理资源。<br/>您的数据已自动保存。</p>
                 <div className="flex gap-4 justify-center">
                    <button 
                       onClick={() => setShowLogoutModal(false)}
                       className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 text-sm font-bold hover:bg-slate-50 transition-colors"
                    >
                       取消
                    </button>
                    <button 
                       onClick={confirmLogout}
                       className="flex-1 py-3 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 shadow-lg shadow-red-200 transition-colors"
                    >
                       确认退出
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

    </div>
  );
}

/* ============================================================================
   👇 子功能模块组件
   ============================================================================ */

// --- 1. 概览 Tab ---
function OverviewTab({ userInfo }: any) {
   const CHART_DATA = [120, 300, 150, 480, 200, 600, 420];
   const WEEK_DAYS = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];

   return (
      <div className="space-y-8 animate-fade-in">
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <DataCard title="账户余额 (元)" value={userInfo.balance.toLocaleString('zh-CN', {minimumFractionDigits: 2})} icon={Wallet} color="text-indigo-600" bg="bg-indigo-50" footer="可随时申请提现" />
            <DataCard title="累计收益 (元)" value={userInfo.totalRevenue.toLocaleString('zh-CN', {minimumFractionDigits: 2})} icon={CreditCard} color="text-green-600" bg="bg-green-50" footer="较昨日新增 ¥120.00" />
            <DataCard title="资源总数 (个)" value={userInfo.assetCount} icon={Layers} color="text-purple-600" bg="bg-purple-50" footer="本周新增 2 个资源" />
            <DataCard title="待审核资源" value={userInfo.pendingAudit} icon={Clock} color="text-orange-600" bg="bg-orange-50" footer="请耐心等待审核" isWarning />
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white p-6 rounded-[1.5rem] shadow-md border border-slate-100">
               <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-50">
                  <h3 className="font-bold text-slate-800 text-lg">收益趋势</h3>
                  <div className="flex gap-2 bg-slate-50 p-1 rounded-lg">
                     <button className="text-xs px-3 py-1.5 rounded-md bg-white text-indigo-600 font-bold shadow-sm">本周</button>
                     <button className="text-xs px-3 py-1.5 rounded-md hover:bg-slate-200/50 text-slate-500 font-medium transition-colors">上周</button>
                  </div>
               </div>
               <div className="h-64 flex items-end justify-between gap-4 px-2 pb-2">
                  {CHART_DATA.map((val, i) => (
                     <div key={i} className="flex-1 flex flex-col items-center gap-3 group cursor-pointer">
                        <div className="relative w-full h-full flex items-end">
                           <div className="w-full bg-slate-100 rounded-lg absolute inset-0"></div>
                           <div className="w-full bg-gradient-to-t from-indigo-600 to-indigo-400 rounded-lg relative z-10 transition-all duration-500 hover:from-indigo-700 hover:to-indigo-500 group-hover:shadow-lg group-hover:shadow-indigo-200" style={{ height: `${(val / 600) * 100}%` }}>
                              <div className="opacity-0 group-hover:opacity-100 absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1.5 px-3 rounded-lg transition-all whitespace-nowrap z-20 font-bold">¥{val}</div>
                           </div>
                        </div>
                        <span className="text-xs text-slate-400 font-medium">{WEEK_DAYS[i]}</span>
                     </div>
                  ))}
               </div>
            </div>

            <div className="bg-white p-6 rounded-[1.5rem] shadow-md border border-slate-100 flex flex-col">
               <h3 className="font-bold text-slate-800 mb-6 pb-4 border-b border-slate-50">快捷操作</h3>
               <div className="grid grid-cols-2 gap-4 flex-1">
                  <QuickBtn icon={Upload} label="发布资源" color="bg-indigo-50 text-indigo-600" />
                  <QuickBtn icon={Wallet} label="申请提现" color="bg-green-50 text-green-600" />
                  <QuickBtn icon={Settings} label="账号设置" color="bg-slate-50 text-slate-600" />
                  <QuickBtn icon={HelpCircle} label="联系客服" color="bg-orange-50 text-orange-600" />
               </div>
               <div className="mt-6 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-[1.5rem] p-5 text-white shadow-lg relative overflow-hidden group cursor-pointer">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-xl group-hover:scale-150 transition-transform duration-700"></div>
                  <h4 className="font-bold text-sm mb-1 relative z-10">🔥 创作激励计划</h4>
                  <p className="text-xs opacity-80 mb-4 relative z-10">上传优质资源，最高享 20% 额外流量扶持。</p>
                  <button className="text-xs bg-white/20 backdrop-blur-md border border-white/30 text-white px-4 py-2 rounded-lg font-bold hover:bg-white hover:text-indigo-600 transition-all relative z-10">查看详情</button>
               </div>
            </div>
         </div>
      </div>
   );
}

// --- 2. 资源管理 Tab ---
function ResourcesTab() {
   const [statusFilter, setStatusFilter] = useState('all');
   const FILES = [
      { id: 1, title: "2026年AIGC行业发展白皮书.pdf", size: "15.4 MB", price: 19.9, status: "published", sales: 45, date: "2026-02-04 14:20" },
      { id: 2, title: "SaaS产品经理高级进阶图谱.png", size: "5.2 MB", price: 9.9, status: "audit", sales: 0, date: "2026-02-05 09:30" },
      { id: 3, title: "Java高并发编程核心笔记.md", size: "2.1 MB", price: 0, status: "published", sales: 120, date: "2026-02-01 11:00" },
      { id: 4, title: "商业计划书通用模板.ppt", size: "8.5 MB", price: 29.9, status: "rejected", sales: 0, date: "2026-01-28 16:45" },
   ];

   return (
      <div className="bg-white rounded-[1.5rem] shadow-md border border-slate-200 animate-fade-in">
         <div className="p-6 border-b border-slate-100 flex flex-wrap gap-4 items-center justify-between">
            <div className="flex items-center gap-3">
               <div className="relative">
                  <input type="text" placeholder="输入资源名称搜索" className="pl-10 pr-4 py-2 w-64 border border-slate-200 rounded-xl text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" />
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"/>
               </div>
               <select className="border border-slate-200 rounded-xl py-2 px-3 text-sm text-slate-600 outline-none focus:border-indigo-500 bg-white">
                  <option>全部类型</option>
                  <option>PDF文档</option>
                  <option>图片素材</option>
               </select>
               <button className="bg-slate-800 text-white px-5 py-2 rounded-xl text-sm font-bold hover:bg-slate-900 transition-colors shadow-sm">查询</button>
            </div>
            <button className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-5 py-2 rounded-xl text-sm font-bold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md shadow-indigo-200 flex items-center gap-2 active:scale-95">
               <Upload size={16}/> 发布资源
            </button>
         </div>
         <div className="px-6 border-b border-slate-100 flex gap-8">
            {[{id: 'all', name: '全部'}, {id: 'published', name: '已发布'}, {id: 'audit', name: '审核中'}, {id: 'rejected', name: '已驳回'}].map(tab => (
               <button key={tab.id} onClick={() => setStatusFilter(tab.id)} className={`py-4 text-sm font-bold border-b-2 transition-all ${statusFilter === tab.id ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>{tab.name}</button>
            ))}
         </div>
         <div className="overflow-x-auto">
         <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/50 text-slate-500 font-medium">
               <tr>
                  <th className="px-6 py-4">资源名称</th>
                  <th className="px-6 py-4">价格 (元)</th>
                  <th className="px-6 py-4">状态</th>
                  <th className="px-6 py-4">销量</th>
                  <th className="px-6 py-4">发布时间</th>
                  <th className="px-6 py-4 text-center">操作</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
               {FILES.filter(f => statusFilter === 'all' || f.status === statusFilter).map(file => (
                  <tr key={file.id} className="hover:bg-slate-50/80 transition-colors group cursor-pointer">
                     <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                           <FileIcon type={file.title.split('.').pop() || 'file'}/>
                           <div><p className="font-bold text-slate-700 truncate max-w-[240px] mb-0.5">{file.title}</p><p className="text-xs text-slate-400">{file.size}</p></div>
                        </div>
                     </td>
                     <td className="px-6 py-4 font-bold text-slate-700">{file.price > 0 ? `¥${file.price}` : <span className="text-green-600 bg-green-50 px-2 py-0.5 rounded text-xs">免费</span>}</td>
                     <td className="px-6 py-4"><StatusTag status={file.status}/></td>
                     <td className="px-6 py-4 text-slate-600 font-medium">{file.sales}</td>
                     <td className="px-6 py-4 text-slate-400 text-xs">{file.date}</td>
                     <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button className="p-1.5 hover:bg-indigo-50 text-indigo-600 rounded-lg transition-colors" title="编辑"><Edit2 size={16}/></button>
                           <button className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition-colors" title="删除"><Trash2 size={16}/></button>
                        </div>
                     </td>
                  </tr>
               ))}
            </tbody>
         </table>
         </div>
         <div className="p-5 flex justify-between items-center text-sm text-slate-500 border-t border-slate-100">
            <span>共 4 条数据</span>
            <div className="flex gap-2">
               <button className="px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 text-xs" disabled>上一页</button>
               <button className="px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg text-xs font-bold shadow-sm">1</button>
               <button className="px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 text-xs" disabled>下一页</button>
            </div>
         </div>
      </div>
   );
}

// --- 3. 钱包 Tab ---
function WalletTab({ userInfo }: any) {
   const TRANSACTIONS = [
      { id: 1, title: "资源出售收益 - 2026AIGC白皮书", amount: "+19.90", type: "income", date: "2026-02-06 14:20:00" },
      { id: 2, title: "提现至招商银行 (尾号8829)", amount: "-500.00", type: "expense", date: "2026-02-05 09:00:00" },
      { id: 3, title: "资源出售收益 - Java笔记", amount: "+9.90", type: "income", date: "2026-02-04 18:30:00" },
   ];

   return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
         <div className="space-y-6">
            {/* 充值卡片 (调用我们之前的组件) */}
            <RechargeCard userId={userInfo.id} currentBalance={userInfo.balance} />
            
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
               <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2"><Award size={18} className="text-orange-500"/> 我的资产</h3>
               <div className="space-y-5">
                  <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                     <span className="text-sm text-slate-500">累计总收益</span>
                     <span className="font-black text-lg text-slate-800">¥ {userInfo.totalRevenue.toLocaleString('zh-CN', {minimumFractionDigits: 2})}</span>
                  </div>
                  <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                     <span className="text-sm text-slate-500">本月收益</span>
                     <span className="font-bold text-slate-800 text-green-600">+ ¥ 420.00</span>
                  </div>
                  <div className="pt-2">
                     <button className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-bold hover:bg-slate-50 hover:text-slate-900 transition-colors">查看财务报表</button>
                  </div>
               </div>
            </div>
         </div>
         <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
               <h3 className="font-bold text-slate-800">最近交易明细</h3>
               <button className="text-blue-600 text-xs font-bold hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors">查看全部</button>
            </div>
            <div className="flex-1 p-2">
               <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500"><tr><th className="px-6 py-3 font-medium rounded-l-lg">交易类型/时间</th><th className="px-6 py-3 font-medium text-right">变动金额</th><th className="px-6 py-3 font-medium text-right rounded-r-lg">状态</th></tr></thead>
                  <tbody>
                     {TRANSACTIONS.map(t => (
                        <tr key={t.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/80 transition-colors">
                           <td className="px-6 py-4"><p className="text-slate-800 font-bold mb-1">{t.title}</p><p className="text-xs text-slate-400 font-mono">{t.date}</p></td>
                           <td className={`px-6 py-4 text-right font-black ${t.type === 'income' ? 'text-green-600' : 'text-slate-800'}`}>{t.amount}</td>
                           <td className="px-6 py-4 text-right"><span className="text-[10px] bg-green-50 text-green-600 px-2 py-1 rounded-md font-bold border border-green-100">成功</span></td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>
      </div>
   );
}

// --- 4. 个人中心 Tab (🔥 核心修改：支持编辑与积分奖励) ---
// --- 4. 个人中心 Tab (✅ 已修复硬编码，对接真实数据库字段) ---
function ProfileTab({ userInfo }: any) {
   const [loading, setLoading] = useState(false);
   
   // 🛠️ 辅助函数：手机号/邮箱脱敏处理
   const maskString = (str: string | null, type: 'phone' | 'email') => {
      if (!str) return "未绑定";
      if (type === 'phone' && str.length === 11) return str.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
      if (type === 'email') {
         const [name, domain] = str.split('@');
         return name.length > 2 ? `${name.slice(0, 2)}***@${domain}` : str;
      }
      return str;
   };

   const [formData, setFormData] = useState({
      username: userInfo.username || '',
      job: userInfo.job || '', 
      bio: userInfo.bio || '',
      // 👇 这里不再写死，而是读取 userInfo 中的真实数据
      phone: userInfo.phone || '', 
      email: userInfo.email || ''
   });

   const handleSave = async () => {
      setLoading(true);
      try {
          const res = await updateProfile(userInfo.id, {
              username: formData.username,
              job: formData.job,
              bio: formData.bio
          });

          if (res.success) {
              toast.success("保存成功！", {
                  description: (res.reward || 0) > 0 ? `🎉 太棒了！您完善了信息，获得 +${res.reward || 0} 积分奖励！` : "个人资料已更新"
              });
              // 更新本地缓存，让界面即时刷新
              const newUser = { ...userInfo, ...formData };
              localStorage.setItem('zhige_user', JSON.stringify(newUser));
          } else {
              toast.error(res.message);
          }
      } catch (e) {
          toast.error("保存失败，请稍后重试");
      } finally {
          setLoading(false);
      }
   };

   return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 max-w-3xl mx-auto animate-fade-in">
         <div className="flex justify-between items-center mb-8 pb-6 border-b border-slate-100">
            <div>
                <h3 className="text-xl font-black text-slate-800">基本资料</h3>
                <p className="text-sm text-slate-500 mt-1">完善以下信息可获得 <span className="text-orange-500 font-bold">积分奖励</span>，并提高账号权重。</p>
            </div>
            <div className="text-xs bg-orange-50 text-orange-600 px-3 py-1.5 rounded-full font-bold border border-orange-100 flex items-center gap-1">
                <Award size={14}/> 当前完善度: {(!formData.job || !formData.bio) ? '60%' : '100%'}
            </div>
         </div>

         <div className="flex flex-col md:flex-row gap-10">
            {/* 左侧头像区 */}
            <div className="w-full md:w-32 shrink-0 text-center">
               <div className={`w-24 h-24 ${userInfo.avatarColor || 'bg-blue-600'} rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4 shadow-xl border-4 border-slate-50 ring-1 ring-slate-200`}>
                  {formData.username.charAt(0)}
               </div>
               <button className="text-xs flex items-center justify-center gap-1 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 px-3 py-1.5 rounded-lg transition-all mx-auto shadow-sm">
                  <Camera size={12}/> 修改头像
               </button>
            </div>

            {/* 右侧表单区 */}
            <div className="flex-1 space-y-6">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                     <label className="text-sm font-bold text-slate-700">用户昵称</label>
                     <input 
                        type="text" 
                        value={formData.username} 
                        onChange={e => setFormData({...formData, username: e.target.value})}
                        className="w-full h-11 px-4 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all bg-slate-50 focus:bg-white" 
                     />
                  </div>
                  <div className="space-y-1.5">
                     <label className="text-sm font-bold text-slate-700 flex justify-between">
                        职业身份 
                        {!formData.job && <span className="text-orange-500 text-xs font-normal">+20 积分</span>}
                     </label>
                     <select 
                        value={formData.job} 
                        onChange={e => setFormData({...formData, job: e.target.value})}
                        className="w-full h-11 px-4 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 bg-white focus:ring-4 focus:ring-blue-500/10 transition-all"
                     >
                        <option value="">请选择...</option>
                        <option value="developer">程序员 / 开发者</option>
                        <option value="designer">设计师 / 美工</option>
                        <option value="product">产品经理 / 运营</option>
                        <option value="student">在校学生</option>
                        <option value="other">其他</option>
                     </select>
                  </div>
                  <div className="space-y-1.5">
                     <label className="text-sm font-bold text-slate-700">绑定手机</label>
                     <div className="relative">
                        <input 
                           type="text" 
                           value={maskString(formData.phone, 'phone')} 
                           disabled 
                           className="w-full h-11 pl-4 pr-10 border border-slate-200 bg-slate-50 rounded-xl text-sm text-slate-500 cursor-not-allowed" 
                        />
                        {formData.phone ? <CheckCircle2 size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500"/> : <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-blue-500 cursor-pointer hover:underline">去绑定</span>}
                     </div>
                  </div>
                  <div className="space-y-1.5">
                     <label className="text-sm font-bold text-slate-700">绑定邮箱</label>
                     <div className="relative">
                        <input 
                           type="text" 
                           value={maskString(formData.email, 'email')} 
                           disabled 
                           className="w-full h-11 pl-4 pr-10 border border-slate-200 bg-slate-50 rounded-xl text-sm text-slate-500 cursor-not-allowed" 
                        />
                        {formData.email ? <CheckCircle2 size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500"/> : <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-blue-500 cursor-pointer hover:underline">去绑定</span>}
                     </div>
                  </div>
               </div>

               <div className="space-y-1.5 pt-2">
                  <label className="text-sm font-bold text-slate-700 block mb-1 flex justify-between">
                      个人简介 
                      {!formData.bio && <span className="text-orange-500 text-xs font-normal">+30 积分</span>}
                  </label>
                  <textarea 
                     value={formData.bio}
                     onChange={e => setFormData({...formData, bio: e.target.value})}
                     className="w-full border border-slate-200 rounded-xl p-4 text-sm focus:border-blue-500 outline-none h-32 resize-none transition-all placeholder:text-slate-400 focus:ring-4 focus:ring-blue-500/10" 
                     placeholder="请简单的介绍一下你自己，让大家更好的认识你..."
                  ></textarea>
               </div>

               <div className="pt-6 flex items-center gap-4 border-t border-slate-100 mt-4">
                  <button 
                     onClick={handleSave} 
                     disabled={loading}
                     className="bg-blue-600 text-white px-8 py-3 rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2 active:scale-95"
                  >
                     {loading ? <RefreshCw size={16} className="animate-spin"/> : <CheckCircle2 size={18}/>}
                     {loading ? '保存中...' : '保存修改'}
                  </button>
                  {(!formData.job || !formData.bio) && (
                      <span className="text-xs text-orange-500 font-bold animate-pulse flex items-center gap-1">
                          <Heart size={12} className="fill-orange-500"/> 完善信息领取积分
                      </span>
                  )}
               </div>
            </div>
         </div>
      </div>
   );
}

// --- 5. 设置 & 报表 Tab (占位) ---
function AnalyticsTab() {
   return <EmptyState title="数据报表功能开发中" desc="更详尽的数据分析功能即将上线，敬请期待。" icon={BarChart3} />;
}
function SettingsTab() {
   return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 max-w-3xl mx-auto animate-fade-in">
         <h3 className="font-bold text-slate-800 mb-8 pb-4 border-b border-slate-100 text-lg">账号安全设置</h3>
         <div className="space-y-2">
            <SettingRow title="登录密码" desc="建议定期修改密码以保障账号安全" btnText="修改" />
            <SettingRow title="手机绑定" desc="已绑定：138****8888" btnText="换绑" />
            <SettingRow title="邮箱绑定" desc="已绑定：admin@zhige.com" btnText="换绑" />
            <SettingRow title="实名认证" desc="已认证：张*三 (110**********001)" btnText="查看" isDone/>
         </div>
      </div>
   );
}

// --- 通用小组件 ---
function MenuSection({ title }: { title: string }) {
   return <div className="px-4 mt-6 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider opacity-60">{title}</div>;
}
function NavItem({ icon: Icon, label, active, onClick, badge }: any) {
   return (
      <button onClick={onClick} className={`w-full flex items-center justify-between px-4 py-3 text-sm rounded-xl transition-all duration-200 group ${active ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-900/20 font-bold' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}>
         <div className="flex items-center gap-3"><Icon size={18} className={active ? 'text-white' : 'text-slate-400 group-hover:text-white'} /><span>{label}</span></div>
         {badge && <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md min-w-[1.2rem]">{badge}</span>}
      </button>
   );
}
function DataCard({ title, value, icon: Icon, color, bg, footer, isWarning }: any) {
   return (
      <div className="bg-white p-6 rounded-[1.5rem] shadow-md border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
         <div className="flex justify-between items-start mb-4">
            <div><p className="text-slate-500 text-xs font-bold mb-1">{title}</p><h3 className="text-2xl font-black text-slate-800 tracking-tight group-hover:text-indigo-600 transition-colors">{value}</h3></div>
            <div className={`p-2.5 rounded-xl ${bg} ${color} transition-transform group-hover:scale-110 shadow-sm`}><Icon size={20} /></div>
         </div>
         <div className={`text-xs pt-3 border-t border-slate-50 font-medium ${isWarning ? 'text-orange-500' : 'text-slate-400'}`}>{footer}</div>
      </div>
   );
}
function QuickBtn({ icon: Icon, label, color }: any) {
   return (
      <button className={`flex flex-col items-center justify-center gap-2 p-4 rounded-[1.5rem] border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all active:scale-95 bg-white group`}>
         <div className={`p-2.5 rounded-full ${color} bg-opacity-10 group-hover:scale-110 transition-transform shadow-sm`}><Icon size={20} /></div>
         <span className="text-xs text-slate-600 font-bold group-hover:text-indigo-600 transition-colors">{label}</span>
      </button>
   );
}
function FileIcon({ type }: { type: string }) {
   let color = "bg-slate-100 text-slate-500";
   if (type?.toLowerCase().includes('pdf')) color = "bg-red-100 text-red-600";
   else if (type?.toLowerCase().includes('ppt')) color = "bg-orange-100 text-orange-600";
   else if (type?.toLowerCase().includes('png') || type?.toLowerCase().includes('jpg')) color = "bg-blue-100 text-blue-600";
   return <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-[10px] font-black ${color}`}>{type?.split('.').pop()?.toUpperCase()?.slice(0,3)}</div>;
}
function StatusTag({ status }: { status: string }) {
   const map: any = { published: { text: "已发布", style: "bg-green-50 text-green-600 border-green-200" }, audit: { text: "审核中", style: "bg-orange-50 text-orange-600 border-orange-200" }, rejected: { text: "已驳回", style: "bg-red-50 text-red-600 border-red-200" } };
   const { text, style } = map[status] || map.audit;
   return <span className={`text-[10px] font-bold px-2 py-1 rounded-md border ${style}`}>{text}</span>;
}
function SettingRow({ title, desc, btnText, isDone }: any) {
   return (
      <div className="flex justify-between items-center py-5 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 px-4 -mx-4 transition-colors rounded-lg">
         <div><p className="text-sm font-bold text-slate-700">{title}</p><p className="text-xs text-slate-400 mt-1">{desc}</p></div>
         <button className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-colors ${isDone ? 'text-green-600 bg-green-50 cursor-default' : 'text-blue-600 bg-blue-50 hover:bg-blue-100'}`}>
            {isDone ? '已完成' : btnText}
         </button>
      </div>
   );
}
function EmptyState({ title, desc, icon: Icon }: any) {
   return (
      <div className="flex flex-col items-center justify-center h-96 bg-white rounded-2xl border border-slate-200 border-dashed animate-fade-in">
         <div className="p-5 bg-slate-50 rounded-full mb-4 text-slate-300"><Icon size={32} /></div>
         <h3 className="font-bold text-slate-700 mb-2">{title}</h3>
         <p className="text-sm text-slate-400 max-w-xs text-center leading-relaxed">{desc}</p>
      </div>
   );
}