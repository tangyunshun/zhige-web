"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  Image,
  Video,
  Music,
  Archive,
  FileCode,
  Plus,
  Search,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Shield,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

interface FileExtension {
  id: string;
  ext: string;
  isActive: boolean;
  description: string;
}

interface FileTypeCategory {
  id: string;
  code: string;
  name: string;
  description: string;
  icon: string;
  totalCount: number;
  activeCount: number;
  extensions: FileExtension[];
}

const categoryIconMap: Record<string, any> = {
  image: Image,
  document: FileText,
  video: Video,
  audio: Music,
  archive: Archive,
  code: FileCode,
};

const categoryDefaultIcon: Record<string, string> = {
  image: "🖼️",
  document: "📄",
  video: "🎬",
  audio: "🎵",
  archive: "📦",
  code: "📜",
  other: "📁",
};

export default function FileTypesPage() {
  const [categories, setCategories] = useState<FileTypeCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingExt, setEditingExt] = useState<FileExtension | null>(null);
  const [isOperating, setIsOperating] = useState(false);

  const [newExtForm, setNewExtForm] = useState({
    ext: "",
    categoryId: "",
    description: "",
  });

  // 获取文件类型列表
  const fetchFileTypes = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/system/file-types");
      const data = await response.json();

      if (data.success) {
        setCategories(data.data);
      } else {
        toast.error(data.message || "获取文件类型列表失败");
      }
    } catch (error) {
      console.error("获取文件类型列表失败:", error);
      toast.error("获取文件类型列表失败");
    } finally {
      setLoading(false);
    }
  };

  // 初始加载
  useEffect(() => {
    fetchFileTypes();
  }, []);

  // 添加文件扩展名
  const handleAddExtension = async () => {
    if (!newExtForm.ext.trim() || !newExtForm.categoryId) {
      toast.error("请填写完整信息");
      return;
    }

    try {
      setIsOperating(true);
      const response = await fetch("/api/admin/system/file-types", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          categoryId: newExtForm.categoryId,
          ext: newExtForm.ext.toLowerCase(),
          description: newExtForm.description,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("文件类型添加成功");
        setShowAddModal(false);
        setNewExtForm({
          ext: "",
          categoryId: "",
          description: "",
        });
        await fetchFileTypes();
      } else {
        toast.error(data.message || "添加失败");
      }
    } catch (error) {
      console.error("添加文件扩展名失败:", error);
      toast.error("添加失败");
    } finally {
      setIsOperating(false);
    }
  };

  // 更新文件扩展名
  const handleEditExtension = async () => {
    if (!editingExt) return;

    try {
      setIsOperating(true);
      const response = await fetch("/api/admin/system/file-types", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: editingExt.id,
          ext: editingExt.ext,
          description: editingExt.description,
          isActive: editingExt.isActive,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("修改已保存");
        setShowEditModal(false);
        setEditingExt(null);
        await fetchFileTypes();
      } else {
        toast.error(data.message || "更新失败");
      }
    } catch (error) {
      console.error("更新文件扩展名失败:", error);
      toast.error("更新失败");
    } finally {
      setIsOperating(false);
    }
  };

  // 删除文件扩展名
  const handleDeleteExtension = async (
    categoryId: string,
    extId: string,
  ) => {
    if (!confirm("确定要删除该文件类型吗？")) return;

    try {
      setIsOperating(true);
      const response = await fetch(
        `/api/admin/system/file-types?id=${extId}`,
        {
          method: "DELETE",
        },
      );

      const data = await response.json();

      if (data.success) {
        toast.success("已删除文件类型");
        await fetchFileTypes();
      } else {
        toast.error(data.message || "删除失败");
      }
    } catch (error) {
      console.error("删除文件扩展名失败:", error);
      toast.error("删除失败");
    } finally {
      setIsOperating(false);
    }
  };

  // 切换扩展名状态
  const toggleExtension = async (categoryId: string, extId: string) => {
    try {
      const ext = categories
        .find((cat) => cat.id === categoryId)
        ?.extensions.find((e) => e.id === extId);

      if (!ext) return;

      setIsOperating(true);
      const response = await fetch("/api/admin/system/file-types", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: extId,
          isActive: !ext.isActive,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(ext.isActive ? "已禁用" : "已启用");
        await fetchFileTypes();
      } else {
        toast.error(data.message || "状态更新失败");
      }
    } catch (error) {
      console.error("切换状态失败:", error);
      toast.error("状态更新失败");
    } finally {
      setIsOperating(false);
    }
  };

  // 筛选后的分类
  const filteredCategories = categories.filter((cat) => {
    if (selectedCategory && cat.id !== selectedCategory) return false;
    if (searchQuery) {
      return cat.extensions.some((ext) =>
        ext.ext.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }
    return true;
  });

  // 统计数据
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
      {/* 顶部标题栏 */}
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
              onClick={fetchFileTypes}
              disabled={loading}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
            >
              <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Plus size={16} />
              添加类型
            </button>
          </div>
        </div>
      </div>

      {/* 统计卡片 */}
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
              <Shield size={20} className="text-amber-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {categories.length}
              </div>
              <div className="text-xs text-slate-500">分类数</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
              <AlertTriangle size={20} className="text-purple-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {totalExtensions - activeExtensions}
              </div>
              <div className="text-xs text-slate-500">已禁用</div>
            </div>
          </div>
        </div>
      </div>

      {/* 搜索和筛选 */}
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
            const Icon = categoryIconMap[cat.code] || FileText;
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
                <Icon size={14} className={cat.code === "image" ? "text-pink-500" : cat.code === "document" ? "text-blue-500" : cat.code === "video" ? "text-purple-500" : cat.code === "audio" ? "text-amber-500" : cat.code === "archive" ? "text-emerald-500" : cat.code === "code" ? "text-cyan-500" : "text-slate-500"} />
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 分类列表 */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 size={32} className="animate-spin text-indigo-500" />
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm">
            <FileText size={32} className="text-slate-400" />
          </div>
          <p className="text-sm font-medium text-slate-600">暂无数据</p>
          <p className="mt-1 text-xs text-slate-400">
            {searchQuery ? "换个关键词试试" : "请添加文件类型"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredCategories.map((category) => {
            const Icon = categoryIconMap[category.code] || FileText;
            const iconColor =
              category.code === "image"
                ? "text-pink-500"
                : category.code === "document"
                  ? "text-blue-500"
                  : category.code === "video"
                    ? "text-purple-500"
                    : category.code === "audio"
                      ? "text-amber-500"
                      : category.code === "archive"
                        ? "text-emerald-500"
                        : category.code === "code"
                          ? "text-cyan-500"
                          : "text-slate-500";
            const bgColor =
              category.code === "image"
                ? "bg-pink-50"
                : category.code === "document"
                  ? "bg-blue-50"
                  : category.code === "video"
                    ? "bg-purple-50"
                    : category.code === "audio"
                      ? "bg-amber-50"
                      : category.code === "archive"
                        ? "bg-emerald-50"
                        : category.code === "code"
                          ? "bg-cyan-50"
                          : "bg-slate-50";

            return (
              <div
                key={category.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <div
                  className={`px-4 py-3 ${bgColor} border-b border-slate-100`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon size={18} className={iconColor} />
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
                    {category.description || "暂无描述"}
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
                          <span className="text-base">
                            {categoryDefaultIcon[category.code] || "📄"}
                          </span>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-medium text-slate-700">
                                .{ext.ext}
                              </span>
                            </div>
                            {ext.description && (
                              <div className="text-[10px] text-slate-400 line-clamp-1">
                                {ext.description}
                              </div>
                            )}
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
                            onClick={() =>
                              toggleExtension(category.id, ext.id)
                            }
                            disabled={isOperating}
                            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors disabled:opacity-50 ${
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
      )}

      {/* 添加弹窗 */}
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
                  placeholder="例如：pdf"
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
                  描述
                </label>
                <textarea
                  value={newExtForm.description}
                  onChange={(e) =>
                    setNewExtForm({
                      ...newExtForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="可选，例如：PDF 文档格式"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  rows={3}
                />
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
                disabled={isOperating}
                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {isOperating ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    添加中...
                  </>
                ) : (
                  "添加"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 编辑弹窗 */}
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
                  描述
                </label>
                <textarea
                  value={editingExt.description}
                  onChange={(e) =>
                    setEditingExt({
                      ...editingExt,
                      description: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  rows={3}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={editingExt.isActive}
                  onChange={(e) =>
                    setEditingExt({
                      ...editingExt,
                      isActive: e.target.checked,
                    })
                  }
                  className="rounded border-slate-300 text-indigo-600"
                />
                <label htmlFor="isActive" className="text-sm text-slate-600">
                  启用该文件类型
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
                disabled={isOperating}
                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {isOperating ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    保存中...
                  </>
                ) : (
                  "保存"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
