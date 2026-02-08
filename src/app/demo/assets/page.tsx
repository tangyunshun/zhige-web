"use client";

import React, { useEffect, useState } from "react";
import { 
  Library, Heart, Clock, Download, Search, Filter, 
  FileText, PlayCircle, FolderArchive, Image as ImageIcon, 
  MoreHorizontal, Eye, Trash2, Edit3, Calendar, Coins,
  X, CheckCircle2, Zap, Loader2, LayoutGrid, LayoutList, 
  ChevronLeft, ChevronRight, User, Star, ShoppingBag, Share2
} from "lucide-react";
import { getMyAssets, downloadResource, removeFavorite } from "@/actions/assets";
import { toast } from "sonner";

// 🌍 1. 鲜艳配色 (保持不变)
const TYPE_CONFIG: any = {
  DOC:   { label: '文档', color: 'bg-blue-100 text-blue-700 border-blue-200', icon: FileText },
  MEDIA: { label: '影音', color: 'bg-rose-100 text-rose-700 border-rose-200', icon: PlayCircle },
  ZIP:   { label: '资料包', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: FolderArchive },
  IMAGE: { label: '图片', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: ImageIcon },
  FILE:  { label: '其他', color: 'bg-indigo-100 text-indigo-700 border-indigo-200', icon: FileText }
};

const TABS = [
  { id: "purchased", label: "已购资源", icon: Library, theme: "blue" },
  { id: "favorite", label: "我的收藏", icon: Heart, theme: "rose" },
  { id: "download", label: "下载记录", icon: Clock, theme: "amber" },
];

