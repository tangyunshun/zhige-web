"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Eye,
  Search,
  Clock,
  MessageSquare,
  FileText,
  User,
  Shield,
  Gavel,
  X,
  TrendingUp,
  BarChart3,
  Filter,
  Download,
  ChevronRight,
  ThumbsUp,
  ThumbsDown,
  Crown,
  Scale,
  FileWarning,
} from "lucide-react";

interface Report {
  id: string;
  type: "resource" | "post" | "comment" | "user";
  targetId: string;
  targetTitle: string;
  targetAuthor: {
    id: string;
    name: string;
    avatar: string;
    isVip: boolean;
  };
  reporter: {
    id: string;
    name: string;
    avatar: string;
  };
  reason: string;
  reasonCategory:
    | "copyright"
    | "illegal"
    | "fraud"
    | "abuse"
    | "spam"
    | "other";
  description: string;
  evidence: string[];
  status: "pending" | "processing" | "resolved" | "dismissed";
  priority: "high" | "medium" | "low";
  submitTime: string;
  processTime?: string;
  admin?: string;
  result?: string;
  relatedAppealId?: string;
}

interface Appeal {
  id: string;
  reportId: string;
  targetId: string;
  targetTitle: string;
  appellant: {
    id: string;
    name: string;
    avatar: string;
    isVip: boolean;
  };
  appealReason: string;
  evidence: string[];
  status: "pending" | "approved" | "rejected";
  submitTime: string;
  processTime?: string;
  admin?: string;
  result?: string;
  originalReport: {
    reason: string;
    admin: string;
    time: string;
  };
}

const initialReports: Report[] = [
  {
    id: "RPT-2026001",
    type: "resource",
    targetId: "RES-8856",
    targetTitle: "某大厂2026最新内部面试题库",
    targetAuthor: { id: "10042", name: "架构老炮", avatar: "A", isVip: true },
    reporter: { id: "20086", name: "匿名用户", avatar: "匿" },
    reason: "涉嫌泄露公司机密",
    reasonCategory: "copyright",
    description:
      "该资源包含某大厂内部保密的面试题目，涉及商业机密，请平台核实处理。",
    evidence: ["截图1.png", "截图2.png"],
    status: "pending",
    priority: "high",
    submitTime: "2026-03-06 14:32",
  },
  {
    id: "RPT-2026002",
    type: "post",
    targetId: "POST-9921",
    targetTitle: "日赚300+的副业项目分享",
    targetAuthor: { id: "10015", name: "副业达人", avatar: "F", isVip: false },
    reporter: { id: "20102", name: "警惕用户", avatar: "J" },
    reason: "涉嫌诈骗/虚假宣传",
    reasonCategory: "fraud",
    description:
      "该帖子宣传的项目涉嫌传销诈骗，评论区多人反馈被骗，请尽快处理。",
    evidence: ["聊天记录.png", "转账截图.png"],
    status: "processing",
    priority: "high",
    submitTime: "2026-03-06 11:20",
    admin: "超级管理员",
  },
  {
    id: "RPT-2026003",
    type: "resource",
    targetId: "RES-8845",
    targetTitle: "Python数据分析实战教程",
    targetAuthor: {
      id: "10086",
      name: "数据小王子",
      avatar: "S",
      isVip: false,
    },
    reporter: { id: "20056", name: "原创作者", avatar: "Y" },
    reason: "盗版/侵权",
    reasonCategory: "copyright",
    description:
      "该资源是我的原创付费课程，对方未经授权盗版售卖，已保留法律追诉权利。",
    evidence: ["原创证明.pdf", "版权证书.png"],
    status: "resolved",
    priority: "high",
    submitTime: "2026-03-05 16:45",
    processTime: "2026-03-05 18:20",
    admin: "超级管理员",
    result: "已下架资源，扣除违规者信用分",
    relatedAppealId: "APL-2026001",
  },
  {
    id: "RPT-2026004",
    type: "comment",
    targetId: "CMT-88234",
    targetTitle: "评论：这篇文章写得太烂了...",
    targetAuthor: { id: "10023", name: "键盘侠", avatar: "J", isVip: false },
    reporter: { id: "20012", name: "正义使者", avatar: "Z" },
    reason: "恶意攻击/人身攻击",
    reasonCategory: "abuse",
    description: "该用户在评论区进行人身攻击，言语恶劣，影响社区氛围。",
    evidence: ["评论截图.png"],
    status: "dismissed",
    priority: "low",
    submitTime: "2026-03-05 10:15",
    processTime: "2026-03-05 11:30",
    admin: "超级管理员",
    result: "举报不成立，评论内容在合理讨论范围内",
  },
  {
    id: "RPT-2026005",
    type: "user",
    targetId: "USER-10156",
    targetTitle: "用户：刷量小号",
    targetAuthor: { id: "10156", name: "刷量小号", avatar: "S", isVip: false },
    reporter: { id: "20088", name: "社区观察员", avatar: "G" },
    reason: "刷量/刷好评",
    reasonCategory: "spam",
    description: "该用户疑似刷量小号，短时间内大量购买并给予好评，请核实。",
    evidence: ["购买记录.png", "好评记录.png"],
    status: "pending",
    priority: "medium",
    submitTime: "2026-03-06 09:30",
  },
];

