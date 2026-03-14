"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  User,
  MessageSquare,
  FileText,
  RefreshCw,
  Filter,
  Search,
  Eye,
} from "lucide-react";

interface Report {
  id: string;
  reporterId: string;
  reportedUserId: string;
  type: string;
  reason: string;
  evidence?: string;
  status: "pending" | "processing" | "resolved" | "rejected";
  result?: string;
  handledBy?: string;
  handledAt?: string;
  createdAt: string;
  reporter: {
    username: string;
    userProfile: {
      nickname: string;
      avatar?: string;
    } | null;
  };
  reportedUser: {
    username: string;
    userProfile: {
      nickname: string;
      avatar?: string;
    } | null;
  };
}

export default function ReportsManagementPage() {
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "processing" | "resolved" | "rejected">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [handleResult, setHandleResult] = useState("");

  useEffect(() => {
    fetchReports();
  }, [filter]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filter !== "all") params.append("status", filter);
      
      const response = await fetch(`/api/reports?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setReports(data.data);
      }
    } catch (error) {
      console.error("获取举报列表失败:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleReport = async (reportId: string, action: "resolve" | "reject") => {
    try {
      const response = await fetch("/api/reports", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId,
          action,
          result: handleResult,
        }),
      });
      
      if (response.ok) {
        setSelectedReport(null);
        setHandleResult("");
        fetchReports();
      }
    } catch (error) {
      console.error("处理举报失败:", error);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: "bg-amber-100 text-amber-700 border-amber-200",
      processing: "bg-blue-100 text-blue-700 border-blue-200",
      resolved: "bg-emerald-100 text-emerald-700 border-emerald-200",
      rejected: "bg-slate-100 text-slate-700 border-slate-200",
    };
    
    const labels = {
      pending: "待处理",
      processing: "处理中",
      resolved: "已处理",
      rejected: "已驳回",
    };

    return (
      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {status === "pending" && <Clock size={12} />}
        {status === "processing" && <Eye size={12} />}
        {status === "resolved" && <CheckCircle size={12} />}
        {status === "rejected" && <XCircle size={12} />}
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      content: "内容违规",
      behavior: "行为不当",
      spam: "垃圾信息",
      abuse: "辱骂攻击",
      fraud: "欺诈行为",
      other: "其他",
    };
    return labels[type] || type;
  };

  const filteredReports = reports.filter(
    (report) =>
      searchQuery === "" ||
      report.reportedUser.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.reportedUser.userProfile?.nickname?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.reason.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      {/* 头部 */}
      <div className="mb-6">
        <button
          onClick={() => router.push("/admin")}
          className="mb-4 flex items-center gap-2 text-sm text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft size={16} />
          返回后台首页
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">举报管理</h1>
            <p className="mt-1 text-sm text-slate-500">
              处理用户举报，维护社区秩序
            </p>
          </div>
          <button
            onClick={fetchReports}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <RefreshCw size={16} />
            刷新数据
          </button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
              <Clock className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">待处理</p>
              <p className="text-xl font-bold text-slate-900">
                {reports.filter((r) => r.status === "pending").length}
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <Eye className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">处理中</p>
              <p className="text-xl font-bold text-slate-900">
                {reports.filter((r) => r.status === "processing").length}
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
              <CheckCircle className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">已处理</p>
              <p className="text-xl font-bold text-slate-900">
                {reports.filter((r) => r.status === "resolved").length}
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
              <AlertTriangle className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">今日举报</p>
              <p className="text-xl font-bold text-slate-900">
                {reports.filter((r) => {
                  const today = new Date();
                  const reportDate = new Date(r.createdAt);
                  return (
                    reportDate.getDate() === today.getDate() &&
                    reportDate.getMonth() === today.getMonth() &&
                    reportDate.getFullYear() === today.getFullYear()
                  );
                }).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 筛选和搜索 */}
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-slate-400" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
          >
            <option value="all">全部状态</option>
            <option value="pending">待处理</option>
            <option value="processing">处理中</option>
            <option value="resolved">已处理</option>
            <option value="rejected">已驳回</option>
          </select>
        </div>
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="搜索被举报人或举报原因..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* 举报列表 */}
      <div className="rounded-xl bg-white shadow-sm">
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600"></div>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center text-slate-500">
            <CheckCircle className="mb-2 h-12 w-12 text-slate-300" />
            <p>暂无举报数据</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredReports.map((report) => (
              <div
                key={report.id}
                className="p-4 transition-colors hover:bg-slate-50"
              >
                <div className="flex items-start gap-4">
                  {/* 被举报人 */}
                  <div className="flex items-center gap-3">
                    {report.reportedUser.userProfile?.avatar ? (
                      <img
                        src={report.reportedUser.userProfile.avatar}
                        alt={report.reportedUser.userProfile.nickname}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-red-400 to-orange-500 text-sm font-bold text-white">
                        {report.reportedUser.username.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-slate-900">
                        {report.reportedUser.userProfile?.nickname || report.reportedUser.username}
                      </p>
                      <p className="text-xs text-slate-500">
                        @{report.reportedUser.username}
                      </p>
                    </div>
                  </div>

                  {/* 举报信息 */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                        {getTypeLabel(report.type)}
                      </span>
                      {getStatusBadge(report.status)}
                    </div>
                    <p className="mt-2 text-sm text-slate-700">{report.reason}</p>
                    {report.evidence && (
                      <p className="mt-1 text-xs text-slate-500">
                        证据: {report.evidence}
                      </p>
                    )}
                    <div className="mt-2 flex items-center gap-4 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <User size={12} />
                        举报人: {report.reporter.userProfile?.nickname || report.reporter.username}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {new Date(report.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* 操作按钮 */}
                  {report.status === "pending" && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedReport(report)}
                        className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-100"
                      >
                        处理
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 处理弹窗 */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-bold text-slate-900">处理举报</h3>
            <div className="mb-4 rounded-lg bg-slate-50 p-3">
              <p className="text-sm text-slate-600">
                <span className="font-medium">被举报人:</span>{" "}
                {selectedReport.reportedUser.userProfile?.nickname || selectedReport.reportedUser.username}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                <span className="font-medium">举报类型:</span>{" "}
                {getTypeLabel(selectedReport.type)}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                <span className="font-medium">举报原因:</span>{" "}
                {selectedReport.reason}
              </p>
            </div>
            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                处理结果说明
              </label>
              <textarea
                value={handleResult}
                onChange={(e) => setHandleResult(e.target.value)}
                placeholder="请输入处理结果..."
                className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500"
                rows={3}
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => handleReport(selectedReport.id, "resolve")}
                className="flex-1 rounded-lg bg-emerald-600 py-2 text-sm font-medium text-white hover:bg-emerald-700"
              >
                确认违规
              </button>
              <button
                onClick={() => handleReport(selectedReport.id, "reject")}
                className="flex-1 rounded-lg bg-slate-200 py-2 text-sm font-medium text-slate-700 hover:bg-slate-300"
              >
                驳回举报
              </button>
              <button
                onClick={() => {
                  setSelectedReport(null);
                  setHandleResult("");
                }}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
