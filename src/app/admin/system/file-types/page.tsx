"use client";

import { useState } from "react";
import {
  FileText,
  Image,
  Video,
  Music,
  Archive,
  FileCode,
  FileSpreadsheet,
  Plus,
  Search,
  Settings,
  Eye,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Download,
  Upload,
  Filter,
  MoreVertical,
  ChevronDown,
  Info,
  Shield,
  HardDrive,
} from "lucide-react";

interface FileExtension {
  id: string;
  ext: string;
  isActive: boolean;
  maxSize: number;
  allowPreview: boolean;
  needReview: boolean;
  icon: string;
  mimeType: string;
}

interface FileTypeCategory {
  id: string;
  name: string;
  icon: any;
  color: string;
  bgColor: string;
  description: string;
  extensions: FileExtension[];
  totalCount: number;
  activeCount: number;
}

const initialCategories: FileTypeCategory[] = [
  {
    id: "image",
    name: "图片文件",
    icon: Image,
    color: "text-pink-500",
    bgColor: "bg-pink-50",
    description: "支持常见图片格式，自动生成缩略图",
    extensions: [
      {
        id: "1",
        ext: "jpg",
        isActive: true,
        maxSize: 20,
        allowPreview: true,
        needReview: false,
        icon: "🖼️",
        mimeType: "image/jpeg",
      },
      {
        id: "2",
        ext: "jpeg",
        isActive: true,
        maxSize: 20,
        allowPreview: true,
        needReview: false,
        icon: "🖼️",
        mimeType: "image/jpeg",
      },
      {
        id: "3",
        ext: "png",
        isActive: true,
        maxSize: 30,
        allowPreview: true,
        needReview: false,
        icon: "🖼️",
        mimeType: "image/png",
      },
      {
        id: "4",
        ext: "gif",
        isActive: true,
        maxSize: 15,
        allowPreview: true,
        needReview: false,
        icon: "🖼️",
        mimeType: "image/gif",
      },
      {
        id: "5",
        ext: "webp",
        isActive: true,
        maxSize: 25,
        allowPreview: true,
        needReview: false,
        icon: "🖼️",
        mimeType: "image/webp",
      },
      {
        id: "6",
        ext: "svg",
        isActive: false,
        maxSize: 5,
        allowPreview: true,
        needReview: true,
        icon: "🖼️",
        mimeType: "image/svg+xml",
      },
      {
        id: "7",
        ext: "bmp",
        isActive: false,
        maxSize: 50,
        allowPreview: true,
        needReview: false,
        icon: "🖼️",
        mimeType: "image/bmp",
      },
    ],
    totalCount: 7,
    activeCount: 5,
  },
  {
    id: "document",
    name: "文档文件",
    icon: FileText,
    color: "text-blue-500",
    bgColor: "bg-blue-50",
    description: "支持办公文档格式，可在线预览",
    extensions: [
      {
        id: "8",
        ext: "pdf",
        isActive: true,
        maxSize: 50,
        allowPreview: true,
        needReview: false,
        icon: "📄",
        mimeType: "application/pdf",
      },
      {
        id: "9",
        ext: "doc",
        isActive: true,
        maxSize: 30,
        allowPreview: true,
        needReview: false,
        icon: "📝",
        mimeType: "application/msword",
      },
      {
        id: "10",
        ext: "docx",
        isActive: true,
        maxSize: 30,
        allowPreview: true,
        needReview: false,
        icon: "📝",
        mimeType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      },
      {
        id: "11",
        ext: "xls",
        isActive: true,
        maxSize: 30,
        allowPreview: true,
        needReview: false,
        icon: "📊",
        mimeType: "application/vnd.ms-excel",
      },
      {
        id: "12",
        ext: "xlsx",
        isActive: true,
        maxSize: 30,
        allowPreview: true,
        needReview: false,
        icon: "📊",
        mimeType:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
      {
        id: "13",
        ext: "ppt",
        isActive: true,
        maxSize: 50,
        allowPreview: true,
        needReview: false,
        icon: "📽️",
        mimeType: "application/vnd.ms-powerpoint",
      },
      {
        id: "14",
        ext: "pptx",
        isActive: true,
        maxSize: 50,
        allowPreview: true,
        needReview: false,
        icon: "📽️",
        mimeType:
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      },
      {
        id: "15",
        ext: "txt",
        isActive: true,
        maxSize: 5,
        allowPreview: true,
        needReview: false,
        icon: "📃",
        mimeType: "text/plain",
      },
    ],
    totalCount: 8,
    activeCount: 8,
  },
  {
    id: "video",
    name: "视频文件",
    icon: Video,
    color: "text-purple-500",
    bgColor: "bg-purple-50",
    description: "支持主流视频格式，自动转码",
    extensions: [
      {
        id: "16",
        ext: "mp4",
        isActive: true,
        maxSize: 500,
        allowPreview: true,
        needReview: true,
        icon: "🎬",
        mimeType: "video/mp4",
      },
      {
        id: "17",
        ext: "avi",
        isActive: false,
        maxSize: 500,
        allowPreview: false,
        needReview: true,
        icon: "🎬",
        mimeType: "video/x-msvideo",
      },
      {
        id: "18",
        ext: "mov",
        isActive: false,
        maxSize: 500,
        allowPreview: false,
        needReview: true,
        icon: "🎬",
        mimeType: "video/quicktime",
      },
      {
        id: "19",
        ext: "wmv",
        isActive: false,
        maxSize: 300,
        allowPreview: false,
        needReview: true,
        icon: "🎬",
        mimeType: "video/x-ms-wmv",
      },
      {
        id: "20",
        ext: "flv",
        isActive: false,
        maxSize: 200,
        allowPreview: false,
        needReview: true,
        icon: "🎬",
        mimeType: "video/x-flv",
      },
      {
        id: "21",
        ext: "mkv",
        isActive: false,
        maxSize: 500,
        allowPreview: false,
        needReview: true,
        icon: "🎬",
        mimeType: "video/x-matroska",
      },
    ],
    totalCount: 6,
    activeCount: 1,
  },
  {
    id: "audio",
    name: "音频文件",
    icon: Music,
    color: "text-amber-500",
    bgColor: "bg-amber-50",
    description: "支持常见音频格式，在线播放",
    extensions: [
      {
        id: "22",
        ext: "mp3",
        isActive: true,
        maxSize: 50,
        allowPreview: true,
        needReview: false,
        icon: "🎵",
        mimeType: "audio/mpeg",
      },
      {
        id: "23",
        ext: "wav",
        isActive: true,
        maxSize: 100,
        allowPreview: true,
        needReview: false,
        icon: "🎵",
        mimeType: "audio/wav",
      },
      {
        id: "24",
        ext: "flac",
        isActive: false,
        maxSize: 200,
        allowPreview: true,
        needReview: false,
        icon: "🎵",
        mimeType: "audio/flac",
      },
      {
        id: "25",
        ext: "aac",
        isActive: true,
        maxSize: 50,
        allowPreview: true,
        needReview: false,
        icon: "🎵",
        mimeType: "audio/aac",
      },
      {
        id: "26",
        ext: "ogg",
        isActive: false,
        maxSize: 50,
        allowPreview: true,
        needReview: false,
        icon: "🎵",
        mimeType: "audio/ogg",
      },
    ],
    totalCount: 5,
    activeCount: 3,
  },
  {
    id: "archive",
    name: "压缩文件",
    icon: Archive,
    color: "text-emerald-500",
    bgColor: "bg-emerald-50",
    description: "支持常见压缩格式，自动解压预览",
    extensions: [
      {
        id: "27",
        ext: "zip",
        isActive: true,
        maxSize: 100,
        allowPreview: false,
        needReview: true,
        icon: "📦",
        mimeType: "application/zip",
      },
      {
        id: "28",
        ext: "rar",
        isActive: true,
        maxSize: 100,
        allowPreview: false,
        needReview: true,
        icon: "📦",
        mimeType: "application/x-rar-compressed",
      },
      {
        id: "29",
        ext: "7z",
        isActive: false,
        maxSize: 100,
        allowPreview: false,
        needReview: true,
        icon: "📦",
        mimeType: "application/x-7z-compressed",
      },
      {
        id: "30",
        ext: "tar",
        isActive: false,
        maxSize: 100,
        allowPreview: false,
        needReview: true,
        icon: "📦",
        mimeType: "application/x-tar",
      },
      {
        id: "31",
        ext: "gz",
        isActive: false,
        maxSize: 100,
        allowPreview: false,
        needReview: true,
        icon: "📦",
        mimeType: "application/gzip",
      },
    ],
    totalCount: 5,
    activeCount: 2,
  },
  {
    id: "code",
    name: "代码文件",
    icon: FileCode,
    color: "text-cyan-500",
    bgColor: "bg-cyan-50",
    description: "支持源代码文件，语法高亮预览",
    extensions: [
      {
        id: "32",
        ext: "js",
        isActive: true,
        maxSize: 5,
        allowPreview: true,
        needReview: true,
        icon: "📜",
        mimeType: "text/javascript",
      },
      {
        id: "33",
        ext: "ts",
        isActive: true,
        maxSize: 5,
        allowPreview: true,
        needReview: true,
        icon: "📜",
        mimeType: "text/typescript",
      },
      {
        id: "34",
        ext: "py",
        isActive: true,
        maxSize: 5,
        allowPreview: true,
        needReview: true,
        icon: "🐍",
        mimeType: "text/x-python",
      },
      {
        id: "35",
        ext: "java",
        isActive: true,
        maxSize: 5,
        allowPreview: true,
        needReview: true,
        icon: "☕",
        mimeType: "text/x-java",
      },
      {
        id: "36",
        ext: "html",
        isActive: true,
        maxSize: 5,
        allowPreview: true,
        needReview: true,
        icon: "🌐",
        mimeType: "text/html",
      },
      {
        id: "37",
        ext: "css",
        isActive: true,
        maxSize: 5,
        allowPreview: true,
        needReview: true,
        icon: "🎨",
        mimeType: "text/css",
      },
      {
        id: "38",
        ext: "json",
        isActive: true,
        maxSize: 5,
        allowPreview: true,
        needReview: false,
        icon: "📋",
        mimeType: "application/json",
      },
      {
        id: "39",
        ext: "xml",
        isActive: true,
        maxSize: 5,
        allowPreview: true,
        needReview: false,
        icon: "📋",
        mimeType: "application/xml",
      },
    ],
    totalCount: 8,
    activeCount: 8,
  },
];

export default function FileTypesPage() {
  const [categories, setCategories] = useState(initialCategories);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingExt, setEditingExt] = useState<FileExtension | null>(null);
  const [toast, setToast] = useState({
    show: false,
    msg: "",
    type: "success" as "success" | "error",
  });

  const [newExtForm, setNewExtForm] = useState({
    ext: "",
    categoryId: "",
    maxSize: 10,
    allowPreview: true,
    needReview: false,
    mimeType: "",
  });

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3000);
  };

  const toggleExtension = (categoryId: string, extId: string) => {
    setCategories(
      categories.map((cat) => {
        if (cat.id === categoryId) {
          const newExtensions = cat.extensions.map((ext) =>
            ext.id === extId ? { ...ext, isActive: !ext.isActive } : ext,
          );
          return {
            ...cat,
            extensions: newExtensions,
            activeCount: newExtensions.filter((e) => e.isActive).length,
          };
        }
        return cat;
      }),
    );
    showToast("状态已更新");
  };

  const handleAddExtension = () => {
    if (!newExtForm.ext.trim() || !newExtForm.categoryId) {
      showToast("请填写完整信息", "error");
      return;
    }
    const newExt: FileExtension = {
      id: `${Date.now()}`,
      ext: newExtForm.ext.toLowerCase(),
      isActive: true,
      maxSize: newExtForm.maxSize,
      allowPreview: newExtForm.allowPreview,
      needReview: newExtForm.needReview,
      icon: "📄",
      mimeType: newExtForm.mimeType || "application/octet-stream",
    };
    setCategories(
      categories.map((cat) => {
        if (cat.id === newExtForm.categoryId) {
          return {
            ...cat,
            extensions: [...cat.extensions, newExt],
            totalCount: cat.totalCount + 1,
            activeCount: cat.activeCount + 1,
          };
        }
        return cat;
      }),
    );
    setShowAddModal(false);
    setNewExtForm({
      ext: "",
      categoryId: "",
      maxSize: 10,
      allowPreview: true,
      needReview: false,
      mimeType: "",
    });
    showToast("文件类型添加成功");
  };

  const handleEditExtension = () => {
    if (!editingExt) return;
    setCategories(
      categories.map((cat) => ({
        ...cat,
        extensions: cat.extensions.map((ext) =>
          ext.id === editingExt.id ? editingExt : ext,
        ),
      })),
    );
    setShowEditModal(false);
    setEditingExt(null);
    showToast("修改已保存");
  };

  const handleDeleteExtension = (categoryId: string, extId: string) => {
    setCategories(
      categories.map((cat) => {
        if (cat.id === categoryId) {
          const newExtensions = cat.extensions.filter((e) => e.id !== extId);
          return {
            ...cat,
            extensions: newExtensions,
            totalCount: newExtensions.length,
            activeCount: newExtensions.filter((e) => e.isActive).length,
          };
        }
        return cat;
      }),
    );
    showToast("已删除文件类型");
  };

  const filteredCategories = categories.filter((cat) => {
    if (selectedCategory && cat.id !== selectedCategory) return false;
    if (searchQuery) {
      return cat.extensions.some((ext) =>
        ext.ext.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }
    return true;
  });

  const totalExtensions = categories.reduce(
    (acc, cat) => acc + cat.totalCount,
    0,
  );
  const activeExtensions = categories.reduce(
    (acc, cat) => acc + cat.activeCount,
    0,
  );

  return (
    <div className="relative min-h-screen w-full bg-[#F8FAFC] p-4 pb-24 font-sans text-slate-800 md:p-6 lg:p-8">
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
            <h1 className="text-xl font-bold text-slate-800">文件类型管理</h1>
            <p className="mt-1 text-sm text-slate-500">
              管理平台支持的文件格式与上传规则
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Plus size={16} />
              添加类型
            </button>
          </div>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
              <FileText size={20} className="text-indigo-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {totalExtensions}
              </div>
              <div className="text-xs text-slate-500">总类型数</div>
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
                {activeExtensions}
              </div>
              <div className="text-xs text-slate-500">已启用</div>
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
                {categories.reduce(
                  (acc, cat) =>
                    acc + cat.extensions.filter((e) => e.allowPreview).length,
                  0,
                )}
              </div>
              <div className="text-xs text-slate-500">支持预览</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
              <Shield size={20} className="text-purple-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {categories.reduce(
                  (acc, cat) =>
                    acc + cat.extensions.filter((e) => e.needReview).length,
                  0,
                )}
              </div>
              <div className="text-xs text-slate-500">需审核</div>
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
            placeholder="搜索文件后缀..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              selectedCategory === null
                ? "bg-indigo-100 text-indigo-600"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            全部
          </button>
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  selectedCategory === cat.id
                    ? "bg-indigo-100 text-indigo-600"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon size={14} />
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredCategories.map((category) => {
          const Icon = category.icon;
          return (
            <div
              key={category.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div
                className={`px-4 py-3 ${category.bgColor} border-b border-slate-100`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon size={18} className={category.color} />
                    <span className="font-medium text-slate-800">
                      {category.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="font-medium text-slate-800">
                      {category.activeCount}
                    </span>
                    <span className="text-slate-400">/</span>
                    <span className="text-slate-500">
                      {category.totalCount}
                    </span>
                  </div>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {category.description}
                </p>
              </div>

              <div className="max-h-64 overflow-y-auto p-3">
                <div className="space-y-2">
                  {category.extensions.map((ext) => (
                    <div
                      key={ext.id}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 transition-colors ${
                        ext.isActive
                          ? "border-slate-200 bg-white hover:border-indigo-200"
                          : "border-slate-100 bg-slate-50 opacity-60"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base">{ext.icon}</span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-medium text-slate-700">
                              .{ext.ext}
                            </span>
                            {ext.allowPreview && (
                              <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-600">
                                预览
                              </span>
                            )}
                            {ext.needReview && (
                              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-600">
                                审核
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {ext.maxSize}MB
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingExt(ext);
                            setShowEditModal(true);
                          }}
                          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          onClick={() => toggleExtension(category.id, ext.id)}
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                            ext.isActive ? "bg-indigo-600" : "bg-slate-200"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              ext.isActive ? "translate-x-4" : "translate-x-0.5"
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h3 className="font-bold text-slate-800">添加文件类型</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle size={20} />
              </button>
            </div>
            <div className="space-y-4 p-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  文件后缀
                </label>
                <input
                  type="text"
                  value={newExtForm.ext}
                  onChange={(e) =>
                    setNewExtForm({ ...newExtForm, ext: e.target.value })
                  }
                  placeholder="例如: pdf"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  所属分类
                </label>
                <select
                  value={newExtForm.categoryId}
                  onChange={(e) =>
                    setNewExtForm({ ...newExtForm, categoryId: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="">请选择分类</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  最大文件大小 (MB)
                </label>
                <input
                  type="number"
                  value={newExtForm.maxSize}
                  onChange={(e) =>
                    setNewExtForm({
                      ...newExtForm,
                      maxSize: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  MIME类型
                </label>
                <input
                  type="text"
                  value={newExtForm.mimeType}
                  onChange={(e) =>
                    setNewExtForm({ ...newExtForm, mimeType: e.target.value })
                  }
                  placeholder="例如: application/pdf"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={newExtForm.allowPreview}
                    onChange={(e) =>
                      setNewExtForm({
                        ...newExtForm,
                        allowPreview: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  <span className="text-sm text-slate-600">支持预览</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={newExtForm.needReview}
                    onChange={(e) =>
                      setNewExtForm({
                        ...newExtForm,
                        needReview: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  <span className="text-sm text-slate-600">需要审核</span>
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 px-4 py-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleAddExtension}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                添加
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && editingExt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h3 className="font-bold text-slate-800">编辑文件类型</h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle size={20} />
              </button>
            </div>
            <div className="space-y-4 p-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  文件后缀
                </label>
                <input
                  type="text"
                  value={editingExt.ext}
                  onChange={(e) =>
                    setEditingExt({ ...editingExt, ext: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  最大文件大小 (MB)
                </label>
                <input
                  type="number"
                  value={editingExt.maxSize}
                  onChange={(e) =>
                    setEditingExt({
                      ...editingExt,
                      maxSize: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  MIME类型
                </label>
                <input
                  type="text"
                  value={editingExt.mimeType}
                  onChange={(e) =>
                    setEditingExt({ ...editingExt, mimeType: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingExt.allowPreview}
                    onChange={(e) =>
                      setEditingExt({
                        ...editingExt,
                        allowPreview: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  <span className="text-sm text-slate-600">支持预览</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingExt.needReview}
                    onChange={(e) =>
                      setEditingExt({
                        ...editingExt,
                        needReview: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  <span className="text-sm text-slate-600">需要审核</span>
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 px-4 py-3">
              <button
                onClick={() => setShowEditModal(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleEditExtension}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
