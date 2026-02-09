"use client";

import React, { useState } from "react";
import { 
  Search, Filter, FileText, CheckCircle2, XCircle, Eye, Download, 
  Trash2, ShieldAlert, Clock, AlertTriangle, TrendingUp, 
  Crown, Tag, Save, History, X, ChevronRight, BarChart3, Lock, 
  Fingerprint, Coins, AlertOctagon, ScanLine, Calculator, Undo2
} from "lucide-react";
import UserBadge from "@/components/UserBadge";
import { toast } from "sonner";

// --- 1. 业务类型定义 (严谨版) ---
type ContentStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'BANNED';
type RiskLevel = 'SAFE' | 'WARNING' | 'DANGER';

// 模拟积分汇率：10 积分 = 1 元 (仅供后台估值参考)
const EXCHANGE_RATE = 10; 

interface Resource {
  id: number;
  title: string;
  desc: string;
  author: string;
  authorAvatar: string;
  type: 'PDF' | 'WORD' | 'VIDEO' | 'ZIP';
  status: ContentStatus;
  
  // 风控数据
  riskScore: number; 
  riskLevel: RiskLevel;
  rejectReason?: string; // 驳回/封禁原因

  // 💰 商业化配置 (核心闭环：只存积分)
  price: number; // 积分价格
  settings: {
    isVipFree: boolean; // VIP是否免积分
    allowDownload: boolean; // 是否允许下载源文件
    watermark: boolean; // 是否加水印
  };

  // 📊 数据表现 (营收折算为 RMB 方便看报表)
  stats: { 
    views: number; 
    downloads: number; 
    revenuePoints: number; // 赚了多少积分
    revenueRMB: number;    // 折合人民币 (统计用)
  };
  
  auditLog: { action: string; time: string; operator: string }[];
  date: string;
}

