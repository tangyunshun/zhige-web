"use client";

import React, { useState } from "react";
import {
  Wallet,
  Eye,
  Download,
  Users,
  TrendingUp,
  TrendingDown,
  Calendar,
  MoreHorizontal,
  FileText,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Search
} from "lucide-react";

// ==========================================
// 📊 Mock 数据 (Demo 模式)
// ==========================================
const MOCK_STATS = [
  { title: "总计收益", value: "¥ 12,840.50", percent: "+12.5%", isUp: true, icon: Wallet, color: "text-indigo-600", bg: "bg-indigo-50", ring: "ring-indigo-100" },
  { title: "资源浏览量", value: "84,392", percent: "+5.2%", isUp: true, icon: Eye, color: "text-blue-600", bg: "bg-blue-50", ring: "ring-blue-100" },
  { title: "累计下载", value: "3,205", percent: "-1.1%", isUp: false, icon: Download, color: "text-emerald-600", bg: "bg-emerald-50", ring: "ring-emerald-100" },
  { title: "新增粉丝", value: "1,204", percent: "+18.4%", isUp: true, icon: Users, color: "text-amber-600", bg: "bg-amber-50", ring: "ring-amber-100" },
];

const MOCK_CHART_DATA = [
  { day: "周一", value: 45, label: "¥450" },
  { day: "周二", value: 60, label: "¥600" },
  { day: "周三", value: 35, label: "¥350" },
  { day: "周四", value: 85, label: "¥850" },
  { day: "周五", value: 70, label: "¥700" },
  { day: "周六", value: 95, label: "¥950" },
  { day: "周日", value: 110, label: "¥1100" },
];

const MOCK_HOT_RESOURCES = [
  { id: 1, name: "2026年全栈开发进阶指南.pdf", sales: 128, revenue: "¥ 1,280", trend: "+12%" },
  { id: 2, name: "高级UI设计师面试题库.docx", sales: 96, revenue: "¥ 864", trend: "+5%" },
  { id: 3, name: "自媒体运营从0到1拆解.pptx", sales: 75, revenue: "¥ 675", trend: "-2%" },
  { id: 4, name: "知阁开源项目部署文档.md", sales: 54, revenue: "¥ 0 (免费)", trend: "+20%" },
];

const MOCK_RECENT_ORDERS = [
  { id: "ORD-001", user: "张三", avatar: "bg-blue-500", resource: "高级UI设计师面试题库", time: "10分钟前", amount: "+¥ 9.00", status: "success" },
  { id: "ORD-002", user: "李四", avatar: "bg-emerald-500", resource: "2026年全栈开发进阶指南", time: "半小时前", amount: "+¥ 10.00", status: "success" },
  { id: "ORD-003", user: "王五", avatar: "bg-amber-500", resource: "自媒体运营从0到1拆解", time: "2小时前", amount: "+¥ 9.00", status: "success" },
  { id: "ORD-004", user: "赵六", avatar: "bg-purple-500", resource: "知阁开源项目部署文档", time: "5小时前", amount: "免费", status: "download" },
];

