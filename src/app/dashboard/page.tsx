"use client";

import React from "react";
import { 
  TrendingUp, Download, Eye, Users, 
  MoreHorizontal, ArrowUpRight, Plus, 
  FileText, CreditCard, ChevronRight,
  Check, Wallet, Bell
} from "lucide-react";

export default function DashboardPage() {
  // 模拟数据
  const stats = [
    { label: "总积分收益", value: "24,592", trend: "+12.5%", icon: CreditCard, color: "from-indigo-500 to-purple-600", shadow: "shadow-indigo-500/20" },
    { label: "昨日浏览量", value: "8,942", trend: "+5.2%", icon: Eye, color: "from-blue-500 to-cyan-500", shadow: "shadow-blue-500/20" },
    { label: "总下载次数", value: "1,203", trend: "-2.1%", icon: Download, color: "from-emerald-500 to-teal-500", shadow: "shadow-emerald-500/20" },
    { label: "粉丝关注数", value: "3,456", trend: "+8.4%", icon: Users, color: "from-orange-500 to-red-500", shadow: "shadow-orange-500/20" },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* 1. 欢迎语区域 */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-black text-slate-800">
            早安，<span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">Creator</span> 👋
          </h1>
          <p className="text-slate-500 text-sm mt-1">今天也是充满创造力的一天，您的《React 高级进阶》资源正在热卖中！</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-full text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
            <CreditCard size={16}/> 提现
          </button>
          <button className="flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white rounded-full text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200">
            <Plus size={16}/> 上传资源
          </button>
        </div>
      </div>

      {/* 2. 核心指标卡 (Coze Style) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((item, idx) => (
          <div key={idx} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 hover:-translate-y-1 transition-transform duration-300 relative overflow-hidden group">
            {/* 背景装饰球 */}
            <div className={`absolute -right-4 -top-4 w-24 h-24 bg-gradient-to-br ${item.color} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`}></div>
            
            <div className="flex justify-between items-start mb-4">
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white shadow-lg ${item.shadow}`}>
                <item.icon size={22} />
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${item.trend.startsWith('+') ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                {item.trend}
              </span>
            </div>
            <div>
              <p className="text-slate-400 text-xs font-bold tracking-wide uppercase">{item.label}</p>
              <h3 className="text-3xl font-black text-slate-800 mt-1">{item.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 3. 数据趋势 (模拟图表) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-lg font-bold text-slate-800">收益趋势</h3>
              <p className="text-xs text-slate-400 mt-1">近 7 天积分收益统计</p>
            </div>
            <select className="bg-slate-50 border-none text-xs font-bold text-slate-600 rounded-lg py-2 px-4 outline-none">
              <option>最近7天</option>
              <option>最近30天</option>
            </select>
          </div>
          
          {/* 模拟曲线图 UI */}
          <div className="h-64 w-full flex items-end justify-between gap-2 px-2">
             {[35, 50, 45, 70, 60, 85, 65].map((h, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                   <div className="relative w-full flex items-end justify-center h-full">
                      <div 
                        className="w-full max-w-[40px] bg-indigo-100 rounded-t-xl group-hover:bg-indigo-500 transition-colors duration-500 relative" 
                        style={{ height: `${h}%` }}
                      >
                         {/* Tooltip */}
                         <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                            {h * 10} 积分
                         </div>
                      </div>
                   </div>
                   <span className="text-[10px] text-slate-400 font-medium">10-0{i+1}</span>
                </div>
             ))}
          </div>
        </div>

        {/* 4. 系统通知 / 待办 */}
        <div className="bg-gradient-to-b from-white to-slate-50 rounded-3xl p-8 shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-800">动态通知</h3>
            <button className="text-slate-400 hover:text-indigo-600"><MoreHorizontal size={20}/></button>
          </div>
          
          <div className="space-y-6">
            {[
              { title: "资源审核通过", desc: "您的《Java面试宝典》已发布", time: "刚刚", icon: Check, color: "bg-green-500" },
              { title: "收益到账", desc: "用户 user888 购买了资源", time: "2小时前", icon: Wallet, color: "bg-indigo-500" },
              { title: "新的评论", desc: "有人评论了您的文章...", time: "5小时前", icon: FileText, color: "bg-orange-500" },
              { title: "系统公告", desc: "关于提现手续费调整的通知", time: "1天前", icon: Bell, color: "bg-slate-500" },
            ].map((item, i) => (
              <div key={i} className="flex gap-4 group cursor-pointer">
                <div className={`w-10 h-10 rounded-full ${item.color} flex items-center justify-center text-white shrink-0 shadow-md group-hover:scale-110 transition-transform`}>
                  <item.icon size={18}/>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <h4 className="text-sm font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">{item.title}</h4>
                    <span className="text-[10px] text-slate-400">{item.time}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <button className="w-full mt-8 py-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-500 hover:bg-white hover:shadow-sm hover:text-indigo-600 transition-all flex items-center justify-center gap-1">
            查看全部消息 <ChevronRight size={14}/>
          </button>
        </div>
      </div>
    </div>
  );
}