// ------------------------------------------
// 🧩 核心组件：超级管理抽屉 (Super Drawer)
// ------------------------------------------
const ResourceDrawer = ({ 
  item, 
  isOpen, 
  onClose,
  onUpdate
}: { 
  item: Resource | null, 
  isOpen: boolean, 
  onClose: () => void,
  onUpdate: (id: number, patch: Partial<Resource>) => void
}) => {
  const [activeTab, setActiveTab] = useState<'AUDIT' | 'PRICE' | 'DATA'>('AUDIT');
  const [auditNote, setAuditNote] = useState("");
  
  // 本地编辑状态 (定价)
  const [localPrice, setLocalPrice] = useState(item?.price || 0);

  if (!isOpen || !item) return null;

  // 🟢 状态机逻辑检查 (Brain Check)
  const handleStatus = (newStatus: ContentStatus) => {
    // 1. 如果是封禁操作，必须填理由
    if (newStatus === 'BANNED' && !auditNote.trim()) {
        toast.error("⚠️ 封禁操作极其严肃，请务必填写封禁原因（违规证据）！");
        return;
    }
    // 2. 如果是驳回，也得填理由
    if (newStatus === 'REJECTED' && !auditNote.trim()) {
        toast.error("请告知用户驳回原因，方便其修改。");
        return;
    }

    onUpdate(item.id, { status: newStatus, rejectReason: auditNote });
    
    const msgMap = {
        'APPROVED': '✅ 资源已发布上架',
        'REJECTED': '🚫 资源已驳回给用户',
        'BANNED': '⛔️ 资源已强制封禁',
        'PENDING': '🔄 资源已重置为待审' // 解封用
    };
    toast.success(msgMap[newStatus]);
    
    if (newStatus !== 'BANNED') onClose(); // 封禁后不关窗，可能要看结果
  };

  // 💾 保存定价策略
  const handleSavePrice = () => {
      onUpdate(item.id, { price: localPrice });
      toast.success(`定价策略已更新：${localPrice} 积分`);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'AUDIT': // --- 审核与风控模块 ---
        return (
          <div className="space-y-6 animate-fade-in">
            {/* 1. 风控雷达 */}
            <div className={`p-4 rounded-xl border flex flex-col gap-2 ${item.riskLevel === 'DANGER' ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100'}`}>
                <div className="flex items-center justify-between">
                    <h4 className={`text-sm font-bold flex items-center gap-2 ${item.riskLevel === 'DANGER' ? 'text-red-700' : 'text-emerald-700'}`}>
                       <ScanLine size={18}/> {item.riskLevel === 'DANGER' ? '高风险内容' : 'AI 预审通过'}
                    </h4>
                    <span className="text-xs font-bold bg-white/60 px-2 py-1 rounded">安全分: {100 - item.riskScore}</span>
                </div>
                {item.riskLevel === 'DANGER' && (
                    <div className="text-xs text-red-600 bg-red-100/50 p-2 rounded-lg">
                        ⚠️ 检测到敏感关键词或疑似盗版内容，建议人工复核或直接封禁。
                    </div>
                )}
            </div>

            {/* 2. 内容预览 (这里应该接 PDF.js 或 Video Player) */}
            <div className="bg-slate-900 rounded-xl aspect-video flex flex-col items-center justify-center text-slate-400 gap-3 border border-slate-800 relative group overflow-hidden">
                <FileText size={40} className="opacity-50"/>
                <span className="text-xs font-mono">PREVIEW_MODE: {item.type}</span>
                {/* 水印模拟 */}
                <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none rotate-45 text-2xl font-black uppercase">
                    ZHIGE PREVIEW
                </div>
                <button className="absolute bottom-4 px-4 py-1.5 bg-white/10 backdrop-blur text-white border border-white/20 text-xs font-bold rounded-full hover:bg-white hover:text-black transition-all">
                    下载源文件核查
                </button>
            </div>

            {/* 3. 审核操作区 (状态机闭环逻辑) */}
            <div className="space-y-3 pt-2">
                <label className="text-xs font-bold text-slate-500">处理意见</label>
                <textarea 
                    value={auditNote}
                    onChange={e => setAuditNote(e.target.value)}
                    disabled={item.status === 'APPROVED'} // 已通过的就别改意见了，直接下架
                    className="w-full p-3 bg-slate-50 rounded-xl text-sm border-none focus:ring-2 focus:ring-indigo-100 outline-none resize-none h-24 placeholder:text-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed"
                    placeholder={item.status === 'BANNED' ? `当前封禁原因：${item.rejectReason}` : "请输入驳回原因或封禁理由..."}
                ></textarea>
                
                <div className="grid grid-cols-2 gap-3">
                    {/* 逻辑分支：根据当前状态显示不同按钮 */}
                    
                    {item.status === 'PENDING' && (
                        <>
                            <button onClick={() => handleStatus('REJECTED')} className="py-3 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-50 hover:text-red-600 hover:border-red-200 transition-colors">
                                🚫 驳回修改
                            </button>
                            <button onClick={() => handleStatus('APPROVED')} className="py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-200 hover:scale-[1.02] transition-transform">
                                ✅ 通过审核
                            </button>
                        </>
                    )}

                    {item.status === 'APPROVED' && (
                        <>
                            <button onClick={() => handleStatus('BANNED')} className="col-span-2 py-3 bg-red-50 text-red-600 border border-red-100 rounded-xl text-sm font-bold hover:bg-red-600 hover:text-white transition-colors flex items-center justify-center gap-2">
                                <AlertOctagon size={16}/> 违规下架 (封禁)
                            </button>
                        </>
                    )}

                    {item.status === 'BANNED' && (
                        <div className="col-span-2 flex gap-3">
                             <div className="flex-1 py-3 bg-red-100 text-red-600 rounded-xl text-sm font-bold flex items-center justify-center gap-2 cursor-not-allowed opacity-70">
                                <Lock size={14}/> 已封禁
                             </div>
                             <button onClick={() => handleStatus('REJECTED')} className="px-4 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-50 transition-colors" title="退回给用户修改">
                                <Undo2 size={14}/> 解封并退回
                             </button>
                        </div>
                    )}

                    {item.status === 'REJECTED' && (
                        <div className="col-span-2 py-3 bg-slate-100 text-slate-400 rounded-xl text-sm font-bold text-center border border-slate-200">
                            ⏳ 等待用户修改重提
                        </div>
                    )}
                </div>
            </div>
          </div>
        );

      case 'PRICE': // --- 定价策略 (积分闭环) ---
        return (
          <div className="space-y-6 animate-fade-in">
             {/* 估值计算器 */}
             <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                <div className="flex items-center gap-2 mb-2">
                    <Calculator size={16} className="text-indigo-600"/>
                    <h4 className="text-sm font-bold text-indigo-900">价值换算参考</h4>
                </div>
                <p className="text-xs text-indigo-700 leading-relaxed opacity-80">
                    当前平台汇率约为 10 积分 = 1 元。
                    <br/>
                    若定价 <strong>{localPrice} 积分</strong>，相当于 <strong>¥ {(localPrice / EXCHANGE_RATE).toFixed(1)}</strong>。
                </p>
             </div>

             <div className="space-y-4">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500">资源售价 (积分)</label>
                    <div className="relative">
                        <input 
                            type="number" 
                            value={localPrice} 
                            onChange={(e) => setLocalPrice(Number(e.target.value))}
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 rounded-xl font-black text-lg text-slate-800 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all"
                        />
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-black text-xs">PTS</div>
                    </div>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-3">
                    <label className="text-xs font-bold text-slate-500 block">权益配置</label>
                    
                    {/* VIP 开关 */}
                    <div 
                        onClick={() => onUpdate(item.id, { settings: { ...item.settings, isVipFree: !item.settings.isVipFree } })}
                        className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${item.settings.isVipFree ? 'border-amber-200 bg-amber-50' : 'border-slate-100 hover:border-slate-200'}`}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${item.settings.isVipFree ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-400'}`}><Crown size={18}/></div>
                            <div className="text-xs">
                                <div className={`font-bold ${item.settings.isVipFree ? 'text-amber-800' : 'text-slate-600'}`}>VIP 会员免费 / 折扣</div>
                                <div className="text-slate-400">开启后，VIP用户下载不消耗积分</div>
                            </div>
                        </div>
                        <div className={`w-10 h-5 rounded-full relative transition-colors ${item.settings.isVipFree ? 'bg-amber-500' : 'bg-slate-200'}`}>
                            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${item.settings.isVipFree ? 'left-6' : 'left-1'}`}></div>
                        </div>
                    </div>

                    {/* 水印开关 */}
                    <div 
                        onClick={() => onUpdate(item.id, { settings: { ...item.settings, watermark: !item.settings.watermark } })}
                        className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${item.settings.watermark ? 'border-indigo-200 bg-indigo-50' : 'border-slate-100 hover:border-slate-200'}`}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${item.settings.watermark ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}><Fingerprint size={18}/></div>
                            <div className="text-xs">
                                <div className="font-bold text-slate-700">版权水印保护</div>
                                <div className="text-slate-400">预览时强制添加用户信息水印</div>
                            </div>
                        </div>
                        <div className={`w-10 h-5 rounded-full relative transition-colors ${item.settings.watermark ? 'bg-indigo-500' : 'bg-slate-200'}`}>
                            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${item.settings.watermark ? 'left-6' : 'left-1'}`}></div>
                        </div>
                    </div>
                </div>

                <button onClick={handleSavePrice} className="w-full py-3 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-black transition-colors mt-4 flex items-center justify-center gap-2">
                    <Save size={16}/> 保存策略
                </button>
             </div>
          </div>
        );

      case 'DATA': // --- 数据洞察 (RMB 转换视图) ---
        return (
           <div className="space-y-6 animate-fade-in">
               <div className="grid grid-cols-2 gap-4">
                   <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                       <div className="text-slate-400 text-xs mb-1 font-bold">累计消耗积分</div>
                       <div className="text-2xl font-black text-slate-800">{item.stats.revenuePoints.toLocaleString()}</div>
                   </div>
                   <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                       <div className="text-emerald-600/70 text-xs mb-1 font-bold">折合营收 (CNY)</div>
                       <div className="text-2xl font-black text-emerald-700">¥ {item.stats.revenueRMB.toLocaleString()}</div>
                   </div>
               </div>
               
               <div className="p-4 border border-slate-100 rounded-2xl">
                   <h4 className="text-xs font-bold text-slate-500 mb-4 flex items-center gap-2"><BarChart3 size={14}/> 转化漏斗</h4>
                   <div className="space-y-4">
                       <div className="flex items-center gap-3 text-xs">
                           <span className="w-12 text-slate-400 font-bold">浏览</span>
                           <div className="flex-1 h-3 bg-slate-100 rounded-r-full overflow-hidden">
                               <div className="h-full bg-slate-300 w-full"></div>
                           </div>
                           <span className="w-12 text-right font-bold text-slate-600">{item.stats.views}</span>
                       </div>
                       <div className="flex items-center gap-3 text-xs">
                           <span className="w-12 text-slate-400 font-bold">下载</span>
                           <div className="flex-1 h-3 bg-slate-100 rounded-r-full overflow-hidden">
                               <div className="h-full bg-indigo-500 w-[15%]"></div>
                           </div>
                           <span className="w-12 text-right font-bold text-indigo-600">{item.stats.downloads}</span>
                       </div>
                   </div>
               </div>

               <div className="pt-4 border-t border-slate-100">
                   <h4 className="text-xs font-bold text-slate-500 mb-3">生命周期日志</h4>
                   <div className="space-y-0 pl-2 border-l-2 border-slate-200 ml-1">
                       {item.auditLog.map((log, i) => (
                           <div key={i} className="relative pl-6 pb-6 last:pb-0">
                               <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-white border-2 border-indigo-500"></div>
                               <div className="text-xs text-slate-800 font-bold">{log.action}</div>
                               <div className="text-[10px] text-slate-400 mt-0.5 flex gap-2">
                                   <span>{log.time}</span>
                                   <span>•</span>
                                   <span>{log.operator}</span>
                               </div>
                           </div>
                       ))}
                   </div>
               </div>
           </div>
        );
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 transition-opacity" onClick={onClose}></div>
      <div className="fixed inset-y-0 right-0 w-full md:w-[480px] bg-white shadow-2xl z-50 transform transition-transform duration-300 flex flex-col border-l border-slate-100">
         {/* Drawer Header */}
         <div className="h-16 px-6 border-b border-slate-100 flex items-center justify-between bg-white/80 backdrop-blur z-10">
             <div className="flex flex-col">
                 <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">RESOURCE ID: #{item.id}</span>
                 <h3 className="font-black text-base text-slate-800 line-clamp-1 mr-4">{item.title}</h3>
             </div>
             <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700 transition-colors"><X size={20}/></button>
         </div>

         {/* Drawer Tabs */}
         <div className="flex px-2 border-b border-slate-100 bg-slate-50">
             {[
               { id: 'AUDIT', label: '审核风控', icon: ShieldAlert },
               { id: 'PRICE', label: '定价策略', icon: Coins },
               { id: 'DATA', label: '数据洞察', icon: TrendingUp },
             ].map(tab => (
               <button 
                 key={tab.id}
                 onClick={() => setActiveTab(tab.id as any)}
                 className={`flex-1 py-3 text-xs font-bold flex items-center justify-center gap-2 border-b-2 transition-colors ${activeTab === tab.id ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
               >
                  <tab.icon size={14}/> {tab.label}
               </button>
             ))}
         </div>

         {/* Drawer Content */}
         <div className="flex-1 overflow-y-auto p-6 bg-white">
             {renderTabContent()}
         </div>
      </div>
    </>
  );
};

