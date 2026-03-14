"use client";

import React, { useState } from "react";
import {
  FileText,
  CheckCircle2,
  XCircle,
  Eye,
  Search,
  Clock,
  AlertTriangle,
  X,
  Download,
  History,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  User,
  Calendar,
  MessageSquare,
  FileX,
  AlertCircle,
  Ban,
  RefreshCw,
  Filter,
  MoreHorizontal,
  Send,
  ArrowDownCircle,
  ArrowUpCircle,
  CircleDot,
  Timer,
  CheckCircle,
  XCircle as XCircleIcon,
  FileQuestion,
  Crown,
  TrendingUp,
  BarChart3,
} from "lucide-react";

// ================= 数据类型 =================
interface TakedownRequest {
  id: string;
  contentId: string;
  contentType: "file" | "post" | "comment";
  contentTitle: string;
  contentPreview: string;
  requester: {
    id: string;
    name: string;
    avatar: string;
    isVip: boolean;
  };
  reason: string;
  reasonCategory:
    | "copyright"
    | "violation"
    | "inappropriate"
    | "spam"
    | "other";
  urgency: "high" | "medium" | "low";
  status: "pending" | "approved" | "rejected" | "processing";
  submitTime: string;
  processTime?: string;
  admin?: string;
  rejectReason?: string;
  timeline: {
    time: string;
    action: string;
    actor: string;
    note?: string;
  }[];
  relatedReports: number;
  contentAuthor: {
    id: string;
    name: string;
    avatar: string;
  };
}

// ================= 模拟数据 =================
const takedownRequests: TakedownRequest[] = [
  {
    id: "TK-20260306-001",
    contentId: "RES-8856",
    contentType: "file",
    contentTitle: "盗版软件破解工具包",
    contentPreview: "包含多种破解工具...",
    requester: { id: "10042", name: "架构老炮", avatar: "A", isVip: true },
    reason: "该资源涉嫌侵犯知识产权，包含盗版软件破解工具",
    reasonCategory: "copyright",
    urgency: "high",
    status: "pending",
    submitTime: "2026-03-06 15:30:00",
    timeline: [
      {
        time: "2026-03-06 15:30:00",
        action: "提交下架申请",
        actor: "架构老炮",
      },
    ],
    relatedReports: 5,
    contentAuthor: { id: "20001", name: "资源搬运工", avatar: "R" },
  },
  {
    id: "TK-20260306-002",
    contentId: "POST-12345",
    contentType: "post",
    contentTitle: "关于某公司内部机密泄露",
    contentPreview: "曝光某公司内部薪资体系...",
    requester: { id: "10102", name: "内容-王建国", avatar: "W", isVip: false },
    reason: "帖子内容涉及企业商业机密，可能引发法律纠纷",
    reasonCategory: "violation",
    urgency: "high",
    status: "pending",
    submitTime: "2026-03-06 14:20:00",
    timeline: [
      {
        time: "2026-03-06 14:20:00",
        action: "提交下架申请",
        actor: "内容-王建国",
      },
      {
        time: "2026-03-06 14:25:00",
        action: "系统标记高风险",
        actor: "系统",
        note: "内容敏感度评分: 85",
      },
    ],
    relatedReports: 3,
    contentAuthor: { id: "20002", name: "匿名用户", avatar: "匿" },
  },
  {
    id: "TK-20260306-003",
    contentId: "RES-8860",
    contentType: "file",
    contentTitle: "Python爬虫入门教程",
    contentPreview: "Python网络爬虫教程...",
    requester: { id: "10255", name: "UI设计喵", avatar: "U", isVip: true },
    reason: "教程内容与已有资源高度重复，疑似搬运",
    reasonCategory: "other",
    urgency: "low",
    status: "pending",
    submitTime: "2026-03-06 12:00:00",
    timeline: [
      {
        time: "2026-03-06 12:00:00",
        action: "提交下架申请",
        actor: "UI设计喵",
      },
    ],
    relatedReports: 1,
    contentAuthor: { id: "20003", name: "Python爱好者", avatar: "P" },
  },
  {
    id: "TK-20260305-001",
    contentId: "POST-12200",
    contentType: "post",
    contentTitle: "虚假招聘信息发布",
    contentPreview: "高薪招聘兼职...",
    requester: {
      id: "10321",
      name: "数据分析师小李",
      avatar: "D",
      isVip: false,
    },
    reason: "发布虚假招聘信息，涉嫌诈骗",
    reasonCategory: "spam",
    urgency: "high",
    status: "approved",
    submitTime: "2026-03-05 16:00:00",
    processTime: "2026-03-05 16:30:00",
    admin: "超级管理员",
    timeline: [
      {
        time: "2026-03-05 16:00:00",
        action: "提交下架申请",
        actor: "数据分析师小李",
      },
      { time: "2026-03-05 16:15:00", action: "系统审核中", actor: "系统" },
      {
        time: "2026-03-05 16:30:00",
        action: "批准下架",
        actor: "超级管理员",
        note: "内容已下架，账号已警告",
      },
    ],
    relatedReports: 8,
    contentAuthor: { id: "20004", name: "招聘中介", avatar: "招" },
  },
];

