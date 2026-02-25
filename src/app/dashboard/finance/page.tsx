"use client";

import React, { useState, useEffect } from "react";
import { 
  Wallet, TrendingUp, ArrowUpRight, History, Filter, 
  Download, Plus, Loader2, CheckCircle2, AlertCircle, Coins, 
  Banknote, Search, LayoutList, LayoutGrid, FileText, ChevronLeft, 
  ChevronRight, X, AlertTriangle, Eye, CreditCard, Edit3, User, 
  ScanLine, Lock, ArrowDownLeft
} from "lucide-react";
import { toast } from "sonner";

// --- 静态配置 ---
const EXCHANGE_RATE = 10; 
const PAGE_SIZE = 6;

// --- 类型定义 ---
type TransactionType = 'TOPUP' | 'INCOME' | 'EXPENSE' | 'WITHDRAW';
interface Transaction {
  id: string;
  title: string;
  resourceName?: string;
  resourceType?: string; 
  resourceSize?: string; 
  resourceAuthor?: string; 
  resourceCover?: string; 
  type: TransactionType;
  amount: number; 
  moneyEquivalent: number;
  date: string;
  status: 'SUCCESS' | 'PENDING' | 'FAILED';
  method?: string; 
  account?: string; 
}

// 🔥 模拟后端数据库
const MOCK_DATABASE = {
  balance: 12450,
  revenue: 1245.00,
  frozen: 5000.00,
  monthIncome: 5600,
  monthExpense: 2300,
  user: { nickname: "Admin User", avatar: "https://api.dicebear.com/9.x/adventurer/svg?seed=Felix" },
  bindings: { alipay: "138****8888", wechat: "wxid_888888" }, 
  list: [
    { 
      id: "T-20240320-01", title: "资源售出收益", 
      resourceName: "2026年React全栈架构指南", resourceType: "PDF", resourceSize: "12MB", resourceAuthor: "TechLeader", resourceCover: "https://api.dicebear.com/9.x/shapes/svg?seed=React", 
      type: "INCOME", amount: 50, moneyEquivalent: 5.0, date: "2024-03-20 14:30", status: "SUCCESS",
      method: "系统结算", account: "余额账户"
    },
    { 
      id: "T-20240319-05", title: "账户充值", 
      type: "TOPUP", amount: 1000, moneyEquivalent: 100.0, date: "2024-03-19 09:12", status: "SUCCESS", 
      method: "微信", account: "wxid_888888" 
    },
    { 
      id: "T-20240318-22", title: "购买资源消费", 
      resourceName: "知阁品牌VI设计规范", resourceType: "ZIP", resourceSize: "150MB", resourceAuthor: "DesignPro", resourceCover: "https://api.dicebear.com/9.x/shapes/svg?seed=Design", 
      type: "EXPENSE", amount: -120, moneyEquivalent: -12.0, date: "2024-03-18 22:45", status: "SUCCESS",
      method: "余额支付", account: "当前账户"
    },
    { 
      id: "T-20240315-03", title: "收益提现申请", 
      type: "WITHDRAW", amount: -5000, moneyEquivalent: -500.0, date: "2024-03-15 10:00", status: "PENDING", 
      method: "支付宝", account: "138****8888" 
    },
  ] as Transaction[]
};

const getCurrentTime = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
};

