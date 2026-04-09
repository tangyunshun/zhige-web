"use client";

import { useState, useEffect } from "react";
import AdminHeader from '@/app/admin/components/AdminHeader';
import { getLocalDateParts } from "@/lib/utils";
import {
  Package,
  Search,
  Eye,
  Trash2,
  Download,
  Heart,
  ChevronLeft,
  ChevronRight,
  FileText,
  Image,
  Video,
  Music,
  Archive,
  FileCode,
  RefreshCw,
  Filter,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Edit,
  X,
  Save,
  Star,
  Pin,
  EyeOff,
  ShoppingCart,
  Coins,
  ArrowUpDown,
  Users,
  Ban,
  Check,
  MoreHorizontal,
  Sparkles,
} from "lucide-react";

interface Resource {
  id: number;
  title: string;
  description: string | null;
  price: number;
  views: number;
  downloads: number;
  likes: number;
  purchases: number;
  authorName: string;
  createdAt: string;
  fileType: string;
  fileSize: string;
  currencyType: string;
  tags: string | null;
  fileUrl: string | null;
  uiColor: string;
  status: string;
  isFeatured: boolean;
  isPinned: boolean;
  category: string | null;
  complaintCount: number;
  totalRevenue: number;
  user?: {
    id: string;
    username: string;
    userProfile?: {
      nickname: string | null;
      avatar: string | null;
    } | null;
  } | null;
}

interface ResourceStats {
  total: number;
  totalViews: number;
  totalDownloads: number;
  totalPurchases: number;
  totalRevenue: number;
}

interface ResourceListResponse {
  success: boolean;
  error?: string;
  data: {
    list: Resource[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    stats: ResourceStats;
  };
}

interface Purchase {
  id: string;
  cost: number;
  createdAt: string;
  userId: string;
  user: {
    id: string;
    username: string;
    userProfile?: {
      nickname: string | null;
      avatar: string | null;
    } | null;
  };
}

interface Category {
  id: string;
  name: string;
  slug: string;
  code: string;
}

const fileTypeIcons: Record<string, React.ReactNode> = {
  pdf: <FileText size={16} className="text-red-500" />,
  doc: <FileText size={16} className="text-blue-500" />,
  docx: <FileText size={16} className="text-blue-500" />,
  xls: <FileText size={16} className="text-green-500" />,
  xlsx: <FileText size={16} className="text-green-500" />,
  ppt: <FileText size={16} className="text-orange-500" />,
  pptx: <FileText size={16} className="text-orange-500" />,
  jpg: <Image size={16} className="text-pink-500" />,
  jpeg: <Image size={16} className="text-pink-500" />,
  png: <Image size={16} className="text-pink-500" />,
  gif: <Image size={16} className="text-pink-500" />,
  mp4: <Video size={16} className="text-purple-500" />,
  avi: <Video size={16} className="text-purple-500" />,
  mp3: <Music size={16} className="text-amber-500" />,
  wav: <Music size={16} className="text-amber-500" />,
  zip: <Archive size={16} className="text-emerald-500" />,
  rar: <Archive size={16} className="text-emerald-500" />,
  js: <FileCode size={16} className="text-yellow-500" />,
  ts: <FileCode size={16} className="text-blue-500" />,
  py: <FileCode size={16} className="text-cyan-500" />,
};

export default function AdminResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState("");
  const [fileTypeFilter, setFileTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priceFilter, setPriceFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(
    null,
  );
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const [dropdownDirection, setDropdownDirection] = useState<
    Record<number, "up" | "down">
  >({});
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText: string;
    cancelText: string;
    onConfirm: () => void;
    type?: "danger" | "warning" | "info";
  }>({
    isOpen: false,
    title: "",
    message: "",
    confirmText: "",
    cancelText: "",
    onConfirm: () => {},
  });
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [viewingResource, setViewingResource] = useState<Resource | null>(null);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [showPurchases, setShowPurchases] = useState<number | null>(null);
  const [loadingPurchases, setLoadingPurchases] = useState(false);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [stats, setStats] = useState<ResourceStats>({
    total: 0,
    totalViews: 0,
    totalDownloads: 0,
    totalPurchases: 0,
    totalRevenue: 0,
  });
  const [toast, setToast] = useState<{
    show: boolean;
    msg: string;
    type: "success" | "error";
  }>({ show: false, msg: "", type: "success" });