const initialAppeals: Appeal[] = [
  {
    id: "APL-2026001",
    reportId: "RPT-2026003",
    targetId: "RES-8845",
    targetTitle: "Python数据分析实战教程",
    appellant: { id: "10086", name: "数据小王子", avatar: "S", isVip: false },
    appealReason:
      "该资源为本人原创整理，举报者恶意举报，我有完整的创作记录和时间戳证明。",
    evidence: ["创作过程截图.png", "原始文件时间戳.png"],
    status: "pending",
    submitTime: "2026-03-05 19:30",
    originalReport: {
      reason: "盗版/侵权",
      admin: "超级管理员",
      time: "2026-03-05 18:20",
    },
  },
  {
    id: "APL-2026002",
    reportId: "RPT-2026006",
    targetId: "RES-8867",
    targetTitle: "Vue3企业级后台模板",
    appellant: { id: "10042", name: "架构老炮", avatar: "A", isVip: true },
    appealReason: "该模板为本人独立开发，不涉及任何侵权，举报内容不实。",
    evidence: ["开发日志.pdf", "Git提交记录.png"],
    status: "approved",
    submitTime: "2026-03-04 15:20",
    processTime: "2026-03-04 17:45",
    admin: "超级管理员",
    result: "申诉成功，资源已恢复上架",
    originalReport: {
      reason: "涉嫌抄袭",
      admin: "超级管理员",
      time: "2026-03-04 14:30",
    },
  },
];

const reasonCategories = [
  {
    id: "copyright",
    label: "版权侵权",
    icon: FileWarning,
    color: "text-violet-600 bg-violet-100",
  },
  {
    id: "illegal",
    label: "违规内容",
    icon: AlertTriangle,
    color: "text-rose-600 bg-rose-100",
  },
  {
    id: "fraud",
    label: "诈骗欺诈",
    icon: AlertCircle,
    color: "text-amber-600 bg-amber-100",
  },
  {
    id: "abuse",
    label: "恶意行为",
    icon: User,
    color: "text-red-600 bg-red-100",
  },
  {
    id: "spam",
    label: "垃圾信息",
    icon: XCircle,
    color: "text-slate-600 bg-slate-100",
  },
  {
    id: "other",
    label: "其他",
    icon: MessageSquare,
    color: "text-indigo-600 bg-indigo-100",
  },
];

