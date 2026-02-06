"use client";

import React from 'react';

// 1. 恢复图标库引用 (关键！你刚才缺了这个)
import { 
  FileText, 
  MessageSquare, 
  Search,           // <--- 报错就是因为缺了这个
  Flame, 
  FileSpreadsheet, 
  FileIcon, 
  Bell, 
  User, 
  Download 
} from "lucide-react";

// 2. 你的 Shadcn 组件 (目前只修好了这两个)
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// 3. 还没修好的组件 (先别取消注释，否则会报错)
// import { Avatar, ... } from "@/components/ui/avatar";
// import { Badge } from "@/components/ui/badge";

// ... 下面是 const mockData = [ ...

// --- 模拟数据 ---
const mockData = [
  {
    id: 1,
    type: 'file',
    fileType: 'pdf',
    title: '2026年全球人工智能行业发展深度报告.pdf',
    desc: '深度解析AI在医疗、金融、教育领域的落地应用，附带50家独角兽企业估值表。',
    price: 19.9,
    author: '行业观察员',
    downloads: 1204,
    time: '2小时前'
  },
  {
    id: 2,
    type: 'post',
    title: '求助：Next.js 连接 MemFire Cloud 总是超时怎么办？',
    desc: '我在本地开发环境测试一切正常，但是部署到Vercel之后就连接不上了，有没有大佬遇到过？',
    replies: 34,
    author: '秃头小码农',
    views: 560,
    time: '4小时前'
  },
  {
    id: 3,
    type: 'file',
    fileType: 'excel',
    title: '互联网大厂薪资职级对照表_2025版.xlsx',
    desc: '包含阿里、腾讯、字节、美团等一线大厂的最新职级体系和薪资范围。',
    price: 9.9,
    author: 'HR老王',
    downloads: 8900,
    time: '昨天'
  },
  {
    id: 4,
    type: 'file',
    fileType: 'word',
    title: '知阁平台商业计划书(BP)模版.docx',
    desc: '拿融资必备，标准的15页PPT结构，包含市场分析、竞品对标、财务预测。',
    price: 0, 
    author: '知阁官方',
    downloads: 300,
    time: '3天前'
  },
];

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      
      {/* --- 顶部导航栏 --- */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          {/* Logo + 导航 */}
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white font-bold text-lg">
                阁
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-800">知阁 ZhiGe</span>
            </div>
            
            <nav className="hidden md:flex items-center gap-1 text-sm font-medium text-slate-600">
              {['首页', '智库', '广场', '排行榜', '会员'].map((item, idx) => (
                <a key={item} href="#" className={`px-3 py-2 rounded-md hover:bg-slate-100 transition-colors ${idx === 0 ? 'text-blue-600 bg-blue-50' : ''}`}>
                  {item}
                </a>
              ))}
            </nav>
          </div>

          {/* 搜索 + 头像 */}
          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="搜索资源或帖子..." 
                className="h-9 w-64 rounded-full border border-slate-200 bg-slate-100 pl-9 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all"
              />
            </div>
            <button className="hidden sm:inline-flex h-9 items-center justify-center rounded-md bg-blue-600 px-4 text-sm font-medium text-white shadow hover:bg-blue-700 transition-colors">
              发布内容
            </button>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-slate-500 cursor-pointer hover:bg-slate-300">
               <User size={16} />
            </div>
          </div>
        </div>
      </header>

      {/* --- 主体布局 (两栏) --- */}
      <main className="mx-auto max-w-7xl px-4 py-6 grid grid-cols-1 gap-6 md:grid-cols-12">
        
        {/* 左侧：内容流 (8列) */}
        <div className="md:col-span-8">
          
          {/* Tabs 切换 */}
          <div className="mb-4 flex items-center border-b border-slate-200 bg-white px-4 pt-1 rounded-t-xl shadow-sm">
            {['推荐', '最新上传', '热门讨论'].map((tab, idx) => (
              <button key={tab} className={`mr-6 py-3 text-sm font-medium border-b-2 transition-colors ${idx === 0 ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
                {tab}
              </button>
            ))}
          </div>

          {/* 列表容器 */}
          <div className="space-y-3">
            {mockData.map((item) => (
              <div key={item.id} className="group relative flex flex-col gap-4 rounded-xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:shadow-md hover:border-blue-100 cursor-pointer">
                <div className="flex items-start justify-between gap-4">
                  
                  {/* 左侧图标/头像 */}
                  <div className="shrink-0">
                    {item.type === 'file' ? (
                      <div className={`flex h-12 w-12 items-center justify-center rounded-lg shadow-inner ${
                        item.fileType === 'pdf' ? 'bg-red-50 text-red-600' :
                        item.fileType === 'excel' ? 'bg-green-50 text-green-600' :
                        item.fileType === 'word' ? 'bg-blue-50 text-blue-600' : 'bg-slate-50'
                      }`}>
                        {item.fileType === 'pdf' && <FileIcon size={24} />}
                        {item.fileType === 'excel' && <FileSpreadsheet size={24} />}
                        {item.fileType === 'word' && <FileText size={24} />}
                      </div>
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-orange-600">
                        <MessageSquare size={20} />
                      </div>
                    )}
                  </div>

                  {/* 中间信息 */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {item.type === 'file' && <span className="inline-flex items-center rounded-sm bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-500">资源</span>}
                      <h3 className="text-base font-bold text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                        {item.title}
                      </h3>
                    </div>
                    <p className="line-clamp-2 text-sm text-slate-500 leading-relaxed mb-3">
                      {item.desc}
                    </p>
                    
                    {/* 底部 Meta 信息 */}
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span className="font-medium text-slate-600">{item.author}</span>
                      <span className="w-[1px] h-3 bg-slate-200"></span>
                      <span>{item.time}</span>
                      <span className="w-[1px] h-3 bg-slate-200"></span>
                      {item.type === 'file' ? (
                        <span className="flex items-center gap-1"><Download size={12}/> {item.downloads}</span>
                      ) : (
                        <span className="flex items-center gap-1"><Flame size={12}/> {item.views}</span>
                      )}
                    </div>
                  </div>

                  {/* 右侧操作按钮 */}
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    {item.type === 'file' ? (
                      <button className={`h-8 min-w-[80px] rounded-full px-3 text-xs font-semibold transition-colors flex items-center justify-center ${
                        (item.price || 0) > 0
                          ? 'border border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
                          : 'bg-green-50 text-green-600 hover:bg-green-100'
                      }`}>
                        {(item.price || 0) > 0 ? `¥ ${item.price}` : '免费'}
                      </button>
                    ) : (
                      <div className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                        <MessageSquare size={12} /> {item.replies}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 右侧：侧边栏 (4列) */}
        <div className="hidden md:block md:col-span-4 space-y-6">
          
          {/* 签到卡片 */}
          <div className="rounded-xl border border-slate-100 bg-gradient-to-br from-blue-50 to-white p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
               <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center shadow-sm text-xl">☀️</div>
               <div>
                 <h4 className="font-bold text-slate-900">下午好，架构师</h4>
                 <p className="text-xs text-slate-500">点亮你的知识图谱</p>
               </div>
            </div>
            <button className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors">
              立即签到 +5 积分
            </button>
          </div>

          {/* 热门榜单 */}
          <div className="rounded-xl border border-slate-100 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h4 className="font-bold text-slate-800 flex items-center gap-2">
                <Flame size={16} className="text-red-500" /> 热门资源榜
              </h4>
              <a href="#" className="text-xs text-slate-400 hover:text-blue-600">更多 &gt;</a>
            </div>
            <div className="p-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer group">
                  <span className={`flex h-5 w-5 items-center justify-center rounded-sm text-xs font-bold ${
                    i <= 3 ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'
                  }`}>{i}</span>
                  <p className="truncate text-sm text-slate-600 group-hover:text-blue-600 font-medium">
                    AI大模型微调技术实战手册 2026版...
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 广告/公告位 */}
          <div className="rounded-xl bg-slate-100 p-4 text-center border border-slate-200 border-dashed">
             <p className="text-sm text-slate-500 font-medium">📢 平台公告</p>
             <p className="text-xs text-slate-400 mt-1">知阁 2.0 版本即将上线，敬请期待！</p>
          </div>
        </div>

      </main>
    </div>
  );
}