export default function MyAssetsPage() {
  const [activeTab, setActiveTab] = useState("purchased");
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [data, setData] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [totalCost, setTotalCost] = useState(0); 
  const [loading, setLoading] = useState(true);
  
  // 🔍 筛选状态
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState({
      type: "ALL", date: "ALL", startDate: "", endDate: "", price: "ALL", minPoint: "", maxPoint: ""
  });
  
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 9; // 3x3

  const [previewItem, setPreviewItem] = useState<any>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  useEffect(() => { fetchData(); }, [activeTab, filters, currentPage]); 
  useEffect(() => { if (searchQuery === "") fetchData(); }, [searchQuery]);

  const handleSearchEnter = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { setCurrentPage(1); fetchData(); }
  };

  async function fetchData() {
    setLoading(true);
    const min = filters.minPoint ? parseInt(filters.minPoint) : null;
    const max = filters.maxPoint ? parseInt(filters.maxPoint) : null;

    const res = await getMyAssets(
        activeTab as any, searchQuery, filters.type, filters.date, filters.startDate, filters.endDate, filters.price, min, max, currentPage, pageSize
    );
    
    if (res.success) {
      setData(res.data || []);
      setTotal(res.total || 0);
      if (activeTab === 'purchased' && res.totalCost !== undefined) setTotalCost(res.totalCost);
    }
    setLoading(false);
  }

  const handleDownload = async (e: React.MouseEvent, title: string, id: string) => {
      if(e) { e.preventDefault(); e.stopPropagation(); }
      toast.info("正在建立安全连接...");
      const res = await downloadResource(id);
      if (res.success) {
          const element = document.createElement("a");
          const file = new Blob([`知阁资源文件内容: ${title}\n\n(模拟下载)`], {type: 'text/plain'});
          element.href = URL.createObjectURL(file);
          element.download = `${title}.txt`;
          document.body.appendChild(element);
          element.click();
          document.body.removeChild(element);
          toast.success("下载已开始");
      }
  };

  // 🔥 菜单操作逻辑修复
  const toggleMenu = (e: React.MouseEvent, id: string) => {
      e.preventDefault();
      e.stopPropagation();
      setActiveMenuId(prev => (prev === id ? null : id));
  };

  // 🔥 删除功能修复
  const handleDelete = async (id: string) => {
      if (activeTab === 'favorite') {
          const res = await removeFavorite(id);
          if (res.success) {
              toast.success("已取消收藏");
              fetchData(); // 刷新列表
          } else {
              toast.error("操作失败");
          }
      } else {
          // 已购和下载记录通常不建议物理删除，这里给个提示
          toast.warning("为了保障您的权益，已购和下载记录不可删除");
      }
      setActiveMenuId(null);
  };

  // 🔥 备注功能修复 (模拟)
  const handleRemark = () => {
      toast.success("备注已保存 (模拟功能)");
      setActiveMenuId(null);
  };

  useEffect(() => {
      const closeMenu = () => setActiveMenuId(null);
      window.addEventListener('click', closeMenu);
      return () => window.removeEventListener('click', closeMenu);
  }, []);

  const totalPages = Math.ceil(total / pageSize);

  const getTabColor = (tabId: string, isActive: boolean) => {
      if (!isActive) return 'bg-white text-slate-500 hover:bg-slate-50';
      if (tabId === 'purchased') return 'bg-blue-600 text-white shadow-lg shadow-blue-200';
      if (tabId === 'favorite') return 'bg-rose-500 text-white shadow-lg shadow-rose-200';
      return 'bg-amber-500 text-white shadow-lg shadow-amber-200';
  };

  return (
    // ✨ 背景保持淡灰色
    <div className="min-h-screen bg-[#F2F4F7] relative p-6 font-sans text-slate-800">
      
      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* 1. 顶部统计区 */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 animate-fade-in-down">
           <div>
              <h1 className="text-4xl font-black text-slate-800 tracking-tight drop-shadow-sm">我的知识资产</h1>
              <div className="flex flex-wrap items-center gap-3 mt-4">
                  <div className="px-4 py-2 bg-white rounded-xl border border-orange-200 text-sm font-bold text-orange-700 flex items-center gap-2 shadow-sm">
                      <Library size={16}/> 共持有 <span className="text-lg">{total}</span> 个资源
                  </div>
                  {activeTab === 'purchased' && (
                      <div className="px-4 py-2 bg-white rounded-xl border border-indigo-200 text-sm font-bold text-indigo-700 flex items-center gap-2 shadow-sm">
                          <Coins size={16}/> 累计消费 <span className="text-lg">{totalCost}</span> 积分
                      </div>
                  )}
              </div>
           </div>
           
           <div className="flex gap-3">
              <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500 transition-colors" size={18}/>
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={handleSearchEnter}
                    placeholder="输入资源名称..." 
                    className="pl-11 pr-4 py-3 bg-white border-2 border-orange-100 rounded-2xl text-sm font-bold outline-none focus:border-orange-400 focus:shadow-lg focus:shadow-orange-100 transition-all w-64"
                  />
                  {searchQuery && (
                      <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-orange-500"><X size={16}/></button>
                  )}
              </div>

              <button onClick={() => setShowFilter(!showFilter)} className={`px-5 py-3 rounded-2xl border-2 font-bold text-sm flex items-center gap-2 transition-all shadow-sm ${showFilter ? 'bg-orange-500 border-orange-500 text-white shadow-orange-200' : 'bg-white border-orange-100 text-orange-600 hover:bg-orange-50'}`}>
                  <Filter size={18}/> 筛选
              </button>
           </div>
        </div>

        {/* 2. 筛选面板 */}
        {showFilter && (
            <div className="mb-8 p-6 bg-white/90 backdrop-blur-xl border-2 border-orange-100 rounded-3xl shadow-xl animate-fade-in grid grid-cols-1 md:grid-cols-3 gap-8 relative z-20">
                <div className="space-y-3">
                    <div className="text-xs font-black text-slate-400 uppercase tracking-wider">资源类型</div>
                    <div className="flex flex-wrap gap-2">
                        {['ALL', 'DOC', 'MEDIA', 'ZIP', 'IMAGE'].map((t) => (
                            <button key={t} onClick={() => setFilters({...filters, type: t})} className={`px-3 py-1.5 rounded-lg text-xs font-bold border-2 transition-all ${filters.type === t ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-500 border-slate-100 hover:border-orange-300 hover:text-orange-600'}`}>
                                {t === 'ALL' ? '全部' : TYPE_CONFIG[t]?.label || t}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="space-y-3">
                    <div className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-1"><Calendar size={12}/> 获取时间</div>
                    <select value={filters.date} onChange={(e) => setFilters({...filters, date: e.target.value})} className="w-full bg-white border-2 border-slate-100 text-slate-700 text-sm rounded-xl p-2.5 outline-none focus:border-orange-400 font-bold cursor-pointer hover:bg-slate-50 transition-colors">
                        <option value="ALL">不限时间</option>
                        <option value="recent_3">最近 3 天</option>
                        <option value="recent_7">最近 7 天</option>
                        <option value="recent_30">最近 30 天</option>
                        <option value="recent_180">最近半年</option>
                        <option value="recent_365">最近一年</option>
                        <option value="custom">自定义时间段...</option>
                    </select>
                    {filters.date === 'custom' && (
                        <div className="flex gap-2 animate-fade-in">
                            <input type="date" value={filters.startDate} onChange={e => setFilters({...filters, startDate: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs"/>
                            <input type="date" value={filters.endDate} onChange={e => setFilters({...filters, endDate: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs"/>
                        </div>
                    )}
                </div>
                <div className="space-y-3">
                    <div className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-1"><Coins size={12}/> 价格区间</div>
                    <div className="flex gap-2">
                        {[{val:'ALL', label:'全部'}, {val:'free', label:'免费'}, {val:'paid', label:'付费'}].map((p) => (
                            <button key={p.val} onClick={() => setFilters({...filters, price: p.val, minPoint: "", maxPoint: ""})} className={`flex-1 py-2 rounded-xl text-xs font-bold border-2 transition-all ${filters.price === p.val ? 'bg-orange-100 text-orange-700 border-orange-200' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}>
                                {p.label}
                            </button>
                        ))}
                    </div>
                    {filters.price !== 'free' && (
                        <div className="flex items-center gap-2 mt-2 animate-fade-in">
                            <input type="number" placeholder="最低分" value={filters.minPoint} onChange={(e) => setFilters({...filters, minPoint: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs font-bold outline-none focus:border-orange-400"/>
                            <span className="text-slate-300">-</span>
                            <input type="number" placeholder="最高分" value={filters.maxPoint} onChange={(e) => setFilters({...filters, maxPoint: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs font-bold outline-none focus:border-orange-400"/>
                        </div>
                    )}
                </div>
            </div>
        )}

        {/* Tab 栏 */}
        <div className="flex gap-3 mb-6">
            {TABS.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm ${getTabColor(tab.id, activeTab === tab.id)}`}>
                    <tab.icon size={16} className="inline mr-2"/> {tab.label}
                </button>
            ))}
            <div className="ml-auto flex items-center bg-white p-1 rounded-xl border border-slate-100 shadow-sm">
                <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg transition-all ${viewMode==='grid' ? 'bg-orange-100 text-orange-600' : 'text-slate-400 hover:text-slate-600'}`}><LayoutGrid size={18}/></button>
                <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg transition-all ${viewMode==='list' ? 'bg-orange-100 text-orange-600' : 'text-slate-400 hover:text-slate-600'}`}><LayoutList size={18}/></button>
            </div>
        </div>

        {/* 内容列表 */}
        {loading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4 text-orange-400">
                <Loader2 className="animate-spin" size={40}/>
                <span className="text-sm font-bold opacity-70">正在获取资源...</span>
            </div>
        ) : (
            <>
                {data.length === 0 ? (
                    <div className="py-32 text-center bg-white/60 rounded-[3rem] border-2 border-dashed border-slate-200">
                        <div className="w-24 h-24 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-6 text-orange-300"><Filter size={40}/></div>
                        <p className="text-slate-600 font-bold text-lg">哎呀，空空如也</p>
                    </div>
                ) : (
                    <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-4"}>
                        {data.map((item, idx) => {
                            const res = item.resource || item;
                            const config = TYPE_CONFIG[res.resourceType] || TYPE_CONFIG.FILE;
                            const TypeIcon = config.icon;
                            const isMenuOpen = activeMenuId === item.id;
                            
                            // 🔥 修复：逻辑判断价格来源
                            // 已购列表看 cost，其他列表看当前 price
                            const displayPrice = activeTab === 'purchased' ? item.cost : res.price;
                            const isFree = displayPrice === 0 || displayPrice === null;

                            const zIndexClass = isMenuOpen ? "z-[100] relative" : "z-0 relative";

                            if (viewMode === 'list') {
                                return (
                                    <div key={item.id} className={`group bg-white rounded-2xl p-4 border border-slate-100 shadow-sm hover:shadow-lg transition-all flex items-center gap-5 ${zIndexClass}`}>
                                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 ${config.color} bg-opacity-20`}>
                                            <TypeIcon size={28}/>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-bold text-slate-800 text-lg truncate flex items-center gap-2">
                                                {res.title}
                                                {/* 🔥 修复：付费标识 */}
                                                {isFree ? 
                                                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-md">免费</span> : 
                                                    <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-[10px] font-bold rounded-md">付费</span>
                                                }
                                            </h4>
                                            <div className="flex items-center gap-6 mt-1.5 text-xs text-slate-400 font-medium">
                                                <span className="flex items-center gap-1.5"><User size={12}/> {res.author?.profile?.nickname || '知阁用户'}</span>
                                                <span className="flex items-center gap-1.5"><Clock size={12}/> {new Date(item.createdAt).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <button onClick={() => setPreviewItem(res)} className="px-5 py-2.5 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-bold hover:bg-indigo-100 transition-colors">预览</button>
                                            <button onClick={(e) => handleDownload(e, res.title, res.id)} className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-rose-500 text-white rounded-xl text-xs font-bold shadow-md hover:scale-105 transition-all">下载</button>
                                            <div className="relative">
                                                <button onClick={(e) => toggleMenu(e, item.id)} className="p-2.5 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-800 transition-colors"><MoreHorizontal size={20}/></button>
                                                {isMenuOpen && (
                                                    <div className="absolute right-0 top-full mt-2 w-44 bg-white rounded-2xl shadow-2xl border border-slate-100 z-[999] overflow-hidden animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                                                        <button onClick={handleRemark} className="w-full text-left px-5 py-3.5 text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-2"><Edit3 size={14}/> 备注</button>
                                                        <div className="h-px bg-slate-50"></div>
                                                        <button onClick={() => handleDelete(item.id)} className="w-full text-left px-5 py-3.5 text-xs font-bold text-red-500 hover:bg-red-50 flex items-center gap-2"><Trash2 size={14}/> 删除记录</button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )
                            }

                            return (
                                <div key={item.id} className={`group bg-white rounded-[2rem] border-2 border-white p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-2xl hover:border-orange-100 hover:-translate-y-1 transition-all duration-300 relative flex flex-col ${zIndexClass}`}>
                                    <div className="flex justify-between items-start mb-4 relative z-10">
                                        <div className={`px-3 py-1.5 rounded-xl text-[10px] font-black tracking-wide flex items-center gap-1.5 border-2 ${config.color} bg-opacity-20 border-opacity-50`}>
                                            <TypeIcon size={12}/> {config.label}
                                        </div>
                                        
                                        {/* 🔥 修复：右上角付费/免费标签 */}
                                        <div className={`absolute left-24 top-0.5 px-2.5 py-1 rounded-lg text-[10px] font-bold ${isFree ? 'text-emerald-600 bg-emerald-50' : 'text-orange-600 bg-orange-50'}`}>
                                            {isFree ? '免费' : '付费'}
                                        </div>

                                        <div className="relative">
                                            <button onClick={(e) => toggleMenu(e, item.id)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-800 transition-colors">
                                                <MoreHorizontal size={20}/>
                                            </button>
                                            
                                            {isMenuOpen && (
                                                <div className="absolute right-0 top-full mt-2 w-40 bg-white rounded-2xl shadow-2xl border border-slate-100 z-[999] overflow-hidden animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                                                    <button onClick={handleRemark} className="w-full text-left px-4 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50 flex gap-2"><Edit3 size={14}/> 备注</button>
                                                    <button onClick={() => handleDelete(item.id)} className="w-full text-left px-4 py-3 text-xs font-bold text-red-500 hover:bg-red-50 flex gap-2"><Trash2 size={14}/> 删除</button>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex-1 mb-5">
                                        <h3 className="font-bold text-slate-800 text-lg leading-snug line-clamp-2 mb-3 h-12" title={res.title}>
                                            {res.title}
                                        </h3>
                                        <div className="space-y-2">
                                            <div className="flex justify-between items-center text-xs text-slate-500 bg-slate-50/80 p-2.5 rounded-xl border border-slate-100">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full bg-white border border-slate-100 overflow-hidden flex items-center justify-center text-[10px]">
                                                        {res.author?.profile?.avatar ? <img src={res.author.profile.avatar} className="w-full h-full object-cover"/> : <User size={12}/>}
                                                    </div>
                                                    <span className="font-bold truncate max-w-[70px]">{res.author?.profile?.nickname || '用户'}</span>
                                                </div>
                                                {/* 🔥 修复：显示 '99 积分' 或 '免费' */}
                                                <span className="font-bold text-orange-500">{isFree ? '免费' : `${displayPrice} 积分`}</span>
                                            </div>
                                            <div className="flex justify-between px-2 text-[10px] text-slate-400 font-bold">
                                                <span className="flex items-center gap-1"><Download size={10}/> {res.downloads || 0} 下载</span>
                                                <span className="flex items-center gap-1"><Star size={10}/> {res._count?.favorites || 0} 收藏</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 mt-auto">
                                        <button onClick={() => setPreviewItem(res)} className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 transition-all">
                                            <Eye size={14}/> 预览
                                        </button>
                                        <button onClick={(e) => handleDownload(e, res.title, res.id)} className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-md hover:shadow-lg transition-all hover:scale-[1.02]">
                                            <Download size={14}/> 下载
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
                
                {/* 3x3 分页器 (明确页码) */}
                {totalPages > 1 && (
                    <div className="mt-12 flex flex-col md:flex-row justify-center items-center gap-4 pb-10">
                        <div className="flex gap-2">
                            <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 transition-all text-slate-600 shadow-sm"><ChevronLeft size={18}/></button>
                            <span className="text-sm font-black text-slate-600 bg-white px-6 py-2.5 rounded-xl border border-slate-200 shadow-sm flex items-center">
                                第 <span className="text-orange-500 text-lg mx-1">{currentPage}</span> / {totalPages} 页
                            </span>
                            <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 transition-all text-slate-600 shadow-sm"><ChevronRight size={18}/></button>
                        </div>
                        
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-400">跳至</span>
                            <input 
                                type="number" 
                                min={1} 
                                max={totalPages}
                                className="w-12 h-10 rounded-xl border border-slate-200 text-center text-sm font-bold outline-none focus:border-orange-400"
                                onKeyDown={(e: any) => {
                                    if (e.key === 'Enter') {
                                        const p = parseInt(e.target.value);
                                        if (p >= 1 && p <= totalPages) setCurrentPage(p);
                                    }
                                }}
                            />
                            <span className="text-xs font-bold text-slate-400">页</span>
                        </div>
                    </div>
                )}
            </>
        )}
      </div>

      {/* 4. 真·预览模态框 */}
      {previewItem && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 backdrop-blur-md bg-slate-900/40 animate-fade-in">
            <div className="bg-white w-full max-w-6xl h-[90vh] rounded-[2.5rem] shadow-2xl flex overflow-hidden animate-scale-in relative border border-white/50">
                
                {/* 左侧：模拟阅读器 */}
                <div className="flex-1 bg-slate-50 flex flex-col relative">
                    <div className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 shadow-sm z-10">
                        <h3 className="font-bold text-slate-700 flex items-center gap-2"><FileText size={18} className="text-indigo-500"/> {previewItem.title}</h3>
                        <button onClick={() => setPreviewItem(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={24} className="text-slate-400 hover:text-slate-800"/></button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-10 flex justify-center">
                        <div className="w-full max-w-3xl bg-white shadow-xl shadow-slate-200/50 min-h-full p-16 relative rounded-xl border border-slate-100">
                            <div className="space-y-8 animate-pulse-fast opacity-50">
                                <div className="h-10 bg-slate-200 w-3/4 rounded mb-10"></div>
                                <div className="space-y-4">
                                    <div className="h-4 bg-slate-100 w-full rounded"></div>
                                    <div className="h-4 bg-slate-100 w-full rounded"></div>
                                    <div className="h-4 bg-slate-100 w-full rounded"></div>
                                    <div className="h-4 bg-slate-100 w-2/3 rounded"></div>
                                </div>
                                <div className="h-64 bg-indigo-50/50 rounded-2xl border-2 border-dashed border-indigo-100 flex flex-col items-center justify-center text-indigo-300">
                                    <Eye size={48}/>
                                    <p className="mt-4 font-bold text-sm">内容加载完成 (模拟)</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 右侧：统计 (高亮纯白) */}
                <div className="w-80 bg-white border-l border-slate-100 flex flex-col p-8 shadow-[-10px_0_30px_-10px_rgba(0,0,0,0.02)] relative z-20">
                    <h3 className="font-black text-slate-800 text-xl mb-8 flex items-center gap-2"><Zap size={20} className="text-orange-500 fill-orange-500"/> 资源详情</h3>
                    
                    <div className="space-y-8 flex-1">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm text-center hover:shadow-md transition-shadow">
                                <div className="text-xs font-bold text-slate-400 mb-1 uppercase">下载量</div>
                                <div className="font-black text-xl text-slate-800">{previewItem.downloads || 0}</div>
                            </div>
                            <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm text-center hover:shadow-md transition-shadow">
                                <div className="text-xs font-bold text-slate-400 mb-1 uppercase">收藏数</div>
                                <div className="font-black text-xl text-slate-800">{previewItem._count?.favorites || 0}</div>
                            </div>
                            <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm text-center hover:shadow-md transition-shadow">
                                <div className="text-xs font-bold text-slate-400 mb-1 uppercase">浏览量</div>
                                <div className="font-black text-xl text-slate-800">{previewItem.views || 0}</div>
                            </div>
                            <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm text-center hover:shadow-md transition-shadow">
                                <div className="text-xs font-bold text-slate-400 mb-1 uppercase">售价</div>
                                {/* 🔥 修复：预览弹窗里显示 XX 积分 */}
                                <div className="font-black text-xl text-orange-500">{previewItem.price > 0 ? `${previewItem.price} 积分` : '免费'}</div>
                            </div>
                        </div>

                        <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-full bg-white border border-slate-200 overflow-hidden">
                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${previewItem.authorId}`} alt="avatar" />
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-slate-800">{previewItem.author?.profile?.nickname || '未知'}</div>
                                    <div className="text-xs text-slate-400 font-bold">资深创作者</div>
                                </div>
                            </div>
                            <button onClick={() => toast.info("跳转作者主页...")} className="w-full py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:text-indigo-600 hover:border-indigo-200 transition-colors">查看主页</button>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <button onClick={() => { navigator.clipboard.writeText("https://zhige.com/res/123"); toast.success("链接已复制") }} className="w-full py-3.5 bg-slate-100 text-slate-600 rounded-2xl text-sm font-bold hover:bg-slate-200 transition-colors flex items-center justify-center gap-2">
                            <Share2 size={16}/> 分享给朋友
                        </button>
                        <button onClick={(e) => handleDownload(e, previewItem.title, previewItem.id)} className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-rose-500 text-white rounded-2xl text-sm font-bold shadow-lg shadow-orange-200 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2">
                            <Download size={18}/> 立即下载资源
                        </button>
                    </div>
                </div>

            </div>
        </div>
      )}

    </div>
  );
}