  // 日期筛选状态
  const { year: currentYear, month: currentMonth } = getLocalDateParts();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(currentYear, currentMonth - 1, 1)
      .toISOString()
      .split("T")[0],
    endDate: new Date(currentYear, currentMonth, 0).toISOString().split("T")[0],
  });
  const [isCustomDateRange, setIsCustomDateRange] = useState(false);

  // 当选择的月份或日期范围变化时，更新 dateFilter
  useEffect(() => {
    if (isCustomDateRange) {
      // 自定义日期范围
      setDateFilter(`${dateRange.startDate},${dateRange.endDate}`);
    } else {
      // 按月份筛选
      const startDate = new Date(selectedYear, selectedMonth - 1, 1)
        .toISOString()
        .split("T")[0];
      const endDate = new Date(selectedYear, selectedMonth, 0)
        .toISOString()
        .split("T")[0];
      setDateFilter(`${startDate},${endDate}`);
    }
  }, [selectedYear, selectedMonth, dateRange, isCustomDateRange]);

  // 批量操作相关状态
  const [selectedResources, setSelectedResources] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3000);
  };

  const fetchResources = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        search,
        category: fileTypeFilter,
        status: statusFilter,
        price: priceFilter,
        date: dateFilter,
        sortBy,
        sortOrder,
      });

      const response = await fetch(`/api/admin/resources?${params}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("服务器返回了非JSON格式的响应");
      }

      const data: ResourceListResponse = await response.json();

      console.log("[前端] 接收到的数据:", data);
      console.log("[前端] 资源列表长度:", data.data?.list?.length);
      console.log("[前端] 总数:", data.data?.total);
      console.log("[前端] 统计数据:", data.data?.stats);

      if (data.success) {
        setResources(data.data.list);
        setTotal(data.data.total);
        setTotalPages(data.data.totalPages);
        setStats(data.data.stats);
      } else {
        showToast(data.error || "获取资源列表失败", "error");
      }
    } catch (error) {
      console.error("获取资源列表失败:", error);
      showToast(
        error instanceof Error ? error.message : "获取资源列表失败",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [
    page,
    pageSize,
    fileTypeFilter,
    statusFilter,
    priceFilter,
    dateFilter,
    sortBy,
    sortOrder,
  ]);

  const handleSearch = () => {
    setPage(1);
    fetchResources();
  };

  // 直接使用静态分类数据，不需要从 API 获取
  useEffect(() => {
    setLoadingCategories(true);
    // 静态分类数据
    const staticCategories = [
      {
        id: "1",
        name: "文档",
        slug: "document",
        code: "document",
        description: "文档类资源",
        icon: "file-text",
        sortOrder: 1,
        isActive: true,
        parentId: null,
        resourceCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        hasChildren: false,
      },
      {
        id: "2",
        name: "图片",
        slug: "image",
        code: "image",
        description: "图片类资源",
        icon: "image",
        sortOrder: 2,
        isActive: true,
        parentId: null,
        resourceCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        hasChildren: false,
      },
      {
        id: "3",
        name: "视频",
        slug: "video",
        code: "video",
        description: "视频类资源",
        icon: "video",
        sortOrder: 3,
        isActive: true,
        parentId: null,
        resourceCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        hasChildren: false,
      },
      {
        id: "4",
        name: "音频",
        slug: "audio",
        code: "audio",
        description: "音频类资源",
        icon: "music",
        sortOrder: 4,
        isActive: true,
        parentId: null,
        resourceCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        hasChildren: false,
      },
      {
        id: "5",
        name: "软件",
        slug: "software",
        code: "software",
        description: "软件类资源",
        icon: "code",
        sortOrder: 5,
        isActive: true,
        parentId: null,
        resourceCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        hasChildren: false,
      },
    ];
    setCategories(staticCategories);
    setLoadingCategories(false);
  }, []);

  const handleDelete = async (id: number) => {
    setIsProcessing(true);
    try {
      const response = await fetch(`/api/admin/resources?id=${id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (data.success) {
        showToast("资源已删除");
        fetchResources();
      } else {
        showToast(data.error || "删除失败", "error");
      }
    } catch (error) {
      showToast("删除失败", "error");
    } finally {
      setShowDeleteConfirm(null);
      setIsProcessing(false);
    }
  };

  const handleResourceAction = async (
    resourceId: number,
    action: string,
    data?: any,
  ) => {
    setIsProcessing(true);
    try {
      const response = await fetch(
        `/api/admin/resources/${resourceId}/actions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ action, data }),
        },
      );
      const result = await response.json();

      if (result.success) {
        showToast("操作成功");
        fetchResources();
      } else {
        showToast(result.error || "操作失败", "error");
      }
    } catch (error) {
      showToast("操作失败", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEdit = async () => {
    if (!editingResource) return;

    if (!editForm.title.trim()) {
      showToast("标题不能为空", "error");
      return;
    }

    const price = parseFloat(editForm.price);
    if (isNaN(price) || price < 0) {
      showToast("请输入有效的价格", "error");
      return;
    }

    setIsEditing(true);
    try {
      await handleResourceAction(editingResource.id, "updateResource", {
        title: editForm.title.trim(),
        description: editForm.description.trim(),
        price,
        category: editForm.category || null,
      });
      setEditingResource(null);
    } catch (error) {
      showToast("更新失败", "error");
    } finally {
      setIsEditing(false);
    }
  };

  const fetchPurchases = async (resourceId: number) => {
    setLoadingPurchases(true);
    try {
      const response = await fetch(
        `/api/admin/resources/${resourceId}/purchases`,
      );
      const data = await response.json();
      if (data.success) {
        setPurchases(data.data.list);
        setShowPurchases(resourceId);
      } else {
        showToast("获取购买记录失败", "error");
      }
    } catch (error) {
      showToast("获取购买记录失败", "error");
    } finally {
      setLoadingPurchases(false);
    }
  };

  const handleRefund = async (purchaseId: string) => {
    setIsProcessing(true);
    try {
      const response = await fetch(
        `/api/admin/purchases/${purchaseId}/refund`,
        {
          method: "POST",
        },
      );
      const data = await response.json();
      if (data.success) {
        showToast("退款成功");
        if (showPurchases) {
          fetchPurchases(showPurchases);
        }
        fetchResources();
      } else {
        showToast(data.error || "退款失败", "error");
      }
    } catch (error) {
      showToast("退款失败", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  // 批量操作处理函数
  const handleBatchAction = async (action: string, status?: string) => {
    if (selectedResources.length === 0) {
      showToast("请选择要操作的资源", "error");
      return;
    }

    setIsProcessing(true);
    try {
      const promises = selectedResources.map(async (resourceId) => {
        const response = await fetch(
          `/api/admin/resources/${resourceId}/actions`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              action: action === "toggleStatus" ? action : action,
              data: action === "toggleStatus" ? { status } : {},
            }),
          },
        );
        return response.json();
      });

      const results = await Promise.all(promises);
      const successCount = results.filter((r) => r.success).length;

      if (successCount > 0) {
        showToast(`成功操作 ${successCount} 个资源`);
        fetchResources();
        setSelectedResources([]);
        setSelectAll(false);
      } else {
        showToast("操作失败", "error");
      }
    } catch (error) {
      showToast("操作失败", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  // 处理单个资源选择
  const handleResourceSelect = (resourceId: number) => {
    setSelectedResources((prev) => {
      if (prev.includes(resourceId)) {
        return prev.filter((id) => id !== resourceId);
      } else {
        return [...prev, resourceId];
      }
    });
  };

  // 处理全选/取消全选
  const handleSelectAll = () => {
    if (selectAll) {
      // 取消全选
      setSelectedResources([]);
      setSelectAll(false);
    } else {
      // 全选当前页面的所有资源（筛选结果集的当前页）
      const allIds = resources.map((r) => r.id);
      setSelectedResources(allIds);
      setSelectAll(true);
    }
  };

  const handleAdminDownload = (resource: Resource) => {
    if (resource.fileUrl) {
      window.open(resource.fileUrl, "_blank");
    } else {
      showToast("文件URL不存在", "error");
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatFileSize = (size: string) => {
    if (!size) return "未知";
    return size;
  };

  const getFileTypeIcon = (type: string) => {
    const ext = type?.toLowerCase().split(".")[0] || type?.toLowerCase();
    return (
      fileTypeIcons[ext] || <FileText size={16} className="text-slate-500" />
    );
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; color: string }> = {
      active: { label: "上架", color: "bg-emerald-100 text-emerald-700" },
      inactive: { label: "下架", color: "bg-amber-100 text-amber-700" },
      deleted: { label: "已删除", color: "bg-red-100 text-red-700" },
    };
    const config = statusMap[status] || {
      label: "未知",
      color: "bg-slate-100 text-slate-700",
    };
    return (
      <span
        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${config.color}`}
      >
        {config.label}
      </span>
    );
  };

  const fileTypes = [
    { value: "", label: "全部类型" },
    ...categories.map((cat) => ({
      key: cat.id,
      value: cat.code,
      label: cat.name,
    })),
  ];

  const statusOptions = [
    { value: "", label: "全部状态" },
    { value: "active", label: "上架" },
    { value: "inactive", label: "下架" },
  ];

  const getFileTypeLabel = (type: string) => {
    if (!type) return "未知";

    const typeLower = type.toLowerCase();

    if (typeLower.includes("/")) {
      if (typeLower.includes("pdf")) return "PDF";
      if (typeLower.includes("wordprocessingml")) return "Word";
      if (typeLower.includes("spreadsheetml")) return "Excel";
      if (typeLower.includes("presentationml")) return "PPT";
      if (typeLower.startsWith("image/")) return "图片";
      if (typeLower.startsWith("video/")) return "视频";
      if (typeLower.startsWith("audio/")) return "音频";
      if (
        typeLower.includes("zip") ||
        typeLower.includes("rar") ||
        typeLower.includes("7z") ||
        typeLower.includes("compressed") ||
        typeLower.includes("archive")
      )
        return "压缩包";
    }

    let ext = typeLower;
    if (typeLower.includes(".")) {
      const parts = typeLower.split(".");
      ext = parts[parts.length - 1];
    }

    const typeMap: { [key: string]: string } = {
      pdf: "PDF",
      doc: "Word",
      docx: "Word",
      xls: "Excel",
      xlsx: "Excel",
      ppt: "PPT",
      pptx: "PPT",
      jpg: "图片",
      jpeg: "图片",
      png: "图片",
      gif: "图片",
      webp: "图片",
      bmp: "图片",
      svg: "图片",
      mp4: "视频",
      avi: "视频",
      mov: "视频",
      mkv: "视频",
      wmv: "视频",
      flv: "视频",
      mp3: "音频",
      wav: "音频",
      flac: "音频",
      aac: "音频",
      ogg: "音频",
      m4a: "音频",
      zip: "压缩包",
      rar: "压缩包",
      "7z": "压缩包",
      tar: "压缩包",
      gz: "压缩包",
    };

    return typeMap[ext] || ext?.toUpperCase() || "未知";
  };

  const priceOptions = [
    { value: "", label: "全部价格" },
    { value: "free", label: "免费" },
    { value: "0-10", label: "0-10积分" },
    { value: "10-50", label: "10-50积分" },
    { value: "50-100", label: "50-100积分" },
    { value: "100+", label: "100积分以上" },
  ];

  const dateOptions = [
    { value: "", label: "全部时间" },
    { value: "today", label: "今天" },
    { value: "week", label: "近一周" },
    { value: "month", label: "近一月" },
    { value: "quarter", label: "近三月" },
    { value: "year", label: "近一年" },
  ];

  const sortOptions = [
    { field: "createdAt", label: "上传时间" },
    { field: "views", label: "浏览量" },
    { field: "downloads", label: "下载量" },
    { field: "likes", label: "点赞数" },
    { field: "purchases", label: "购买数" },
    { field: "price", label: "价格" },
    { field: "totalRevenue", label: "总收益" },
  ];

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  const SortIcon = ({ field }: { field: string }) => {
    if (sortBy !== field)
      return <ArrowUpDown size={12} className="text-slate-400" />;
    return sortOrder === "asc" ? (
      <ChevronLeft size={12} className="rotate-90 text-indigo-600" />
    ) : (
      <ChevronRight size={12} className="-rotate-90 text-indigo-600" />
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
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

      {/* 顶部标题栏 - 包含月份选择 */}
      <AdminHeader
        title="资源管理"
        subtitle="管理平台所有资源文件"
        showDatePicker={true}
        isLoading={isProcessing}
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        setSelectedYear={setSelectedYear}
        setSelectedMonth={setSelectedMonth}
        dateRange={dateRange}
        setDateRange={setDateRange}
        isCustomDateRange={isCustomDateRange}
        setIsCustomDateRange={setIsCustomDateRange}
        triggerRefresh={fetchResources}
      />

      {/* 数据看板 */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
              <Package size={20} className="text-indigo-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {stats.total}
              </div>
              <div className="text-xs text-slate-500">总资源数</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
              <Download size={20} className="text-emerald-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {stats.totalDownloads}
              </div>
              <div className="text-xs text-slate-500">总下载量</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-pink-100">
              <ShoppingCart size={20} className="text-pink-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {stats.totalPurchases}
              </div>
              <div className="text-xs text-slate-500">总购买量</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
              <Eye size={20} className="text-amber-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {stats.totalViews}
              </div>
              <div className="text-xs text-slate-500">总浏览量</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
              <Coins size={20} className="text-green-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {stats.totalRevenue}
              </div>
              <div className="text-xs text-slate-500">总收益(积分)</div>
            </div>
          </div>
        </div>
      </div>

      {/* 智能置顶和精华操作区 */}
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-gradient-to-r from-indigo-50 to-purple-50 p-4">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-indigo-600" />
          <span className="text-sm font-medium text-slate-700">智能推荐</span>
        </div>
        <div className="h-4 w-px bg-slate-300"></div>
        <button
          onClick={async () => {
            setIsProcessing(true);
            try {
              const response = await fetch(
                "/api/admin/resources/auto-featured",
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ action: "autoPinned" }),
                },
              );
              const result = await response.json();
              if (result.success) {
                showToast(result.message);
                fetchResources();
              } else {
                showToast(result.message || "智能置顶失败", "error");
              }
            } catch (error) {
              showToast("智能置顶失败", "error");
            } finally {
              setIsProcessing(false);
            }
          }}
          disabled={isProcessing}
          className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-all hover:bg-amber-600 disabled:opacity-50"
        >
          <Pin size={14} />
          智能置顶
        </button>
        <button
          onClick={async () => {
            setIsProcessing(true);
            try {
              const response = await fetch(
                "/api/admin/resources/auto-featured",
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ action: "autoFeatured" }),
                },
              );
              const result = await response.json();
              if (result.success) {
                showToast(result.message);
                fetchResources();
              } else {
                showToast(result.message || "智能精华失败", "error");
              }
            } catch (error) {
              showToast("智能精华失败", "error");
            } finally {
              setIsProcessing(false);
            }
          }}
          disabled={isProcessing}
          className="flex items-center gap-1.5 rounded-lg bg-yellow-500 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-all hover:bg-yellow-600 disabled:opacity-50"
        >
          <Star size={14} />
          智能精华
        </button>
        <button
          onClick={async () => {
            setIsProcessing(true);
            try {
              const response = await fetch(
                "/api/admin/resources/auto-featured",
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ action: "autoAll" }),
                },
              );
              const result = await response.json();
              if (result.success) {
                showToast(result.message);
                fetchResources();
              } else {
                showToast(result.message || "智能更新失败", "error");
              }
            } catch (error) {
              showToast("智能更新失败", "error");
            } finally {
              setIsProcessing(false);
            }
          }}
          disabled={isProcessing}
          className="flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-all hover:bg-indigo-600 disabled:opacity-50"
        >
          <Sparkles size={14} />
          一键智能更新
        </button>
        <div className="ml-auto text-xs text-slate-500">
          系统将根据阅读量、下载量、购买量自动推荐热门资源
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="搜索资源名称、作者..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <select
          value={fileTypeFilter}
          onChange={(e) => {
            setFileTypeFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          {fileTypes.map((type, index) => (
            <option key={type.value || index} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <select
          value={priceFilter}
          onChange={(e) => {
            const value = e.target.value;
            setPriceFilter(value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          {priceOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <select
          value={dateFilter}
          onChange={(e) => {
            setDateFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          {dateOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <button
          onClick={handleSearch}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          搜索
        </button>
        <button
          onClick={() => {
            setSearch("");
            setFileTypeFilter("");
            setStatusFilter("");
            setPriceFilter("");
            setDateFilter("");
            setSortBy("createdAt");
            setSortOrder("desc");
            setPage(1);
          }}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          重置
        </button>
      </div>

      {/* 批量操作按钮 */}
      {selectedResources.length > 0 && (
        <div className="mb-4 flex items-center gap-2">
          <span className="text-sm text-slate-600">
            已选择 {selectedResources.length} 个资源
          </span>
          <button
            onClick={() => handleBatchAction("toggleStatus", "active")}
            disabled={isProcessing}
            className="rounded-md bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-600 transition-all hover:bg-emerald-100 hover:text-emerald-700 disabled:opacity-50"
          >
            批量上架
          </button>
          <button
            onClick={() => handleBatchAction("toggleStatus", "inactive")}
            disabled={isProcessing}
            className="rounded-md bg-amber-50 px-3 py-1 text-sm font-medium text-amber-600 transition-all hover:bg-amber-100 hover:text-amber-700 disabled:opacity-50"
          >
            批量下架
          </button>
          <button
            onClick={() => handleBatchAction("toggleFeatured", "true")}
            disabled={isProcessing}
            className="rounded-md bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600 transition-all hover:bg-slate-200 hover:text-slate-700 disabled:opacity-50"
          >
            批量推荐
          </button>
          <button
            onClick={() => handleBatchAction("togglePinned", "true")}
            disabled={isProcessing}
            className="rounded-md bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600 transition-all hover:bg-slate-200 hover:text-slate-700 disabled:opacity-50"
          >
            批量置顶
          </button>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                {/* 全选复选框 */}
                <th className="w-10 px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectAll && resources.length > 0}
                    onChange={handleSelectAll}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  资源信息
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  作者
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  分类/类型
                </th>
                <th
                  className="cursor-pointer select-none whitespace-nowrap px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500"
                  onClick={() => handleSort("price")}
                >
                  <div className="flex items-center gap-1">
                    价格
                    <SortIcon field="price" />
                  </div>
                </th>
                <th
                  className="cursor-pointer select-none whitespace-nowrap px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500"
                  onClick={() => handleSort("totalRevenue")}
                >
                  <div className="flex items-center gap-1">
                    收益
                    <SortIcon field="totalRevenue" />
                  </div>
                </th>
                <th
                  className="cursor-pointer select-none whitespace-nowrap px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500"
                  onClick={() => handleSort("createdAt")}
                >
                  <div className="flex items-center gap-1">
                    上传时间
                    <SortIcon field="createdAt" />
                  </div>
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <RefreshCw
                        size={24}
                        className="animate-spin text-indigo-500"
                      />
                      <span className="text-sm text-slate-500">加载中...</span>
                    </div>
                  </td>
                </tr>
              ) : resources.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Package size={24} className="text-slate-300" />
                      <span className="text-sm text-slate-500">
                        暂无资源数据
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                resources.map((resource) => (
                  <tr key={resource.id} className="hover:bg-slate-50">
                    {/* 选择框 */}
                    <td className="px-4 py-4">
                      <input
                        type="checkbox"
                        checked={selectedResources.includes(resource.id)}
                        onChange={() => handleResourceSelect(resource.id)}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                            resource.uiColor === "blue"
                              ? "bg-blue-100"
                              : resource.uiColor === "purple"
                                ? "bg-purple-100"
                                : resource.uiColor === "green"
                                  ? "bg-green-100"
                                  : resource.uiColor === "amber"
                                    ? "bg-amber-100"
                                    : "bg-slate-100"
                          }`}
                        >
                          {getFileTypeIcon(resource.fileType)}
                        </div>
                        <div className="max-w-[180px] lg:max-w-[220px]">
                          <div className="flex items-center gap-2">
                            {resource.isPinned && (
                              <Pin
                                size={14}
                                className="fill-amber-500 text-amber-500"
                              />
                            )}
                            {resource.isFeatured && (
                              <Star
                                size={14}
                                className="fill-yellow-500 text-yellow-500"
                              />
                            )}
                            <div
                              className="truncate font-medium text-slate-800"
                              title={resource.title}
                            >
                              {resource.title}
                            </div>
                          </div>
                          <div className="mt-1 flex items-center gap-2">
                            {getStatusBadge(resource.status)}
                            {resource.complaintCount > 0 && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                                <AlertTriangle size={10} />
                                {resource.complaintCount}
                              </span>
                            )}
                          </div>
                          <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
                            <span
                              className="flex items-center gap-1"
                              title="浏览量"
                            >
                              <Eye size={12} />
                              {resource.views}
                            </span>
                            <span
                              className="flex items-center gap-1"
                              title="下载量"
                            >
                              <Download size={12} />
                              {resource.downloads}
                            </span>
                            <span
                              className="flex items-center gap-1"
                              title="点赞数"
                            >
                              <Heart size={12} />
                              {resource.likes}
                            </span>
                            <span
                              className="flex items-center gap-1"
                              title="购买数"
                            >
                              <ShoppingCart size={12} />
                              {resource.purchases}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <div className="flex items-center gap-2">
                        {resource.user?.userProfile?.avatar ? (
                          <img
                            src={resource.user.userProfile.avatar}
                            alt=""
                            className="h-6 w-6 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-xs font-medium text-indigo-600">
                            {resource.authorName?.charAt(0) || "U"}
                          </div>
                        )}
                        <span className="text-sm text-slate-600">
                          {resource.user?.userProfile?.nickname ||
                            resource.authorName}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <div className="space-y-1">
                        {resource.category && (
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                            {resource.category}
                          </span>
                        )}
                        <div className="flex items-center gap-2">
                          {getFileTypeIcon(resource.fileType)}
                          <span className="text-sm text-slate-600">
                            {getFileTypeLabel(resource.fileType)}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400">
                          {formatFileSize(resource.fileSize)}
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <div className="text-sm font-medium text-slate-700">
                        {resource.price === 0 ? (
                          <span className="text-emerald-600">免费</span>
                        ) : (
                          <span>
                            {resource.price}{" "}
                            {resource.currencyType === "points" ? "积分" : "元"}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <div className="text-sm font-medium text-green-600">
                        {resource.totalRevenue} 积分
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <div className="text-sm text-slate-600">
                        {formatDate(resource.createdAt)}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {/* 主要操作 - 编辑 */}
                        {resource.status === "inactive" && (
                          <button
                            onClick={() => {
                              setEditingResource(resource);
                              setEditForm({
                                title: resource.title,
                                description: resource.description || "",
                                price: resource.price.toString(),
                                category: resource.category || "",
                              });
                            }}
                            className="flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-600 transition-all hover:bg-indigo-100 hover:text-indigo-700"
                            title="编辑"
                          >
                            <Edit size={12} />
                            编辑
                          </button>
                        )}

                        {/* 主要操作 - 上架/下架 */}
                        {resource.status === "active" ? (
                          <button
                            onClick={() => {
                              setConfirmDialog({
                                isOpen: true,
                                title: "确认下架",
                                message: `确定要下架资源"${resource.title}"吗？下架后用户将无法购买和下载该资源。`,
                                confirmText: "确认下架",
                                cancelText: "取消",
                                type: "warning",
                                onConfirm: () => {
                                  handleResourceAction(
                                    resource.id,
                                    "toggleStatus",
                                    {
                                      status: "inactive",
                                    },
                                  );
                                  setConfirmDialog((prev) => ({
                                    ...prev,
                                    isOpen: false,
                                  }));
                                },
                              });
                            }}
                            disabled={isProcessing}
                            className="flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-600 transition-all hover:bg-amber-100 hover:text-amber-700 disabled:opacity-50"
                            title="下架"
                          >
                            <EyeOff size={12} />
                            下架
                          </button>
                        ) : resource.status === "inactive" ? (
                          <button
                            onClick={() => {
                              setConfirmDialog({
                                isOpen: true,
                                title: "确认上架",
                                message: `确定要上架资源"${resource.title}"吗？上架后用户将可以购买和下载该资源。`,
                                confirmText: "确认上架",
                                cancelText: "取消",
                                type: "info",
                                onConfirm: () => {
                                  handleResourceAction(
                                    resource.id,
                                    "toggleStatus",
                                    {
                                      status: "active",
                                    },
                                  );
                                  setConfirmDialog((prev) => ({
                                    ...prev,
                                    isOpen: false,
                                  }));
                                },
                              });
                            }}
                            disabled={isProcessing}
                            className="flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-600 transition-all hover:bg-emerald-100 hover:text-emerald-700 disabled:opacity-50"
                            title="上架"
                          >
                            <Check size={12} />
                            上架
                          </button>
                        ) : null}

                        {/* 更多操作下拉菜单 */}
                        <div className="relative">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (openDropdownId !== resource.id) {
                                // 计算按钮位置，判断是否需要向上展开
                                const rect =
                                  e.currentTarget.getBoundingClientRect();
                                const viewportHeight = window.innerHeight;
                                const dropdownHeight = 200; // 估计下拉菜单高度

                                if (
                                  rect.bottom + dropdownHeight >
                                  viewportHeight
                                ) {
                                  setDropdownDirection({
                                    ...dropdownDirection,
                                    [resource.id]: "up",
                                  });
                                } else {
                                  setDropdownDirection({
                                    ...dropdownDirection,
                                    [resource.id]: "down",
                                  });
                                }
                              }
                              setOpenDropdownId(
                                openDropdownId === resource.id
                                  ? null
                                  : resource.id,
                              );
                            }}
                            className="flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 transition-all hover:bg-slate-200 hover:text-slate-800"
                          >
                            <MoreHorizontal size={12} />
                            更多
                          </button>

                          {openDropdownId === resource.id && (
                            <>
                              {/* 遮罩层 - 点击关闭下拉菜单 */}
                              <div
                                className="fixed inset-0 z-[60]"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenDropdownId(null);
                                }}
                              />
                              {/* 下拉菜单 - 智能展开方向 */}
                              <div
                                className={`absolute right-0 z-[70] w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-lg ${
                                  dropdownDirection[resource.id] === "up"
                                    ? "bottom-full mb-1"
                                    : "top-full mt-1"
                                }`}
                              >
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenDropdownId(null);
                                    setViewingResource(resource);
                                  }}
                                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-700 transition-colors hover:bg-purple-50 hover:text-purple-700"
                                >
                                  <FileText
                                    size={14}
                                    className="text-purple-500"
                                  />
                                  资源详情
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenDropdownId(null);
                                    handleAdminDownload(resource);
                                  }}
                                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
                                >
                                  <Download
                                    size={14}
                                    className="text-emerald-500"
                                  />
                                  管理员下载
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenDropdownId(null);
                                    fetchPurchases(resource.id);
                                  }}
                                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-700"
                                >
                                  <Users size={14} className="text-blue-500" />
                                  购买记录
                                </button>
                                <div className="my-1 border-t border-slate-100"></div>
                                {/* 下架状态显示删除按钮，上架状态显示精选和置顶按钮 */}
                                {resource.status === "inactive" ? (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenDropdownId(null);
                                      setConfirmDialog({
                                        isOpen: true,
                                        title: "确认删除",
                                        message: `确定要删除资源"${resource.title}"吗？此操作不可恢复，该资源的所有数据将被永久删除。`,
                                        confirmText: "确认删除",
                                        cancelText: "取消",
                                        type: "danger",
                                        onConfirm: () => {
                                          handleDelete(resource.id);
                                          setConfirmDialog((prev) => ({
                                            ...prev,
                                            isOpen: false,
                                          }));
                                        },
                                      });
                                    }}
                                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-red-600 transition-colors hover:bg-red-50"
                                  >
                                    <Trash2 size={14} />
                                    删除
                                  </button>
                                ) : (
                                  <>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenDropdownId(null);
                                        handleResourceAction(
                                          resource.id,
                                          "toggleFeatured",
                                          {
                                            isFeatured: !resource.isFeatured,
                                          },
                                        );
                                      }}
                                      disabled={isProcessing}
                                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-700 transition-colors hover:bg-yellow-50 hover:text-yellow-700 disabled:opacity-50"
                                    >
                                      <Star
                                        size={14}
                                        className={
                                          resource.isFeatured
                                            ? "fill-yellow-500 text-yellow-500"
                                            : "text-yellow-500"
                                        }
                                      />
                                      {resource.isFeatured
                                        ? "取消精选"
                                        : "设为精选"}
                                    </button>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenDropdownId(null);
                                        handleResourceAction(
                                          resource.id,
                                          "togglePinned",
                                          {
                                            isPinned: !resource.isPinned,
                                          },
                                        );
                                      }}
                                      disabled={isProcessing}
                                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-700 transition-colors hover:bg-amber-50 hover:text-amber-700 disabled:opacity-50"
                                    >
                                      <Pin
                                        size={14}
                                        className={
                                          resource.isPinned
                                            ? "fill-amber-500 text-amber-500"
                                            : "text-amber-500"
                                        }
                                      />
                                      {resource.isPinned
                                        ? "取消置顶"
                                        : "设为置顶"}
                                    </button>
                                  </>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500">
                共 {total} 条记录，第 {page}/{totalPages} 页
              </span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm text-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value={10}>10条/页</option>
                <option value={20}>20条/页</option>
                <option value={50}>50条/页</option>
                <option value={100}>100条/页</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft size={16} />
                上一页
              </button>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                下一页
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {editingResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="shrink-0 border-b border-slate-200 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-800">
                  编辑资源
                </h3>
                <button
                  onClick={() => setEditingResource(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    标题 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editForm.title}
                    onChange={(e) =>
                      setEditForm({ ...editForm, title: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="请输入资源标题"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    描述
                  </label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm({ ...editForm, description: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="请输入资源描述"
                    rows={3}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    价格（积分）
                  </label>
                  <input
                    type="number"
                    value={editForm.price}
                    onChange={(e) =>
                      setEditForm({ ...editForm, price: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="0 表示免费"
                    min="0"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    分类
                  </label>
                  <select
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm({ ...editForm, category: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">请选择分类</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="sticky bottom-0 shrink-0 border-t border-slate-200 bg-white px-6 py-4">
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setEditingResource(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  onClick={handleEdit}
                  disabled={isEditing}
                  className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isEditing ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  {isEditing ? "保存中..." : "保存"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {viewingResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="shrink-0 border-b border-slate-200 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-800">
                  资源详情
                </h3>
                <button
                  onClick={() => setViewingResource(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-xl ${
                      viewingResource.uiColor === "blue"
                        ? "bg-blue-100"
                        : viewingResource.uiColor === "purple"
                          ? "bg-purple-100"
                          : viewingResource.uiColor === "green"
                            ? "bg-green-100"
                            : viewingResource.uiColor === "amber"
                              ? "bg-amber-100"
                              : "bg-slate-100"
                    }`}
                  >
                    {getFileTypeIcon(viewingResource.fileType)}
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-slate-800">
                      {viewingResource.title}
                    </h4>
                    <div className="mt-1 flex items-center gap-2">
                      {getStatusBadge(viewingResource.status)}
                      {viewingResource.isFeatured && (
                        <span className="inline-flex items-center rounded-full bg-yellow-100 px-2 py-0.5 text-xs text-yellow-700">
                          <Star size={12} className="mr-1 fill-yellow-500" />
                          精选
                        </span>
                      )}
                      {viewingResource.isPinned && (
                        <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700">
                          <Pin size={12} className="mr-1 fill-amber-500" />
                          置顶
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg bg-slate-50 p-3">
                    <div className="text-xs text-slate-500">价格</div>
                    <div className="text-lg font-semibold text-slate-800">
                      {viewingResource.price === 0
                        ? "免费"
                        : `${viewingResource.price} 积分`}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <div className="text-xs text-slate-500">总收益</div>
                    <div className="text-lg font-semibold text-green-600">
                      {viewingResource.totalRevenue} 积分
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <div className="text-xs text-slate-500">文件类型</div>
                    <div className="text-sm font-medium text-slate-800">
                      {getFileTypeLabel(viewingResource.fileType)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <div className="text-xs text-slate-500">文件大小</div>
                    <div className="text-sm font-medium text-slate-800">
                      {formatFileSize(viewingResource.fileSize)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <div className="text-xs text-slate-500">分类</div>
                    <div className="text-sm font-medium text-slate-800">
                      {viewingResource.category || "未分类"}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <div className="text-xs text-slate-500">投诉数</div>
                    <div className="text-sm font-medium text-slate-800">
                      {viewingResource.complaintCount}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-3">
                  <div className="rounded-lg bg-slate-50 p-3 text-center">
                    <div className="text-lg font-bold text-slate-800">
                      {viewingResource.views}
                    </div>
                    <div className="text-xs text-slate-500">浏览</div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3 text-center">
                    <div className="text-lg font-bold text-slate-800">
                      {viewingResource.downloads}
                    </div>
                    <div className="text-xs text-slate-500">下载</div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3 text-center">
                    <div className="text-lg font-bold text-slate-800">
                      {viewingResource.likes}
                    </div>
                    <div className="text-xs text-slate-500">点赞</div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3 text-center">
                    <div className="text-lg font-bold text-slate-800">
                      {viewingResource.purchases}
                    </div>
                    <div className="text-xs text-slate-500">购买</div>
                  </div>
                </div>

                {viewingResource.description && (
                  <div>
                    <div className="mb-1 text-xs text-slate-500">描述</div>
                    <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                      {viewingResource.description}
                    </div>
                  </div>
                )}

                <div>
                  <div className="mb-1 text-xs text-slate-500">上传时间</div>
                  <div className="text-sm text-slate-700">
                    {formatDate(viewingResource.createdAt)}
                  </div>
                </div>
              </div>
            </div>
            <div className="sticky bottom-0 shrink-0 border-t border-slate-200 bg-white px-6 py-4">
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setViewingResource(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  关闭
                </button>
                <button
                  onClick={() => handleAdminDownload(viewingResource)}
                  className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                >
                  <Download size={16} />
                  管理员下载
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showPurchases !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="shrink-0 border-b border-slate-200 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-800">
                  购买记录
                </h3>
                <button
                  onClick={() => {
                    setShowPurchases(null);
                    setPurchases([]);
                  }}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {loadingPurchases ? (
                <div className="px-6 py-12 text-center">
                  <RefreshCw
                    size={24}
                    className="mx-auto animate-spin text-indigo-500"
                  />
                  <span className="mt-2 block text-sm text-slate-500">
                    加载中...
                  </span>
                </div>
              ) : purchases.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <ShoppingCart size={24} className="mx-auto text-slate-300" />
                  <span className="mt-2 block text-sm text-slate-500">
                    暂无购买记录
                  </span>
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {purchases.map((purchase) => (
                    <div
                      key={purchase.id}
                      className="flex items-center justify-between px-6 py-4"
                    >
                      <div className="flex items-center gap-3">
                        {purchase.user.userProfile?.avatar ? (
                          <img
                            src={purchase.user.userProfile.avatar}
                            alt=""
                            className="h-8 w-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-medium text-indigo-600">
                            {purchase.user.userProfile?.nickname?.charAt(0) ||
                              purchase.user.username.charAt(0)}
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-medium text-slate-800">
                            {purchase.user.userProfile?.nickname ||
                              purchase.user.username}
                          </div>
                          <div className="text-xs text-slate-500">
                            {formatDate(purchase.createdAt)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-sm font-medium text-slate-700">
                          {purchase.cost} 积分
                        </div>
                        <button
                          onClick={() => handleRefund(purchase.id)}
                          disabled={isProcessing}
                          className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 disabled:opacity-50"
                        >
                          退款
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="sticky bottom-0 shrink-0 border-t border-slate-200 bg-white px-6 py-4">
              <button
                onClick={() => {
                  setShowPurchases(null);
                  setPurchases([]);
                }}
                className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 确认对话框 */}
      {confirmDialog.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3
              className={`text-lg font-bold ${
                confirmDialog.type === "danger"
                  ? "text-red-600"
                  : confirmDialog.type === "warning"
                    ? "text-amber-600"
                    : "text-blue-600"
              }`}
            >
              {confirmDialog.title}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              {confirmDialog.message}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() =>
                  setConfirmDialog((prev) => ({ ...prev, isOpen: false }))
                }
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                {confirmDialog.cancelText}
              </button>
              <button
                onClick={confirmDialog.onConfirm}
                className={`rounded-lg px-4 py-2 text-sm font-medium text-white ${
                  confirmDialog.type === "danger"
                    ? "bg-red-500 hover:bg-red-600"
                    : confirmDialog.type === "warning"
                      ? "bg-amber-500 hover:bg-amber-600"
                      : "bg-blue-500 hover:bg-blue-600"
                }`}
              >
                {confirmDialog.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
