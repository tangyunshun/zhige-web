"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  LayoutDashboard, FileText, Wallet, BarChart3, Settings, User, LogOut, 
  Bell, Search, Plus, MoreHorizontal, ArrowUpRight, ArrowDownRight,
  Filter, Download, Trash2, Edit2, CheckCircle2, AlertCircle, X,
  Shield, Lock, Globe, UploadCloud, FileType, Coins, Crown, 
  ChevronRight, Sparkles, MessageSquare, Smartphone, Laptop, History,
  Eye, RefreshCw, FolderOpen, Image as ImageIcon, Briefcase, HelpCircle,
  Menu, XCircle, ChevronDown, Check
} from 'lucide-react';
import { toast } from 'sonner';
import { RechargeCard } from '@/components/RechargeCard';
import { getDashboardData } from "@/actions/fetch";

// ==========================================
// 🛠️ 模拟后端数据与类型定义
// ==========================================

type ResourceStatus = 'PUBLISHED' | 'PENDING' | 'REJECTED' | 'OFF_SHELF';
type ResourceType = 'DOCUMENT' | 'VIDEO' | 'DESIGN' | 'OTHER';

interface Resource {
    id: string;
    title: string;
    type: ResourceType;
    status: ResourceStatus;
    price: number;
    views: number;
    sales: number;
    createdAt: string;
    rejectReason?: string; // 驳回原因
}

interface Notification {
    id: string;
    type: 'SYSTEM' | 'MONEY';
    title: string;
    content: string;
    read: boolean;
    date: string;
}

// ==========================================
// 🧩 UI 组件库
// ==========================================

// 1. 带 Tooltip 的数据卡片
function DataCard({ title, value, unit, icon: Icon, color, bg, trend, trendUp, tooltip, subValue }: any) {
    return (
       <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group relative">
          <div className="flex justify-between items-start mb-4">
             <div className={`p-3 rounded-xl ${bg} ${color} group-hover:scale-110 transition-transform`}>
                <Icon size={24} />
             </div>
             {tooltip && (
                 <div className="group/tip relative z-10">
                     <HelpCircle size={16} className="text-slate-300 cursor-help hover:text-indigo-500 transition-colors"/>
                     <div className="absolute right-0 top-6 w-52 bg-slate-800 text-white text-[10px] p-3 rounded-lg opacity-0 group-hover/tip:opacity-100 transition-opacity pointer-events-none shadow-xl leading-relaxed">
                         {tooltip}
                     </div>
                 </div>
             )}
          </div>
          <h3 className="text-slate-500 text-xs font-bold mb-1">{title}</h3>
          <div className="flex items-baseline gap-1">
              <p className="text-3xl font-black text-slate-800 tracking-tight">{value}</p>
              {unit && <span className="text-xs text-slate-400 font-bold">{unit}</span>}
          </div>
          {subValue && <div className="text-xs text-slate-400 mt-1">{subValue}</div>}
          {trend && (
              <div className={`mt-4 pt-4 border-t border-slate-50 flex items-center text-xs font-bold gap-1 ${trendUp ? 'text-green-500' : 'text-red-500'}`}>
                  {trendUp ? <ArrowUpRight size={14}/> : <ArrowDownRight size={14}/>}
                  {trend}
                  <span className="text-slate-400 font-normal ml-1">较昨日</span>
              </div>
          )}
       </div>
    );
}

// ==========================================
// 📂 业务模块组件
// ==========================================

