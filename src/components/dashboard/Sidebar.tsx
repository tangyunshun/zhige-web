"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, FolderOpen, FileText, BarChart3,
  Wallet, MessageSquare, Settings, LogOut, Shield, Crown, User,
  Home as HomeIcon, ChevronLeft
} from "lucide-react";

// 模拟当前用户角色 (后续从全局 Context 或 Token 获取)
const CURRENT_ROLE = 'creator';

export default function Sidebar() {
  const pathname = usePathname();

  const menus = [
    { label: "工作台", icon: LayoutDashboard, href: "/dashboard", roles: ['all'] },
    { label: "资源管理", icon: FolderOpen, href: "/dashboard/resources", roles: ['creator', 'admin'] },
    { label: "专栏文章", icon: FileText, href: "/dashboard/articles", roles: ['creator', 'admin', 'moderator'] },
    { label: "数据分析", icon: BarChart3, href: "/dashboard/analytics", roles: ['creator', 'admin'] },
    { label: "收益中心", icon: Wallet, href: "/dashboard/wallet", roles: ['creator'] },
    { label: "互动消息", icon: MessageSquare, href: "/dashboard/messages", roles: ['all'] },
    { label: "个人设置", icon: Settings, href: "/dashboard/settings", roles: ['all'] },
  ];

  const adminMenus = [
    { label: "全站审核", icon: Shield, href: "/dashboard/admin/audit", roles: ['admin', 'super_admin'] },
    { label: "用户管理", icon: Users, href: "/dashboard/admin/users", roles: ['admin', 'super_admin', 'moderator'] },
    { label: "系统配置", icon: Crown, href: "/dashboard/admin/system", roles: ['super_admin'] },
  ];

  const filterMenus = (list: any[]) => {
    return list.filter(item => item.roles.includes('all') || item.roles.includes(CURRENT_ROLE));
  };

  const NavItem = ({ item }: { item: any }) => {
    const isActive = pathname === item.href;
    return (
      <Link href={item.href} className="block mb-1">
        <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
          isActive
            ? "bg-white text-indigo-600 shadow-sm font-bold border border-indigo-50"
            : "text-slate-500 hover:bg-white/60 hover:text-indigo-600"
        }`}>
          <item.icon size={18} className={`transition-colors ${isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-indigo-500"}`} />
          <span className="text-sm">{item.label}</span>
        </div>
      </Link>
    );
  };

  return (
    // ✨ 改动 1: 背景色改为 bg-slate-50 (浅蓝灰)，边框更柔和
    <aside className="w-64 h-screen bg-slate-50 border-r border-slate-200/60 flex flex-col fixed left-0 top-0 z-40 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
      
      {/* Logo 区域 - 点击返回首页 */}
      <Link href="/" className="h-16 flex items-center px-6 border-b border-slate-200/50 hover:bg-slate-100/50 transition-colors cursor-pointer group">
        <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center text-white font-black text-lg shadow-indigo-200 shadow-lg mr-3 group-hover:scale-105 transition-transform">
          阁
        </div>
        <span className="text-lg font-black text-slate-800 tracking-tight">知阁创作中心</span>
      </Link>

      {/* 菜单区域 */}
      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8 scrollbar-hide">
        {/* ✨ 改动 2: 增加显眼的“返回首页”按钮 */}
        <div className="mb-2">
            <Link href="/">
                <button className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl border border-indigo-100 bg-indigo-50/50 text-indigo-600 text-sm font-bold hover:bg-indigo-100 transition-all mb-4">
                    <ChevronLeft size={16} /> 返回知阁首页
                </button>
            </Link>
        </div>

        <div>
          <p className="px-4 text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-wider">运营管理</p>
          {filterMenus(menus).map((item, idx) => <NavItem key={idx} item={item} />)}
        </div>

        {['admin', 'super_admin', 'moderator'].includes(CURRENT_ROLE) && (
          <div>
            <p className="px-4 text-[10px] font-bold text-red-400 mb-2 uppercase tracking-wider">后台管理</p>
            {filterMenus(adminMenus).map((item, idx) => <NavItem key={idx} item={item} />)}
          </div>
        )}
      </div>

      {/* 底部用户信息 */}
      <div className="p-4 border-t border-slate-200/50">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-100 shadow-sm hover:shadow-md cursor-pointer transition-all">
          <div className="w-10 h-10 rounded-full bg-slate-100 border-2 border-slate-50 flex items-center justify-center text-slate-500">
            <User size={20}/>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-800 truncate">Creator User</p>
            <p className="text-xs text-slate-400 truncate">普通创作者</p>
          </div>
          <LogOut size={16} className="text-slate-300 hover:text-red-500 transition-colors"/>
        </div>
      </div>
    </aside>
  );
}

// 补充图标组件避免报错
function Users({size, className}: {size?:number, className?:string}) {
    return <User className={className} size={size} />
}