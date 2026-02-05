"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  LayoutDashboard, Users, FileCheck, Settings, LogOut, 
  Search, Bell, ChevronRight, ShieldAlert, CheckCircle2, 
  XCircle, Filter, Eye, MoreHorizontal, Download, 
  CornerUpLeft, AlertTriangle, FileText, Ban, CreditCard,
  Megaphone, Image as ImageIcon, List, DollarSign, Wallet,
  Menu, Server, History, MessageSquare, Flag, BookOpen, 
  FileCog, Gavel, UserCog, Lock, ChevronDown, ChevronUp,
  BarChart, Type
} from "lucide-react";
import { toast } from 'sonner';

// --- 类型定义 ---
type AdminInfo = {
  username: string;
  role: string;
  avatarColor: string;
};

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');
  const [adminInfo, setAdminInfo] = useState<AdminInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  
  // 控制菜单展开状态
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({
    'content': true,
    'audit': true,
    'user': true,
    'finance': false,
    'system': false
  });

  // --- 🔐 权限检查 ---
  useEffect(() => {
    const token = localStorage.getItem('zhige_token');
    const storedUser = localStorage.getItem('zhige_user');

    if (!token || !storedUser) {
        toast.error("非法访问，请先登录");
        router.push('/');
        return;
    }

    try {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.role !== 'admin') {
           toast.error("权限不足：您不是管理员");
           router.push('/');
           return;
        }
        setAdminInfo(parsedUser);
    } catch (e) {
        router.push('/');
    } finally {
        setIsLoading(false);
    }
  }, [router]);

  const toggleMenu = (key: string) => {
    setExpandedMenus(prev => ({...prev, [key]: !prev[key]}));
  };

  const handleBackToHome = () => router.push('/');
  
  const handleLogout = () => {
      localStorage.removeItem('zhige_token');
      localStorage.removeItem('zhige_user');
      toast.success("管理员已安全退出");
      router.push('/');
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-[#f0f2f5] text-slate-500 text-sm">正在加载总控系统...</div>;
  if (!adminInfo) return null;

  // --- 菜单配置 (完全覆盖您的需求) ---
  const MENU_GROUPS = [
    {
      key: 'overview',
      title: '主控台',
      icon: LayoutDashboard,
      items: [
        { id: 'overview', label: '控制台首页' },
        { id: 'data_center', label: '数据中心 (PV/UV)' } // 建议补充
      ]
    },
    {
      key: 'content',
      title: '内容与资源管理',
      icon: FileText,
      items: [
        { id: 'file_type', label: '文件类型管理' },
        { id: 'file_mgr', label: '文件管理' },
        { id: 'content_mgr', label: '内容/帖子管理' },
        { id: 'board_mgr', label: '版块/菜单管理' }, // Menu & Board Management
        { id: 'help_doc', label: '帮助文档管理' },
        { id: 'tags_mgr', label: '标签/敏感词配置' },
      ]
    },
    {
      key: 'audit',
      title: '审核与风控中心',
      icon: ShieldAlert,
      items: [
        { id: 'audit_file', label: '文件上传审核', badge: 12 },
        { id: 'audit_post', label: '帖子内容审核', badge: 5 },
        { id: 'audit_takedown', label: '文件下架审核' },
        { id: 'audit_appeal', label: '申诉/举报审核' }, // Combine Appeal & Report
        { id: 'violation', label: '违规记录管理' },
      ]
    },
    {
      key: 'user',
      title: '用户与权限',
      icon: Users,
      items: [
        { id: 'user_list', label: '用户列表' },
        { id: 'moderator_apply', label: '版主申请审核' },
        { id: 'role_perm', label: '角色与权限管理' }, // Role & Permission
        { id: 'msg_mgr', label: '留言/私信管理' },
      ]
    },
    {
      key: 'finance',
      title: '财务中心',
      icon: Wallet,
      items: [
        { id: 'audit_withdraw', label: '提现申请审核', badge: 3 },
        { id: 'trans_log', label: '交易流水明细' },
      ]
    },
    {
      key: 'system',
      title: '系统与运维',
      icon: Settings,
      items: [
        { id: 'sys_config', label: '系统/配置管理' }, // Config Management
        { id: 'sys_menu', label: '后台菜单管理' },
        { id: 'op_log', label: '操作日志' },
        { id: 'banner_mgr', label: '轮播/广告配置' }, // 建议补充
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-[#f0f2f5] flex font-sans text-slate-800">
      
      {/* ================= 左侧导航栏 (折叠式) ================= */}
      <aside className="w-64 bg-[#001529] flex flex-col fixed h-full z-20 text-white shadow-xl select-none">
        {/* Logo */}
        <div className="h-16 flex items-center gap-3 px-5 bg-[#002140] border-b border-slate-700/50 shadow-sm z-10 shrink-0">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center font-bold text-lg shadow-inner">管</div>
          <div>
             <span className="text-base font-bold tracking-wide block leading-tight text-white">知阁总控台</span>
             <span className="text-[10px] text-slate-400 uppercase tracking-wider font-medium">Enterprise Admin</span>
          </div>
        </div>

        {/* 菜单区域 */}
        <div className="flex-1 py-4 px-2 overflow-y-auto custom-scrollbar">
          {/* 返回前台 */}
          <button 
             onClick={handleBackToHome} 
             className="w-full flex items-center gap-3 px-4 py-3 text-sm text-blue-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors mb-4 border border-dashed border-slate-700/80 bg-[#000c17]/30"
          >
             <CornerUpLeft size={16} /> <span className="font-bold">返回前台首页</span>
          </button>

          <div className="space-y-1">
            {MENU_GROUPS.map((group) => (
              <div key={group.key} className="mb-2">
                <button 
                  onClick={() => toggleMenu(group.key)}
                  className="w-full flex items-center justify-between px-3 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <group.icon size={18} />
                    <span className="font-bold">{group.title}</span>
                  </div>
                  {expandedMenus[group.key] ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
                </button>
                
                {/* 子菜单 */}
                {expandedMenus[group.key] && (
                  <div className="mt-1 ml-2 pl-2 border-l border-slate-700 space-y-0.5 animate-slide-down">
                    {group.items.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center justify-between px-4 py-2 text-xs transition-colors rounded-r-lg ${activeTab === item.id ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
                      >
                        <span>{item.label}</span>
                        {item.badge && <span className="bg-red-500 text-white text-[10px] px-1.5 rounded-full scale-90">{item.badge}</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 底部用户 */}
        <div className="p-4 bg-[#000c17] border-t border-slate-800 shrink-0">
           <div className="flex items-center justify-between group cursor-pointer" onClick={() => setShowLogoutModal(true)}>
              <div className="flex items-center gap-3">
                 <div className="w-9 h-9 bg-gradient-to-br from-slate-600 to-slate-700 rounded-full flex items-center justify-center text-xs font-bold border border-slate-500 text-white">Adm</div>
                 <div>
                    <div className="text-xs font-bold text-slate-200">超级管理员</div>
                    <div className="text-[10px] text-green-500 flex items-center gap-1 mt-0.5"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span> 安全连接</div>
                 </div>
              </div>
              <LogOut size={16} className="text-slate-500 group-hover:text-red-500 transition-colors"/>
           </div>
        </div>
      </aside>

      {/* ================= 右侧内容容器 ================= */}
      <main className="flex-1 ml-64 flex flex-col min-h-screen transition-all">
        {/* 顶部 Header */}
        <header className="h-16 bg-white shadow-sm px-6 flex justify-between items-center sticky top-0 z-10 border-b border-slate-200">
           <div className="flex items-center gap-3 text-sm text-slate-500">
              <span className="text-slate-400">当前位置：</span>
              <span className="font-bold text-slate-800 bg-slate-100 px-3 py-1 rounded">
                 {/* 简单映射当前 Tab 名称 */}
                 {MENU_GROUPS.flatMap(g => g.items).find(i => i.id === activeTab)?.label || '控制台'}
              </span>
           </div>
           <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-red-50 text-red-600 px-3 py-1 rounded-full text-xs border border-red-100">
                 <ShieldAlert size={12} />
                 <span>安全模式：敏感操作需二次验证</span>
              </div>
              <div className="h-4 w-[1px] bg-slate-300"></div>
              <Bell size={18} className="text-slate-500 hover:text-blue-600 cursor-pointer" />
           </div>
        </header>

        {/* 内容渲染区 */}
        <div className="p-6 flex-1 overflow-y-auto">
           {/* 根据 activeTab 渲染不同组件 */}
           {activeTab === 'overview' && <OverviewComponent />}
           {activeTab === 'audit_file' && <FileAuditComponent />}
           {activeTab === 'user_list' && <UserListComponent />}
           {activeTab === 'sys_config' && <SystemConfigComponent />}
           {/* 其他未实现的 Tab 显示通用占位符 */}
           {!['overview', 'audit_file', 'user_list', 'sys_config'].includes(activeTab) && (
              <EmptyPlaceholder title={MENU_GROUPS.flatMap(g => g.items).find(i => i.id === activeTab)?.label || '功能开发中'} />
           )}
        </div>
      </main>

      {/* 退出确认弹窗 */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in" onClick={() => setShowLogoutModal(false)}>
           <div className="bg-white rounded-lg shadow-2xl w-full max-w-sm overflow-hidden animate-zoom-in" onClick={e => e.stopPropagation()}>
              <div className="p-6 text-center">
                 <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4"><AlertTriangle size={24} /></div>
                 <h3 className="text-base font-bold text-slate-800 mb-2">确认退出管理后台？</h3>
                 <p className="text-xs text-slate-500 mb-6">退出后需要重新登录才能访问管理功能。</p>
                 <div className="flex gap-3 justify-center">
                    <button onClick={() => setShowLogoutModal(false)} className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm font-bold hover:bg-slate-50">取消</button>
                    <button onClick={handleLogout} className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700 shadow-md shadow-red-200">确认退出</button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   核心功能模块组件 (Impl)
   ============================================================================ */

// 1. 控制台首页
function OverviewComponent() {
   return (
      <div className="space-y-6">
         <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StatCard title="今日新增用户" value="128" sub="总用户 12,893" icon={Users} color="text-blue-600" bg="bg-blue-50" />
            <StatCard title="待审核文件" value="12" sub="积压严重" icon={FileCheck} color="text-orange-600" bg="bg-orange-50" isWarning />
            <StatCard title="待处理提现" value="3" sub="需财务审批" icon={Wallet} color="text-purple-600" bg="bg-purple-50" />
            <StatCard title="今日违规举报" value="2" sub="待处理工单" icon={Ban} color="text-red-600" bg="bg-red-50" />
         </div>
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 h-80 flex flex-col">
               <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><BarChart size={18} className="text-blue-600"/> 核心数据趋势</h3>
               <div className="flex-1 bg-slate-50 rounded border border-dashed border-slate-300 flex items-center justify-center text-slate-400 text-sm">
                  [此处集成 ECharts 图表]
               </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 h-80 overflow-y-auto">
               <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><History size={18} className="text-orange-600"/> 最新操作日志</h3>
               <div className="space-y-3">
                  {[1,2,3,4,5].map(i => (
                     <div key={i} className="flex justify-between text-xs border-b border-slate-100 pb-2">
                        <div><span className="font-bold text-slate-700">Admin</span> 审核通过了文件 <span className="text-blue-600">React教程.pdf</span></div>
                        <span className="text-slate-400">10分钟前</span>
                     </div>
                  ))}
               </div>
            </div>
         </div>
      </div>
   )
}

// 2. 文件审核 (包含文件审核、下架审核的通用模板)
function FileAuditComponent() {
   const AUDIT_LIST = [
      { id: 101, title: "2026高中数学必修一全套课件.ppt", author: "王老师", size: "45MB", time: "10:30", status: "pending", risk: "low" },
      { id: 102, title: "某大厂内部Java面试题库(泄露版).pdf", author: "匿名用户", size: "12MB", time: "09:15", status: "pending", risk: "high" },
      { id: 103, title: "风景壁纸高清打包.zip", author: "摄影师小李", size: "500MB", time: "昨日", status: "pending", risk: "low" },
   ];
   return (
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 flex flex-col min-h-[600px]">
         <div className="p-5 border-b border-slate-200 flex justify-between items-center">
            <h3 className="font-bold text-slate-800">文件上传审核队列</h3>
            <div className="flex gap-2">
               <button className="px-3 py-1.5 text-xs font-bold bg-blue-600 text-white rounded">批量通过</button>
               <button className="px-3 py-1.5 text-xs font-bold bg-white border border-slate-300 text-slate-600 rounded">批量驳回</button>
            </div>
         </div>
         <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
               <tr>
                  <th className="px-4 py-3">文件名</th>
                  <th className="px-4 py-3">风险等级</th>
                  <th className="px-4 py-3">上传者</th>
                  <th className="px-4 py-3">大小</th>
                  <th className="px-4 py-3">提交时间</th>
                  <th className="px-4 py-3 text-center">操作</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
               {AUDIT_LIST.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50">
                     <td className="px-4 py-3"><span className="text-slate-700 font-medium truncate max-w-[240px] block">{item.title}</span></td>
                     <td className="px-4 py-3">
                        {item.risk === 'high' ? <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded border border-red-200 font-bold">高风险</span> : <span className="text-[10px] bg-green-100 text-green-600 px-2 py-0.5 rounded border border-green-200">正常</span>}
                     </td>
                     <td className="px-4 py-3 text-slate-600">{item.author}</td>
                     <td className="px-4 py-3 text-slate-500 text-xs">{item.size}</td>
                     <td className="px-4 py-3 text-slate-500 text-xs">{item.time}</td>
                     <td className="px-4 py-3 text-center flex justify-center gap-2">
                        <button className="text-blue-600 hover:underline text-xs" onClick={()=>toast.success("开始预览...")}>预览</button>
                        <button className="text-green-600 hover:underline text-xs" onClick={()=>toast.success("审核通过")}>通过</button>
                        <button className="text-red-600 hover:underline text-xs" onClick={()=>toast.error("审核驳回")}>驳回</button>
                     </td>
                  </tr>
               ))}
            </tbody>
         </table>
      </div>
   )
}

// 3. 用户列表
function UserListComponent() {
   const USERS = [
      { id: 88293, name: "张三", role: "创作者", uploads: 24, status: "active" },
      { id: 99120, name: "李四", role: "普通用户", uploads: 0, status: "banned" },
   ];
   return (
      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
         <div className="p-4 border-b border-slate-200">
            <div className="relative w-64">
               <input type="text" placeholder="搜索用户UID/昵称/手机号" className="w-full h-9 pl-9 pr-4 text-xs border border-slate-300 rounded outline-none focus:border-blue-600"/>
               <Search size={14} className="absolute left-3 top-2.5 text-slate-400"/>
            </div>
         </div>
         <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
               <tr>
                  <th className="px-4 py-3">UID</th>
                  <th className="px-4 py-3">昵称</th>
                  <th className="px-4 py-3">角色</th>
                  <th className="px-4 py-3">上传数</th>
                  <th className="px-4 py-3">状态</th>
                  <th className="px-4 py-3 text-center">管理</th>
               </tr>
            </thead>
            <tbody>
               {USERS.map(u => (
                  <tr key={u.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                     <td className="px-4 py-3 font-mono text-slate-500">{u.id}</td>
                     <td className="px-4 py-3 font-bold text-slate-700">{u.name}</td>
                     <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded border ${u.role === '创作者' ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>{u.role}</span></td>
                     <td className="px-4 py-3 text-slate-600">{u.uploads}</td>
                     <td className="px-4 py-3">
                        {u.status === 'active' 
                           ? <span className="flex items-center gap-1 text-green-600 text-xs"><CheckCircle2 size={12}/> 正常</span> 
                           : <span className="flex items-center gap-1 text-red-600 text-xs"><Ban size={12}/> 封禁中</span>}
                     </td>
                     <td className="px-4 py-3 text-center">
                        <button className="text-blue-600 text-xs hover:underline mr-2">详情</button>
                        <button className="text-blue-600 text-xs hover:underline mr-2">重置密码</button>
                        {u.status === 'active' ? <button className="text-red-600 text-xs hover:underline">封号</button> : <button className="text-green-600 text-xs hover:underline">解封</button>}
                     </td>
                  </tr>
               ))}
            </tbody>
         </table>
      </div>
   )
}

// 4. 系统配置
function SystemConfigComponent() {
   return (
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8 max-w-4xl mx-auto">
         <h3 className="text-lg font-bold text-slate-800 mb-6 border-b border-slate-100 pb-4">系统基础配置</h3>
         <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
               <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-700">站点名称</label>
                  <input type="text" defaultValue="知阁 ZhiGe" className="w-full h-10 px-3 border border-slate-300 rounded text-sm focus:border-blue-600 outline-none"/>
               </div>
               <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-700">备案号</label>
                  <input type="text" defaultValue="京ICP备XXXXXXXX号" className="w-full h-10 px-3 border border-slate-300 rounded text-sm focus:border-blue-600 outline-none"/>
               </div>
            </div>
            <div className="space-y-1">
               <label className="text-sm font-bold text-slate-700">敏感词过滤库 (逗号分隔)</label>
               <textarea className="w-full h-24 p-3 border border-slate-300 rounded text-sm focus:border-blue-600 outline-none resize-none" defaultValue="赌博,暴力,色情,诈骗..."></textarea>
            </div>
            <div className="flex items-center gap-4">
               <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 accent-blue-600" defaultChecked/>
                  <span className="text-sm text-slate-700">开启新用户注册审核</span>
               </label>
               <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 accent-blue-600" defaultChecked/>
                  <span className="text-sm text-slate-700">开启文件上传自动鉴黄</span>
               </label>
            </div>
            <div className="pt-4 border-t border-slate-100">
               <button className="px-6 py-2 bg-blue-600 text-white text-sm font-bold rounded hover:bg-blue-700 shadow-md">保存配置</button>
            </div>
         </div>
      </div>
   )
}

// 5. 通用占位符 (用于未开发完的模块)
function EmptyPlaceholder({ title }: { title: string }) {
   return (
      <div className="flex flex-col items-center justify-center h-[600px] bg-white rounded-lg border border-slate-200 border-dashed text-slate-400">
         <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4"><Settings size={32}/></div>
         <h3 className="text-lg font-bold text-slate-600 mb-2">{title} 模块</h3>
         <p className="text-sm">该功能模块正在开发中，敬请期待...</p>
      </div>
   )
}

// --- 基础 UI 组件 ---
function StatCard({ title, value, sub, icon: Icon, color, bg, isWarning }: any) {
   return (
      <div className="bg-white p-5 rounded-lg shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
         <div className="flex justify-between items-start">
            <div>
               <p className="text-slate-500 text-xs mb-1 font-bold">{title}</p>
               <h3 className="text-2xl font-black text-slate-800">{value}</h3>
               <p className={`text-xs mt-1 font-medium ${isWarning ? 'text-red-500' : 'text-slate-400'}`}>{sub}</p>
            </div>
            <div className={`p-2.5 rounded-lg ${bg} ${color}`}><Icon size={20} /></div>
         </div>
      </div>
   );
}