export default function DataDashboard() {
  const [timeRange, setTimeRange] = useState("7days");

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 font-sans text-slate-800 selection:bg-indigo-500 selection:text-white">
      
      {/* ================= 1. 顶部 Header ================= */}
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/60 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white shadow-md">
              <Activity size={18} />
            </div>
            <h1 className="text-xl font-black tracking-tight text-slate-900">数据仪表</h1>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center bg-slate-100 rounded-lg p-1">
              {[
                { id: "today", label: "今日" },
                { id: "7days", label: "近7天" },
                { id: "30days", label: "近30天" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setTimeRange(tab.id)}
                  className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
                    timeRange === tab.id 
                      ? "bg-white text-indigo-600 shadow-sm" 
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <button className="flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors">
              <Calendar size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* ================= 主体内容区 ================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8 animate-fade-in-up">
        
        {/* --- 2. 核心数据指标卡片 (Grid 布局) --- */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {MOCK_STATS.map((stat, idx) => (
            <div 
              key={idx} 
              className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all hover:-translate-y-1 group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ring-4 ring-white shadow-inner ${stat.bg} ${stat.color}`}>
                  <stat.icon size={24} strokeWidth={2.5} />
                </div>
                <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${stat.isUp ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                  {stat.isUp ? <TrendingUp size={12}/> : <TrendingDown size={12}/>}
                  {stat.percent}
                </div>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-500 mb-1">{stat.title}</p>
                <h3 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight group-hover:text-indigo-600 transition-colors">
                  {stat.value}
                </h3>
              </div>
            </div>
          ))}
        </div>

        {/* --- 3. 图表与排行榜区域 --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* 左侧：收益趋势图 (纯 CSS 实现，告别三方库依赖) */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 lg:col-span-2 flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-base font-black text-slate-800">收益趋势</h3>
                <p className="text-xs text-slate-500 mt-1">展示您在选定时间内的收入波动</p>
              </div>
              <button className="text-slate-400 hover:text-indigo-600 transition-colors">
                <MoreHorizontal size={20} />
              </button>
            </div>
            
            {/* CSS 柱状图 */}
            <div className="flex-1 flex items-end justify-between gap-2 h-64 mt-auto">
              {MOCK_CHART_DATA.map((item, idx) => (
                <div key={idx} className="flex flex-col items-center gap-3 w-full group cursor-pointer">
                  {/* 悬浮提示气泡 */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-[10px] py-1 px-2 rounded font-bold whitespace-nowrap mb-1">
                    {item.label}
                  </div>
                  {/* 柱子 */}
                  <div className="w-full max-w-[40px] bg-indigo-50 rounded-t-lg relative overflow-hidden group-hover:bg-indigo-100 transition-colors h-[200px] flex items-end">
                    <div 
                      className="w-full bg-gradient-to-t from-indigo-600 to-purple-500 rounded-t-lg transition-all duration-1000 ease-out group-hover:opacity-90"
                      style={{ height: `${item.value}%` }}
                    ></div>
                  </div>
                  {/* 底部标签 */}
                  <span className="text-xs font-bold text-slate-500 group-hover:text-indigo-600 transition-colors">{item.day}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 右侧：热门资源排行榜 */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-black text-slate-800 flex items-center gap-2">
                <Sparkles size={18} className="text-amber-500" />
                热销资源榜
              </h3>
            </div>
            
            <div className="flex-1 space-y-5">
              {MOCK_HOT_RESOURCES.map((res, idx) => (
                <div key={res.id} className="flex items-center gap-4 group cursor-pointer">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm shrink-0 ${
                    idx === 0 ? "bg-amber-100 text-amber-600" :
                    idx === 1 ? "bg-slate-100 text-slate-600" :
                    idx === 2 ? "bg-orange-50 text-orange-700" :
                    "bg-slate-50 text-slate-400"
                  }`}>
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-slate-700 truncate group-hover:text-indigo-600 transition-colors">
                      {res.name}
                    </h4>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-slate-500">{res.sales} 次下载</span>
                      <span className="text-xs font-bold text-emerald-600">{res.revenue}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <button className="w-full mt-6 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-all">
              查看完整榜单
            </button>
          </div>
        </div>

        {/* --- 4. 最新动态/交易明细 --- */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-base font-black text-slate-800">最新动态</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input 
                type="text" 
                placeholder="搜索交易记录..." 
                className="pl-9 pr-4 py-2 bg-slate-50 border-none rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all w-48 sm:w-64 outline-none"
              />
            </div>
          </div>
          
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-bold rounded-tl-xl">订单号</th>
                  <th className="px-6 py-4 font-bold">用户</th>
                  <th className="px-6 py-4 font-bold">购买资源</th>
                  <th className="px-6 py-4 font-bold">金额</th>
                  <th className="px-6 py-4 font-bold">时间</th>
                  <th className="px-6 py-4 font-bold text-right">操作</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {MOCK_RECENT_ORDERS.map((order) => (
                  <tr key={order.id} className="border-b border-slate-50 hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4 font-mono text-xs text-slate-400">{order.id}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-7 h-7 rounded-full text-white flex items-center justify-center text-xs font-bold ${order.avatar}`}>
                          {order.user.charAt(0)}
                        </div>
                        <span className="font-bold text-slate-700">{order.user}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-600 font-medium">
                        <FileText size={14} className="text-indigo-400" />
                        {order.resource}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-black ${order.status === 'success' ? 'text-emerald-600' : 'text-slate-500'}`}>
                        {order.amount}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400 font-medium">
                      {order.time}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-indigo-500 hover:text-indigo-700 text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors opacity-0 group-hover:opacity-100">
                        查看详情
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* 表格底部 */}
          <div className="p-4 border-t border-slate-100 flex items-center justify-center text-xs text-slate-500">
             仅展示最近 50 条记录
          </div>
        </div>

      </div>
    </div>
  );
}