"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  LayoutDashboard, FileText, Wallet, BarChart3, Settings, LogOut, 
  Bell, Search, Plus, ChevronRight, User, HelpCircle, Layers, 
  Upload, Trash2, Edit2, CreditCard, Lock, Mail, Phone, 
  CheckCircle2, AlertCircle, Clock, Filter, Download, MoreHorizontal,
  Home, ChevronDown, Briefcase, Shield, RefreshCw, CornerUpLeft, X, AlertTriangle
} from "lucide-react";
import { toast } from 'sonner';

export default function Dashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');
  const [userInfo, setUserInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  // ✨ 新增：控制退出弹窗的状态
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // --- 🔐 权限检查 (进入后台时) ---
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
        if (parsedUser.role !== 'creator') {
           toast.warning("您还未开通创作中心权限");
           router.push('/');
           return;
        }

        setUserInfo({
            ...parsedUser,
            id: "88293",
            avatarColor: parsedUser.avatarColor || "bg-blue-600",
            balance: 1280.50,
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

  // --- 🏠 返回官网 (不退出登录) ---
  const handleBackToHome = () => {
      router.push('/'); 
  };

  // --- 🚪 触发退出 (打开弹窗) ---
  const handleLogoutClick = () => {
      setShowLogoutModal(true);
  };

  // --- ✅ 确认退出 (执行逻辑) ---
  const confirmLogout = () => {
      localStorage.removeItem('zhige_token');
      localStorage.removeItem('zhige_user');
      setShowLogoutModal(false);
      toast.success("已安全退出");
      router.push('/');
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-[#F0F2F5] text-slate-500 text-sm">正在加载工作台...</div>;
  if (!userInfo) return null;

  // --- 渲染主内容区域 ---
  const renderContent = () => {
    switch (activeTab) {
      case 'overview': return <OverviewTab userInfo={userInfo} />;
      case 'files': return <ResourcesTab />;
      case 'wallet': return <WalletTab userInfo={userInfo} />;
      case 'analytics': return <AnalyticsTab />;
      case 'profile': return <ProfileTab userInfo={userInfo} />;
      case 'settings': return <SettingsTab />;
      default: return <OverviewTab userInfo={userInfo} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] flex font-sans text-slate-800">
      
      {/* ================= 左侧导航栏 ================= */}
      <aside className="w-64 bg-[#001529] flex flex-col fixed h-full z-20 text-white shadow-xl">
        {/* Logo */}
        <div className="h-16 flex items-center gap-3 px-6 bg-[#002140] select-none">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold text-lg">阁</div>
          <span className="text-lg font-bold tracking-wide opacity-90">知阁创作中心</span>
        </div>

        {/* 导航菜单 */}
        <div className="flex-1 py-4 space-y-1 px-2 overflow-y-auto custom-scrollbar">
          
          {/* 返回官网入口 */}
          <button 
             onClick={handleBackToHome}
             className="w-full flex items-center gap-3 px-4 py-3 text-sm text-blue-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors mb-4 border border-dashed border-blue-900/50"
          >
             <CornerUpLeft size={18} />
             <span className="font-bold">返回官网首页</span>
          </button>

          <MenuSection title="工作台" />
          <NavItem icon={LayoutDashboard} label="概览" active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} />
          <NavItem icon={FileText} label="资源管理" active={activeTab === 'files'} onClick={() => setActiveTab('files')} badge={userInfo.pendingAudit} />
          <NavItem icon={Wallet} label="我的钱包" active={activeTab === 'wallet'} onClick={() => setActiveTab('wallet')} />
          
          <MenuSection title="设置" />
          <NavItem icon={BarChart3} label="数据报表" active={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')} />
          <NavItem icon={User} label="个人中心" active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} />
          <NavItem icon={Settings} label="系统设置" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
        </div>

        {/* 底部用户信息 & 退出按钮 */}
        <div className="p-4 border-t border-slate-700/50 bg-[#002140]">
          <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer group">
             <div className={`w-9 h-9 ${userInfo.avatarColor} rounded-full flex items-center justify-center text-white text-xs font-bold border border-white/20`}>
                {userInfo.username.charAt(0)}
             </div>
             <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-200 truncate">{userInfo.username}</p>
                <div className="flex items-center gap-1">
                   <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                   <p className="text-xs text-slate-400 truncate scale-90 origin-left">已连接</p>
                </div>
             </div>
             {/* 触发退出弹窗 */}
             <button 
                onClick={handleLogoutClick}
                className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-white/10 rounded transition-all"
                title="退出登录"
             >
                <LogOut size={16} />
             </button>
          </div>
        </div>
      </aside>

      {/* ================= 右侧主内容区 ================= */}
      <main className="flex-1 ml-64 flex flex-col min-h-screen">
        
        {/* 顶部 Header */}
        <header className="h-16 bg-white shadow-sm px-6 flex justify-between items-center sticky top-0 z-10">
           {/* 面包屑 */}
           <div className="flex items-center gap-2 text-sm text-slate-500">
              <Home size={16} className="hover:text-blue-600 cursor-pointer" onClick={handleBackToHome}/>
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
           
           {/* 右侧工具栏 */}
           <div className="flex items-center gap-6">
              <div className="flex items-center gap-4">
                 <button className="relative p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600">
                    <Bell size={18} />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                 </button>
                 <button className="relative p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600">
                    <HelpCircle size={18} />
                 </button>
              </div>
              <div className="h-4 w-[1px] bg-slate-200"></div>
              <span className="text-xs text-slate-400">V 1.0.2</span>
           </div>
        </header>

        {/* 内容区域 */}
        <div className="p-6 flex-1 overflow-y-auto">
           {renderContent()}
        </div>

      </main>

      {/* ================= 退出确认弹窗 (UI 优化版) ================= */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in" onClick={() => setShowLogoutModal(false)}>
           <div className="bg-white rounded-lg shadow-2xl w-full max-w-sm overflow-hidden animate-zoom-in" onClick={e => e.stopPropagation()}>
              <div className="p-6 text-center">
                 <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertTriangle size={24} />
                 </div>
                 <h3 className="text-lg font-bold text-slate-800 mb-2">确认退出登录？</h3>
                 <p className="text-sm text-slate-500 mb-6">退出后您需要重新登录才能管理资源。您的数据将自动保存。</p>
                 <div className="flex gap-3 justify-center">
                    <button 
                       onClick={() => setShowLogoutModal(false)}
                       className="px-5 py-2.5 rounded-lg border border-slate-200 text-slate-600 text-sm font-bold hover:bg-slate-50 transition-colors"
                    >
                       取消
                    </button>
                    <button 
                       onClick={confirmLogout}
                       className="px-5 py-2.5 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700 shadow-md shadow-red-200 transition-colors"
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
   功能模块组件 (保持国内后台风格)
   ============================================================================ */

function OverviewTab({ userInfo }: any) {
   const CHART_DATA = [120, 300, 150, 480, 200, 600, 420];
   const WEEK_DAYS = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];

   return (
      <div className="space-y-6">
         <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <DataCard title="账户余额 (元)" value={userInfo.balance.toLocaleString('zh-CN', {minimumFractionDigits: 2})} icon={Wallet} color="text-blue-600" bg="bg-blue-50" footer="可随时申请提现" />
            <DataCard title="累计收益 (元)" value={userInfo.totalRevenue.toLocaleString('zh-CN', {minimumFractionDigits: 2})} icon={CreditCard} color="text-green-600" bg="bg-green-50" footer="较昨日新增 ¥120.00" />
            <DataCard title="资源总数 (个)" value={userInfo.assetCount} icon={Layers} color="text-purple-600" bg="bg-purple-50" footer="本周新增 2 个资源" />
            <DataCard title="待审核资源" value={userInfo.pendingAudit} icon={Clock} color="text-orange-600" bg="bg-orange-50" footer="请耐心等待审核" isWarning />
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white p-5 rounded-lg shadow-sm border border-slate-200">
               <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
                  <h3 className="font-bold text-slate-800">近七日收益趋势</h3>
                  <div className="flex gap-2">
                     <button className="text-xs px-3 py-1 rounded bg-blue-50 text-blue-600 font-bold">本周</button>
                     <button className="text-xs px-3 py-1 rounded hover:bg-slate-50 text-slate-500">上周</button>
                  </div>
               </div>
               <div className="h-60 flex items-end justify-between gap-4 px-4 pb-2">
                  {CHART_DATA.map((val, i) => (
                     <div key={i} className="flex-1 flex flex-col items-center gap-2 group cursor-pointer">
                        <div className="relative w-full h-full flex items-end">
                           <div className="w-full bg-slate-100 rounded-t-sm absolute inset-0"></div>
                           <div className="w-full bg-blue-500 rounded-t-sm relative z-10 transition-all duration-500 hover:bg-blue-600" style={{ height: `${(val / 600) * 100}%` }}>
                              <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded transition-opacity whitespace-nowrap z-20">¥{val}</div>
                           </div>
                        </div>
                        <span className="text-xs text-slate-500">{WEEK_DAYS[i]}</span>
                     </div>
                  ))}
               </div>
            </div>

            <div className="bg-white p-5 rounded-lg shadow-sm border border-slate-200">
               <h3 className="font-bold text-slate-800 mb-4 pb-4 border-b border-slate-100">快捷操作</h3>
               <div className="grid grid-cols-2 gap-4">
                  <QuickBtn icon={Upload} label="发布资源" color="bg-blue-50 text-blue-600" />
                  <QuickBtn icon={Wallet} label="申请提现" color="bg-green-50 text-green-600" />
                  <QuickBtn icon={Settings} label="账号设置" color="bg-slate-50 text-slate-600" />
                  <QuickBtn icon={HelpCircle} label="联系客服" color="bg-orange-50 text-orange-600" />
               </div>
               <div className="mt-6 bg-gradient-to-r from-blue-600 to-blue-500 rounded-lg p-4 text-white">
                  <h4 className="font-bold text-sm mb-1">🔥 创作激励计划</h4>
                  <p className="text-xs opacity-90 mb-3">上传优质资源，最高享 20% 额外流量扶持。</p>
                  <button className="text-xs bg-white text-blue-600 px-3 py-1.5 rounded font-bold hover:bg-blue-50">查看详情</button>
               </div>
            </div>
         </div>
      </div>
   );
}

function ResourcesTab() {
   const [statusFilter, setStatusFilter] = useState('all');
   const FILES = [
      { id: 1, title: "2026年AIGC行业发展白皮书.pdf", size: "15.4 MB", price: 19.9, status: "published", sales: 45, date: "2026-02-04 14:20" },
      { id: 2, title: "SaaS产品经理高级进阶图谱.png", size: "5.2 MB", price: 9.9, status: "audit", sales: 0, date: "2026-02-05 09:30" },
      { id: 3, title: "Java高并发编程核心笔记.md", size: "2.1 MB", price: 0, status: "published", sales: 120, date: "2026-02-01 11:00" },
      { id: 4, title: "商业计划书通用模板.ppt", size: "8.5 MB", price: 29.9, status: "rejected", sales: 0, date: "2026-01-28 16:45" },
   ];

   return (
      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
         <div className="p-5 border-b border-slate-200 flex flex-wrap gap-4 items-center justify-between">
            <div className="flex items-center gap-3">
               <div className="relative">
                  <input type="text" placeholder="输入资源名称搜索" className="pl-9 pr-4 py-1.5 w-64 border border-slate-300 rounded text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
               </div>
               <select className="border border-slate-300 rounded py-1.5 px-3 text-sm text-slate-600 outline-none focus:border-blue-500">
                  <option>全部类型</option>
                  <option>PDF文档</option>
                  <option>图片素材</option>
               </select>
               <button className="bg-blue-600 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-700 transition-colors">查询</button>
            </div>
            <button className="bg-blue-600 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-700 transition-colors flex items-center gap-2">
               <Upload size={14}/> 发布资源
            </button>
         </div>
         <div className="px-5 border-b border-slate-200 flex gap-6">
            {[{id: 'all', name: '全部'}, {id: 'published', name: '已发布'}, {id: 'audit', name: '审核中'}, {id: 'rejected', name: '已驳回'}].map(tab => (
               <button key={tab.id} onClick={() => setStatusFilter(tab.id)} className={`py-3 text-sm font-medium border-b-2 transition-colors ${statusFilter === tab.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-600 hover:text-blue-600'}`}>{tab.name}</button>
            ))}
         </div>
         <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-medium">
               <tr>
                  <th className="px-5 py-3 border-b border-slate-200">资源名称</th>
                  <th className="px-5 py-3 border-b border-slate-200">价格 (元)</th>
                  <th className="px-5 py-3 border-b border-slate-200">状态</th>
                  <th className="px-5 py-3 border-b border-slate-200">销量</th>
                  <th className="px-5 py-3 border-b border-slate-200">发布时间</th>
                  <th className="px-5 py-3 border-b border-slate-200 text-center">操作</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
               {FILES.filter(f => statusFilter === 'all' || f.status === statusFilter).map(file => (
                  <tr key={file.id} className="hover:bg-blue-50/30 transition-colors">
                     <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                           <FileIcon type={file.title.split('.').pop()}/>
                           <div><p className="font-medium text-slate-700 truncate max-w-[240px]">{file.title}</p><p className="text-xs text-slate-400 mt-0.5">{file.size}</p></div>
                        </div>
                     </td>
                     <td className="px-5 py-4 font-bold text-slate-700">{file.price > 0 ? `¥${file.price}` : <span className="text-green-600">免费</span>}</td>
                     <td className="px-5 py-4"><StatusTag status={file.status}/></td>
                     <td className="px-5 py-4 text-slate-600">{file.sales}</td>
                     <td className="px-5 py-4 text-slate-500 text-xs">{file.date}</td>
                     <td className="px-5 py-4 text-center">
                        <div className="flex items-center justify-center gap-3 text-blue-600"><button className="hover:underline">编辑</button><button className="text-red-500 hover:underline">删除</button></div>
                     </td>
                  </tr>
               ))}
            </tbody>
         </table>
         <div className="p-4 flex justify-end items-center gap-2 text-sm text-slate-500"><span>共 4 条</span><button className="px-2 py-1 border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50" disabled>上一页</button><button className="px-2 py-1 border border-slate-300 rounded bg-blue-600 text-white border-blue-600">1</button><button className="px-2 py-1 border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50" disabled>下一页</button></div>
      </div>
   );
}

function WalletTab({ userInfo }: any) {
   const TRANSACTIONS = [
      { id: 1, title: "资源出售收益 - 2026AIGC白皮书", amount: "+19.90", type: "income", date: "2026-02-06 14:20:00" },
      { id: 2, title: "提现至招商银行 (尾号8829)", amount: "-500.00", type: "expense", date: "2026-02-05 09:00:00" },
      { id: 3, title: "资源出售收益 - Java笔记", amount: "+9.90", type: "income", date: "2026-02-04 18:30:00" },
   ];

   return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
            <h3 className="font-bold text-slate-800 mb-6">我的资产</h3>
            <div className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-lg p-6 text-white mb-6 shadow-md">
               <p className="text-blue-100 text-xs mb-1">当前账户余额 (元)</p>
               <h2 className="text-3xl font-bold mb-6">{userInfo.balance.toLocaleString('zh-CN', {minimumFractionDigits: 2})}</h2>
               <div className="flex gap-3">
                  <button className="bg-white text-blue-600 px-4 py-1.5 rounded text-sm font-bold shadow-sm hover:bg-blue-50 transition-colors">提现</button>
                  <button className="bg-blue-700 text-white border border-blue-400 px-4 py-1.5 rounded text-sm hover:bg-blue-600 transition-colors">绑定银行卡</button>
               </div>
            </div>
            <div className="space-y-4">
               <div className="flex justify-between items-center py-3 border-b border-slate-100"><span className="text-sm text-slate-600">累计总收益</span><span className="font-bold text-slate-800">¥ {userInfo.totalRevenue.toLocaleString('zh-CN', {minimumFractionDigits: 2})}</span></div>
               <div className="flex justify-between items-center py-3 border-b border-slate-100"><span className="text-sm text-slate-600">本月收益</span><span className="font-bold text-slate-800">¥ 420.00</span></div>
            </div>
         </div>
         <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-slate-200 flex flex-col">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center"><h3 className="font-bold text-slate-800">资金明细</h3><button className="text-blue-600 text-sm hover:underline">查看全部</button></div>
            <div className="flex-1 p-2">
               <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500"><tr><th className="px-4 py-3 font-medium">交易类型/时间</th><th className="px-4 py-3 font-medium text-right">变动金额</th><th className="px-4 py-3 font-medium text-right">状态</th></tr></thead>
                  <tbody>
                     {TRANSACTIONS.map(t => (
                        <tr key={t.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
                           <td className="px-4 py-3"><p className="text-slate-800 mb-0.5">{t.title}</p><p className="text-xs text-slate-400">{t.date}</p></td>
                           <td className={`px-4 py-3 text-right font-bold ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>{t.amount}</td>
                           <td className="px-4 py-3 text-right"><span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded">成功</span></td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>
      </div>
   );
}

function ProfileTab({ userInfo }: any) {
   return (
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8 max-w-3xl mx-auto">
         <h3 className="text-lg font-bold text-slate-800 mb-8 pb-4 border-b border-slate-100">基本资料</h3>
         <div className="flex gap-8">
            <div className="w-24 shrink-0 text-center">
               <div className={`w-20 h-20 ${userInfo.avatarColor} rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3 shadow-md`}>{userInfo.username.charAt(0)}</div>
               <button className="text-xs text-blue-600 hover:underline">修改头像</button>
            </div>
            <div className="flex-1 space-y-6">
               <div className="grid grid-cols-2 gap-6">
                  <FormItem label="用户昵称" value={userInfo.username} />
                  <FormItem label="用户 ID" value={userInfo.id} disabled />
                  <FormItem label="绑定手机" value="138****8888" />
                  <FormItem label="绑定邮箱" value="admin@zhige.com" />
               </div>
               <div className="pt-4"><label className="text-sm font-bold text-slate-700 block mb-2">个人简介</label><textarea className="w-full border border-slate-300 rounded p-3 text-sm focus:border-blue-500 outline-none h-24 resize-none" placeholder="介绍一下你自己..."></textarea></div>
               <div className="pt-4"><button className="bg-blue-600 text-white px-6 py-2 rounded text-sm font-bold hover:bg-blue-700 transition-colors shadow-sm">保存修改</button></div>
            </div>
         </div>
      </div>
   );
}

function AnalyticsTab() {
   return <EmptyState title="数据报表功能开发中" desc="更详尽的数据分析功能即将上线，敬请期待。" icon={BarChart3} />;
}
function SettingsTab() {
   return (
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 max-w-3xl mx-auto">
         <h3 className="font-bold text-slate-800 mb-6">安全设置</h3>
         <div className="space-y-4">
            <SettingRow title="登录密码" desc="建议定期修改密码以保障账号安全" btnText="修改" />
            <SettingRow title="手机绑定" desc="已绑定：138****8888" btnText="换绑" />
            <SettingRow title="邮箱绑定" desc="已绑定：admin@zhige.com" btnText="换绑" />
         </div>
      </div>
   );
}

function MenuSection({ title }: { title: string }) {
   return <div className="px-4 mt-6 mb-2 text-xs font-bold text-slate-400 opacity-60">{title}</div>;
}
function NavItem({ icon: Icon, label, active, onClick, badge }: any) {
   return (
      <button onClick={onClick} className={`w-full flex items-center justify-between px-4 py-3 text-sm transition-colors ${active ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}>
         <div className="flex items-center gap-3"><Icon size={18} /><span>{label}</span></div>
         {badge && <span className="bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full scale-90">{badge}</span>}
      </button>
   );
}
function DataCard({ title, value, icon: Icon, color, bg, footer, isWarning }: any) {
   return (
      <div className="bg-white p-5 rounded-lg shadow-sm border border-slate-200">
         <div className="flex justify-between items-start mb-4">
            <div><p className="text-slate-500 text-xs mb-1">{title}</p><h3 className="text-2xl font-bold text-slate-800">{value}</h3></div>
            <div className={`p-2 rounded ${bg} ${color}`}><Icon size={20} /></div>
         </div>
         <div className={`text-xs pt-3 border-t border-slate-50 ${isWarning ? 'text-orange-500' : 'text-slate-400'}`}>{footer}</div>
      </div>
   );
}
function QuickBtn({ icon: Icon, label, color }: any) {
   return (
      <button className={`flex flex-col items-center justify-center gap-2 p-4 rounded-lg border border-slate-100 hover:shadow-md transition-all ${color.split(' ')[0]} bg-opacity-20`}>
         <div className={`p-2 rounded-full ${color}`}><Icon size={20} /></div>
         <span className="text-sm text-slate-700 font-medium">{label}</span>
      </button>
   );
}
function FileIcon({ type }: { type: string }) {
   let color = "bg-slate-100 text-slate-500";
   if (type?.includes('pdf')) color = "bg-red-100 text-red-600";
   else if (type?.includes('ppt')) color = "bg-orange-100 text-orange-600";
   else if (type?.includes('png') || type?.includes('jpg')) color = "bg-blue-100 text-blue-600";
   return <div className={`w-8 h-8 rounded flex items-center justify-center text-[10px] font-bold ${color}`}>{type?.toUpperCase()}</div>;
}
function StatusTag({ status }: { status: string }) {
   const map: any = { published: { text: "已发布", style: "bg-green-50 text-green-600 border-green-200" }, audit: { text: "审核中", style: "bg-orange-50 text-orange-600 border-orange-200" }, rejected: { text: "已驳回", style: "bg-red-50 text-red-600 border-red-200" } };
   const { text, style } = map[status] || map.audit;
   return <span className={`text-xs px-2 py-0.5 rounded border ${style}`}>{text}</span>;
}
function FormItem({ label, value, disabled }: any) {
   return (
      <div className="space-y-1.5">
         <label className="text-sm font-bold text-slate-600">{label}</label>
         <input type="text" defaultValue={value} disabled={disabled} className={`w-full h-10 px-3 border border-slate-300 rounded text-sm outline-none focus:border-blue-500 ${disabled ? 'bg-slate-50 text-slate-500 cursor-not-allowed' : 'text-slate-800'}`} />
      </div>
   );
}
function SettingRow({ title, desc, btnText }: any) {
   return (
      <div className="flex justify-between items-center py-4 border-b border-slate-100 last:border-0">
         <div><p className="text-sm font-bold text-slate-700">{title}</p><p className="text-xs text-slate-400 mt-0.5">{desc}</p></div>
         <button className="text-sm text-blue-600 hover:underline">{btnText}</button>
      </div>
   );
}
function EmptyState({ title, desc, icon: Icon }: any) {
   return (
      <div className="flex flex-col items-center justify-center h-96 bg-white rounded-lg border border-slate-200 border-dashed">
         <div className="p-4 bg-slate-50 rounded-full mb-4"><Icon size={32} className="text-slate-400" /></div>
         <h3 className="font-bold text-slate-700 mb-2">{title}</h3>
         <p className="text-sm text-slate-400 max-w-xs text-center">{desc}</p>
      </div>
   );
}