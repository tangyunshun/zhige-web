"use client";

import { useState, useEffect } from "react";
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
  MoreVertical,
  RefreshCw,
  Filter,
  AlertTriangle,
  CheckCircle2,
  XCircle,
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
  user?: {
    id: string;
    username: string;
    userProfile?: {
      nickname: string | null;
      avatar: string | null;
    } | null;
  } | null;
}

interface ResourceListResponse {
  success: boolean;
  data: {
    list: Resource[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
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
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);
  const [toast, setToast] = useState<{
    show: boolean;
    msg: string;
    type: "success" | "error";
  }>({ show: false, msg: "", type: "success" });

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
        fileType: fileTypeFilter,
      });

      const response = await fetch(`/api/admin/resources?${params}`);
      const data: ResourceListResponse = await response.json();

      if (data.success) {
        setResources(data.data.list);
        setTotal(data.data.total);
        setTotalPages(data.data.totalPages);
      } else {
        showToast("获取资源列表失败", "error");
      }
    } catch (error) {
      console.error("获取资源列表失败:", error);
      showToast("获取资源列表失败", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [page, pageSize, fileTypeFilter]);

  const handleSearch = () => {
    setPage(1);
    fetchResources();
  };

  const handleDelete = async (id: number) => {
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
    return fileTypeIcons[ext] || <FileText size={16} className="text-slate-500" />;
  };

  const fileTypes = [
    { value: "", label: "全部类型" },
    { value: "pdf", label: "PDF" },
    { value: "doc", label: "Word" },
    { value: "xls", label: "Excel" },
    { value: "ppt", label: "PPT" },
    { value: "jpg", label: "图片" },
    { value: "mp4", label: "视频" },
    { value: "mp3", label: "音频" },
    { value: "zip", label: "压缩包" },
  ];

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

      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-800">资源列表</h1>
            <p className="mt-1 text-sm text-slate-500">
              管理平台所有上传的资源文件
            </p>
          </div>
          <button
            onClick={fetchResources}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            刷新
          </button>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
              <Package size={20} className="text-indigo-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">{total}</div>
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
                {resources.reduce((acc, r) => acc + r.downloads, 0)}
              </div>
              <div className="text-xs text-slate-500">总下载量</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-pink-100">
              <Heart size={20} className="text-pink-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {resources.reduce((acc, r) => acc + r.likes, 0)}
              </div>
              <div className="text-xs text-slate-500">总点赞数</div>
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
                {resources.reduce((acc, r) => acc + r.views, 0)}
              </div>
              <div className="text-xs text-slate-500">总浏览量</div>
            </div>
          </div>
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
          onChange={(e) => setFileTypeFilter(e.target.value)}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          {fileTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
        <button
          onClick={handleSearch}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          搜索
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  资源信息
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  作者
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  文件类型
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  价格
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  统计数据
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  上传时间
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <RefreshCw size={24} className="animate-spin text-indigo-500" />
                      <span className="text-sm text-slate-500">加载中...</span>
                    </div>
                  </td>
                </tr>
              ) : resources.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Package size={24} className="text-slate-300" />
                      <span className="text-sm text-slate-500">暂无资源数据</span>
                    </div>
                  </td>
                </tr>
              ) : (
                resources.map((resource) => (
                  <tr key={resource.id} className="hover:bg-slate-50">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-lg ${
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
                        <div className="max-w-[200px]">
                          <div className="truncate font-medium text-slate-800">
                            {resource.title}
                          </div>
                          <div className="truncate text-xs text-slate-500">
                            {resource.description || "暂无描述"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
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
                          {resource.user?.userProfile?.nickname || resource.authorName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        {getFileTypeIcon(resource.fileType)}
                        <div>
                          <div className="text-sm font-medium text-slate-700">
                            {resource.fileType?.toUpperCase() || "未知"}
                          </div>
                          <div className="text-xs text-slate-500">
                            {formatFileSize(resource.fileSize)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm font-medium text-slate-700">
                        {resource.price === 0 ? (
                          <span className="text-emerald-600">免费</span>
                        ) : (
                          <span>
                            {resource.price} {resource.currencyType === "points" ? "积分" : "元"}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Eye size={12} />
                          {resource.views}
                        </span>
                        <span className="flex items-center gap-1">
                          <Download size={12} />
                          {resource.downloads}
                        </span>
                        <span className="flex items-center gap-1">
                          <Heart size={12} />
                          {resource.likes}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm text-slate-600">
                        {formatDate(resource.createdAt)}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => window.open(`/resources/${resource.id}`, "_blank")}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                          title="查看详情"
                        >
                          <Eye size={16} />
                        </button>
                        {showDeleteConfirm === resource.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDelete(resource.id)}
                              className="rounded-lg bg-red-500 px-2 py-1 text-xs text-white hover:bg-red-600"
                            >
                              确认
                            </button>
                            <button
                              onClick={() => setShowDeleteConfirm(null)}
                              className="rounded-lg bg-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-300"
                            >
                              取消
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setShowDeleteConfirm(resource.id)}
                            className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                            title="删除"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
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
            <div className="text-sm text-slate-500">
              共 {total} 条记录，第 {page}/{totalPages} 页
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
    </div>
  );
}
