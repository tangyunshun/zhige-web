"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  LayoutDashboard, FileText, Wallet, Settings, Users,
  LogOut, Menu, X, Bell, Package, ChevronLeft 
} from "lucide-react";
import UserBadge from "@/components/UserBadge";
import { toast } from "sonner";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // 模拟当前登录用户 (实际应从 Context 或 Session 获取)
  const mockUser = {
    avatar: "https://api.dicebear.com/7.x/notionists/svg?seed=Felix",
    name: "Admin User",
    role: "创作者"
  };

 // src/app/dashboard/layout.tsx

const MENU_ITEMS = [
  { label: "数据概览", icon: LayoutDashboard, href: "/dashboard" },
  { label: "内容管理", icon: FileText, href: "/dashboard/content" },
  { label: "用户管理", icon: Users, href: "/dashboard/users" }, 
  // ❌ 删除这行： { label: "我的资产", icon: Package, href: "/demo/assets" }, 
  // ❌ 资产是前台功能，不要混进后台侧边栏
  { label: "财务中心", icon: Wallet, href: "/dashboard/finance" },
  { label: "个人设置", icon: Settings, href: "/dashboard/settings" }, // 设置留在后台没问题，这是“账号配置”
];

  const handleLogout = () => {
    localStorage.removeItem("zhige_user");
    toast.success("已安全退出");
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex font-sans text-slate-800">
      
      {/* 1. 侧边栏 (Sidebar) - PC端常驻 */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-100 shadow-[4px_0_24px_rgba(0,0,0,0.02)] transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 flex flex-col`}>
        {/* Logo 区 */}
        <div className="h-20 flex items-center px-8 border-b border-slate-50">
           <Link href="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black text-lg shadow-lg shadow-indigo-200 group-hover:scale-110 transition-transform">阁</div>
              <span className="text-xl font-black tracking-tight text-slate-800">创作中心</span>
           </Link>
        </div>

        {/* 菜单区 */}
        <div className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
           {MENU_ITEMS.map((item) => {
             const isActive = pathname === item.href;
             return (
               <Link 
                 key={item.href} 
                 href={item.href}
                 className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-bold transition-all duration-200 group ${
                   isActive 
                     ? 'bg-indigo-50 text-indigo-600 shadow-sm' 
                     : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                 }`}
               >
                 <item.icon size={18} className={isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'}/>
                 {item.label}
                 {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-600"></div>}
               </Link>
             );
           })}
        </div>

        {/* 底部用户信息 */}
        <div className="p-4 border-t border-slate-50 m-2 bg-slate-50/50 rounded-2xl">
           <div className="flex items-center justify-between mb-3">
              <UserBadge avatar={mockUser.avatar} name={mockUser.name} subText={mockUser.role} size="md" />
           </div>
           <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 text-xs font-bold text-slate-400 hover:text-red-500 py-2 hover:bg-red-50 rounded-lg transition-colors">
              <LogOut size={14}/> 退出登录
           </button>
        </div>
      </aside>

      {/* 2. 主内容区 */}
      <div className="flex-1 md:ml-64 min-h-screen flex flex-col">
        
        {/* 顶部通栏 (Mobile Toggle + Breadcrumb/Actions) */}
        <header className="h-16 bg-white/80 backdrop-blur-xl border-b border-slate-200 sticky top-0 z-40 px-6 flex items-center justify-between">
           <div className="flex items-center gap-4">
              <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="md:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg">
                 {isMobileMenuOpen ? <X/> : <Menu/>}
              </button>
              <h2 className="text-sm font-bold text-slate-500 hidden md:block">欢迎回来，开始今天的创作吧！</h2>
           </div>
           <div className="flex items-center gap-4">
              <Link href="/" className="text-xs font-bold text-slate-400 hover:text-indigo-600 flex items-center gap-1 transition-colors">
                 <ChevronLeft size={14}/> 返回首页
              </Link>
              <div className="w-px h-4 bg-slate-200"></div>
              <button className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all">
                 <Bell size={18}/>
                 <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
              </button>
           </div>
        </header>

        {/* 页面内容注入点 */}
        <main className="flex-1 p-6 md:p-8 overflow-x-hidden">
           {children}
        </main>

      </div>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-sm md:hidden" onClick={() => setIsMobileMenuOpen(false)}></div>
      )}
    </div>
  );
}