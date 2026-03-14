"use client";

import React, { useState } from "react";
import {
  Wallet,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Search,
  Filter,
  AlertTriangle,
  AlertCircle,
  FileText,
  User,
  Crown,
  X,
  TrendingUp,
  BarChart3,
  Download,
  ChevronRight,
  History,
  Shield,
  Banknote,
  CreditCard,
  Smartphone,
} from "lucide-react";

interface WithdrawalRequest {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  isVip: boolean;
  amount: number;
  method: "alipay" | "wechat" | "bank";
  accountInfo: string;
  accountName: string;
  status: "pending" | "processing" | "completed" | "rejected";
  riskLevel: "low" | "medium" | "high";
  submitTime: string;
  processTime?: string;
  admin?: string;
  rejectReason?: string;
  balance: number;
  totalEarned: number;
  withdrawalCount: number;
}

const withdrawalRequests: WithdrawalRequest[] = [
  {
    id: "WD-2026001",
    userId: "10042",
    userName: "架构老炮",
    userAvatar: "A",
    isVip: true,
    amount: 2580,
    method: "alipay",
    accountInfo: "138****8888",
    accountName: "张三",
    status: "pending",
    riskLevel: "low",
    submitTime: "2026-03-06 14:30",
    balance: 3200,
    totalEarned: 15800,
    withdrawalCount: 12,
  },
  {
    id: "WD-2026002",
    userId: "10086",
    userName: "数据小王子",
    userAvatar: "S",
    isVip: false,
    amount: 500,
    method: "wechat",
    accountInfo: "wxid_***abc",
    accountName: "李四",
    status: "pending",
    riskLevel: "medium",
    submitTime: "2026-03-06 11:20",
    balance: 580,
    totalEarned: 3200,
    withdrawalCount: 3,
  },
  {
    id: "WD-2026003",
    userId: "10156",
    userName: "刷量小号",
    userAvatar: "S",
    isVip: false,
    amount: 9999,
    method: "bank",
    accountInfo: "6222****8888",
    accountName: "王五",
    status: "processing",
    riskLevel: "high",
    submitTime: "2026-03-06 09:15",
    processTime: "2026-03-06 10:30",
    admin: "财务-李姐",
    balance: 50,
    totalEarned: 12000,
    withdrawalCount: 1,
  },
  {
    id: "WD-2026004",
    userId: "10023",
    userName: "键盘侠",
    userAvatar: "J",
    isVip: false,
    amount: 150,
    method: "alipay",
    accountInfo: "139****6666",
    accountName: "赵六",
    status: "completed",
    riskLevel: "low",
    submitTime: "2026-03-05 16:45",
    processTime: "2026-03-05 18:20",
    admin: "财务-李姐",
    balance: 0,
    totalEarned: 850,
    withdrawalCount: 5,
  },
  {
    id: "WD-2026005",
    userId: "10088",
    userName: "社区观察员",
    userAvatar: "G",
    isVip: true,
    amount: 3200,
    method: "bank",
    accountInfo: "6225****9999",
    accountName: "孙七",
    status: "rejected",
    riskLevel: "high",
    submitTime: "2026-03-05 10:30",
    processTime: "2026-03-05 11:45",
    admin: "财务-李姐",
    rejectReason: "账户异常，请联系客服核实",
    balance: 3200,
    totalEarned: 5600,
    withdrawalCount: 2,
  },
];

const methodIcons = {
  alipay: { icon: CreditCard, label: "支付宝", color: "text-blue-600 bg-blue-100" },
  wechat: { icon: Smartphone, label: "微信", color: "text-emerald-600 bg-emerald-100" },
  bank: { icon: Banknote, label: "银行卡", color: "text-indigo-600 bg-indigo-100" },
};

