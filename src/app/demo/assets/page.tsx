"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link"; 
import { 
  Library, Heart, Clock, Download, Search, Filter, 
  FileText, PlayCircle, FolderArchive, Image as ImageIcon, 
  MoreHorizontal, Eye, Trash2, Edit3, Calendar, Coins,
  X, CheckCircle2, Zap, Loader2, LayoutGrid, LayoutList, 
  ChevronLeft, ChevronRight, User, Star, ShoppingBag, Share2,
  ArrowLeft, Box 
} from "lucide-react";
import { getMyAssets, downloadResource, removeFavorite } from "@/actions/assets";
import { toast } from "sonner";

// 🌍 配色配置
const TYPE_CONFIG: any = {
  DOC:   { label: '文档', color: 'bg-blue-100 text-blue-700 border-blue-200', icon: FileText },
  MEDIA: { label: '影音', color: 'bg-rose-100 text-rose-700 border-rose-200', icon: PlayCircle },
  ZIP:   { label: '资料包', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: FolderArchive },
  IMAGE: { label: '图片', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: ImageIcon },
  FILE:  { label: '其他', color: 'bg-indigo-100 text-indigo-700 border-indigo-200', icon: FileText }
};

const TABS = [
  { id: "purchased", label: "已购资源", icon: Library, theme: "blue", actionLabel: "购买于" },
  { id: "favorite", label: "我的收藏", icon: Heart, theme: "rose", actionLabel: "收藏于" },
  { id: "download", label: "下载记录", icon: Clock, theme: "amber", actionLabel: "下载于" },
];