// ------------------------------------------
// 📄 主页面
// ------------------------------------------
export default function ContentManagementPage() {
  const [activeTab, setActiveTab] = useState<ContentStatus | 'ALL'>('ALL');
  const [selectedItem, setSelectedItem] = useState<Resource | null>(null);
  
  // 模拟数据 (修正为积分制)
  const [data, setData] = useState<Resource[]>([
    { 
      id: 1, title: "2026年React全栈架构师进阶指南.pdf", 
      desc: "包含Next.js 15, Server Actions等最新技术栈...", 
      author: "CodeMaster", authorAvatar: "", type: "PDF", status: "PENDING", 
      riskScore: 15, riskLevel: "SAFE",
      price: 50, // 50 积分
      settings: { isVipFree: true, allowDownload: true, watermark: true },
      stats: { views: 0, downloads: 0, revenuePoints: 0, revenueRMB: 0 },
      auditLog: [{ action: "用户上传", time: "2024-03-20 10:30", operator: "用户" }],
      date: "2024-03-20 10:30"
    },
    { 
      id: 2, title: "某金融公司内部通讯录.xlsx", 
      desc: "包含大量敏感隐私信息...", 
      author: "HackerOne", authorAvatar: "", type: "ZIP", status: "BANNED", 
      riskScore: 95, riskLevel: "DANGER",
      rejectReason: "涉及非法隐私数据",
      price: 100, 
      settings: { isVipFree: false, allowDownload: false, watermark: true },
      stats: { views: 12, downloads: 0, revenuePoints: 0, revenueRMB: 0 },
      auditLog: [
          { action: "用户上传", time: "2024-03-19 09:00", operator: "用户" },
          { action: "系统自动封禁", time: "2024-03-19 09:01", operator: "AI风控" }
      ],
      date: "2024-03-19 09:00"
    },
    { 
      id: 3, title: "知阁平台品牌VI视觉规范.ai", 
      desc: "官方出品，仅供合作伙伴使用。", 
      author: "Official", authorAvatar: "bg-indigo-600", type: "ZIP", status: "APPROVED", 
      riskScore: 0, riskLevel: "SAFE",
      price: 0, // 免费资源
      settings: { isVipFree: false, allowDownload: true, watermark: false },
      stats: { views: 5600, downloads: 892, revenuePoints: 0, revenueRMB: 0 }, // 免费没收入
      auditLog: [{ action: "审核通过", time: "2024-03-15 12:00", operator: "Admin" }],
      date: "2024-03-15 12:00"
    },
    { 
      id: 4, title: "Python自动化办公脚本.zip", 
      desc: "解放双手神器", 
      author: "LazyDev", authorAvatar: "bg-green-500", type: "ZIP", status: "APPROVED", 
      riskScore: 5, riskLevel: "SAFE",
      price: 200, 
      settings: { isVipFree: true, allowDownload: true, watermark: false },
      stats: { views: 1200, downloads: 50, revenuePoints: 10000, revenueRMB: 1000 }, 
      auditLog: [{ action: "审核通过", time: "2024-03-10 09:30", operator: "Admin" }],
      date: "2024-03-10 09:30"
    },
  ]);

  const handleUpdate = (id: number, patch: Partial<Resource>) => {
    setData(prev => prev.map(item => {
        if (item.id === id) {
            // 如果更新了状态，记录日志
            const newLog = patch.status ? [
                ...item.auditLog, 
                { action: `更新状态为 ${patch.status}`, time: new Date().toLocaleString(), operator: "Admin" }
            ] : item.auditLog;
            return { ...item, ...patch, auditLog: newLog };
        }
        return item;
    }));
  };

  const filteredData = activeTab === 'ALL' ? data : data.filter(i => i.status === activeTab);

  // 计算总营收（人民币）
  const totalRevenueRMB = data.reduce((acc, cur) => acc + cur.stats.revenueRMB, 0);

  return (
    <div className="space-y-6 animate-fade-in-up pb-20">
      
      {/* 1. 顶部数据概览 (BI Dashboard) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
         <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-5 text-white shadow-lg shadow-indigo-200">
            <div className="flex justify-between items-start opacity-80">
               <span className="text-xs font-bold">待审核列队</span>
               <Clock size={16}/>
            </div>
            <div className="text-3xl font-black mt-2">{data.filter(i => i.status === 'PENDING').length}</div>
            <div className="text-[10px] mt-2 bg-white/20 inline-flex items-center gap-1 px-2 py-0.5 rounded"><AlertTriangle size={10}/> 需要立即处理</div>
         </div>
         
         <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between">
            <div className="flex justify-between text-slate-400"><span className="text-xs font-bold">本周营收 (¥)</span><TrendingUp size={16}/></div>
            <div className="text-2xl font-black text-slate-800">¥ {totalRevenueRMB.toLocaleString()}</div>
            <div className="text-[10px] text-slate-400 mt-1">仅统计平台分成后收入</div>
         </div>
         
         <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between">
            <div className="flex justify-between text-slate-400"><span className="text-xs font-bold">新增资源</span><FileText size={16}/></div>
            <div className="text-2xl font-black text-slate-800">{data.length}</div>
         </div>
         
         <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between">
            <div className="flex justify-between text-slate-400"><span className="text-xs font-bold">自动拦截</span><ShieldAlert size={16}/></div>
            <div className="text-2xl font-black text-red-500">{data.filter(i => i.status === 'BANNED').length}</div>
         </div>
      </div>

      {/* 2. 筛选与搜索 */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
         <div className="flex p-1 bg-slate-50 rounded-xl overflow-x-auto">
            {['ALL', 'PENDING', 'APPROVED', 'BANNED'].map(tab => (
               <button 
                 key={tab} 
                 onClick={() => setActiveTab(tab as any)}
                 className={`px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${activeTab === tab ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
               >
                 {tab === 'ALL' && '全部资源'}
                 {tab === 'PENDING' && '待审核'}
                 {tab === 'APPROVED' && '已发布'}
                 {tab === 'BANNED' && '已封禁'}
               </button>
            ))}
         </div>
         <div className="relative group w-full md:w-64">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={16}/>
             <input type="text" placeholder="搜索资源标题、ID..." className="w-full pl-9 pr-4 py-2.5 bg-slate-50 hover:bg-slate-100 focus:bg-white border-none rounded-xl text-xs font-bold outline-none transition-all"/>
         </div>
      </div>

      {/* 3. 资源列表 (Master View) */}
      <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50 border-b border-slate-100 text-slate-400 text-[10px] uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4 font-bold">内容信息</th>
              <th className="px-6 py-4 font-bold">作者</th>
              <th className="px-6 py-4 font-bold">积分定价</th>
              <th className="px-6 py-4 font-bold">状态/风控</th>
              <th className="px-6 py-4 font-bold text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredData.map((item) => (
              <tr key={item.id} className="group hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 text-slate-500 font-bold text-xs border border-slate-200">
                       {item.type}
                    </div>
                    <div className="max-w-[200px]">
                       <div className="font-bold text-slate-800 text-sm line-clamp-1 group-hover:text-indigo-600 transition-colors">{item.title}</div>
                       <div className="text-[10px] text-slate-400 mt-1">{item.date}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                   <UserBadge avatar={item.authorAvatar} name={item.author} />
                </td>
                <td className="px-6 py-4">
                   <div className="flex flex-col items-start gap-1">
                      <span className="text-xs font-bold text-slate-700">{item.price === 0 ? '免费' : `${item.price} 积分`}</span>
                      {item.settings.isVipFree && <span className="text-[10px] bg-amber-50 text-amber-600 px-1.5 py-0.5 rounded border border-amber-100 flex items-center gap-1"><Crown size={10}/> VIP免</span>}
                   </div>
                </td>
                <td className="px-6 py-4">
                   <div className="flex flex-col items-start gap-1">
                      {item.status === 'PENDING' && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-100"><Clock size={10}/> 待审核</span>}
                      {item.status === 'APPROVED' && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100"><CheckCircle2 size={10}/> 已发布</span>}
                      {item.status === 'BANNED' && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-100"><AlertOctagon size={10}/> 已封禁</span>}
                      {item.status === 'REJECTED' && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200"><XCircle size={10}/> 已驳回</span>}
                      
                      {/* 风控提示 */}
                      {item.riskLevel !== 'SAFE' && (
                          <span className="text-[10px] text-red-400 flex items-center gap-1 font-medium"><ShieldAlert size={10}/> 风险分 {item.riskScore}</span>
                      )}
                   </div>
                </td>
                <td className="px-6 py-4 text-right">
                   <button 
                     onClick={() => setSelectedItem(item)}
                     className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 text-xs font-bold rounded-lg hover:border-indigo-500 hover:text-indigo-600 transition-all shadow-sm active:scale-95 flex items-center gap-1 ml-auto"
                   >
                      管理 <ChevronRight size={12}/>
                   </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 4. 挂载超级抽屉 */}
      <ResourceDrawer 
        item={selectedItem} 
        isOpen={!!selectedItem} 
        onClose={() => setSelectedItem(null)}
        onUpdate={handleUpdate}
      />

    </div>
  );
}