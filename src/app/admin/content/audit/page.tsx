"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  CheckCircle2,
  XCircle,
  Search,
  FileArchive,
  RefreshCw,
  Crown,
  FileImage,
  FileVideo,
  FileCode,
  AlertTriangle,
  ShieldAlert,
  Download,
  History,
  ZoomIn,
  ZoomOut,
  X,
  Filter,
  Eye,
  User,
  Calendar,
  Coins,
  HardDrive,
  Tag,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import AdminHeader from "@/app/admin/components/AdminHeader";

// ================= 数据类型 =================
interface AuditRecord {
  id: string;
  resourceId: number;
  title: string;
  type: "pdf" | "figma" | "zip" | "video" | "code" | "image";
  uploader: {
    id: string;
    name: string;
    avatar: string;
    isVip: boolean;
    creditScore: number;
  };
  price: number;
  size: string;
  submitTime: string;
  status: "pending" | "approved" | "rejected";
  riskScore: number;
  riskTags: string[];
  sensitiveWords: string[];
  downloadCount: number;
  previewAvailable: boolean;
  category: string;
  description: string;
  tags: string[];
}

interface AuditResponse {
  list: AuditRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export default function FileAuditPage() {
  const [records, setRecords] = useState<AuditRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState<AuditRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterRisk, setFilterRisk] = useState("all");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [previewZoom, setPreviewZoom] = useState(100);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [isOperating, setIsOperating] = useState(false);

  // 获取审核列表
  const fetchAuditList = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.set("page", "1");
      params.set("pageSize", "50");

      if (searchQuery) {
        params.set("search", searchQuery);
      }

      if (filterType !== "all") {
        params.set("fileType", filterType);
      }

      if (filterRisk !== "all") {
        params.set("riskLevel", filterRisk);
      }

      const response = await fetch(`/api/admin/content/audit?${params.toString()}`);
      const data = await response.json();