export default function MyAssetsPage() {
  const [activeTab, setActiveTab] = useState("purchased");
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // 数据状态
  const [data, setData] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [totalCost, setTotalCost] = useState(0); 
  const [loading, setLoading] = useState(true);
  
  // 🔍 筛选状态
  const [searchQuery, setSearchQuery] = useState("");
  // 新增：防抖搜索词
  const [debouncedQuery, setDebouncedQuery] = useState(""); 
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState({
      type: "ALL", date: "ALL", startDate: "", endDate: "", price: "ALL", minPoint: "", maxPoint: ""
  });
  
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(9);
  const [goPage, setGoPage] = useState("");

  const [previewItem, setPreviewItem] = useState<any>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // ⚡️ 优化：防抖逻辑 (停止输入 500ms 后再触发请求)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // ⚡️ 核心数据请求 (合并依赖，避免重复请求)
  useEffect(() => { 
    fetchData(); 
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, filters, currentPage, debouncedQuery]); 

  // 获取当前 Tab 的时间动作文案 (购买于/收藏于...)
  const currentActionLabel = TABS.find(t => t.id === activeTab)?.actionLabel || "时间";

  const handleSearchEnter = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { 
        // 立即触发搜索，忽略防抖
        setDebouncedQuery(searchQuery);
        setCurrentPage(1); 
    }
  };

  async function fetchData() {
    setLoading(true);
    const min = filters.minPoint ? parseInt(filters.minPoint) : null;
    const max = filters.maxPoint ? parseInt(filters.maxPoint) : null;

    try {
        const res = await getMyAssets(
            activeTab as any, 
            debouncedQuery, // 使用防抖后的关键词
            filters.type, 
            filters.date, 
            filters.startDate, 
            filters.endDate, 
            filters.price, 
            min, 
            max, 
            currentPage, 
            pageSize
        );
        
        if (res.success) {
          setData(res.data || []);
          setTotal(res.total || 0);
          if (activeTab === 'purchased' && res.totalCost !== undefined) setTotalCost(res.totalCost);
        }
    } catch (error) {
        toast.error("获取数据失败，请稍后重试");
    } finally {
        setLoading(false);
    }
  }

  // 价格筛选变更处理 (清理逻辑)
  const handlePriceFilterChange = (val: string) => {
      setFilters(prev => ({
          ...prev,
          price: val,
          // 如果选了免费，清空区间；否则保留或允许输入
          minPoint: val === 'free' ? "" : prev.minPoint,
          maxPoint: val === 'free' ? "" : prev.maxPoint
      }));
  };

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

  const toggleMenu = (e: React.MouseEvent, id: string) => {
      e.preventDefault();
      e.stopPropagation();
      setActiveMenuId(prev => (prev === id ? null : id));
  };

  const handleDelete = async (id: string) => {
      if (activeTab === 'favorite') {
          const res = await removeFavorite(id);
          if (res.success) {
              toast.success("已取消收藏");
              fetchData(); 
          } else {
              toast.error("操作失败");
          }
      } else {
          toast.warning("为了保障您的权益，已购和下载记录不可删除");
      }
      setActiveMenuId(null);
  };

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
  // 生成页码数组
  const generatePageNumbers = () => {
    const pages = [];
    const showPages = 5; // 最多显示5个页码
    let start = Math.max(1, currentPage - Math.floor(showPages / 2));
    let end = Math.min(totalPages, start + showPages - 1);
    if (end - start < showPages - 1) {
      start = Math.max(1, end - showPages + 1);
    }
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };
  const pageNumbers = generatePageNumbers();

  const getTabColor = (tabId: string, isActive: boolean) => {
      if (!isActive) return 'bg-white text-slate-500 hover:bg-slate-50';
      if (tabId === 'purchased') return 'bg-blue-600 text-white shadow-lg shadow-blue-200';
      if (tabId === 'favorite') return 'bg-rose-500 text-white shadow-lg shadow-rose-200';
      return 'bg-amber-500 text-white shadow-lg shadow-amber-200';
  };

  // 🔥 统一组件1：标签 (类型 + 价格)
  const ResourceTags = ({ config, isFree }: { config: any, isFree: boolean }) => (
    <div className="flex items-center gap-2 shrink-0">
       <div className={`px-2 py-1 rounded-lg text-[10px] font-black tracking-wide flex items-center gap-1 border ${config.color} bg-opacity-20 border-opacity-40`}>
           <config.icon size={10} strokeWidth={3}/> {config.label}
       </div>
       <div className={`px-2 py-1 rounded-lg text-[10px] font-bold ${isFree ? 'text-emerald-700 bg-emerald-100' : 'text-orange-700 bg-orange-100'}`}>
           {isFree ? '免费' : '付费'}
       </div>
    </div>
  );

  // 🔥 统一组件2：元数据 (动态时间 + 下载/收藏)
  const ResourceStats = ({ date, downloads, favorites }: { date: string, downloads: number, favorites: number }) => (
    <>
        {/* 动态显示时间标签：购买于/收藏于... */}
        <span className="flex items-center gap-1.5 min-w-fit">
            <Clock size={12} className="text-slate-400"/> 
            <span className="text-slate-500">{currentActionLabel}: {date}</span>
        </span>
        <div className="w-px h-3 bg-slate-200 hidden sm:block"></div>
        <span className="flex items-center gap-1"><Download size={12}/> {downloads || 0}</span>
        <span className="flex items-center gap-1"><Star size={12}/> {favorites || 0}</span>
    </>
  );

  // 🔥 新增组件：用户头像+昵称 (统一显示逻辑)
  const UserBadge = ({ author }: { author: any }) => (
    <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-full bg-white border border-slate-100 overflow-hidden flex items-center justify-center text-[10px] shrink-0">
            {author?.profile?.avatar ? (
                <img src={author.profile.avatar} alt="avatar" className="w-full h-full object-cover"/>
            ) : (
                <User size={12} className="text-slate-400"/>
            )}
        </div>
        <span className="font-bold truncate max-w-[80px] text-slate-600">
            {author?.profile?.nickname || '知阁用户'}
        </span>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F2F4F7] relative font-sans text-slate-800">
      
      {/* 独立顶栏 */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200 px-6 h-16 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-bold text-sm bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-all">
                  <ArrowLeft size={16}/> 返回首页
              </Link>
              <div className="h-4 w-[1px] bg-slate-300 mx-2 hidden md:block"></div>
              <h1 className="text-lg font-black text-slate-800 flex items-center gap-2">
                  <Box size={20} className="text-indigo-600"/>
                  资产管理中心
              </h1>
          </div>
          <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 text-xs font-bold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                  <CheckCircle2 size={14} className="text-emerald-500"/>
                  <span className="text-slate-600">资源库已同步</span>
              </div>
          </div>
      </header>

      {/* 核心内容区 */}
      <div className="max-w-7xl mx-auto p-6 relative z-10">
        
        {/* 顶部统计区 */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 animate-fade-in-down">
           <div>
              <div className="flex flex-wrap items-center gap-3 mt-1">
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

        {/* 2. 筛选面板 (已修复：价格区间显示逻辑) */}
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
                            <button key={p.val} onClick={() => handlePriceFilterChange(p.val)} className={`flex-1 py-2 rounded-xl text-xs font-bold border-2 transition-all ${filters.price === p.val ? 'bg-orange-100 text-orange-700 border-orange-200' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}>
                                {p.label}
                            </button>
                        ))}
                    </div>
                    {/* 🔥 修复：只要不是“免费”，就显示区间输入框 (支持“全部”和“付费”) */}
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
                            const isMenuOpen = activeMenuId === item.id;
                            
                            const displayPrice = activeTab === 'purchased' ? item.cost : res.price;
                            const isFree = displayPrice === 0 || displayPrice === null;
                            const itemDate = new Date(item.createdAt).toLocaleDateString('zh-CN', { timeZone: 'Asia/Shanghai' });

                            const zIndexClass = isMenuOpen ? "z-[100] relative" : "z-0 relative";

                            // ===============================================
                            // 📄 List View (列表模式) - 标签和数据已补全
                            // ===============================================
                            if (viewMode === 'list') {
                                return (
                                    <div key={item.id} className={`group bg-white rounded-2xl p-4 border border-slate-100 shadow-sm hover:shadow-lg transition-all flex items-center gap-5 ${zIndexClass}`}>
                                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 ${config.color} bg-opacity-20`}>
                                            <config.icon size={28}/>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            {/* 第一行：标题 + 标签 */}
                                            <div className="flex items-center gap-3 mb-2">
                                                <h4 className="font-bold text-slate-800 text-lg truncate max-w-[50%]">
                                                    {res.title}
                                                </h4>
                                                <ResourceTags config={config} isFree={isFree} />
                                            </div>

                                            {/* 第二行：用户 + 动态时间 + 统计数据 */}
                                            <div className="flex items-center gap-4 text-xs text-slate-400 font-medium">
                                                {/* 🔥 使用统一的 UserBadge */}
                                                <UserBadge author={res.author} />
                                                <ResourceStats date={itemDate} downloads={res.downloads} favorites={res._count?.favorites} />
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

                            // ===============================================
                            // 🖼️ Grid View (网格模式) - 时间逻辑已修复
                            // ===============================================
                            return (
                                <div key={item.id} className={`group bg-white rounded-[2rem] border-2 border-white p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-2xl hover:border-orange-100 hover:-translate-y-1 transition-all duration-300 relative flex flex-col ${zIndexClass}`}>
                                    {/* 顶部标签栏 */}
                                    <div className="flex justify-between items-start mb-4 relative z-10">
                                        <ResourceTags config={config} isFree={isFree} />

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
                                            {/* 用户信息 + 动态时间 */}
                                            <div className="flex justify-between items-center text-xs text-slate-500 bg-slate-50/80 p-2.5 rounded-xl border border-slate-100">
                                                {/* 🔥 使用统一的 UserBadge */}
                                                <UserBadge author={res.author} />
                                                
                                                {/* 动态显示时间 (购买/下载/收藏) */}
                                                <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                                                    {currentActionLabel}: {itemDate}
                                                </span>
                                            </div>
                                            
                                            {/* 统计数据 */}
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
                
                {/* 分页器 */}
                {totalPages > 1 && (
                    <div className="mt-12 flex flex-wrap justify-center items-center gap-4 pb-10">
                        <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
                          <span>共 {total} 条</span>
                          <select 
                            value={pageSize} 
                            onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                            className="px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-orange-500 text-sm font-bold"
                          >
                            <option value={9}>9条/页</option>
                            <option value={18}>18条/页</option>
                            <option value={36}>36条/页</option>
                            <option value={72}>72条/页</option>
                          </select>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="w-10 h-10 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-orange-600 hover:border-orange-300 disabled:opacity-50 transition-all"><ChevronLeft size={16}/></button>
                          
                          {pageNumbers.map((p) => (
                            <button 
                              key={p} 
                              onClick={() => setCurrentPage(p)} 
                              className={`w-10 h-10 flex items-center justify-center rounded-lg border font-bold transition-all ${
                                currentPage === p 
                                  ? 'bg-orange-500 text-white border-orange-500' 
                                  : 'bg-white text-slate-600 border-slate-200 hover:border-orange-300 hover:text-orange-600'
                              }`}
                            >
                              {p}
                            </button>
                          ))}
                          
                          {totalPages > 6 && currentPage < totalPages - 2 && (
                            <span className="w-10 h-10 flex items-center justify-center text-slate-500 font-bold">...</span>
                          )}
                          
                          {totalPages > 6 && currentPage < totalPages - 1 && (
                            <button 
                              onClick={() => setCurrentPage(totalPages)} 
                              className={`w-10 h-10 flex items-center justify-center rounded-lg border font-bold transition-all ${
                                currentPage === totalPages 
                                  ? 'bg-orange-500 text-white border-orange-500' 
                                  : 'bg-white text-slate-600 border-slate-200 hover:border-orange-300 hover:text-orange-600'
                              }`}
                            >
                              {totalPages}
                            </button>
                          )}
                          
                          <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="w-10 h-10 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-orange-600 hover:border-orange-300 disabled:opacity-50 transition-all"><ChevronRight size={16}/></button>
                        </div>
                        
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                          <span>前往</span>
                          <input 
                            type="number" 
                            min={1} 
                            max={totalPages}
                            value={goPage}
                            onChange={(e) => setGoPage(e.target.value)}
                            onKeyDown={(e: any) => {
                              if (e.key === 'Enter') {
                                const p = parseInt(e.target.value);
                                if (p >= 1 && p <= totalPages) {
                                  setCurrentPage(p);
                                  setGoPage("");
                                }
                              }
                            }}
                            className="w-16 h-10 rounded-lg border border-slate-200 text-center text-sm font-bold outline-none focus:border-orange-500"
                            placeholder="页码"
                          />
                          <span>页</span>
                        </div>
                    </div>
                )}
            </>
        )}
      </div>

      {/* 预览模态框 (包含修复后的右侧滚动) */}
      {previewItem && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 backdrop-blur-md bg-slate-900/40 animate-fade-in">
            <div className="bg-white w-full max-w-6xl h-[90vh] rounded-[2.5rem] shadow-2xl flex overflow-hidden animate-scale-in relative border border-white/50">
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

                <div className="w-80 bg-white border-l border-slate-100 flex flex-col p-8 shadow-[-10px_0_30px_-10px_rgba(0,0,0,0.02)] relative z-20 overflow-y-auto">
                    <h3 className="font-black text-slate-800 text-xl mb-8 flex items-center gap-2 flex-shrink-0"><Zap size={20} className="text-orange-500 fill-orange-500"/> 资源详情</h3>
                    
                    <div className="space-y-6 flex-1">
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
                                <div className="font-black text-xl text-orange-500">{previewItem.price > 0 ? `${previewItem.price} 积分` : '免费'}</div>
                            </div>
                        </div>

                        <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-full bg-white border border-slate-200 overflow-hidden shrink-0">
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

                    <div className="space-y-3 mt-6 flex-shrink-0">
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