export default function WithdrawalReviewPage() {
  const [requests, setRequests] = useState<WithdrawalRequest[]>(withdrawalRequests);
  const [activeTab, setActiveTab] = useState("pending");
  const [selectedRequest, setSelectedRequest] = useState<WithdrawalRequest | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState({ show: false, msg: "", type: "success" as "success" | "error" });

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3000);
  };

  const handleApprove = (id: string) => {
    setRequests(requests.map((r) =>
      r.id === id
        ? { ...r, status: "processing", processTime: new Date().toLocaleString(), admin: "财务-李姐" }
        : r
    ));
    showToast("提现申请已通过，正在打款中");
    setShowDetailModal(false);
  };

  const handleReject = () => {
    if (!selectedRequest || !rejectReason.trim()) {
      showToast("请填写拒绝原因", "error");
      return;
    }
    setRequests(requests.map((r) =>
      r.id === selectedRequest.id
        ? { ...r, status: "rejected", processTime: new Date().toLocaleString(), admin: "财务-李姐", rejectReason }
        : r
    ));
    showToast("提现申请已拒绝");
    setShowRejectModal(false);
    setShowDetailModal(false);
    setRejectReason("");
  };

  const filteredRequests = requests.filter((r) => {
    const matchStatus = activeTab === "all" || r.status === activeTab;
    const matchSearch = r.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  const pendingCount = requests.filter((r) => r.status === "pending").length;
  const processingCount = requests.filter((r) => r.status === "processing").length;
  const completedCount = requests.filter((r) => r.status === "completed").length;
  const rejectedCount = requests.filter((r) => r.status === "rejected").length;
  const totalAmount = requests.filter((r) => r.status === "pending").reduce((sum, r) => sum + r.amount, 0);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending": return { label: "待审核", bg: "bg-amber-100", text: "text-amber-600" };
      case "processing": return { label: "处理中", bg: "bg-blue-100", text: "text-blue-600" };
      case "completed": return { label: "已完成", bg: "bg-emerald-100", text: "text-emerald-600" };
      case "rejected": return { label: "已拒绝", bg: "bg-rose-100", text: "text-rose-600" };
      default: return { label: status, bg: "bg-slate-100", text: "text-slate-600" };
    }
  };

  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case "high": return { label: "高风险", bg: "bg-rose-100", text: "text-rose-600", icon: AlertTriangle };
      case "medium": return { label: "中风险", bg: "bg-amber-100", text: "text-amber-600", icon: AlertCircle };
      case "low": return { label: "低风险", bg: "bg-emerald-100", text: "text-emerald-600", icon: CheckCircle2 };
      default: return { label: risk, bg: "bg-slate-100", text: "text-slate-600", icon: Shield };
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#F8FAFC] p-4 pb-24 font-sans text-slate-800 md:p-6 lg:p-8">
      {/* Toast */}
      {toast.show && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 rounded-lg px-4 py-3 shadow-lg ${
          toast.type === "success" ? "bg-emerald-500" : "bg-red-500"
        } text-white`}>
          {toast.type === "success" ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
          <span className="text-sm font-medium">{toast.msg}</span>
        </div>
      )}

      {/* 页面头部 */}
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-xl font-bold text-slate-800">提现审批</h1>
          <p className="mt-1 text-sm text-slate-500">审核用户提现申请，管理资金发放</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <Download size={16} /> 导出记录
          </button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
              <Clock size={20} className="text-amber-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">{pendingCount}</div>
              <div className="text-xs text-slate-500">待审核</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <Wallet size={20} className="text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">¥{totalAmount}</div>
              <div className="text-xs text-slate-500">待发放金额</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
              <TrendingUp size={20} className="text-indigo-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">{processingCount}</div>
              <div className="text-xs text-slate-500">处理中</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
              <CheckCircle2 size={20} className="text-emerald-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">{completedCount}</div>
              <div className="text-xs text-slate-500">已完成</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100">
              <XCircle size={20} className="text-rose-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">{rejectedCount}</div>
              <div className="text-xs text-slate-500">已拒绝</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100">
              <BarChart3 size={20} className="text-violet-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">98.5%</div>
              <div className="text-xs text-slate-500">通过率</div>
            </div>
          </div>
        </div>
      </div>

      {/* 筛选和搜索 */}
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-2">
          <button onClick={() => setActiveTab("pending")} className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${activeTab === "pending" ? "bg-amber-500 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>
            待审核 ({pendingCount})
          </button>
          <button onClick={() => setActiveTab("processing")} className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${activeTab === "processing" ? "bg-blue-500 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>
            处理中 ({processingCount})
          </button>
          <button onClick={() => setActiveTab("completed")} className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${activeTab === "completed" ? "bg-emerald-500 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>
            已完成 ({completedCount})
          </button>
          <button onClick={() => setActiveTab("rejected")} className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${activeTab === "rejected" ? "bg-rose-500 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>
            已拒绝 ({rejectedCount})
          </button>
          <button onClick={() => setActiveTab("all")} className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${activeTab === "all" ? "bg-slate-600 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>
            全部 ({requests.length})
          </button>
        </div>
        <div className="relative w-48">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索用户、订单号..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* 列表 */}
      <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {filteredRequests.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <CheckCircle2 size={32} className="mb-2 text-slate-300" />
            <p className="text-sm text-slate-400">暂无待处理提现申请</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {filteredRequests.map((request) => {
              const statusBadge = getStatusBadge(request.status);
              const riskInfo = getRiskBadge(request.riskLevel);
              const methodInfo = methodIcons[request.method];
              return (
                <div key={request.id} className="group flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-slate-50/60 md:flex-row md:items-center">
                  <div className="flex flex-1 items-start gap-3">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${methodInfo.color}`}>
                      <methodInfo.icon size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-medium text-slate-800">{request.userName}</h3>
                        {request.isVip && <Crown size={12} className="text-amber-500" />}
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${statusBadge.bg} ${statusBadge.text}`}>{statusBadge.label}</span>
                        <span className={`flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-medium ${riskInfo.bg} ${riskInfo.text}`}>
                          <riskInfo.icon size={10} /> {riskInfo.label}
                        </span>
                      </div>
                      <div className="mb-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                        <span>ID: {request.id}</span>
                        <span>·</span>
                        <span>{methodInfo.label}: {request.accountInfo}</span>
                        <span>·</span>
                        <span>姓名: {request.accountName}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                        <span>余额: ¥{request.balance}</span>
                        <span>·</span>
                        <span>累计收益: ¥{request.totalEarned}</span>
                        <span>·</span>
                        <span>提现次数: {request.withdrawalCount}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-lg font-bold text-slate-800">¥{request.amount}</div>
                      <div className="text-[10px] text-slate-400">{request.submitTime}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      {request.status === "pending" && (
                        <>
                          <button onClick={() => { setSelectedRequest(request); setShowRejectModal(true); }} className="rounded-lg border border-rose-200 px-3 py-1.5 text-sm font-medium text-rose-600 hover:bg-rose-50">
                            拒绝
                          </button>
                          <button onClick={() => handleApprove(request.id)} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700">
                            通过
                          </button>
                        </>
                      )}
                      <button onClick={() => { setSelectedRequest(request); setShowDetailModal(true); }} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50">
                        详情
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 详情弹窗 */}
      {showDetailModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="shrink-0 border-b border-slate-100 bg-slate-50 px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                    <Wallet size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-800">提现详情</h3>
                    <p className="text-xs text-slate-500">{selectedRequest.id}</p>
                  </div>
                </div>
                <button onClick={() => setShowDetailModal(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-600">
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <div className="mb-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
                <h4 className="mb-3 text-xs font-medium text-slate-400">用户信息</h4>
                <div className="flex items-center gap-3">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold ${selectedRequest.isVip ? "bg-amber-100 text-amber-600" : "bg-indigo-100 text-indigo-600"}`}>
                    {selectedRequest.userAvatar}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{selectedRequest.userName} {selectedRequest.isVip && <Crown size={12} className="inline text-amber-500" />}</p>
                    <p className="text-xs text-slate-500">用户ID: {selectedRequest.userId}</p>
                  </div>
                </div>
              </div>
              <div className="mb-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <p className="mb-1 text-[10px] text-slate-400">提现金额</p>
                  <p className="text-lg font-bold text-slate-800">¥{selectedRequest.amount}</p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <p className="mb-1 text-[10px] text-slate-400">当前余额</p>
                  <p className="text-lg font-bold text-slate-800">¥{selectedRequest.balance}</p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <p className="mb-1 text-[10px] text-slate-400">提现方式</p>
                  <p className="text-sm font-medium text-slate-800">{methodIcons[selectedRequest.method].label}</p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <p className="mb-1 text-[10px] text-slate-400">账户信息</p>
                  <p className="text-sm font-medium text-slate-800">{selectedRequest.accountInfo}</p>
                </div>
              </div>
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <p className="mb-1 text-[10px] text-slate-400">收款人姓名</p>
                <p className="text-sm font-medium text-slate-800">{selectedRequest.accountName}</p>
              </div>
              {selectedRequest.rejectReason && (
                <div className="mt-4 rounded-lg border border-rose-100 bg-rose-50 p-3">
                  <p className="mb-1 text-[10px] text-rose-400">拒绝原因</p>
                  <p className="text-sm text-rose-800">{selectedRequest.rejectReason}</p>
                </div>
              )}
            </div>
            <div className="shrink-0 border-t border-slate-100 bg-slate-50 px-4 py-3">
              <div className="flex items-center justify-end gap-2">
                <button onClick={() => setShowDetailModal(false)} className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">关闭</button>
                {selectedRequest.status === "pending" && (
                  <>
                    <button onClick={() => setShowRejectModal(true)} className="rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50">拒绝</button>
                    <button onClick={() => handleApprove(selectedRequest.id)} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">通过</button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 拒绝弹窗 */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-bold text-slate-800">拒绝提现申请</h3>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="请输入拒绝原因..."
              className="mb-4 w-full rounded-lg border border-slate-200 p-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              rows={4}
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowRejectModal(false)} className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">取消</button>
              <button onClick={handleReject} className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700">确认拒绝</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
