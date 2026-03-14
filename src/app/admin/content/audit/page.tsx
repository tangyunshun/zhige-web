"use client";

import React, { useState } from "react";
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
} from "lucide-react";

// ================= 数据类型 =================
interface AuditRecord {
  id: string;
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

// ================= 模拟数据 =================
const auditRecords: AuditRecord[] = [
  {
    id: "RES-8892",
    title: "2026 字节跳动最新面经与薪资揭秘",
    type: "pdf",
    uploader: {
      id: "10042",
      name: "架构老炮",
      avatar: "A",
      isVip: true,
      creditScore: 95,
    },
    price: 50,
    size: "12 MB",
    submitTime: "2026-03-06 14:32",
    status: "pending",
    riskScore: 15,
    riskTags: [],
    sensitiveWords: [],
    downloadCount: 0,
    previewAvailable: true,
    category: "求职资料",
    description:
      "包含字节跳动2026年最新面试题目、薪资范围及面试技巧，涵盖技术、产品、运营等多个岗位...",
    tags: ["面试", "字节跳动", "求职"],
  },
  {
    id: "RES-8893",
    title: "Figma 设计系统组件库 Pro",
    type: "figma",
    uploader: {
      id: "10255",
      name: "UI设计喵",
      avatar: "U",
      isVip: true,
      creditScore: 98,
    },
    price: 99,
    size: "45 MB",
    submitTime: "2026-03-06 14:15",
    status: "pending",
    riskScore: 8,
    riskTags: [],
    sensitiveWords: [],
    downloadCount: 0,
    previewAvailable: true,
    category: "设计资源",
    description:
      "包含200+可复用组件，支持深色模式，完整的Design System解决方案...",
    tags: ["Figma", "设计系统", "UI组件"],
  },
  {
    id: "RES-8894",
    title: "React 19 企业级后台模板",
    type: "code",
    uploader: {
      id: "10102",
      name: "内容-王建国",
      avatar: "W",
      isVip: false,
      creditScore: 88,
    },
    price: 199,
    size: "28 MB",
    submitTime: "2026-03-06 13:50",
    status: "pending",
    riskScore: 35,
    riskTags: ["疑似搬运"],
    sensitiveWords: [],
    downloadCount: 0,
    previewAvailable: true,
    category: "代码模板",
    description:
      "基于React 19 + TypeScript + Tailwind CSS的企业级后台管理系统模板...",
    tags: ["React", "TypeScript", "后台管理"],
  },
  {
    id: "RES-8895",
    title: "产品经理入门到精通视频课程",
    type: "video",
    uploader: {
      id: "10321",
      name: "数据分析师小李",
      avatar: "D",
      isVip: false,
      creditScore: 92,
    },
    price: 299,
    size: "1.2 GB",
    submitTime: "2026-03-06 11:20",
    status: "pending",
    riskScore: 22,
    riskTags: ["需核实版权"],
    sensitiveWords: [],
    downloadCount: 0,
    previewAvailable: true,
    category: "视频教程",
    description: "50课时完整产品经理培训课程，从需求分析到产品上线全流程...",
    tags: ["产品经理", "视频课程", "入门教程"],
  },
  {
    id: "RES-8896",
    title: "3D图标素材包 500+",
    type: "zip",
    uploader: {
      id: "10086",
      name: "潜水小白",
      avatar: "N",
      isVip: false,
      creditScore: 65,
    },
    price: 0,
    size: "156 MB",
    submitTime: "2026-03-06 10:05",
    status: "pending",
    riskScore: 55,
    riskTags: ["高风险", "新用户", "免费资源"],
    sensitiveWords: ["免费", "破解"],
    downloadCount: 0,
    previewAvailable: false,
    category: "设计素材",
    description: "500+精美3D图标，支持PNG/SVG格式，适合各类项目使用...",
    tags: ["3D图标", "素材包", "免费"],
  },
];

export default function FileAuditPage() {
  const [records, setRecords] = useState(auditRecords);
  const [selectedRecord, setSelectedRecord] = useState<AuditRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterRisk, setFilterRisk] = useState("all");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [toast, setToast] = useState({ show: false, msg: "", type: "success" });
  const [previewZoom, setPreviewZoom] = useState(100);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3000);
  };

  const handleApprove = (record: AuditRecord) => {
    setRecords(
      records.map((r) => (r.id === record.id ? { ...r, status: "approved" } : r))
    );
    showToast(`已通过: ${record.title}`);
    const nextPending = records.find(
      (r) => r.status === "pending" && r.id !== record.id
    );
    setSelectedRecord(nextPending || null);
  };

  const handleReject = () => {
    if (!selectedRecord || !rejectReason.trim()) {
      showToast("请填写拒绝原因", "error");
      return;
    }
    setRecords(
      records.map((r) =>
        r.id === selectedRecord.id ? { ...r, status: "rejected" } : r
      )
    );
    showToast(`已拒绝: ${selectedRecord.title}`);
    setShowRejectModal(false);
    setRejectReason("");
    const nextPending = records.find(
      (r) => r.status === "pending" && r.id !== selectedRecord.id
    );
    setSelectedRecord(nextPending || null);
  };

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
  const todayProcessed = records.filter((r) => r.status !== "pending").length;
  const highRiskCount = records.filter(
    (r) => r.riskScore >= 50 && r.status === "pending"
  ).length;

  return (
    <div className="relative w-full">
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
            <div className="flex items-center gap-3 rounded-xl bg-emerald-50 px-4 py-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
                <span className="text-sm font-bold text-emerald-600">{todayProcessed}</span>
              </div>
              <span className="text-xs text-slate-600">今日已审</span>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-red-50 px-4 py-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100">
                <span className="text-sm font-bold text-red-600">{highRiskCount}</span>
              </div>
              <span className="text-xs text-slate-600">高风险</span>
            </div>
            <button className="ml-2 rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
              <RefreshCw size={18} />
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
      <div className="flex" style={{ height: 'calc(100vh - 220px)', minHeight: '500px' }}>
        {/* 左侧文件列表 */}
        <div className="flex w-[45%] flex-col border-r border-slate-200 bg-slate-50">
          <div className="flex-1 overflow-y-auto p-4">
            {filteredRecords.length === 0 ? (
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
                        <Tag size={14} className="text-slate-400" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">分类</div>
                        <div className="text-sm font-medium text-slate-800">{selectedRecord.category}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
                        <Coins size={14} className="text-slate-400" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">定价</div>
                        <div className="text-sm font-bold text-indigo-600">
                          {selectedRecord.price === 0 ? "免费" : `${selectedRecord.price} 积分`}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 上传者信息卡片 */}
                <div className="mb-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <h3 className="mb-3 text-sm font-bold text-slate-800">上传者信息</h3>
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 text-sm font-bold text-white">
                      {selectedRecord.uploader.avatar}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-800">{selectedRecord.uploader.name}</span>
                        {selectedRecord.uploader.isVip && (
                          <span className="flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-600">
                            <Crown size={10} /> VIP
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                        <span>信用分: <span className="font-medium text-slate-700">{selectedRecord.uploader.creditScore}</span></span>
                        <span>ID: {selectedRecord.uploader.id}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 风险评估卡片 */}
                <div className="mb-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                    <ShieldAlert size={16} className="text-amber-500" />
                    风险评估
                  </h3>
                  <div className="mb-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs text-slate-500">风险评分</span>
                      <span className={`text-sm font-bold ${
                        selectedRecord.riskScore >= 50
                          ? "text-red-600"
                          : selectedRecord.riskScore >= 20
                          ? "text-amber-600"
                          : "text-emerald-600"
                      }`}>
                        {selectedRecord.riskScore}/100
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full rounded-full transition-all ${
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
                  {selectedRecord.riskTags.length > 0 && (
                    <div className="mb-3">
                      <div className="mb-2 text-xs text-slate-500">风险标签</div>
                      <div className="flex flex-wrap gap-2">
                        {selectedRecord.riskTags.map((tag) => (
                          <span key={tag} className="rounded-full bg-red-50 px-2 py-1 text-xs font-medium text-red-600">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedRecord.sensitiveWords.length > 0 && (
                    <div>
                      <div className="mb-2 text-xs text-slate-500">敏感词命中</div>
                      <div className="flex flex-wrap gap-2">
                        {selectedRecord.sensitiveWords.map((word) => (
                          <span key={word} className="rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-amber-600">
                            {word}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* 提交信息 */}
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <h3 className="mb-3 text-sm font-bold text-slate-800">提交信息</h3>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Calendar size={14} />
                    <span>提交时间: {selectedRecord.submitTime}</span>
                  </div>
                </div>
              </div>

              {/* 底部操作区 */}
              <div className="shrink-0 border-t border-slate-200 bg-white px-6 py-4">
                <div className="flex items-center gap-3">
                  {selectedRecord.previewAvailable && (
                    <button
                      onClick={() => setShowPreviewModal(true)}
                      className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                      <Eye size={16} /> 预览文件
                    </button>
                  )}
                  <button
                    onClick={() => handleApprove(selectedRecord)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 size={16} /> 通过审核
                  </button>
                  <button
                    onClick={() => setShowRejectModal(true)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-red-200 bg-white py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    <XCircle size={16} /> 拒绝文件
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-center gap-4">
                  <button className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700">
                    <Download size={12} /> 下载原文件
                  </button>
                  <button className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700">
                    <History size={12} /> 历史记录
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-6">
              <div className="text-center">
                <div className="mb-4 inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-white shadow-lg">
                  <FileText size={40} className="text-indigo-300" />
                </div>
                <h3 className="mb-2 text-lg font-bold text-slate-700">请选择待审核文件</h3>
                <p className="mb-6 text-sm text-slate-500">点击左侧列表中的文件查看详情并进行审核</p>
                <div className="flex items-center justify-center gap-4 text-xs text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400"></span>
                    通过审核
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400"></span>
                    拒绝文件
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-indigo-400"></span>
                    预览内容
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 拒绝原因弹窗 */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-800">拒绝原因</h3>
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason("");
                }}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="请输入拒绝原因，将通知上传者..."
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
                确认拒绝
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 预览弹窗 */}
      {showPreviewModal && selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl bg-slate-900 shadow-2xl">
            {/* 弹窗头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-700 bg-slate-800 px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400">{selectedRecord.id}</span>
                <span className="text-base font-medium text-white">{selectedRecord.title}</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 rounded-lg bg-slate-700 px-3 py-1.5">
                  <button
                    onClick={() => setPreviewZoom(Math.max(50, previewZoom - 10))}
                    className="rounded p-1 text-slate-400 hover:bg-slate-600 hover:text-white"
                  >
                    <ZoomOut size={16} />
                  </button>
                  <span className="min-w-[3rem] text-center text-xs text-slate-300">{previewZoom}%</span>
                  <button
                    onClick={() => setPreviewZoom(Math.min(200, previewZoom + 10))}
                    className="rounded p-1 text-slate-400 hover:bg-slate-600 hover:text-white"
                  >
                    <ZoomIn size={16} />
                  </button>
                </div>
                <button
                  onClick={() => setShowPreviewModal(false)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-700 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* 预览内容区 */}
            <div className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 overflow-y-auto bg-slate-900 p-8">
                {selectedRecord.previewAvailable ? (
                  <div className="flex min-h-full items-center justify-center">
                    <div
                      className="rounded-xl bg-white shadow-2xl transition-transform"
                      style={{ transform: `scale(${previewZoom / 100})` }}
                    >
                      <div className="w-[600px] p-10">
                        <div className="mb-8 flex items-center justify-center">
                          {React.createElement(getTypeIcon(selectedRecord.type), {
                            size: 80,
                            className: "text-slate-300",
                          })}
                        </div>
                        <h3 className="mb-3 text-center text-xl font-bold text-slate-800">
                          {selectedRecord.title}
                        </h3>
                        <p className="text-center text-sm text-slate-500">
                          {selectedRecord.description}
                        </p>
                        <div className="mt-8 flex flex-wrap justify-center gap-2">
                          {selectedRecord.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-slate-100 px-4 py-1.5 text-sm text-slate-600"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <div className="mt-8 border-t border-slate-100 pt-6">
                          <div className="grid grid-cols-3 gap-4 text-center text-xs text-slate-400">
                            <div>
                              <div className="mb-1 text-slate-600">文件类型</div>
                              {selectedRecord.type.toUpperCase()}
                            </div>
                            <div>
                              <div className="mb-1 text-slate-600">文件大小</div>
                              {selectedRecord.size}
                            </div>
                            <div>
                              <div className="mb-1 text-slate-600">定价</div>
                              ¥{selectedRecord.price}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <FileArchive size={64} className="mb-4 text-slate-500" />
                    <p className="text-slate-400">该文件暂不支持预览</p>
                    <button className="mt-4 flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700">
                      <Download size={16} /> 下载查看
                    </button>
                  </div>
                )}
              </div>

              {/* 底部操作区 */}
              <div className="shrink-0 border-t border-slate-700 bg-slate-800 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-slate-400">
                    <span>上传者: {selectedRecord.uploader.name}</span>
                    <span>信用分: {selectedRecord.uploader.creditScore}</span>
                    <span>风险评分: {selectedRecord.riskScore}/100</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleApprove(selectedRecord)}
                      className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 size={16} /> 通过
                    </button>
                    <button
                      onClick={() => {
                        setShowPreviewModal(false);
                        setShowRejectModal(true);
                      }}
                      className="flex items-center gap-2 rounded-lg border border-red-200 bg-transparent px-4 py-2 text-sm font-medium text-red-400 hover:bg-red-900/20"
                    >
                      <XCircle size={16} /> 拒绝
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