export default function FinancePage() {
  const [loadingData, setLoadingData] = useState(true); 
  const [balance, setBalance] = useState(0); 
  const [revenue, setRevenue] = useState(0); 
  const [frozen, setFrozen] = useState(0); 
  const [monthExpense, setMonthExpense] = useState(0); 
  const [monthIncome, setMonthIncome] = useState(0); 
  
  const [currentUser, setCurrentUser] = useState<any>({ nickname: "加载中...", avatar: "" });
  const [bindings, setBindings] = useState({ alipay: "", wechat: "" }); 
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [viewMode, setViewMode] = useState<'LIST' | 'CARD'>('LIST');
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<'ALL' | TransactionType>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [goPage, setGoPage] = useState("");

  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [isEditAccountOpen, setIsEditAccountOpen] = useState(false); 
  const [previewResource, setPreviewResource] = useState<Transaction | null>(null);

  useEffect(() => { fetchRealData(); }, []);

  const fetchRealData = async () => {
    setLoadingData(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 600));
      setBalance(MOCK_DATABASE.balance);
      setRevenue(MOCK_DATABASE.revenue);
      setFrozen(MOCK_DATABASE.frozen);
      setMonthIncome(MOCK_DATABASE.monthIncome);
      setMonthExpense(MOCK_DATABASE.monthExpense);
      setCurrentUser(MOCK_DATABASE.user);
      setBindings(MOCK_DATABASE.bindings);
      setTransactions([...MOCK_DATABASE.list]); 
    } catch (error) {
      toast.error("数据加载失败");
    } finally {
      setLoadingData(false);
    }
  };

  const refreshData = () => {
    fetchRealData(); 
    window.dispatchEvent(new Event('balance_updated')); 
  };

  const filteredData = transactions.filter(t => {
    const matchSearch = t.title.includes(searchQuery) || t.id.includes(searchQuery) || (t.resourceName && t.resourceName.includes(searchQuery));
    const matchType = filterType === 'ALL' || t.type === filterType;
    return matchSearch && matchType;
  });
  const totalRecords = filteredData.length;
  const totalPages = Math.ceil(totalRecords / pageSize);
  const currentData = filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize);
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

  // --- 弹窗组件 ---
  
  const EditAccountModal = () => {
      const [ali, setAli] = useState(bindings.alipay);
      const [wx, setWx] = useState(bindings.wechat);
      const [loading, setLoading] = useState(false);
      
      const handleSave = async () => {
          setLoading(true);
          await new Promise(r => setTimeout(r, 1000));
          MOCK_DATABASE.bindings = { alipay: ali, wechat: wx };
          setLoading(false);
          setIsEditAccountOpen(false);
          toast.success("账号已更新");
          refreshData();
      };
      
      return (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-[2rem] w-full max-w-sm p-6 shadow-2xl animate-zoom-in relative flex flex-col max-h-[85vh]">
                <div className="flex justify-between items-center mb-6 shrink-0"><h3 className="text-lg font-black text-slate-800">修改提现账号</h3><button onClick={() => setIsEditAccountOpen(false)} className="p-1 hover:bg-slate-100 rounded-full"><X size={20}/></button></div>
                <div className="space-y-4 overflow-y-auto custom-scrollbar flex-1">
                    <div className="space-y-1"><label className="text-xs font-bold text-slate-500">支付宝账号</label><input value={ali} onChange={e=>setAli(e.target.value)} className="w-full p-3 bg-slate-50 rounded-xl text-sm font-bold border border-slate-200 focus:border-indigo-500 outline-none"/></div>
                    <div className="space-y-1"><label className="text-xs font-bold text-slate-500">微信账号</label><input value={wx} onChange={e=>setWx(e.target.value)} className="w-full p-3 bg-slate-50 rounded-xl text-sm font-bold border border-slate-200 focus:border-indigo-500 outline-none"/></div>
                </div>
                <div className="mt-6 shrink-0">
                    <button onClick={handleSave} disabled={loading} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">{loading ? <Loader2 className="animate-spin" size={16}/> : <CheckCircle2 size={16}/>} 保存修改</button>
                </div>
            </div>
        </div>
      );
  };

  const TopUpModal = () => {
    const [amount, setAmount] = useState(50);
    const [loading, setLoading] = useState(false);
    const [payMethod, setPayMethod] = useState<'wechat' | 'alipay'>('wechat');
    
    const handlePay = async () => {
        setLoading(true);
        await new Promise(r => setTimeout(r, 1500));
        const addPoints = amount * EXCHANGE_RATE;
        MOCK_DATABASE.balance += addPoints;
        MOCK_DATABASE.list.unshift({ id: `T-${Date.now()}`, title: "账户充值", type: "TOPUP", amount: addPoints, moneyEquivalent: amount, date: getCurrentTime(), status: "SUCCESS", method: payMethod === 'wechat' ? "微信支付" : "支付宝", account: payMethod === 'wechat' ? bindings.wechat || "未绑定" : bindings.alipay || "未绑定" });
        setLoading(false);
        setIsTopUpOpen(false);
        toast.success(`充值成功！获得 ${addPoints} 积分`);
        refreshData(); 
    };
    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl relative flex flex-col max-h-[85vh] overflow-hidden animate-zoom-in">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white shrink-0"><h3 className="text-xl font-black text-slate-800 flex items-center gap-2"><div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center"><Plus size={18}/></div>积分充值</h3><button onClick={() => setIsTopUpOpen(false)} className="p-2 hover:bg-slate-100 rounded-full"><X size={20}/></button></div>
                <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100 mb-5"><div className="flex items-center gap-3"><img src={currentUser.avatar} className="w-10 h-10 rounded-full border-2 border-white shadow-sm"/><div><p className="text-[10px] text-slate-400 font-bold uppercase">当前账户</p><p className="text-sm font-bold text-slate-800">{currentUser.nickname}</p></div></div></div>
                    <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 mb-5 flex gap-3 items-start"><Coins className="text-emerald-600 shrink-0 mt-0.5" size={16}/><p className="text-xs text-emerald-800 font-medium"><span className="font-bold">1 元 = {EXCHANGE_RATE} 积分</span><br/>虚拟商品充值后不支持退款。</p></div>
                    <div className="grid grid-cols-3 gap-3 mb-6">{[10, 30, 50, 100, 200, 500].map(val => (<button key={val} onClick={() => setAmount(val)} className={`py-3 rounded-xl border-2 transition-all flex flex-col items-center justify-center ${amount === val ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm' : 'border-slate-100 hover:border-emerald-200 text-slate-600'}`}><span className="text-lg font-black">¥{val}</span><span className="text-[10px] opacity-60 font-bold">{val * EXCHANGE_RATE} 积分</span></button>))}</div>
                    <div className="space-y-3"><label className="text-xs font-bold text-slate-500">支付方式</label><div className="grid grid-cols-2 gap-3"><button onClick={() => setPayMethod('wechat')} className={`p-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${payMethod === 'wechat' ? 'border-emerald-500 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500' : 'border-slate-100 hover:bg-slate-50'}`}><img src="/icons/微信支付.png" alt="微信" className="w-5 h-5"/> 微信</button><button onClick={() => setPayMethod('alipay')} className={`p-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${payMethod === 'alipay' ? 'border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-500' : 'border-slate-100 hover:bg-slate-50'}`}><img src="/icons/支付宝.png" alt="支付宝" className="w-5 h-5"/> 支付宝</button></div></div>
                </div>
                <div className="p-6 border-t border-slate-100 bg-slate-50/50 mt-auto sticky bottom-0 shrink-0"><div className="flex justify-between items-center mb-4"><span className="text-sm font-bold text-slate-500">实付金额</span><span className="text-3xl font-black text-slate-900">¥ {amount}.00</span></div><button onClick={handlePay} disabled={loading} className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl font-bold shadow-lg shadow-emerald-200 transition-all active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2">{loading ? <Loader2 className="animate-spin" size={18}/> : <CheckCircle2 size={18}/>}{loading ? "处理中..." : `立即支付 ¥${amount}`}</button></div>
            </div>
        </div>
    );
  };

  const WithdrawModal = () => {
    const [pts, setPts] = useState("");
    const [loading, setLoading] = useState(false);
    
    if (!bindings.alipay && !bindings.wechat) {
        return (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
                <div className="bg-white rounded-[2rem] w-full max-w-sm p-8 text-center shadow-2xl border-t-4 border-orange-500 animate-zoom-in">
                    <div className="w-20 h-20 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-5"><AlertTriangle size={36}/></div>
                    <h3 className="text-xl font-black text-slate-800 mb-2">未绑定提现账号</h3>
                    <p className="text-sm text-slate-500 mb-8 leading-relaxed">为了您的资金安全，提现前请先绑定<br/>支付宝或微信账号。</p>
                    <div className="flex gap-3"><button onClick={() => setIsWithdrawOpen(false)} className="flex-1 py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors">取消</button><button onClick={() => setIsEditAccountOpen(true)} className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-orange-200 transition-all">去绑定 <ArrowUpRight size={16}/></button></div>
                </div>
            </div>
        );
    }
    const val = Number(pts);
    const rmb = val / EXCHANGE_RATE;
    const percentage = balance > 0 ? (val / balance) * 100 : 0;
    const isValid = val >= 1000 && val <= balance;
    
    const handleWithdraw = async () => { 
        if (!pts) return toast.error("请输入提现积分");
        if (val < 1000) return toast.error("提现积分不能小于 1,000 积分");
        if (val > balance) return toast.error("⚠️ 账户余额不足");
        setLoading(true);
        await new Promise(r => setTimeout(r, 1500));
        MOCK_DATABASE.balance -= val;
        MOCK_DATABASE.frozen += rmb; 
        MOCK_DATABASE.list.unshift({ id: `T-${Date.now()}`, title: "收益提现申请", type: "WITHDRAW", amount: -val, moneyEquivalent: -rmb, date: getCurrentTime(), status: "PENDING", method: bindings.alipay ? "支付宝" : "微信", account: bindings.alipay || bindings.wechat });
        setLoading(false);
        setIsWithdrawOpen(false);
        toast.success(`申请已提交，扣除 ${val} 积分`);
        refreshData(); 
    };
    
    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl relative flex flex-col max-h-[85vh] overflow-hidden animate-zoom-in">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white rounded-t-[2rem] shrink-0"><h3 className="text-xl font-black text-slate-800 flex items-center gap-2 text-orange-600"><ArrowUpRight size={24}/> 收益提现</h3><button onClick={() => setIsWithdrawOpen(false)} className="p-2 hover:bg-slate-100 rounded-full"><X size={20}/></button></div>
                <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                    <div className="flex items-center justify-between p-4 bg-orange-50/50 border border-orange-100 rounded-2xl mb-6"><div className="flex items-center gap-3"><img src={bindings.alipay ? "/icons/支付宝.png" : "/icons/微信.png"} alt={bindings.alipay ? "支付宝" : "微信"} className="w-10 h-10 rounded-xl border-2 border-white shadow-sm"/><div className="flex flex-col"><span className="text-[10px] font-bold text-orange-400 uppercase">到账账户 ({bindings.alipay ? "支付宝" : "微信"})</span><span className="text-sm font-bold text-slate-800 tracking-wide">{bindings.alipay || bindings.wechat}</span></div></div><button onClick={() => setIsEditAccountOpen(true)} className="px-3 py-1.5 bg-white border border-orange-400 text-orange-500 rounded-lg text-xs font-bold hover:bg-orange-50 transition-colors flex items-center gap-1"><Edit3 size={12}/> 修改</button></div>
                    <div className="space-y-3"><div className="flex justify-between text-xs font-bold"><span className="text-slate-500">提现积分</span><span className="text-orange-500">可提: {balance}</span></div><div className="relative group"><input type="number" value={pts} onChange={e => setPts(e.target.value)} placeholder="最低 1000" className="w-full pl-4 pr-20 py-4 bg-slate-50 border border-slate-200 rounded-xl text-2xl font-black outline-none focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all placeholder:text-slate-300"/><div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2"><span className="text-xs font-bold text-slate-400">积分</span><button onClick={() => setPts(balance.toString())} className="text-xs font-bold text-orange-600 hover:text-orange-700 bg-orange-100 px-2 py-1 rounded transition-colors">全部</button></div></div><div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden"><div className={`h-full transition-all duration-500 ${isValid ? 'bg-orange-500' : 'bg-red-400'}`} style={{ width: `${percentage}%` }}></div></div><div className="flex justify-between items-center text-xs"><span className="text-slate-400">预计到账 (10:1)</span><span className="text-xl font-black text-orange-600">¥ {rmb.toFixed(2)}</span></div></div>
                    <div className="bg-slate-50 p-4 rounded-xl text-xs text-slate-500 space-y-2 border border-slate-100 mt-6"><p className="flex items-center gap-2"><CheckCircle2 size={12} className="text-emerald-500"/> 最低提现额度：<span className="font-bold">1000 积分 (¥100)</span></p><p className="flex items-center gap-2"><History size={12} className="text-orange-500"/> 预计到账时间：<span className="font-bold">T+1 工作日</span></p><p className="flex items-center gap-2"><AlertCircle size={12} className="text-slate-400"/> 提现将扣除 1% 平台手续费</p></div>
                </div>
                <div className="p-6 border-t border-slate-100 bg-white rounded-b-[2rem] shrink-0"><button onClick={handleWithdraw} disabled={!isValid || loading} className="w-full py-3.5 bg-gradient-to-r from-orange-400 to-red-500 hover:from-orange-500 hover:to-red-600 text-white rounded-xl font-bold shadow-lg shadow-orange-200 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">{loading ? <Loader2 className="animate-spin" size={18}/> : <ArrowUpRight size={18}/>}{loading ? "申请提交中..." : "确认提现"}</button></div>
            </div>
        </div>
    );
  };

  // ✅ 核心样式修复：详情弹窗
  // 使用 flex flex-col 和 flex-1 overflow-y-auto 确保内容滚动，底部按钮固定
  const ResourcePreviewModal = () => {
      if (!previewResource) return null;
      
      const isFinancial = ['TOPUP', 'WITHDRAW'].includes(previewResource.type);
      
      return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-zoom-in" onClick={() => setPreviewResource(null)}>
            <div className="bg-white rounded-[2rem] w-full max-w-sm shadow-2xl relative flex flex-col max-h-[85vh] overflow-hidden" onClick={e => e.stopPropagation()}>
                
                {/* --- 顶部视觉区域 (固定高度，不缩放) --- */}
                <div className="shrink-0">
                    {isFinancial ? (
                        <div className={`h-32 relative flex flex-col items-center justify-center ${previewResource.type === 'TOPUP' ? 'bg-emerald-50' : 'bg-orange-50'}`}>
                            <div className={`p-4 rounded-2xl mb-2 ${previewResource.type === 'TOPUP' ? 'bg-emerald-100 text-emerald-600' : 'bg-orange-100 text-orange-600'}`}>
                                {previewResource.type === 'TOPUP' ? <Banknote size={32}/> : <ArrowUpRight size={32}/>}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono">NO. {previewResource.id}</div>
                        </div>
                    ) : (
                        <div className="h-40 bg-slate-100 relative group overflow-hidden">
                            {previewResource.resourceCover ? (<img src={previewResource.resourceCover} className="w-full h-full object-cover"/>) : (<div className="w-full h-full flex items-center justify-center bg-slate-50"><FileText size={48} className="text-slate-300"/></div>)}
                            <div className="absolute top-4 right-4 bg-black/60 text-white text-[10px] px-2 py-1 rounded-lg backdrop-blur font-bold uppercase">{previewResource.resourceType || 'FILE'}</div>
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                            <div className="absolute bottom-4 left-4 text-white"><p className="text-[10px] opacity-80">交易单号</p><p className="text-xs font-mono font-bold">{previewResource.id}</p></div>
                        </div>
                    )}
                </div>

                {/* --- 内容区域 (可滚动) --- */}
                <div className="p-6 flex-1 overflow-y-auto custom-scrollbar">
                    <h3 className="text-lg font-black text-slate-800 leading-tight mb-6 text-center">{previewResource.title}</h3>
                    
                    <div className="space-y-4">
                        {/* 💰 金额显示 */}
                        <div className="flex flex-col items-center border-b border-slate-100 pb-4 mb-4">
                            <span className={`text-3xl font-black ${previewResource.amount > 0 ? 'text-emerald-600' : 'text-slate-900'}`}>
                                {previewResource.amount > 0 ? '+' : ''}{previewResource.amount} 积分
                            </span>
                            <span className="text-xs text-slate-400 mt-1 font-bold">≈ ¥ {Math.abs(previewResource.moneyEquivalent).toFixed(2)}</span>
                        </div>

                        {/* 📊 财务类字段 */}
                        {isFinancial && (
                            <>
                                <div className="flex justify-between text-xs items-center">
                                    <span className="text-slate-400 font-bold">交易渠道</span>
                                    <div className="flex items-center gap-2">
                                        {previewResource.method?.includes('微信') ? (
                                            <img src="/icons/微信支付.png" alt="微信" className="w-4 h-4"/>
                                        ) : previewResource.method?.includes('支付宝') ? (
                                            <img src="/icons/支付宝.png" alt="支付宝" className="w-4 h-4"/>
                                        ) : <CreditCard size={14} className="text-slate-400"/>}
                                        <span className="font-bold text-slate-700">{previewResource.method || '系统结算'}</span>
                                    </div>
                                </div>
                                <div className="flex justify-between text-xs items-center border-t border-dashed border-slate-100 pt-3">
                                    <span className="text-slate-400 font-bold">关联账号</span>
                                    <span className="font-bold text-slate-700 font-mono">{previewResource.account || 'System'}</span>
                                </div>
                            </>
                        )}

                        {/* 📦 资源类字段 */}
                        {!isFinancial && (
                            <>
                                <div className="flex justify-between text-xs items-center">
                                    <span className="text-slate-400 font-bold">资源名称</span>
                                    <span className="font-bold text-slate-700 truncate max-w-[150px]">{previewResource.resourceName}</span>
                                </div>
                                <div className="flex justify-between text-xs items-center border-t border-dashed border-slate-100 pt-3">
                                    <span className="text-slate-400 font-bold">资源作者</span>
                                    <span className="font-bold text-slate-700">{previewResource.resourceAuthor || 'Unknown'}</span>
                                </div>
                                <div className="flex justify-between text-xs items-center border-t border-dashed border-slate-100 pt-3">
                                    <span className="text-slate-400 font-bold">文件大小</span>
                                    <span className="font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">{previewResource.resourceSize || '未知'}</span>
                                </div>
                                <div className="flex justify-between text-xs items-center border-t border-dashed border-slate-100 pt-3">
                                    <span className="text-slate-400 font-bold">支付方式</span>
                                    <span className="font-bold text-slate-700">{previewResource.method}</span>
                                </div>
                            </>
                        )}

                        {/* 🕒 通用字段 */}
                        <div className="flex justify-between text-xs items-center border-t border-dashed border-slate-100 pt-3">
                            <span className="text-slate-400 font-bold">交易时间</span>
                            <span className="font-bold text-slate-700 font-mono">{previewResource.date}</span>
                        </div>
                        
                        <div className="flex justify-between text-xs items-center border-t border-dashed border-slate-100 pt-3">
                            <span className="text-slate-400 font-bold">当前状态</span>
                            <span className={`font-bold ${previewResource.status === 'SUCCESS' ? 'text-emerald-500' : 'text-orange-500'}`}>
                                {previewResource.status === 'SUCCESS' ? '交易成功' : '处理中'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* --- 底部按钮 (固定) --- */}
                <div className="p-6 pt-0 shrink-0 flex gap-3 bg-white">
                    <button onClick={() => setPreviewResource(null)} className="flex-1 py-3 border border-slate-200 text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors">关闭</button>
                    {!isFinancial && (
                        <button className="flex-1 py-3 bg-indigo-600 text-white text-xs font-bold rounded-xl hover:bg-indigo-700 shadow-md flex items-center justify-center gap-2 transition-all active:scale-95">
                            <Download size={16}/> 重新下载
                        </button>
                    )}
                </div>
            </div>
        </div>
      )
  };

  if (loadingData) return <div className="h-[600px] flex flex-col items-center justify-center text-slate-400"><Loader2 size={40} className="animate-spin text-emerald-500 mb-4"/><p className="font-bold text-sm">正在同步财务数据...</p></div>;

  return (
    <div className="space-y-6 animate-fade-in-up pb-20">
      
      {/* 1. 顶部核心区 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-auto lg:h-[280px]">
          <div className="lg:col-span-5 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-[2rem] p-8 text-white shadow-xl shadow-emerald-100 relative overflow-hidden flex flex-col justify-between h-full">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl -mr-10 -mt-10"></div>
              <div>
                  <div className="flex justify-between items-start mb-6"><div className="flex items-center gap-2 bg-white/20 backdrop-blur px-3 py-1 rounded-lg text-xs font-bold border border-white/10"><Wallet size={14}/> 积分账户</div><div className="text-[10px] opacity-80 font-mono bg-black/10 px-2 py-1 rounded">10 积分 ≈ 1.00 CNY</div></div>
                  <h2 className="text-5xl font-black tracking-tight mb-1">{balance.toLocaleString()}</h2>
                  <p className="text-emerald-100 text-sm font-medium">当前可用积分</p>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-auto">
                  <button onClick={() => setIsTopUpOpen(true)} className="py-3 bg-white text-emerald-600 rounded-xl font-bold shadow-lg hover:bg-emerald-50 transition-all flex items-center justify-center gap-2 active:scale-95"><Plus size={18}/> 充值</button>
                  <button onClick={() => setIsWithdrawOpen(true)} className="py-3 bg-emerald-800/30 text-white border border-white/20 rounded-xl font-bold hover:bg-emerald-800/50 backdrop-blur transition-all flex items-center justify-center gap-2 active:scale-95"><ArrowUpRight size={18}/> 提现</button>
              </div>
          </div>

          <div className="lg:col-span-7 flex flex-col h-full gap-4">
              <div className="flex-1 bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6 flex items-center">
                  <div className="flex-1 pr-6 border-r border-slate-100">
                      <div className="flex items-center gap-2 text-slate-400 text-xs font-bold mb-2"><TrendingUp size={16} className="text-indigo-500"/> 累计营收</div>
                      <div className="text-3xl font-black text-slate-800">¥ {revenue.toLocaleString()}</div>
                      <div className="text-[10px] text-slate-400 mt-1 font-medium">折合 {revenue * 10} 积分</div>
                      <div className="mt-4 pt-4 border-t border-slate-50">
                          <div className="flex justify-between text-[10px] font-bold mb-1.5"><span className="text-slate-400">本月</span><div className="flex gap-2"><span className="text-emerald-600">+{monthIncome}</span><span className="text-orange-500">-{monthExpense}</span></div></div>
                          <div className="flex h-1.5 w-full rounded-full overflow-hidden bg-slate-100"><div className="bg-emerald-500 h-full" style={{width: `${(monthIncome / (monthIncome + monthExpense)) * 100}%`}}></div><div className="bg-orange-400 h-full" style={{width: `${(monthExpense / (monthIncome + monthExpense)) * 100}%`}}></div></div>
                      </div>
                  </div>
                  <div className="flex-1 pl-6">
                      <div className="flex items-center gap-2 text-slate-400 text-xs font-bold mb-2"><Lock size={16} className="text-orange-500"/> 冻结/待结算</div>
                      <div className="text-3xl font-black text-slate-800">¥ {frozen.toLocaleString()}</div>
                      <div className="text-[10px] text-orange-400 mt-1 font-bold bg-orange-50 inline-block px-2 py-0.5 rounded">预计 T+1 到账</div>
                      <div className="mt-4 pt-4 border-t border-slate-50">
                          <div className="flex justify-between text-[10px] font-bold mb-1.5 text-slate-400"><span>结算进度</span><span>60%</span></div>
                          <div className="flex h-1.5 w-full rounded-full overflow-hidden bg-slate-100"><div className="bg-indigo-500 w-[60%]"></div></div>
                      </div>
                  </div>
              </div>
          </div>
      </div>

      {/* 2. 数据列表 */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden min-h-[400px] flex flex-col">
          <div className="px-6 py-4 border-b border-slate-50 flex flex-col md:flex-row justify-between items-center gap-4 bg-white/80 backdrop-blur sticky top-0 z-10">
              <div className="flex p-1 bg-slate-50 rounded-xl overflow-x-auto no-scrollbar w-full md:w-auto [&::-webkit-scrollbar]:hidden">
                  {['ALL', 'INCOME', 'EXPENSE', 'TOPUP', 'WITHDRAW'].map(type => (
                      <button key={type} onClick={() => { setFilterType(type as any); setCurrentPage(1); }} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${filterType === type ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>{type === 'ALL' ? '全部' : type === 'INCOME' ? '收入' : type === 'EXPENSE' ? '支出' : type === 'TOPUP' ? '充值' : '提现'}</button>
                  ))}
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                  <div className="relative group flex-1 md:w-64"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14}/><input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="搜索交易单号、资源..." className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-100 focus:bg-white focus:border-indigo-100 rounded-xl text-xs font-bold outline-none transition-all"/></div>
                  <div className="flex bg-slate-50 p-1 rounded-xl shrink-0"><button onClick={() => setViewMode('LIST')} className={`p-2 rounded-lg transition-all ${viewMode === 'LIST' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}><LayoutList size={16}/></button><button onClick={() => setViewMode('CARD')} className={`p-2 rounded-lg transition-all ${viewMode === 'CARD' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}><LayoutGrid size={16}/></button></div>
              </div>
          </div>

          <div className="flex-1">
              {currentData.length > 0 ? (
                  viewMode === 'LIST' ? (
                      <div className="overflow-x-auto">
                          <table className="w-full text-left">
                              <thead className="bg-slate-50/50 border-b border-slate-100 text-slate-400 text-[10px] uppercase tracking-wider">
                                  <tr><th className="px-6 py-4 font-bold">交易内容</th><th className="px-6 py-4 font-bold">类型</th><th className="px-6 py-4 font-bold">积分变动</th><th className="px-6 py-4 font-bold">状态</th><th className="px-6 py-4 font-bold text-right">操作</th></tr>
                              </thead>
                              <tbody className="divide-y divide-slate-50">
                                  {currentData.map(t => (
                                      <tr key={t.id} className="group hover:bg-slate-50/50 transition-colors">
                                          <td className="px-6 py-4">
                                              <div className="flex flex-col"><span className="text-sm font-bold text-slate-800">{t.title}</span><div className="flex items-center gap-2 mt-1"><span className="text-[10px] text-slate-400 font-mono bg-slate-100 px-1 rounded">{t.id}</span><span className="text-[10px] text-slate-400">{t.date}</span></div>{['TOPUP', 'WITHDRAW'].includes(t.type) && t.method && (<div className="flex items-center gap-1 mt-1 text-[10px] text-slate-500 font-medium"><CreditCard size={10}/> {t.method} - {t.account}</div>)}</div>
                                          </td>
                                          <td className="px-6 py-4"><span className={`text-[10px] font-bold px-2 py-1 rounded-lg border ${t.type === 'INCOME' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : t.type === 'TOPUP' ? 'bg-blue-50 text-blue-600 border-blue-100' : t.type === 'WITHDRAW' ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-slate-50 text-slate-600 border-slate-100'}`}>{t.type === 'INCOME' ? '资源收益' : t.type === 'TOPUP' ? '账户充值' : t.type === 'WITHDRAW' ? '收益提现' : '购买消费'}</span></td>
                                          <td className="px-6 py-4"><div className={`text-sm font-black ${t.amount > 0 ? 'text-emerald-600' : 'text-slate-900'}`}>{t.amount > 0 ? '+' : ''}{t.amount} 积分</div><div className="text-[10px] text-slate-400 mt-0.5">≈ ¥ {Math.abs(t.moneyEquivalent).toFixed(2)}</div></td>
                                          <td className="px-6 py-4">{t.status === 'SUCCESS' && <span className="flex items-center gap-1 text-xs font-bold text-emerald-500"><CheckCircle2 size={14}/> 成功</span>}{t.status === 'PENDING' && <span className="flex items-center gap-1 text-xs font-bold text-orange-500"><History size={14}/> 处理中</span>}</td>
                                          <td className="px-6 py-4 text-right"><button onClick={() => setPreviewResource(t)} className="text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors px-3 py-1.5 rounded-lg border border-transparent hover:border-slate-200">详情</button></td>
                                      </tr>
                                  ))}
                              </tbody>
                          </table>
                      </div>
                  ) : (
                      <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {currentData.map(t => (
                              <div key={t.id} className="p-5 rounded-2xl border border-slate-100 hover:shadow-lg transition-all bg-white group">
                                  <div className="flex justify-between items-start mb-4"><div className={`p-2 rounded-xl ${t.amount > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-600'}`}>{t.type === 'TOPUP' ? <Banknote size={18}/> : t.type === 'WITHDRAW' ? <ArrowUpRight size={18}/> : <Coins size={18}/>}</div><div className="text-right"><span className={`text-base font-black block ${t.amount > 0 ? 'text-emerald-600' : 'text-slate-800'}`}>{t.amount > 0 ? '+' : ''}{t.amount} 积分</span><span className="text-[10px] text-slate-400">≈ ¥ {Math.abs(t.moneyEquivalent).toFixed(2)}</span></div></div>
                                  <h4 className="font-bold text-slate-800 text-sm mb-1">{t.title}</h4>
                                  <p className="text-[10px] text-slate-400 font-mono mb-4">{t.date}</p>
                                  {['TOPUP', 'WITHDRAW'].includes(t.type) && t.method && <p className="text-[10px] text-slate-400 mb-2 flex items-center gap-1"><CreditCard size={10}/> {t.method} - {t.account}</p>}
                                  <div className="mt-4 pt-3 border-t border-slate-50 flex justify-between items-center"><span className="text-[10px] text-slate-400 truncate w-24">{t.id}</span><button onClick={() => setPreviewResource(t)} className="text-xs font-bold text-indigo-600 hover:underline">查看详情</button></div>
                              </div>
                          ))}
                      </div>
                  )
              ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-slate-400 py-20"><History size={48} className="opacity-20 mb-4"/><p className="font-bold">暂无相关记录</p></div>
              )}
          </div>

          {/* Footer */}
          {filteredData.length > 0 && (
              <div className="p-4 border-t border-slate-100 flex flex-wrap justify-between items-center bg-slate-50/50 mt-auto gap-3">
                  <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
                    <span>共 {totalRecords} 条</span>
                    <select 
                      value={pageSize} 
                      onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                      className="px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-indigo-500 text-sm font-bold"
                    >
                      <option value={6}>6条/页</option>
                      <option value={12}>12条/页</option>
                      <option value={24}>24条/页</option>
                      <option value={48}>48条/页</option>
                    </select>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="w-10 h-10 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-300 disabled:opacity-50 transition-all"><ChevronLeft size={16}/></button>
                    
                    {pageNumbers.map((p) => (
                      <button 
                        key={p} 
                        onClick={() => setCurrentPage(p)} 
                        className={`w-10 h-10 flex items-center justify-center rounded-lg border font-bold transition-all ${
                          currentPage === p 
                            ? 'bg-indigo-600 text-white border-indigo-600' 
                            : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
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
                            ? 'bg-indigo-600 text-white border-indigo-600' 
                            : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
                        }`}
                      >
                        {totalPages}
                      </button>
                    )}
                    
                    <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="w-10 h-10 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-300 disabled:opacity-50 transition-all"><ChevronRight size={16}/></button>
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
                      className="w-16 h-10 rounded-lg border border-slate-200 text-center text-sm font-bold outline-none focus:border-indigo-500"
                      placeholder="页码"
                    />
                    <span>页</span>
                  </div>
              </div>
          )}
      </div>

      {/* 弹窗挂载 */}
      {isTopUpOpen && <TopUpModal />}
      {isWithdrawOpen && <WithdrawModal />}
      {isEditAccountOpen && <EditAccountModal />}
      {previewResource && <ResourcePreviewModal />}

    </div>
  );
}