export default function ReportAppealPage() {
  const [reports, setReports] = useState<Report[]>(initialReports);
  const [appeals, setAppeals] = useState<Appeal[]>(initialAppeals);
  const [activeMainTab, setActiveMainTab] = useState<"reports" | "appeals">(
    "reports",
  );
  const [activeStatusTab, setActiveStatusTab] = useState("pending");
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [selectedAppeal, setSelectedAppeal] = useState<Appeal | null>(null);
  const [showReportDetail, setShowReportDetail] = useState(false);
  const [showAppealDetail, setShowAppealDetail] = useState(false);
  const [showProcessModal, setShowProcessModal] = useState(false);
  const [processAction, setProcessAction] = useState<
    "uphold" | "dismiss" | "approve" | "reject"
  >("uphold");
  const [processNote, setProcessNote] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState({
    show: false,
    msg: "",
    type: "success" as "success" | "error",
  });

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3000);
  };

  const handleProcessReport = (action: "uphold" | "dismiss") => {
    if (!selectedReport) return;
    setProcessAction(action);
    setShowProcessModal(true);
  };

  const confirmProcessReport = () => {
    if (!selectedReport || !processNote) {
      showToast("请填写处理说明", "error");
      return;
    }
    const newStatus = processAction === "uphold" ? "resolved" : "dismissed";
    setReports(
      reports.map((r) =>
        r.id === selectedReport.id
          ? {
              ...r,
              status: newStatus as any,
              processTime: new Date().toLocaleString(),
              admin: "超级管理员",
              result: processNote,
            }
          : r,
      ),
    );
    setShowProcessModal(false);
    setShowReportDetail(false);
    setProcessNote("");
    showToast(
      processAction === "uphold" ? "举报成立，已执行下架处理" : "举报已驳回",
    );
  };

  const handleProcessAppeal = (action: "approve" | "reject") => {
    if (!selectedAppeal) return;
    setProcessAction(action);
    setShowProcessModal(true);
  };

  const confirmProcessAppeal = () => {
    if (!selectedAppeal || !processNote) {
      showToast("请填写处理说明", "error");
      return;
    }
    const newStatus = processAction === "approve" ? "approved" : "rejected";
    setAppeals(
      appeals.map((a) =>
        a.id === selectedAppeal.id
          ? {
              ...a,
              status: newStatus as any,
              processTime: new Date().toLocaleString(),
              admin: "超级管理员",
              result: processNote,
            }
          : a,
      ),
    );
    setShowProcessModal(false);
    setShowAppealDetail(false);
    setProcessNote("");
    showToast(
      processAction === "approve" ? "申诉成功，资源已恢复" : "申诉已驳回",
    );
  };

  const filteredReports = reports.filter((r) => {
    const matchStatus =
      activeStatusTab === "all" || r.status === activeStatusTab;
    const matchSearch =
      r.targetTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.reporter.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  const filteredAppeals = appeals.filter((a) => {
    const matchStatus =
      activeStatusTab === "all" || a.status === activeStatusTab;
    const matchSearch =
      a.targetTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.appellant.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  const pendingReports = reports.filter((r) => r.status === "pending").length;
  const processingReports = reports.filter(
    (r) => r.status === "processing",
  ).length;
  const resolvedReports = reports.filter((r) => r.status === "resolved").length;
  const pendingAppeals = appeals.filter((a) => a.status === "pending").length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return { label: "待处理", bg: "bg-amber-100", text: "text-amber-600" };
      case "processing":
        return { label: "处理中", bg: "bg-blue-100", text: "text-blue-600" };
      case "resolved":
        return {
          label: "已处理",
          bg: "bg-emerald-100",
          text: "text-emerald-600",
        };
      case "dismissed":
        return { label: "已驳回", bg: "bg-slate-100", text: "text-slate-600" };
      case "approved":
        return {
          label: "申诉成功",
          bg: "bg-emerald-100",
          text: "text-emerald-600",
        };
      case "rejected":
        return { label: "申诉驳回", bg: "bg-rose-100", text: "text-rose-600" };
      default:
        return { label: status, bg: "bg-slate-100", text: "text-slate-600" };
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return { label: "高优先", bg: "bg-rose-100", text: "text-rose-600" };
      case "medium":
        return { label: "中优先", bg: "bg-amber-100", text: "text-amber-600" };
      case "low":
        return { label: "低优先", bg: "bg-slate-100", text: "text-slate-600" };
      default:
        return { label: priority, bg: "bg-slate-100", text: "text-slate-600" };
    }
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      resource: "资源",
      post: "帖子",
      comment: "评论",
      user: "用户",
    };
    return labels[type] || type;
  };

  const getCategoryInfo = (category: string) => {
    return (
      reasonCategories.find((c) => c.id === category) || reasonCategories[5]
    );
  };

  return (
    <div className="relative min-h-screen w-full bg-[#F8FAFC] p-4 pb-24 font-sans text-slate-800 md:p-6 lg:p-8">
      {/* Toast */}
      {toast.show && (
        <div
          className={`fixed right-4 top-4 z-50 flex items-center gap-2 rounded-lg px-4 py-3 shadow-lg ${
            toast.type === "success" ? "bg-emerald-500" : "bg-red-500"
          } text-white`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={16} />
          ) : (
            <AlertTriangle size={16} />
          )}
          <span className="text-sm font-medium">{toast.msg}</span>
        </div>
      )}

      {/* 页面头部 */}
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-xl font-bold text-slate-800">举报与申诉</h1>
          <p className="mt-1 text-sm text-slate-500">
            处理用户举报与创作者申诉，维护平台内容生态健康
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <Download size={16} /> 导出报告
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
              <div className="text-2xl font-bold text-slate-800">
                {pendingReports}
              </div>
              <div className="text-xs text-slate-500">待处理举报</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <Shield size={20} className="text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {processingReports}
              </div>
              <div className="text-xs text-slate-500">处理中</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100">
              <Gavel size={20} className="text-violet-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {pendingAppeals}
              </div>
              <div className="text-xs text-slate-500">待处理申诉</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
              <CheckCircle2 size={20} className="text-emerald-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {resolvedReports}
              </div>
              <div className="text-xs text-slate-500">已处理</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
              <TrendingUp size={20} className="text-indigo-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">68%</div>
              <div className="text-xs text-slate-500">有效举报率</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100">
              <BarChart3 size={20} className="text-rose-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">35%</div>
              <div className="text-xs text-slate-500">申诉成功率</div>
            </div>
          </div>
        </div>
      </div>

      {/* 主Tab切换 */}
      <div className="mb-4 flex gap-2">
        <button
          onClick={() => {
            setActiveMainTab("reports");
            setActiveStatusTab("pending");
          }}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            activeMainTab === "reports"
              ? "bg-indigo-600 text-white"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          举报管理 ({reports.length})
        </button>
        <button
          onClick={() => {
            setActiveMainTab("appeals");
            setActiveStatusTab("pending");
          }}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            activeMainTab === "appeals"
              ? "bg-indigo-600 text-white"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          申诉管理 ({appeals.length})
        </button>
      </div>

      {/* 筛选和搜索 */}
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-2">
          {activeMainTab === "reports" ? (
            <>
              <button
                onClick={() => setActiveStatusTab("pending")}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${activeStatusTab === "pending" ? "bg-amber-500 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}
              >
                待处理 ({pendingReports})
              </button>
              <button
                onClick={() => setActiveStatusTab("processing")}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${activeStatusTab === "processing" ? "bg-blue-500 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}
              >
                处理中 ({processingReports})
              </button>
              <button
                onClick={() => setActiveStatusTab("resolved")}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${activeStatusTab === "resolved" ? "bg-emerald-500 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}
              >
                已处理 ({resolvedReports})
              </button>
              <button
                onClick={() => setActiveStatusTab("all")}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${activeStatusTab === "all" ? "bg-slate-600 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}
              >
                全部 ({reports.length})
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setActiveStatusTab("pending")}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${activeStatusTab === "pending" ? "bg-amber-500 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}
              >
                待处理 ({pendingAppeals})
              </button>
              <button
                onClick={() => setActiveStatusTab("approved")}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${activeStatusTab === "approved" ? "bg-emerald-500 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}
              >
                已通过 ({appeals.filter((a) => a.status === "approved").length})
              </button>
              <button
                onClick={() => setActiveStatusTab("rejected")}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${activeStatusTab === "rejected" ? "bg-rose-500 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}
              >
                已驳回 ({appeals.filter((a) => a.status === "rejected").length})
              </button>
              <button
                onClick={() => setActiveStatusTab("all")}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${activeStatusTab === "all" ? "bg-slate-600 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}
              >
                全部 ({appeals.length})
              </button>
            </>
          )}
        </div>
        <div className="relative w-48">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索标题、用户..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* 列表区域 */}
      {activeMainTab === "reports" ? (
        <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {filteredReports.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <CheckCircle2 size={32} className="mb-2 text-slate-300" />
              <p className="text-sm text-slate-400">暂无待处理举报</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {filteredReports.map((report) => {
                const categoryInfo = getCategoryInfo(report.reasonCategory);
                const statusBadge = getStatusBadge(report.status);
                const priorityBadge = getPriorityBadge(report.priority);
                return (
                  <div
                    key={report.id}
                    className="group flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-slate-50/60 md:flex-row md:items-center"
                  >
                    <div className="flex flex-1 items-start gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${categoryInfo.color}`}
                      >
                        <categoryInfo.icon size={18} />
                      </div>
                      <div className="min-w-0">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                            {getTypeLabel(report.type)}
                          </span>
                          <h3 className="text-sm font-medium text-slate-800 group-hover:text-indigo-600">
                            {report.targetTitle}
                          </h3>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${priorityBadge.bg} ${priorityBadge.text}`}
                          >
                            {priorityBadge.label}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${statusBadge.bg} ${statusBadge.text}`}
                          >
                            {statusBadge.label}
                          </span>
                        </div>
                        <div className="mb-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                          <span className="flex items-center gap-1">
                            <span className="flex h-5 w-5 items-center justify-center rounded bg-slate-100 text-[10px] font-medium text-slate-600">
                              {report.targetAuthor.avatar}
                            </span>
                            作者: {report.targetAuthor.name}
                            {report.targetAuthor.isVip && (
                              <Crown size={10} className="text-amber-500" />
                            )}
                          </span>
                          <span className="flex items-center gap-1">
                            <User size={10} /> 举报人: {report.reporter.name}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          <span className="font-medium text-slate-700">
                            举报原因:
                          </span>{" "}
                          {report.reason}
                        </p>
                        {report.result && (
                          <p className="mt-1 text-xs text-emerald-600">
                            <span className="font-medium">处理结果:</span>{" "}
                            {report.result}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right text-[10px] text-slate-400">
                        <p>{report.submitTime}</p>
                        {report.processTime && (
                          <p>处理: {report.processTime}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {report.status === "pending" && (
                          <>
                            <button
                              onClick={() => {
                                setSelectedReport(report);
                                handleProcessReport("dismiss");
                              }}
                              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-500 hover:bg-slate-50"
                            >
                              驳回
                            </button>
                            <button
                              onClick={() => {
                                setSelectedReport(report);
                                handleProcessReport("uphold");
                              }}
                              className="rounded-lg bg-rose-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-700"
                            >
                              成立
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => {
                            setSelectedReport(report);
                            setShowReportDetail(true);
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                        >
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
      ) : (
        <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {filteredAppeals.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <CheckCircle2 size={32} className="mb-2 text-slate-300" />
              <p className="text-sm text-slate-400">暂无待处理申诉</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {filteredAppeals.map((appeal) => {
                const statusBadge = getStatusBadge(appeal.status);
                return (
                  <div
                    key={appeal.id}
                    className="group flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-slate-50/60 md:flex-row md:items-center"
                  >
                    <div className="flex flex-1 items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                        <Gavel size={18} />
                      </div>
                      <div className="min-w-0">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-medium text-slate-800 group-hover:text-indigo-600">
                            {appeal.targetTitle}
                          </h3>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${statusBadge.bg} ${statusBadge.text}`}
                          >
                            {statusBadge.label}
                          </span>
                        </div>
                        <div className="mb-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                          <span className="flex items-center gap-1">
                            <span
                              className={`flex h-5 w-5 items-center justify-center rounded text-[10px] font-medium ${appeal.appellant.isVip ? "bg-amber-100 text-amber-600" : "bg-indigo-100 text-indigo-600"}`}
                            >
                              {appeal.appellant.avatar}
                            </span>
                            申诉人: {appeal.appellant.name}
                            {appeal.appellant.isVip && (
                              <Crown size={10} className="text-amber-500" />
                            )}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          <span className="font-medium text-slate-700">
                            申诉理由:
                          </span>{" "}
                          {appeal.appealReason.slice(0, 50)}...
                        </p>
                        {appeal.result && (
                          <p className="mt-1 text-xs text-emerald-600">
                            <span className="font-medium">处理结果:</span>{" "}
                            {appeal.result}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right text-[10px] text-slate-400">
                        <p>申诉: {appeal.submitTime}</p>
                        <p>原举报: {appeal.originalReport.time}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {appeal.status === "pending" && (
                          <>
                            <button
                              onClick={() => {
                                setSelectedAppeal(appeal);
                                handleProcessAppeal("reject");
                              }}
                              className="rounded-lg border border-rose-200 px-3 py-1.5 text-sm font-medium text-rose-600 hover:bg-rose-50"
                            >
                              驳回
                            </button>
                            <button
                              onClick={() => {
                                setSelectedAppeal(appeal);
                                handleProcessAppeal("approve");
                              }}
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
                            >
                              通过
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => {
                            setSelectedAppeal(appeal);
                            setShowAppealDetail(true);
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                        >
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
      )}

      {/* 举报详情弹窗 */}
      {showReportDetail && selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="shrink-0 border-b border-slate-100 bg-slate-50 px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                    <AlertTriangle size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-800">
                      举报详情
                    </h3>
                    <p className="text-xs text-slate-500">
                      {selectedReport.id}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowReportDetail(false)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <div className="mb-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
                <h4 className="mb-3 text-xs font-medium text-slate-400">
                  被举报内容
                </h4>
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white text-slate-500">
                    <FileText size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {selectedReport.targetTitle}
                    </p>
                    <p className="text-xs text-slate-500">
                      ID: {selectedReport.targetId} · 类型:{" "}
                      {getTypeLabel(selectedReport.type)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      作者: {selectedReport.targetAuthor.name}{" "}
                      {selectedReport.targetAuthor.isVip && (
                        <Crown size={10} className="inline text-amber-500" />
                      )}
                    </p>
                  </div>
                </div>
              </div>
              <div className="mb-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <p className="mb-1 text-[10px] text-slate-400">举报人</p>
                  <p className="text-sm font-medium text-slate-800">
                    {selectedReport.reporter.name}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <p className="mb-1 text-[10px] text-slate-400">举报时间</p>
                  <p className="text-sm font-medium text-slate-800">
                    {selectedReport.submitTime}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <p className="mb-1 text-[10px] text-slate-400">举报类型</p>
                  <p className="text-sm font-medium text-slate-800">
                    {getCategoryInfo(selectedReport.reasonCategory).label}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <p className="mb-1 text-[10px] text-slate-400">优先级</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${getPriorityBadge(selectedReport.priority).bg} ${getPriorityBadge(selectedReport.priority).text}`}
                  >
                    {getPriorityBadge(selectedReport.priority).label}
                  </span>
                </div>
              </div>
              <div className="mb-4 rounded-lg border border-slate-100 bg-slate-50 p-3">
                <p className="mb-1 text-[10px] text-slate-400">举报原因</p>
                <p className="text-sm text-slate-800">
                  {selectedReport.reason}
                </p>
              </div>
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <p className="mb-1 text-[10px] text-slate-400">详细描述</p>
                <p className="text-sm text-slate-800">
                  {selectedReport.description}
                </p>
              </div>
            </div>
            <div className="shrink-0 border-t border-slate-100 bg-slate-50 px-4 py-3">
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setShowReportDetail(false)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  关闭
                </button>
                {selectedReport.status === "pending" && (
                  <>
                    <button
                      onClick={() => handleProcessReport("dismiss")}
                      className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                      驳回举报
                    </button>
                    <button
                      onClick={() => handleProcessReport("uphold")}
                      className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
                    >
                      举报成立
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 处理弹窗 */}
      {showProcessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-bold text-slate-800">
              {processAction === "uphold"
                ? "确认举报成立"
                : processAction === "dismiss"
                  ? "确认驳回举报"
                  : processAction === "approve"
                    ? "确认申诉通过"
                    : "确认驳回申诉"}
            </h3>
            <textarea
              value={processNote}
              onChange={(e) => setProcessNote(e.target.value)}
              placeholder="请输入处理说明..."
              className="mb-4 w-full rounded-lg border border-slate-200 p-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              rows={4}
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowProcessModal(false)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={
                  activeMainTab === "reports"
                    ? confirmProcessReport
                    : confirmProcessAppeal
                }
                className={`rounded-lg px-4 py-2 text-sm font-medium text-white ${
                  processAction === "uphold" || processAction === "approve"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-slate-600 hover:bg-slate-700"
                }`}
              >
                确认
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