// --- 1. 概览模块 (Overview) ---
function OverviewTab({ stats }: { stats: any }) {
    return (
        <div className="space-y-8 animate-fade-in">
            {/* 核心数据矩阵 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <DataCard 
                    title="总积分收益" 
                    value={stats.points} 
                    unit="PTS"
                    icon={Coins} 
                    color="text-amber-500" 
                    bg="bg-amber-50" 
                    trend="120" 
                    trendUp={true}
                    tooltip="平台内所有资源被购买产生的积分总和（已扣除平台服务费）"
                />
                <DataCard 
                    title="资源总数" 
                    value={stats.fileCount} 
                    unit="个"
                    icon={FolderOpen} 
                    color="text-blue-500" 
                    bg="bg-blue-50" 
                    subValue={`昨日新增: ${stats.filesYesterday}`}
                    tooltip="包括已发布、审核中及已下架的所有资源文件"
                />
                <DataCard 
                    title="帖子/文章" 
                    value={stats.postCount} 
                    unit="篇"
                    icon={FileText} 
                    color="text-indigo-500" 
                    bg="bg-indigo-50" 
                    subValue={`昨日新增: ${stats.postsYesterday}`}
                    tooltip="您在社区发布的讨论帖、技术文章总数"
                />
                <DataCard 
                    title="待办事项" 
                    value={stats.pendingAudit} 
                    unit="项"
                    icon={AlertCircle} 
                    color="text-red-500" 
                    bg="bg-red-50" 
                    tooltip="当前处于审核中或被驳回需要您处理的事项"
                />
            </div>

            {/* 快捷入口与权益 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* 权益中心 (弱化版，仅作为信息展示) */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-gradient-to-r from-amber-200 to-yellow-400 rounded-lg text-amber-900 shadow-sm"><Crown size={20}/></div>
                        <div>
                            <h3 className="font-bold text-slate-800">权益中心</h3>
                            <p className="text-[10px] text-slate-400">当前等级: Lv.2 资深创作者</p>
                        </div>
                    </div>
                    <div className="space-y-3">
                        <div className="flex justify-between text-xs text-slate-600 border-b border-slate-50 pb-2">
                            <span>上传额度</span>
                            <span className="font-bold">5GB / 10GB</span>
                        </div>
                        <div className="flex justify-between text-xs text-slate-600 border-b border-slate-50 pb-2">
                            <span>提现费率</span>
                            <span className="font-bold text-green-600">免手续费</span>
                        </div>
                        <div className="flex justify-between text-xs text-slate-600">
                            <span>数据分析</span>
                            <span className="font-bold">全功能解锁</span>
                        </div>
                    </div>
                    <button className="w-full mt-6 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors">查看详细权益</button>
                </div>

                {/* 流量趋势简报 */}
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center items-center text-slate-400">
                    <BarChart3 size={48} className="mb-2 opacity-20"/>
                    <p className="text-xs">昨日全站访问量 <span className="text-slate-800 font-bold text-lg">12,450</span>，您的主页贡献了 <span className="text-indigo-600 font-bold text-lg">3.5%</span></p>
                    <p className="text-[10px] mt-2">详细数据请前往“数据报表”模块查看</p>
                </div>
            </div>
        </div>
    );
}

// --- 2. 资源管理模块 (核心业务逻辑) ---
function ResourcesTab({ resources, setResources, onUpload }: { resources: Resource[], setResources: any, onUpload: () => void }) {
    const [filter, setFilter] = useState<ResourceStatus | 'ALL'>('ALL');
    const [actionId, setActionId] = useState<string | null>(null); // 当前正在操作的ID

    // 业务逻辑：处理状态变更
    const handleStatusChange = (id: string, newStatus: ResourceStatus) => {
        if (!confirm('确定要执行此操作吗？这将改变资源的公开状态。')) return;
        
        const updated = resources.map(r => {
            if (r.id === id) return { ...r, status: newStatus };
            return r;
        });
        setResources(updated);
        toast.success("状态更新成功");
        setActionId(null);
    };

    // 业务逻辑：删除资源
    const handleDelete = (id: string) => {
        if (!confirm('删除后不可恢复，确定要删除吗？')) return;
        const updated = resources.filter(r => r.id !== id);
        setResources(updated);
        toast.success("资源已删除");
        setActionId(null);
    };

    const filteredList = resources.filter(r => filter === 'ALL' || r.status === filter);

    return (
        <div className="space-y-6 animate-fade-in">
            {/* 顶部操作栏 */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0 w-full md:w-auto">
                    {[
                        { k: 'ALL', l: '全部' },
                        { k: 'PUBLISHED', l: '已发布' },
                        { k: 'PENDING', l: '审核中' },
                        { k: 'REJECTED', l: '被驳回' },
                        { k: 'OFF_SHELF', l: '已下架' }
                    ].map(tab => (
                        <button 
                            key={tab.k}
                            onClick={() => setFilter(tab.k as any)}
                            className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${filter === tab.k ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'}`}
                        >
                            {tab.l}
                        </button>
                    ))}
                </div>
                <button onClick={onUpload} className="w-full md:w-auto flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl text-xs font-bold shadow-lg shadow-indigo-200 transition-all active:scale-95">
                    <Plus size={16} /> 发布新资源
                </button>
            </div>

            {/* 资源列表 */}
            <div className="grid grid-cols-1 gap-4">
                {filteredList.length > 0 ? filteredList.map(item => (
                    <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-200 transition-all flex flex-col md:flex-row items-start md:items-center gap-5">
                        {/* 图标 */}
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                            item.type === 'DOCUMENT' ? 'bg-blue-50 text-blue-600' :
                            item.type === 'VIDEO' ? 'bg-purple-50 text-purple-600' :
                            'bg-amber-50 text-amber-600'
                        }`}>
                            {item.type === 'DOCUMENT' ? <FileText size={24}/> : item.type === 'VIDEO' ? <FileType size={24}/> : <FolderOpen size={24}/>}
                        </div>

                        {/* 信息主体 */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-bold text-slate-800 truncate" title={item.title}>{item.title}</h3>
                                {item.status === 'PUBLISHED' && <span className="text-[10px] bg-green-50 text-green-600 px-2 py-0.5 rounded font-bold border border-green-100">已发布</span>}
                                {item.status === 'PENDING' && <span className="text-[10px] bg-orange-50 text-orange-600 px-2 py-0.5 rounded font-bold border border-orange-100">审核中</span>}
                                {item.status === 'REJECTED' && <span className="text-[10px] bg-red-50 text-red-600 px-2 py-0.5 rounded font-bold border border-red-100">已驳回</span>}
                                {item.status === 'OFF_SHELF' && <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-bold border border-slate-200">已下架</span>}
                            </div>
                            <div className="flex items-center gap-4 text-xs text-slate-400">
                                <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                                <span className="flex items-center gap-1"><Eye size={12}/> {item.views}</span>
                                <span className="flex items-center gap-1"><Download size={12}/> {item.sales}</span>
                                <span className="font-bold text-amber-500">{item.price > 0 ? `${item.price} 积分` : '免费'}</span>
                            </div>
                            {item.status === 'REJECTED' && item.rejectReason && (
                                <div className="mt-2 text-xs text-red-500 bg-red-50 p-2 rounded-lg">
                                    驳回原因: {item.rejectReason}
                                </div>
                            )}
                        </div>

                        {/* 操作闭环逻辑 */}
                        <div className="flex items-center gap-2 w-full md:w-auto justify-end border-t md:border-t-0 border-slate-50 pt-3 md:pt-0">
                            {/* 审核中：只能撤回 */}
                            {item.status === 'PENDING' && (
                                <button onClick={() => handleDelete(item.id)} className="px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">撤回申请</button>
                            )}

                            {/* 已发布：下架、编辑 */}
                            {item.status === 'PUBLISHED' && (
                                <>
                                    <button onClick={() => handleStatusChange(item.id, 'OFF_SHELF')} className="px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100 hover:text-red-600 rounded-lg transition-colors">下架</button>
                                    <button onClick={() => toast.info("跳转编辑页面...")} className="px-3 py-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors">编辑</button>
                                </>
                            )}

                            {/* 已下架：上架、编辑、删除 */}
                            {item.status === 'OFF_SHELF' && (
                                <>
                                    <button onClick={() => handleStatusChange(item.id, 'PUBLISHED')} className="px-3 py-1.5 text-xs font-bold text-green-600 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">重新上架</button>
                                    <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors"><Trash2 size={16}/></button>
                                </>
                            )}

                            {/* 已驳回：修改、删除 */}
                            {item.status === 'REJECTED' && (
                                <>
                                    <button onClick={() => toast.info("打开编辑器并加载驳回内容...")} className="px-3 py-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors">修改重提</button>
                                    <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors"><Trash2 size={16}/></button>
                                </>
                            )}
                        </div>
                    </div>
                )) : (
                    <div className="py-20 text-center bg-white rounded-2xl border border-slate-200">
                        <FolderOpen size={48} className="mx-auto text-slate-200 mb-4"/>
                        <p className="text-slate-400 text-sm">暂无该状态下的资源</p>
                    </div>
                )}
            </div>
        </div>
    );
}

// --- 3. 全新上传弹窗 (Upload Modal Logic) ---
function UploadModal({ isOpen, onClose, onSuccess }: { isOpen: boolean, onClose: () => void, onSuccess: (data: any) => void }) {
    const [step, setStep] = useState(1); // 1: 选文件, 2: 填信息
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [file, setFile] = useState<File | null>(null);
    const [formData, setFormData] = useState({
        title: '',
        desc: '',
        type: 'DOCUMENT',
        price: 10,
        isFree: false
    });

    // 模拟上传过程
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setUploading(true);
            // 模拟进度条
            let p = 0;
            const timer = setInterval(() => {
                p += Math.random() * 20;
                if (p >= 100) {
                    p = 100;
                    clearInterval(timer);
                    setUploading(false);
                    setStep(2); // 上传完跳到填信息
                }
                setProgress(p);
            }, 300);
        }
    };

    const handleSubmit = () => {
        if (!formData.title) return toast.error("请输入资源标题");
        
        // 构建新资源对象
        const newResource: Resource = {
            id: Date.now().toString(),
            title: formData.title,
            type: formData.type as any,
            status: 'PENDING',
            price: formData.isFree ? 0 : formData.price,
            views: 0,
            sales: 0,
            createdAt: new Date().toISOString()
        };
        
        onSuccess(newResource);
        toast.success("发布成功，等待审核");
        handleClose();
    };

    const handleClose = () => {
        setStep(1); setFile(null); setProgress(0); setFormData({title:'', desc:'', type:'DOCUMENT', price:10, isFree:false});
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in" onClick={handleClose}>
            <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
                {/* 标题 */}
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
                    <h2 className="text-lg font-black text-slate-800">发布资源</h2>
                    <button onClick={handleClose} className="p-2 hover:bg-slate-100 rounded-full"><X size={20} className="text-slate-400"/></button>
                </div>

                {/* 内容区 */}
                <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
                    {step === 1 ? (
                        <div className="h-64 border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 transition-colors relative">
                            {uploading ? (
                                <div className="w-64 text-center">
                                    <div className="mb-2 flex justify-between text-xs font-bold text-slate-600">
                                        <span>上传中...</span>
                                        <span>{Math.floor(progress)}%</span>
                                    </div>
                                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                                        <div className="h-full bg-indigo-600 transition-all duration-300" style={{ width: `${progress}%` }}></div>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <UploadCloud size={48} className="text-indigo-400 mb-4"/>
                                    <p className="font-bold text-slate-700">点击或拖拽文件到此处</p>
                                    <p className="text-xs text-slate-400 mt-2">支持 PDF, PPT, Word, MP4, ZIP 等</p>
                                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileSelect}/>
                                </>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* 文件名回显 */}
                            <div className="flex items-center gap-3 bg-indigo-50 p-3 rounded-xl border border-indigo-100">
                                <div className="p-2 bg-white rounded-lg text-indigo-600"><CheckCircle2 size={16}/></div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-xs text-slate-500">已上传文件</div>
                                    <div className="text-sm font-bold text-indigo-900 truncate">{file?.name}</div>
                                </div>
                                <button onClick={() => setStep(1)} className="text-xs text-indigo-600 hover:underline">重新上传</button>
                            </div>

                            {/* 标题 */}
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">资源标题 <span className="text-red-500">*</span></label>
                                <input value={formData.title} onChange={e=>setFormData({...formData, title: e.target.value})} className="w-full h-10 border border-slate-200 rounded-xl px-3 text-sm outline-none focus:border-indigo-500"/>
                            </div>

                            {/* 通用分类 */}
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">所属分类 <span className="text-red-500">*</span></label>
                                <div className="grid grid-cols-4 gap-2">
                                    {[
                                        {v: 'DOCUMENT', l: '文档/报告'}, 
                                        {v: 'DESIGN', l: '设计素材'}, 
                                        {v: 'VIDEO', l: '视频教程'}, 
                                        {v: 'OTHER', l: '其他资源'}
                                    ].map(opt => (
                                        <button 
                                            key={opt.v} 
                                            type="button"
                                            onClick={() => setFormData({...formData, type: opt.v})}
                                            className={`py-2 text-xs font-bold rounded-lg border ${formData.type === opt.v ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
                                        >
                                            {opt.l}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* 快捷定价 */}
                            <div>
                                <div className="flex justify-between items-center mb-1.5">
                                    <label className="text-xs font-bold text-slate-700">下载所需积分</label>
                                    <div className="flex gap-2">
                                        <span className="text-[10px] text-slate-400">快捷设定:</span>
                                        {[0, 10, 20, 50].map(p => (
                                            <button 
                                                key={p} 
                                                type="button"
                                                onClick={() => setFormData({...formData, price: p, isFree: p === 0})}
                                                className="text-[10px] bg-slate-100 px-2 rounded text-slate-600 hover:bg-slate-200 font-bold"
                                            >
                                                {p === 0 ? '免费' : p}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <input 
                                        type="number" 
                                        value={formData.isFree ? 0 : formData.price} 
                                        disabled={formData.isFree}
                                        onChange={e=>setFormData({...formData, price: Number(e.target.value)})}
                                        className={`flex-1 h-10 border rounded-xl px-3 text-sm outline-none ${formData.isFree ? 'bg-slate-100 text-slate-400 border-slate-100' : 'border-slate-200 focus:border-indigo-500'}`}
                                    />
                                    <div className="flex items-center gap-2">
                                        <input type="checkbox" checked={formData.isFree} onChange={e=>setFormData({...formData, isFree: e.target.checked})} id="freeSwitch" className="w-4 h-4"/>
                                        <label htmlFor="freeSwitch" className="text-sm text-slate-600 font-bold cursor-pointer">免费分享</label>
                                    </div>
                                </div>
                            </div>

                            {/* 描述 */}
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">资源详情</label>
                                <textarea value={formData.desc} onChange={e=>setFormData({...formData, desc: e.target.value})} className="w-full h-24 border border-slate-200 rounded-xl p-3 text-sm outline-none focus:border-indigo-500 resize-none" placeholder="描述资源的具体内容、适用人群等..."></textarea>
                            </div>
                        </div>
                    )}
                </div>

                {/* 底部按钮 */}
                <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-white">
                    {step === 2 && <button onClick={() => setStep(1)} className="px-5 py-2.5 text-slate-500 font-bold text-sm hover:bg-slate-50 rounded-xl">上一步</button>}
                    {step === 2 ? (
                        <button onClick={handleSubmit} className="px-6 py-2.5 bg-indigo-600 text-white font-bold text-sm rounded-xl shadow-lg hover:bg-indigo-700 transition-colors">提交审核</button>
                    ) : (
                        <button onClick={handleClose} className="px-5 py-2.5 text-slate-500 font-bold text-sm hover:bg-slate-50 rounded-xl">取消</button>
                    )}
                </div>
            </div>
        </div>
    );
}

// --- 4. 个人中心 (Profile - UI 重构) ---
function ProfileTab({ user }: { user: any }) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [avatar, setAvatar] = useState(user.avatar);
    const [isEditing, setIsEditing] = useState(false);

    // 模拟头像上传
    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const url = URL.createObjectURL(e.target.files[0]);
            setAvatar(url);
            toast.success("头像更新成功");
        }
    };

    return (
        <div className="animate-fade-in max-w-4xl space-y-6">
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-32 bg-slate-900"></div>
                
                <div className="relative flex items-end gap-6 pt-12 px-4">
                    <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                        <div className="w-24 h-24 rounded-full border-4 border-white bg-white shadow-lg overflow-hidden">
                            {avatar ? <img src={avatar} className="w-full h-full object-cover"/> : <div className="w-full h-full bg-indigo-600 flex items-center justify-center text-3xl text-white font-bold">{user.username.charAt(0)}</div>}
                        </div>
                        <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold transition-opacity border-4 border-white">
                            更换
                        </div>
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarChange}/>
                    </div>
                    <div className="flex-1 mb-2">
                        <h2 className="text-2xl font-black text-slate-800">{user.username}</h2>
                        <p className="text-slate-500 text-sm">{user.job || '填写职业信息'}</p>
                    </div>
                    <button onClick={() => setIsEditing(!isEditing)} className="mb-4 px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50">
                        {isEditing ? '取消编辑' : '编辑资料'}
                    </button>
                </div>

                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8 px-4">
                    <div className="space-y-4">
                        <h3 className="font-bold text-slate-800 border-l-4 border-indigo-600 pl-3">基础信息</h3>
                        <div className="space-y-3">
                            <div>
                                <label className="text-xs text-slate-400 block mb-1">昵称</label>
                                <input disabled={!isEditing} defaultValue={user.username} className="w-full border-b border-slate-200 py-1 text-sm font-bold text-slate-700 bg-transparent disabled:border-transparent"/>
                            </div>
                            <div>
                                <label className="text-xs text-slate-400 block mb-1">简介</label>
                                <textarea disabled={!isEditing} defaultValue={user.bio} className="w-full border border-slate-200 rounded-lg p-2 text-sm text-slate-600 bg-slate-50 disabled:bg-transparent disabled:border-transparent disabled:p-0 resize-none h-20"/>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <h3 className="font-bold text-slate-800 border-l-4 border-amber-500 pl-3">账户安全</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center py-2 border-b border-slate-50">
                                <span className="text-sm text-slate-600">绑定手机</span>
                                <span className="text-xs text-slate-400">{user.phone || '未绑定'}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-slate-50">
                                <span className="text-sm text-slate-600">绑定微信</span>
                                <span className="text-xs text-green-600 font-bold">已绑定</span>
                            </div>
                            <div className="pt-2">
                                <button className="text-xs text-indigo-600 font-bold hover:underline">修改密码 &gt;</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// --- 5. 数据报表 (Analytics - 带说明) ---
function AnalyticsTab() {
    return (
        <div className="animate-fade-in space-y-6">
            <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl flex gap-3 text-amber-800 text-xs leading-relaxed">
                <HelpCircle className="shrink-0" size={16}/>
                <p>数据说明：所有统计数据每日凌晨 02:00 更新。转化率计算公式为：(购买人数 / 详情页UV) * 100%。</p>
            </div>
            {/* 略：复用之前的图表逻辑，但增加 Tooltip 组件包裹 */}
            <div className="p-12 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
                <BarChart3 size={48} className="mx-auto mb-4 opacity-20"/>
                <p>报表模块逻辑同上，此处增加维度说明即可。</p>
            </div>
        </div>
    );
}

// ==========================================
// 🌟 主页面 (Main Dashboard)
// ==========================================

export default function Dashboard() {
   const router = useRouter();
   const [activeTab, setActiveTab] = useState('overview');
   const [isUploadOpen, setIsUploadOpen] = useState(false);
   
   // 本地状态模拟数据库
   const [notifications, setNotifications] = useState<Notification[]>([
       { id: '1', type: 'SYSTEM', title: '欢迎加入知阁', content: '完善个人资料可获得 20 积分奖励。', read: false, date: '2023-10-01' },
       { id: '2', type: 'MONEY', title: '积分到账', content: '资源《2024行业报告》被下载，收入 +10 积分。', read: false, date: '2023-10-02' }
   ]);
   const [resources, setResources] = useState<Resource[]>([
       { id: '101', title: '2025 AI 行业发展白皮书', type: 'DOCUMENT', status: 'PUBLISHED', price: 50, views: 1200, sales: 85, createdAt: '2023-09-15' },
       { id: '102', title: 'React 进阶视频教程 (上)', type: 'VIDEO', status: 'PENDING', price: 100, views: 0, sales: 0, createdAt: '2023-10-05' },
       { id: '103', title: '电商后台 UI 设计源文件', type: 'DESIGN', status: 'REJECTED', price: 30, views: 5, sales: 0, createdAt: '2023-10-01', rejectReason: '预览图模糊，请重新上传' }
   ]);

   // 统计未读消息
   const unreadCount = notifications.filter(n => !n.read).length;
   const [showNotiPanel, setShowNotiPanel] = useState(false);

   // 计算概览数据
   const stats = useMemo(() => {
       return {
           points: 12580,
           fileCount: resources.length,
           postCount: 12,
           pendingAudit: resources.filter(r => r.status === 'PENDING').length,
           filesYesterday: 2,
           postsYesterday: 1
       };
   }, [resources]);

   // 消息操作逻辑
   const markAllRead = () => {
       setNotifications(prev => prev.map(n => ({ ...n, read: true })));
       toast.success("全部已读");
   };
   
   const deleteNotification = (id: string) => {
       setNotifications(prev => prev.filter(n => n.id !== id));
   };

   // 菜单
   const MENU = [
      { id: 'overview', label: '工作台概览', icon: LayoutDashboard },
      { id: 'files', label: '资源管理', icon: FolderOpen },
      { id: 'analytics', label: '数据报表', icon: BarChart3 },
      { id: 'wallet', label: '我的钱包', icon: Wallet },
      { id: 'settings', label: '系统设置', icon: Settings },
      { id: 'profile', label: '个人中心', icon: User },
   ];

   return (
      <div className="min-h-screen bg-[#F8FAFC] flex font-sans selection:bg-indigo-500 selection:text-white">
         {/* 侧边栏 */}
         <aside className="w-64 bg-[#0F172A] text-white hidden md:flex flex-col fixed h-full z-20 shadow-2xl">
             <div className="p-6 flex items-center gap-3 cursor-pointer" onClick={()=>router.push('/')}>
                 <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg">阁</div>
                 <span className="font-bold text-lg tracking-tight">知阁创作中心</span>
             </div>
             
             <nav className="flex-1 px-4 space-y-1 mt-4">
                 {MENU.map(item => (
                     <button 
                        key={item.id} 
                        onClick={() => setActiveTab(item.id)} 
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all group ${activeTab === item.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                     >
                         <item.icon size={18} /> {item.label}
                     </button>
                 ))}
             </nav>
             
             <div className="p-4 border-t border-slate-800">
                 <button onClick={() => router.push('/')} className="w-full flex items-center gap-2 text-slate-400 hover:text-white text-xs font-bold px-2 py-2">
                     <LogOut size={14}/> 退出登录
                 </button>
             </div>
         </aside>

         {/* 主内容区 */}
         <main className="flex-1 ml-0 md:ml-64 min-h-screen flex flex-col relative">
            {/* 顶栏 */}
            <header className="h-16 bg-white/90 backdrop-blur border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-10">
               <div className="flex items-center gap-2 text-slate-400 text-sm font-bold">
                   <span className="text-slate-800">{MENU.find(i=>i.id===activeTab)?.label}</span>
               </div>
               
               <div className="flex items-center gap-6">
                  {/* 消息中心闭环 */}
                  <div className="relative">
                      <button onClick={() => setShowNotiPanel(!showNotiPanel)} className="relative p-2 text-slate-500 hover:bg-slate-50 rounded-full transition-colors">
                          <Bell size={20}/>
                          {unreadCount > 0 && (
                              <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold h-4 min-w-[16px] px-1 rounded-full flex items-center justify-center border-2 border-white">
                                  {unreadCount > 99 ? '99+' : unreadCount}
                              </span>
                          )}
                      </button>
                      
                      {showNotiPanel && (
                          <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 animate-fade-in overflow-hidden z-50">
                              <div className="p-3 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                                  <span className="text-xs font-bold text-slate-700">消息通知 ({unreadCount})</span>
                                  <button onClick={markAllRead} className="text-[10px] text-indigo-600 font-bold hover:underline">全部已读</button>
                              </div>
                              <div className="max-h-80 overflow-y-auto">
                                  {notifications.length === 0 ? (
                                      <div className="p-8 text-center text-xs text-slate-400">暂无消息</div>
                                  ) : notifications.map(n => (
                                      <div key={n.id} className={`p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors relative group ${n.read ? 'opacity-60' : 'bg-white'}`}>
                                          <div className="flex gap-3">
                                              <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${n.read ? 'bg-slate-200' : 'bg-red-500'}`}></div>
                                              <div className="flex-1">
                                                  <h4 className="text-xs font-bold text-slate-800 mb-0.5">{n.title}</h4>
                                                  <p className="text-[10px] text-slate-500 leading-relaxed">{n.content}</p>
                                                  <p className="text-[10px] text-slate-300 mt-1">{n.date}</p>
                                              </div>
                                          </div>
                                          <button onClick={() => deleteNotification(n.id)} className="absolute top-2 right-2 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><X size={12}/></button>
                                      </div>
                                  ))}
                              </div>
                          </div>
                      )}
                  </div>

                  <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden">
                      <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
                  </div>
               </div>
            </header>
            
            {/* 内容渲染区 */}
            <div className="p-6 md:p-8 flex-1 overflow-y-auto custom-scrollbar">
                {activeTab === 'overview' && <OverviewTab stats={stats} />}
                {activeTab === 'files' && <ResourcesTab resources={resources} setResources={setResources} onUpload={() => setIsUploadOpen(true)} />}
                {activeTab === 'profile' && <ProfileTab user={{ username: 'Admin', job: '全栈开发者', phone: '138****8888', bio: '热爱技术，分享生活。', avatar: '' }} />}
                {activeTab === 'analytics' && <AnalyticsTab />}
                {/* 这里的 Wallet 和 Settings 可以按需复用之前的代码，逻辑同上 */}
                {activeTab === 'wallet' && <div className="text-center text-slate-400 py-20">钱包模块逻辑同上版本，此处省略以节省篇幅</div>}
                {activeTab === 'settings' && <div className="text-center text-slate-400 py-20">设置模块逻辑同上版本，此处省略以节省篇幅</div>}
            </div>
         </main>
         
         {/* 全局上传弹窗 */}
         <UploadModal 
            isOpen={isUploadOpen} 
            onClose={() => setIsUploadOpen(false)} 
            onSuccess={(newItem) => setResources([newItem, ...resources])} 
         />
      </div>
   );
}