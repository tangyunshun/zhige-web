"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Tags,
  Search,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { useAdmin } from "@/app/admin/components/AdminContext";
import AdminHeader from "@/app/admin/components/AdminHeader";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { toast } from "sonner";

interface Tag {
  id: string;
  name: string;
  slug: string;
  color: string;
  description?: string;
  sortOrder: number;
  status: "active" | "disabled";
  isActive: boolean;
  resourceCount: number;
  createdAt: string;
  updatedAt: string;
}

export default function TagsManagementPage() {
  const router = useRouter();
  const { user } = useAdmin();
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingTags, setLoadingTags] = useState(false);
  const [tagSearch, setTagSearch] = useState("");
  const [tagStatusFilter, setTagStatusFilter] = useState<string>("");
  const [tagPagination, setTagPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
  });
  const [showTagModal, setShowTagModal] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
    type?: "danger" | "warning" | "info";
  } | null>(null);

  const [tagForm, setTagForm] = useState({
    name: "",
    slug: "",
    color: "#6366f1",
    description: "",
    sortOrder: 0,
    status: "active" as "active" | "disabled",
    isActive: true,
  });

  // 未登录状态处理
  useEffect(() => {
    if (!user) {
      router.push("/admin/login");
      return;
    }
    if (user.role !== "admin" && user.role !== "super_admin") {
      router.push("/admin");
      return;
    }
    setIsLoading(false);
  }, [user, router]);

  useEffect(() => {
    fetchTags();
  }, [tagPagination.page, tagSearch, tagStatusFilter]);

  // 从 API 获取标签数据
  const fetchTags = async () => {
    try {
      setLoadingTags(true);
      const params = new URLSearchParams({
        page: tagPagination.page.toString(),
        pageSize: tagPagination.pageSize.toString(),
      });
      if (tagSearch) params.append("search", tagSearch);
      if (tagStatusFilter) params.append("status", tagStatusFilter);

      const response = await fetch(`/api/admin/tags?${params}`, {
        credentials: "include",
      });

      const data = await response.json();

      if (data.success) {
        setTags(data.data);
        setTagPagination((prev) => ({
          ...prev,
          total: data.pagination.total,
          totalPages: data.pagination.totalPages,
        }));
      } else {
        console.error("获取标签列表失败:", data.message);
        setTags([]);
      }
    } catch (error) {
      console.error("获取标签列表失败:", error);
      setTags([]);
    } finally {
      setLoadingTags(false);
    }
  };

  const handleSearchTags = () => {
    setTagPagination((prev) => ({ ...prev, page: 1 }));
    fetchTags();
  };

  const handleSaveTag = async () => {
    if (!tagForm.name || !tagForm.name.trim()) {
      toast.error("请输入标签名称");
      return;
    }
    if (!tagForm.slug || !tagForm.slug.trim()) {
      toast.error("请输入标签标识");
      return;
    }

    const slugRegex = /^[a-z0-9_]+$/;
    if (!slugRegex.test(tagForm.slug)) {
      toast.error("标签标识只能包含小写字母、数字和下划线");
      return;
    }

    try {
      const url = "/api/admin/tags";
      const method = editingTag ? "PUT" : "POST";

      const requestData = {
        ...(editingTag && { id: editingTag.id }),
        name: tagForm.name.trim(),
        slug: tagForm.slug.trim().toLowerCase(),
        color: tagForm.color,
        description: tagForm.description,
        sortOrder: tagForm.sortOrder,
        status: tagForm.status,
        isActive: tagForm.isActive,
      };

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(requestData),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(editingTag ? "标签更新成功" : "标签创建成功");
        setShowTagModal(false);
        setEditingTag(null);
        setTagForm({
          name: "",
          slug: "",
          color: "#6366f1",
          description: "",
          sortOrder: 0,
          status: "active",
          isActive: true,
        });
        await fetchTags();
      } else {
        toast.error(data.message || "操作失败");
      }
    } catch (error) {
      console.error("保存标签失败:", error);
      toast.error("操作失败");
    }
  };

  const handleToggleTagStatus = async (tag: Tag) => {
    const newStatus = !tag.isActive;

    // 如果要禁用，检查是否有资源在使用
    if (!newStatus && tag.resourceCount > 0) {
      toast.error(`有 ${tag.resourceCount} 个资源正在使用该标签，无法禁用`);
      return;
    }

    setConfirmDialog({
      isOpen: true,
      title: newStatus ? "启用标签" : "禁用标签",
      message: newStatus
        ? "确定要启用此标签吗？"
        : `确定要禁用此标签吗？禁用后将无法被新资源使用，但已有资源不受影响。`,
      onConfirm: async () => {
        try {
          const response = await fetch("/api/admin/tags", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              id: tag.id,
              isActive: newStatus,
            }),
          });

          const data = await response.json();

          if (data.success) {
            toast.success(newStatus ? "标签已启用" : "标签已禁用");
            await fetchTags();
          } else {
            toast.error(data.message || "操作失败");
          }
        } catch (error) {
          console.error("切换标签状态失败:", error);
          toast.error("操作失败");
        } finally {
          setConfirmDialog(null);
        }
      },
      onCancel: () => setConfirmDialog(null),
    });
  };

  const handleDeleteTag = (tag: Tag) => {
    if (tag.resourceCount > 0) {
      toast.error(`有 ${tag.resourceCount} 个资源正在使用该标签，无法删除`);
      return;
    }

    setConfirmDialog({
      isOpen: true,
      title: "删除标签",
      message: "确定要删除此标签吗？此操作不可恢复。",
      onConfirm: async () => {
        try {
          const response = await fetch(`/api/admin/tags?id=${tag.id}`, {
            method: "DELETE",
            credentials: "include",
          });

          const data = await response.json();

          if (data.success) {
            toast.success("标签删除成功");
            await fetchTags();
          } else {
            toast.error(data.message || "删除失败");
          }
        } catch (error) {
          console.error("删除标签失败:", error);
          toast.error("删除失败");
        } finally {
          setConfirmDialog(null);
        }
      },
      onCancel: () => setConfirmDialog(null),
      type: "danger",
    });
  };

  const renderTagRow = (tag: Tag) => (
    <tr key={tag.id} className="group hover:bg-slate-50">
      <td className="px-3 py-3">
        <div className="flex items-center gap-2">
          <div
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: tag.color }}
          />
          <span className="font-medium text-slate-900">{tag.name}</span>
        </div>
      </td>
      <td className="px-3 py-3">
        <code className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-700">
          {tag.slug}
        </code>
      </td>
      <td className="hidden px-3 py-3 md:table-cell">
        <p className="max-w-xs truncate text-sm text-slate-600">
          {tag.description || "—"}
        </p>
      </td>
      <td className="px-3 py-3">
        <span className="text-sm text-slate-600">{tag.resourceCount}</span>
      </td>
      <td className="px-3 py-3">
        <button
          onClick={() => handleToggleTagStatus(tag)}
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
            tag.status === "active"
              ? "bg-emerald-100 text-emerald-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {tag.status === "active" ? (
            <>
              <CheckCircle size={12} />
              启用
            </>
          ) : (
            <>
              <XCircle size={12} />
              禁用
            </>
          )}
        </button>
      </td>
      <td className="px-3 py-3 text-right">
        <div className="flex items-center justify-end gap-2 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={() => {
              setEditingTag(tag);
              setTagForm({
                name: tag.name,
                slug: tag.slug,
                color: tag.color,
                description: tag.description || "",
                sortOrder: tag.sortOrder,
                status: tag.status,
                isActive: tag.isActive,
              });
              setShowTagModal(true);
            }}
            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <Edit2 size={16} />
          </button>
          <button
            onClick={() => handleDeleteTag(tag)}
            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </td>
    </tr>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (user.role !== "admin" && user.role !== "super_admin") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-lg text-red-600">权限不足，无法访问此页面</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <AdminHeader
        title="标签管理"
        subtitle="管理平台资源标签体系"
        isLoading={isLoading}
        showDatePicker={false}
        showExportButton={false}
      />

      {/* 标签管理内容 */}
      <div className="rounded-lg border border-slate-100 bg-white p-4 shadow-sm md:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
              <input
                type="text"
                placeholder="搜索标签..."
                value={tagSearch}
                onChange={(e) => setTagSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearchTags()}
                className="w-full rounded-md border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:w-48"
              />
            </div>
            <select
              value={tagStatusFilter}
              onChange={(e) => {
                setTagStatusFilter(e.target.value);
                setTagPagination((prev) => ({ ...prev, page: 1 }));
                handleSearchTags();
              }}
              className="rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="">全部状态</option>
              <option value="active">启用</option>
              <option value="disabled">禁用</option>
            </select>
            <button
              onClick={() => {
                setEditingTag(null);
                setTagForm({
                  name: "",
                  slug: "",
                  color: "#6366f1",
                  description: "",
                  sortOrder: 0,
                  status: "active",
                  isActive: true,
                });
                setShowTagModal(true);
              }}
              className="flex items-center justify-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              <Plus size={16} />
              <span>添加标签</span>
            </button>
          </div>
        </div>

        {loadingTags ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
          </div>
        ) : tags.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Tags size={48} className="mb-4 text-slate-300" />
            <h3 className="mb-2 text-lg font-semibold text-slate-700">
              暂无标签
            </h3>
            <p className="max-w-md text-sm text-slate-500">
              点击"添加标签"按钮创建第一个标签
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                    标签名称
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                    标识
                  </th>
                  <th className="hidden px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 md:table-cell">
                    描述
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                    使用数
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                    状态
                  </th>
                  <th className="px-3 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tags.map((tag) => renderTagRow(tag))}
              </tbody>
            </table>
          </div>
        )}

        {/* 分页 */}
        {tags.length > 0 && (
          <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row">
            <p className="text-sm text-slate-600">
              显示 {(tagPagination.page - 1) * tagPagination.pageSize + 1} 到{" "}
              {Math.min(
                tagPagination.page * tagPagination.pageSize,
                tagPagination.total,
              )}{" "}
              条，共 {tagPagination.total} 条
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setTagPagination((prev) => ({
                    ...prev,
                    page: prev.page - 1,
                  }))
                }
                disabled={tagPagination.page === 1}
                className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                上一页
              </button>
              <span className="text-sm text-slate-600">
                第 {tagPagination.page} / {tagPagination.totalPages} 页
              </span>
              <button
                onClick={() =>
                  setTagPagination((prev) => ({
                    ...prev,
                    page: prev.page + 1,
                  }))
                }
                disabled={tagPagination.page >= tagPagination.totalPages}
                className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                下一页
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 标签编辑弹窗 */}
      {showTagModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-lg bg-white shadow-xl">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-white p-4">
              <h3 className="text-base font-semibold text-slate-900">
                {editingTag ? "编辑标签" : "添加标签"}
              </h3>
              <button
                onClick={() => setShowTagModal(false)}
                className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <XCircle size={18} />
              </button>
            </div>
            <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto p-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  标签名称 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={tagForm.name}
                  onChange={(e) =>
                    setTagForm({ ...tagForm, name: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="请输入标签名称（必填）"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  标签标识 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={tagForm.slug}
                  onChange={(e) =>
                    setTagForm({ ...tagForm, slug: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="请输入标签标识（必填），如：ai"
                  disabled={!!editingTag}
                />
                <p className="mt-1 text-xs text-slate-500">
                  只能包含小写字母、数字和下划线
                </p>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  颜色
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={tagForm.color}
                    onChange={(e) =>
                      setTagForm({ ...tagForm, color: e.target.value })
                    }
                    className="h-10 w-10 cursor-pointer rounded-md border border-slate-200 p-0.5"
                  />
                  <input
                    type="text"
                    value={tagForm.color}
                    onChange={(e) =>
                      setTagForm({ ...tagForm, color: e.target.value })
                    }
                    className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="#6366f1"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  描述
                </label>
                <textarea
                  value={tagForm.description}
                  onChange={(e) =>
                    setTagForm({ ...tagForm, description: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  rows={3}
                  placeholder="请输入标签描述"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  排序
                </label>
                <input
                  type="number"
                  value={tagForm.sortOrder}
                  onChange={(e) =>
                    setTagForm({
                      ...tagForm,
                      sortOrder: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="数字越小越靠前"
                />
              </div>
              {editingTag && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    状态
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setTagForm({ ...tagForm, isActive: true })
                      }
                      className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors ${
                        tagForm.isActive
                          ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <CheckCircle size={16} />
                      <span>启用</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setTagForm({ ...tagForm, isActive: false })
                      }
                      className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors ${
                        !tagForm.isActive
                          ? "border-slate-500 bg-slate-100 text-slate-700"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <XCircle size={16} />
                      <span>禁用</span>
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {tagForm.isActive
                      ? "启用状态：可被资源使用"
                      : "禁用状态：不可被新资源使用，但已有资源不受影响"}
                  </p>
                </div>
              )}
            </div>
            <div className="sticky bottom-0 flex shrink-0 gap-2 border-t border-slate-100 bg-white p-4">
              <button
                onClick={() => setShowTagModal(false)}
                className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-200"
              >
                取消
              </button>
              <button
                onClick={handleSaveTag}
                className="flex-1 rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 确认对话框 */}
      {confirmDialog && (
        <ConfirmDialog
          isOpen={confirmDialog.isOpen}
          title={confirmDialog.title}
          message={confirmDialog.message}
          onConfirm={confirmDialog.onConfirm}
          onCancel={confirmDialog.onCancel}
          type={confirmDialog.type}
        />
      )}
    </>
  );
}