      if (data.success) {
        setRecords(data.data.list);
        // 自动选择第一个
        if (data.data.list.length > 0) {
          setSelectedRecord(data.data.list[0]);
        } else {
          setSelectedRecord(null);
        }
      } else {
        toast.error(data.message || "获取审核列表失败");
      }
    } catch (error) {
      console.error("获取审核列表失败:", error);
      toast.error("获取审核列表失败");
    } finally {
      setLoading(false);
    }
  };

  // 初始加载
  useEffect(() => {
    fetchAuditList();
  }, []);

  // 处理审核操作
  const handleAudit = async (action: "approve" | "reject") => {
    if (!selectedRecord) {
      toast.error("请选择要审核的文件");
      return;
    }

    if (action === "reject" && !rejectReason.trim()) {
      toast.error("请填写拒绝原因");
      return;
    }

    try {
      setIsOperating(true);
      const response = await fetch("/api/admin/content/audit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resourceId: selectedRecord.resourceId,
          action,
          rejectReason: action === "reject" ? rejectReason : undefined,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(action === "approve" ? "审核通过" : "已拒绝");
        
        // 从列表中移除已审核的记录
        setRecords((prev) =>
          prev.filter((r) => r.resourceId !== selectedRecord.resourceId)
        );

        // 选择下一个待审核的记录
        const remaining = records.filter(
          (r) => r.resourceId !== selectedRecord.resourceId
        );
        setSelectedRecord(remaining.length > 0 ? remaining[0] : null);

        if (action === "reject") {
          setShowRejectModal(false);
          setRejectReason("");
        }
      } else {
        toast.error(data.message || "审核失败");
      }
    } catch (error) {
      console.error("审核失败:", error);
      toast.error("审核失败");
    } finally {
      setIsOperating(false);
    }
  };

  // 筛选后的记录
  const filteredRecords = records.filter((r) => {
    const matchSearch =
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchType = filterType === "all" || r.type === filterType;
    const matchRisk =
      filterRisk === "all" ||
      (filterRisk === "high" && r.riskScore >= 50) ||
      (filterRisk === "medium" && r.riskScore >= 20 && r.riskScore < 50) ||
      (filterRisk === "low" && r.riskScore < 20);
    return matchSearch && matchType && matchRisk && r.status === "pending";
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "pdf":
        return FileText;
      case "figma":
        return FileImage;
      case "video":
        return FileVideo;
      case "code":
        return FileCode;
      case "zip":
        return FileArchive;
      default:
        return FileText;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "pdf":
        return "text-red-500 bg-red-50";
      case "figma":
        return "text-purple-500 bg-purple-50";
      case "video":
        return "text-blue-500 bg-blue-50";
      case "code":
        return "text-emerald-500 bg-emerald-50";
      case "zip":
        return "text-amber-500 bg-amber-50";
      default:
        return "text-slate-500 bg-slate-50";
    }
  };

  const getRiskBadge = (score: number) => {
    if (score >= 50)
      return { color: "bg-red-100 text-red-600 border-red-200", label: "高风险" };
    if (score >= 20)
      return { color: "bg-amber-100 text-amber-600 border-amber-200", label: "中风险" };
    return { color: "bg-emerald-100 text-emerald-600 border-emerald-200", label: "低风险" };
  };

  const pendingCount = records.filter((r) => r.status === "pending").length;
  const highRiskCount = records.filter(
    (r) => r.riskScore >= 50 && r.status === "pending"
  ).length;

  return (
    <div className="relative w-full">
      {/* 顶部统计栏 */}
      <div className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100">
              <FileText size={20} className="text-indigo-600" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800">文件审核</h1>
              <p className="text-xs text-slate-500">审核用户上传的资源文件</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {/* 统计卡片 */}
            <div className="flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100">
                <span className="text-sm font-bold text-indigo-600">{pendingCount}</span>
              </div>
              <span className="text-xs text-slate-600">待审核</span>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-red-50 px-4 py-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100">
                <span className="text-sm font-bold text-red-600">{highRiskCount}</span>
              </div>
              <span className="text-xs text-slate-600">高风险</span>
            </div>
            <button
              onClick={fetchAuditList}
              disabled={loading}
              className="ml-2 rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
            >
              <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>
      </div>

      {/* 搜索和筛选栏 */}
      <div className="border-b border-slate-200 bg-white px-6 py-3">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="搜索文件标题、ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-slate-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
            >
              <option value="all">全部类型</option>
              <option value="pdf">PDF</option>
              <option value="figma">Figma</option>
              <option value="video">视频</option>
              <option value="code">代码</option>
              <option value="zip">压缩包</option>
            </select>
            <select
              value={filterRisk}
              onChange={(e) => setFilterRisk(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
            >
              <option value="all">全部风险</option>
              <option value="high">高风险</option>
              <option value="medium">中风险</option>
              <option value="low">低风险</option>
            </select>
          </div>
        </div>
      </div>

      {/* 主内容区 - 左右布局 */}
      <div className="flex" style={{ height: "calc(100vh - 220px)", minHeight: "500px" }}>
        {/* 左侧文件列表 */}
        <div className="flex w-[45%] flex-col border-r border-slate-200 bg-slate-50">
          <div className="flex-1 overflow-y-auto p-4">
            {loading ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <Loader2 size={32} className="mb-4 animate-spin text-indigo-500" />
                <p className="text-sm font-medium text-slate-600">加载中...</p>
              </div>
            ) : filteredRecords.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm">
                  <CheckCircle2 size={32} className="text-emerald-400" />
                </div>
                <p className="text-sm font-medium text-slate-600">暂无待审核文件</p>
                <p className="mt-1 text-xs text-slate-400">所有文件已审核完毕</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredRecords.map((record) => {
                  const TypeIcon = getTypeIcon(record.type);
                  const typeColor = getTypeColor(record.type);
                  const riskBadge = getRiskBadge(record.riskScore);
                  const isSelected = selectedRecord?.id === record.id;

                  return (
                    <div
                      key={record.id}
                      onClick={() => setSelectedRecord(record)}
                      className={`cursor-pointer rounded-xl border-2 p-4 transition-all ${
                        isSelected
                          ? "border-indigo-500 bg-white shadow-lg"
                          : "border-white bg-white hover:border-indigo-200 hover:shadow-md"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${typeColor}`}>
                          <TypeIcon size={20} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex items-center gap-2">
                            <span className="text-xs text-slate-400">{record.id}</span>
                            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${riskBadge.color}`}>
                              {riskBadge.label}
                            </span>
                          </div>
                          <h3 className="mb-2 text-sm font-bold text-slate-800 line-clamp-1">
                            {record.title}
                          </h3>
                          <div className="flex items-center gap-3 text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              <User size={12} />
                              {record.uploader.name}
                              {record.uploader.isVip && <Crown size={10} className="text-amber-500" />}
                            </span>
                            <span className="flex items-center gap-1">
                              <HardDrive size={12} />
                              {record.size}
                            </span>
                            <span className="flex items-center gap-1">
                              <Coins size={12} />
                              {record.price === 0 ? "免费" : `${record.price} 积分`}
                            </span>
                          </div>
                          {record.riskTags.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {record.riskTags.map((tag) => (
                                <span key={tag} className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] text-amber-600">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* 右侧详情面板 */}
        <div className="flex flex-1 flex-col bg-white">
          {selectedRecord ? (
            <div className="flex h-full flex-col">
              {/* 详情头部 */}
              <div className="shrink-0 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-6 py-4">
                <div className="mb-3 flex items-center gap-3">
                  {(() => {
                    const TypeIcon = getTypeIcon(selectedRecord.type);
                    const typeColor = getTypeColor(selectedRecord.type);
                    return (
                      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${typeColor}`}>
                        <TypeIcon size={24} />
                      </div>
                    );
                  })()}
                  <div className="flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <span className="text-xs text-slate-400">{selectedRecord.id}</span>
                      {(() => {
                        const riskBadge = getRiskBadge(selectedRecord.riskScore);
                        return (
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${riskBadge.color}`}>
                            {riskBadge.label}
                          </span>
                        );
                      })()}
                    </div>
                    <h2 className="text-base font-bold text-slate-800">{selectedRecord.title}</h2>
                  </div>
                </div>
                <p className="text-sm text-slate-600">{selectedRecord.description}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedRecord.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                      <Tag size={10} className="mr-1 inline" />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* 详情内容 - 可滚动 */}
              <div className="flex-1 overflow-y-auto px-6 py-4">
                {/* 文件信息卡片 */}
                <div className="mb-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <h3 className="mb-3 text-sm font-bold text-slate-800">文件信息</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
                        <FileText size={14} className="text-slate-400" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">文件类型</div>
                        <div className="text-sm font-medium text-slate-800">{selectedRecord.type.toUpperCase()}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
                        <HardDrive size={14} className="text-slate-400" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">文件大小</div>
                        <div className="text-sm font-medium text-slate-800">{selectedRecord.size}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
                        <Coins size={14} className="text-slate-400" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">价格</div>
                        <div className="text-sm font-medium text-slate-800">
                          {selectedRecord.price === 0 ? "免费" : `${selectedRecord.price} 积分`}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
                        <Download size={14} className="text-slate-400" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">下载次数</div>
                        <div className="text-sm font-medium text-slate-800">{selectedRecord.downloadCount}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 上传者信息 */}
                <div className="mb-4 rounded-xl border border-slate-100 bg-white p-4">
                  <h3 className="mb-3 text-sm font-bold text-slate-800">上传者信息</h3>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                      <User size={20} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-800">{selectedRecord.uploader.name}</span>
                        {selectedRecord.uploader.isVip && (
                          <Crown size={14} className="text-amber-500" />
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        信用分数：{selectedRecord.uploader.creditScore}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 风险评估 */}
                <div className="mb-4 rounded-xl border border-slate-100 bg-amber-50/50 p-4">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                    <ShieldAlert size={16} className="text-amber-600" />
                    风险评估
                  </h3>
                  <div className="mb-2 flex items-center gap-3">
                    <div className="flex-1">
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-slate-500">风险等级</span>
                        <span className={`font-medium ${
                          selectedRecord.riskScore >= 50
                            ? "text-red-600"
                            : selectedRecord.riskScore >= 20
                            ? "text-amber-600"
                            : "text-emerald-600"
                        }`}>
                          {getRiskBadge(selectedRecord.riskScore).label}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-200">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            selectedRecord.riskScore >= 50
                              ? "bg-red-500"
                              : selectedRecord.riskScore >= 20
                              ? "bg-amber-500"
                              : "bg-emerald-500"
                          }`}
                          style={{ width: `${selectedRecord.riskScore}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-slate-800">{selectedRecord.riskScore}</div>
                      <div className="text-xs text-slate-500">风险分</div>
                    </div>
                  </div>
                  {selectedRecord.riskTags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {selectedRecord.riskTags.map((tag) => (
                        <span key={tag} className="rounded bg-amber-100 px-2 py-1 text-xs text-amber-700">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* 提交时间 */}
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Calendar size={12} />
                  <span>提交时间：{selectedRecord.submitTime}</span>
                </div>
              </div>

              {/* 底部操作栏 */}
              <div className="shrink-0 border-t border-slate-200 bg-white px-6 py-4">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleAudit("approve")}
                    disabled={isOperating}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 font-medium text-white transition-all hover:bg-emerald-600 disabled:opacity-50"
                  >
                    {isOperating ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <CheckCircle2 size={18} />
                    )}
                    通过
                  </button>
                  <button
                    onClick={() => setShowRejectModal(true)}
                    disabled={isOperating}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 px-6 py-3 font-medium text-white transition-all hover:bg-red-600 disabled:opacity-50"
                  >
                    {isOperating ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <XCircle size={18} />
                    )}
                    拒绝
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
                <FileText size={40} className="text-slate-400" />
              </div>
              <p className="text-sm font-medium text-slate-600">请选择一个文件进行审核</p>
              <p className="mt-1 text-xs text-slate-400">点击左侧列表中的文件查看详情</p>
            </div>
          )}
        </div>
      </div>

      {/* 拒绝原因弹窗 */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                <XCircle size={20} className="text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">拒绝原因</h3>
            </div>

            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="请详细说明拒绝原因，例如：版权争议、内容违规、质量不达标等..."
              className="h-32 w-full resize-none rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />

            <div className="mt-4 flex gap-3">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason("");
                }}
                className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={() => handleAudit("reject")}
                disabled={isOperating}
                className="flex-1 rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:opacity-50"
              >
                {isOperating ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 size={14} className="animate-spin" />
                    提交中...
                  </span>
                ) : (
                  "确认拒绝"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