export default function TakedownReviewPage() {
  const [requests, setRequests] = useState(takedownRequests);
  const [activeTab, setActiveTab] = useState("pending");
  const [selectedRequest, setSelectedRequest] =
    useState<TakedownRequest | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [toast, setToast] = useState({ show: false, msg: "", type: "success" });

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3000);
  };

  const handleApprove = (request: TakedownRequest) => {
    const now = new Date().toLocaleString();
    const updatedRequest = {
      ...request,
      status: "approved" as const,
      processTime: now,
      admin: "超级管理员",
      timeline: [
        ...request.timeline,
        {
          time: now,
          action: "批准下架",
          actor: "超级管理员",
          note: "内容已下架",
        },
      ],
    };
    setRequests(
      requests.map((r) => (r.id === request.id ? updatedRequest : r)),
    );
    showToast(`已批准下架: ${request.contentTitle}`);
    setShowDetailModal(false);
  };

  const handleReject = () => {
    if (!selectedRequest || !rejectReason.trim()) {
      showToast("请填写拒绝原因", "error");
      return;
    }
    const now = new Date().toLocaleString();
    const updatedRequest = {
      ...selectedRequest,
      status: "rejected" as const,
      processTime: now,
      admin: "超级管理员",
      rejectReason,
      timeline: [
        ...selectedRequest.timeline,
        {
          time: now,
          action: "驳回申请",
          actor: "超级管理员",
          note: rejectReason,
        },
      ],
    };
    setRequests(
      requests.map((r) => (r.id === selectedRequest.id ? updatedRequest : r)),
    );
    showToast(`已驳回申请: ${selectedRequest.contentTitle}`);
    setShowRejectModal(false);
    setShowDetailModal(false);
    setRejectReason("");
  };

  const filteredRequests = requests.filter((r) => {
    const matchTab = activeTab === "all" || r.status === activeTab;
    const matchSearch =
      r.contentTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.requester.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchTab && matchSearch;
  });

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case "copyright":
        return { color: "bg-purple-100 text-purple-600", label: "版权侵权" };
      case "violation":
        return { color: "bg-red-100 text-red-600", label: "违规内容" };
      case "inappropriate":
        return { color: "bg-amber-100 text-amber-600", label: "不当内容" };
      case "spam":
        return { color: "bg-orange-100 text-orange-600", label: "垃圾信息" };
      default:
        return { color: "bg-slate-100 text-slate-600", label: "其他原因" };
    }
  };

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case "high":
        return { color: "bg-red-500", label: "紧急" };
      case "medium":
        return { color: "bg-amber-500", label: "一般" };
      default:
        return { color: "bg-slate-400", label: "低" };
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Timer size={14} className="text-amber-500" />;
      case "approved":
        return <CheckCircle size={14} className="text-emerald-500" />;
      case "rejected":
        return <XCircleIcon size={14} className="text-red-500" />;
      default:
        return <CircleDot size={14} className="text-slate-400" />;
    }
  };

  const pendingCount = requests.filter((r) => r.status === "pending").length;
  const approvedCount = requests.filter((r) => r.status === "approved").length;
  const highUrgencyCount = requests.filter(
    (r) => r.urgency === "high" && r.status === "pending",
  ).length;

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] p-6">
      {/* Toast */}
      {toast.show && (
        <div
          className={`fixed right-4 top-4 z-50 flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium shadow-lg ${
            toast.type === "success"
              ? "bg-emerald-500 text-white"
              : "bg-red-500 text-white"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={16} />
          ) : (
            <AlertTriangle size={16} />
          )}
          {toast.msg}
        </div>
      )}

      {/* 页面头部 */}
      <div className="mb-6">
        <h1 className="mb-2 text-xl font-bold text-slate-800">下架审核</h1>
        <p className="text-sm text-slate-500">审核内容下架申请，处理违规内容</p>
      </div>

      {/* 统计卡片 */}
      <div className="mb-6 grid grid-cols-4 gap-4">
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs text-slate-500">待审核</span>
            <Timer size={16} className="text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-800">
            {pendingCount}
          </div>
        </div>
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs text-slate-500">已批准</span>
            <CheckCircle2 size={16} className="text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-800">
            {approvedCount}
          </div>
        </div>
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs text-slate-500">紧急处理</span>
            <AlertCircle size={16} className="text-red-500" />
          </div>
          <div className="text-2xl font-bold text-red-600">
            {highUrgencyCount}
          </div>
        </div>
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs text-slate-500">本周处理</span>
            <TrendingUp size={16} className="text-indigo-500" />
          </div>
          <div className="text-2xl font-bold text-slate-800">23</div>
        </div>
      </div>

      {/* Tab 和搜索 */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex rounded-lg bg-white p-1 shadow-sm">
          {[
            { key: "pending", label: "待审核", count: pendingCount },
            { key: "approved", label: "已批准", count: approvedCount },
            {
              key: "rejected",
              label: "已驳回",
              count: requests.filter((r) => r.status === "rejected").length,
            },
            { key: "all", label: "全部", count: requests.length },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-medium transition-colors ${
                activeTab === tab.key
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  activeTab === tab.key
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={14}
            />
            <input
              type="text"
              placeholder="搜索申请..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-64 rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>
      </div>

      {/* 申请列表 - 时间轴布局 */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="divide-y divide-slate-100">
          {filteredRequests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileQuestion size={32} className="mb-2 text-slate-300" />
              <p className="text-sm text-slate-400">暂无相关申请</p>
            </div>
          ) : (
            filteredRequests.map((request) => {
              const categoryBadge = getCategoryBadge(request.reasonCategory);
              const urgencyBadge = getUrgencyBadge(request.urgency);

              return (
                <div
                  key={request.id}
                  className="group cursor-pointer p-4 transition-colors hover:bg-slate-50/50"
                  onClick={() => {
                    setSelectedRequest(request);
                    setShowDetailModal(true);
                  }}
                >
                  <div className="flex gap-4">
                    {/* 时间轴 */}
                    <div className="flex w-20 shrink-0 flex-col items-center">
                      <div className="mb-1">
                        {getStatusIcon(request.status)}
                      </div>
                      <div className="h-full w-px bg-gradient-to-b from-slate-200 to-transparent" />
                      <div className="mt-2 text-center">
                        <div className="text-[10px] font-medium text-slate-600">
                          {request.submitTime.split(" ")[0]}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {request.submitTime.split(" ")[1]}
                        </div>
                      </div>
                    </div>

                    {/* 内容区 */}
                    <div className="flex-1">
                      <div className="mb-2 flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                            {request.id}
                          </span>
                          <span
                            className={`h-2 w-2 rounded-full ${urgencyBadge.color}`}
                            title={urgencyBadge.label}
                          />
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${categoryBadge.color}`}
                          >
                            {categoryBadge.label}
                          </span>
                        </div>
                        <ChevronRight
                          size={16}
                          className="text-slate-300 transition-transform group-hover:translate-x-1 group-hover:text-indigo-500"
                        />
                      </div>

                      <h3 className="mb-1 text-sm font-bold text-slate-800">
                        {request.contentTitle}
                      </h3>
                      <p className="mb-3 line-clamp-1 text-xs text-slate-500">
                        {request.reason}
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <User size={12} />
                            申请人: {request.requester.name}
                            {request.requester.isVip && (
                              <Crown size={10} className="text-amber-500" />
                            )}
                          </span>
                          <span className="flex items-center gap-1">
                            <FileText size={12} />
                            作者: {request.contentAuthor.name}
                          </span>
                          <span className="flex items-center gap-1">
                            <AlertTriangle size={12} />
                            关联举报: {request.relatedReports}
                          </span>
                        </div>

                        {request.status === "pending" && (
                          <div className="flex gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleApprove(request);
                              }}
                              className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                            >
                              批准
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedRequest(request);
                                setShowRejectModal(true);
                              }}
                              className="rounded-lg border border-red-200 bg-white px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                            >
                              驳回
                            </button>
                          </div>
                        )}

                        {request.status !== "pending" && (
                          <div className="text-xs text-slate-400">
                            {request.admin} · {request.processTime}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 详情弹窗 */}
      {showDetailModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
            {/* 头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 text-red-600">
                  <FileX size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">下架申请详情</h3>
                  <p className="text-xs text-slate-500">{selectedRequest.id}</p>
                </div>
              </div>
              <button
                onClick={() => setShowDetailModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            {/* 内容 */}
            <div className="flex-1 overflow-y-auto p-4">
              {/* 内容信息 */}
              <div className="mb-6">
                <h4 className="mb-3 text-xs font-bold text-slate-700">
                  内容信息
                </h4>
                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-800">
                      {selectedRequest.contentTitle}
                    </span>
                    <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] text-slate-600">
                      {selectedRequest.contentType === "file"
                        ? "文件"
                        : selectedRequest.contentType === "post"
                          ? "帖子"
                          : "评论"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {selectedRequest.contentPreview}
                  </p>
                  <div className="mt-3 flex items-center gap-4 text-xs text-slate-400">
                    <span>内容ID: {selectedRequest.contentId}</span>
                    <span>作者: {selectedRequest.contentAuthor.name}</span>
                  </div>
                </div>
              </div>

              {/* 下架原因 */}
              <div className="mb-6">
                <h4 className="mb-3 text-xs font-bold text-slate-700">
                  下架原因
                </h4>
                <div className="rounded-xl border border-red-100 bg-red-50/50 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${getCategoryBadge(selectedRequest.reasonCategory).color}`}
                    >
                      {getCategoryBadge(selectedRequest.reasonCategory).label}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium text-white ${getUrgencyBadge(selectedRequest.urgency).color}`}
                    >
                      {getUrgencyBadge(selectedRequest.urgency).label}优先级
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">
                    {selectedRequest.reason}
                  </p>
                  <div className="mt-2 text-xs text-slate-500">
                    关联举报数: {selectedRequest.relatedReports}
                  </div>
                </div>
              </div>

              {/* 处理时间轴 */}
              <div className="mb-6">
                <h4 className="mb-3 text-xs font-bold text-slate-700">
                  处理时间轴
                </h4>
                <div className="space-y-3">
                  {selectedRequest.timeline.map((item, index) => (
                    <div key={index} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div
                          className={`flex h-6 w-6 items-center justify-center rounded-full ${
                            index === selectedRequest.timeline.length - 1
                              ? "bg-indigo-100 text-indigo-600"
                              : "bg-slate-100 text-slate-400"
                          }`}
                        >
                          {index + 1}
                        </div>
                        {index < selectedRequest.timeline.length - 1 && (
                          <div className="h-full w-px bg-slate-200" />
                        )}
                      </div>
                      <div className="flex-1 pb-3">
                        <div className="mb-1 flex items-center justify-between">
                          <span className="text-sm font-medium text-slate-800">
                            {item.action}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {item.time}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500">
                          操作人: {item.actor}
                          {item.note && (
                            <span className="ml-2 text-slate-400">
                              ({item.note})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 申请人信息 */}
              <div>
                <h4 className="mb-3 text-xs font-bold text-slate-700">
                  申请人信息
                </h4>
                <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 text-sm font-bold text-white">
                    {selectedRequest.requester.avatar}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-slate-800">
                        {selectedRequest.requester.name}
                      </span>
                      {selectedRequest.requester.isVip && (
                        <Crown size={12} className="text-amber-500" />
                      )}
                    </div>
                    <div className="text-xs text-slate-500">
                      ID: {selectedRequest.requester.id}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 底部操作 */}
            {selectedRequest.status === "pending" && (
              <div className="flex shrink-0 justify-end gap-2 border-t border-slate-100 p-4">
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    setShowDetailModal(false);
                    setShowRejectModal(true);
                  }}
                  className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  驳回申请
                </button>
                <button
                  onClick={() => handleApprove(selectedRequest)}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                >
                  批准下架
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 拒绝弹窗 */}
      {showRejectModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-bold text-slate-800">驳回原因</h3>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="请输入驳回原因..."
              rows={4}
              className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason("");
                }}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleReject}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                确认驳回
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
