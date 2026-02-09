"use client";

import React from "react";
import { 
  TrendingUp, Users, Download, Wallet, ArrowUpRight, 
  MoreHorizontal, Plus, FileText, Share2, DollarSign
} from "lucide-react";
import UserBadge from "@/components/UserBadge";

export default function DashboardPage() {
  // 模拟统计数据
  const stats = [
    { label: "总收益 (积分)", value: "12,450", trend: "+12.5%", color: "text-orange-600", bg: "bg-orange-50", icon: Wallet },
    { label: "总浏览量", value: "85.2k", trend: "+5.2%", color: "text-blue-600", bg: "bg-blue-50", icon: TrendingUp },
    { label: "资源下载", value: "3,840", trend: "+8.1%", color: "text-green-600", bg: "bg-green-50", icon: Download },
    { label: "粉丝数量", value: "1,208", trend: "+2.4%", color: "text-purple-600", bg: "bg-purple-50", icon: Users },
  ];

  // 模拟最近动态
  const recentActivities = [
    { id: 1, user: "Alice", action: "购买了您的资源", target: "2024 高级架构师面试题库", time: "2分钟前", money: "+50" },
    { id: 2, user: "Bob", action: "收藏了您的资源", target: "Next.js 全栈开发实战", time: "1小时前", money: null },
    { id: 3, user: "Charlie", action: "下载了您的资源", target: "SaaS 后台 UI Kit", time: "3小时前", money: null },
    { id: 4, user: "David", action: "关注了您", target: "", time: "5小时前", money: null },
  ];

  return (
    <div className="space-y-8 animate-fade-in-up">
      
      {/* 1. 顶部欢迎与快捷操作 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
         <div>
            <h1 className="text-2xl font-black text-slate-800">数据概览</h1>
            <p className="text-sm text-slate-500 mt-1">这里展示您在知阁平台的核心数据表现。</p>
         </div>
         <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 text-sm font-bold rounded-xl hover:bg-slate-50 transition-all shadow-sm">
               <Share2 size={16}/> 分享主页
            </button>
            <button className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 active:scale-95">
               <Plus size={18}/> 发布新资源
            </button>
         </div>
      </div>

      {/* 2. 核心指标卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
         {stats.map((stat, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow group">
               <div className="flex items-center justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                     <stat.icon size={20}/>
                  </div>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg flex items-center gap-1">
                     {stat.trend} <ArrowUpRight size={12}/>
                  </span>
               </div>
               <div className="text-2xl font-black text-slate-800 mb-1 group-hover:scale-105 transition-transform origin-left">{stat.value}</div>
               <div className="text-xs font-bold text-slate-400">{stat.label}</div>
            </div>
         ))}
      </div>

      {/* 3. 图表与动态 (Grid 布局) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         
         {/* 左侧：模拟图表 (CSS Charts) */}
         <div className="lg:col-span-2 bg-white p-6 rounded-[1.5rem] border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
               <h3 className="font-bold text-slate-800">近 7 天收益趋势</h3>
               <select className="text-xs font-bold text-slate-500 bg-slate-50 border border-slate-100 rounded-lg px-2 py-1 outline-none">
                  <option>最近一周</option>
                  <option>最近一月</option>
               </select>
            </div>
            
            {/* 模拟柱状图 */}
            <div className="h-64 flex items-end justify-between gap-2 px-2">
               {[40, 65, 30, 85, 55, 90, 70].map((h, i) => (
                  <div key={i} className="w-full flex flex-col items-center gap-2 group">
                     <div 
                        className="w-full bg-indigo-100 rounded-t-xl relative overflow-hidden group-hover:bg-indigo-500 transition-colors duration-500" 
                        style={{ height: `${h}%` }}
                     >
                        {/* 顶部高亮条 */}
                        <div className="absolute top-0 w-full h-1 bg-indigo-300 group-hover:bg-indigo-300/50"></div>
                     </div>
                     <span className="text-[10px] font-bold text-slate-400">{['周一','周二','周三','周四','周五','周六','周日'][i]}</span>
                  </div>
               ))}
            </div>
         </div>

         {/* 右侧：最新动态列表 */}
         <div className="bg-white p-6 rounded-[1.5rem] border border-slate-100 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-6">
               <h3 className="font-bold text-slate-800">最新动态</h3>
               <button className="text-slate-400 hover:text-slate-600"><MoreHorizontal size={18}/></button>
            </div>
            
            <div className="flex-1 space-y-6">
               {recentActivities.map((act) => (
                  <div key={act.id} className="flex gap-3">
                     <div className="shrink-0 mt-1">
                        {/* 使用复用的 UserBadge，但这里我们只显示纯头像 */}
                        <UserBadge avatar={`https://api.dicebear.com/7.x/avataaars/svg?seed=${act.user}`} name="" />
                     </div>
                     <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-800 leading-relaxed">
                           <span className="font-bold">{act.user}</span> {act.action} 
                           {act.target && <span className="font-bold text-indigo-600 block truncate">《{act.target}》</span>}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-1">{act.time}</p>
                     </div>
                     {act.money && (
                        <div className="text-emerald-600 font-black text-xs flex items-center self-start bg-emerald-50 px-2 py-1 rounded-lg">
                           <DollarSign size={10}/> {act.money}
                        </div>
                     )}
                  </div>
               ))}
            </div>
            
            <button className="w-full mt-6 py-3 rounded-xl border border-slate-100 text-xs font-bold text-slate-500 hover:bg-slate-50 transition-colors">
               查看所有动态
            </button>
         </div>

      </div>
    </div>
  );
}