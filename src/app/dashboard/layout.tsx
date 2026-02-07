"use client";

import React from "react";
import Sidebar from "@/components/dashboard/Sidebar"; // 引入刚才写的侧边栏
import { Bell, Search, HelpCircle } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F7F8FA] flex">
      {/* 左侧：侧边栏 */}
      <Sidebar />

      {/* 右侧：主内容区 */}
      <main className="flex-1 ml-64 min-w-0 flex flex-col">
        
        {/* 顶部通栏 Header */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-100 px-8 flex items-center justify-between sticky top-0 z-30">
          {/* 面包屑/标题 (简化版) */}
          <h2 className="font-bold text-slate-700">工作台</h2>

          {/* 右侧工具栏 */}
          <div className="flex items-center gap-5">
            <div className="relative group">
               <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 group-hover:text-indigo-500 transition-colors"/>
               <input 
                 type="text" 
                 placeholder="搜索资源、订单..." 
                 className="h-9 pl-9 pr-4 rounded-full bg-slate-50 border border-transparent focus:bg-white focus:border-indigo-200 focus:ring-2 focus:ring-indigo-50 outline-none text-sm w-64 transition-all"
               />
            </div>
            
            <button className="relative w-9 h-9 flex items-center justify-center rounded-full hover:bg-slate-50 text-slate-500 hover:text-indigo-600 transition-colors">
              <Bell size={18} />
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
            </button>
            <button className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-slate-50 text-slate-500 hover:text-indigo-600 transition-colors">
              <HelpCircle size={18} />
            </button>
          </div>
        </header>

        {/* 页面内容注入点 */}
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}