"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  FolderTree,
  Tags,
  Search,
  Plus,
  Edit2,
  Trash2,
  ChevronRight,
  ChevronDown,
  CheckCircle,
  XCircle,
  Save,
  X,
  Download,
  Eye,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { useAdmin } from "@/app/admin/components/AdminContext";
import AdminHeader from "@/app/admin/components/AdminHeader";
import { ConfirmDialog } from "@/components/ConfirmDialog";

// 内置图标库
const ICON_LIBRARY = [
  { icon: "📁", label: "文件夹" },
  { icon: "📂", label: "打开文件夹" },
  { icon: "📄", label: "文档" },
  { icon: "📊", label: "图表" },
  { icon: "📈", label: "增长图表" },
  { icon: "🎯", label: "目标" },
  { icon: "⭐", label: "星星" },
  { icon: "🔥", label: "热门" },
  { icon: "💡", label: "想法" },
  { icon: "🚀", label: "火箭" },
  { icon: "📌", label: "图钉" },
  { icon: "🔖", label: "书签" },
  { icon: "📑", label: "标签页" },
  { icon: "🗂️", label: "卡片索引" },
  { icon: "📝", label: "备忘录" },
  { icon: "✏️", label: "铅笔" },
  { icon: "📐", label: "尺子" },
  { icon: "🔧", label: "工具" },
  { icon: "⚙️", label: "设置" },
  { icon: "🎨", label: "调色板" },
];

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  sortOrder: number;
  status: "active" | "disabled";
  isActive: boolean;
  parentId?: string;
  resourceCount: number;
  hasChildren?: boolean;
  createdAt: string;
  updatedAt: string;
}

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

export default function CategoriesManagementPage() {
  const router = useRouter();
  const { user } = useAdmin();
  const [activeTab, setActiveTab] = useState<"categories" | "tags">(
    "categories",
  );
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingTags, setLoadingTags] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [tagSearch, setTagSearch] = useState("");
  const [categoryStatusFilter, setCategoryStatusFilter] = useState<string>("");
  const [tagStatusFilter, setTagStatusFilter] = useState<string>("");
  const [categoryPagination, setCategoryPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
  });
  const [tagPagination, setTagPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
  });
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(),
  );
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showTagModal, setShowTagModal] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
    type?: "danger" | "warning" | "info";
  } | null>(null);
  const [toast, setToast] = useState<{
    show: boolean;
    message: string;
    type: "success" | "error" | "info";
  }>({ show: false, message: "", type: "info" });

  // 表单状态
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    slug: "",
    description: "",
    parentId: "",
    icon: "",
    sortOrder: 0,
    status: "active" as "active" | "disabled",
    isActive: true,
  });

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
    if (user === null && typeof window !== "undefined") {
      const timer = setTimeout(() => {
        if (!user) {
          router.push("/admin/login");
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [user, router]);

  // 显示加载状态
  useEffect(() => {
    if (user === undefined) {
      setIsLoading(true);
    } else {
      setIsLoading(false);
    }
  }, [user]);

  const showToast = (
    message: string,
    type: "success" | "error" | "info" = "info",
  ) => {
    setToast({ show: true, message, type });
    setTimeout(
      () => setToast({ show: false, message: "", type: "info" }),
      3000,
    );
  };

  useEffect(() => {
    fetchCategories();
  }, [categoryPagination.page, categorySearch, categoryStatusFilter]);

  useEffect(() => {
    fetchTags();
  }, [tagPagination.page, tagSearch, tagStatusFilter]);

  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      const params = new URLSearchParams({
        page: categoryPagination.page.toString(),
        pageSize: categoryPagination.pageSize.toString(),
      });
      if (categorySearch) params.append("search", categorySearch);
      if (categoryStatusFilter) params.append("status", categoryStatusFilter);

      const response = await fetch(`/api/admin/categories?${params}`, {
        credentials: "include",
      });

      const data = await response.json();

      if (data.success) {
        setCategories(data.data);
        setCategoryPagination((prev) => ({
          ...prev,
          total: data.pagination.total,
          totalPages: data.pagination.totalPages,
        }));
      } else {
        console.error("获取分类列表失败:", data.message);
        setCategories([]);
      }
    } catch (error) {
      console.error("获取分类列表失败:", error);
      setCategories([]);
    } finally {
      setLoadingCategories(false);
    }
  };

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

  const handleSearchCategories = () => {
    setCategoryPagination((prev) => ({ ...prev, page: 1 }));
    fetchCategories();
  };

  const handleSearchTags = () => {
    setTagPagination((prev) => ({ ...prev, page: 1 }));
    fetchTags();
  };

  const handleSaveCategory = async () => {
    if (!categoryForm.name || !categoryForm.name.trim()) {
      showToast("请输入分类名称", "error");
      return;
    }
    if (!categoryForm.slug || !categoryForm.slug.trim()) {
      showToast("请输入分类标识", "error");
      return;
    }

    const slugRegex = /^[a-z0-9_]+$/;
    if (!slugRegex.test(categoryForm.slug)) {
      showToast("分类标识只能包含小写字母、数字和下划线", "error");
      return;
    }

    try {
      const url = "/api/admin/categories";
      const method = editingCategory ? "PUT" : "POST";

      const requestData = {
        ...(editingCategory && { id: editingCategory.id }),
        name: categoryForm.name.trim(),
        slug: categoryForm.slug.trim().toLowerCase(),
        description: categoryForm.description,
        icon: categoryForm.icon,
        sortOrder: categoryForm.sortOrder,
        parentId: categoryForm.parentId || null,
        status: categoryForm.status,
        isActive: categoryForm.isActive,
      };

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(requestData),
      });

      const data = await response.json();

      if (data.success) {
        showToast(editingCategory ? "分类更新成功" : "分类创建成功", "success");
        setShowCategoryModal(false);
        setEditingCategory(null);
        setCategoryForm({
          name: "",
          slug: "",
          description: "",
          parentId: "",
          icon: "",
          sortOrder: 0,
          status: "active" as "active" | "disabled",
          isActive: true,
        });
        await fetchCategories();
      } else {
        showToast(data.message || "操作失败", "error");
      }
    } catch (error) {
      console.error("保存分类失败:", error);
      showToast("操作失败", "error");
    }
  };

  const handleToggleCategoryStatus = async (category: Category) => {
    const newStatus = !category.isActive;

    // 如果要禁用，检查是否有资源在使用
    if (!newStatus && category.resourceCount > 0) {
      showToast(
        `有 ${category.resourceCount} 个资源正在使用该分类，无法禁用`,
        "error",
      );
      return;
    }

    setConfirmDialog({
      isOpen: true,
      title: newStatus ? "启用分类" : "禁用分类",
      message: newStatus
        ? "确定要启用此分类吗？"
        : `确定要禁用此分类吗？禁用后将无法被新资源使用，但已有资源不受影响。`,
      onConfirm: async () => {
        try {
          const response = await fetch("/api/admin/categories", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              id: category.id,
              isActive: newStatus,
            }),
          });

          const data = await response.json();

          if (data.success) {
            showToast(newStatus ? "分类已启用" : "分类已禁用", "success");
            await fetchCategories();
          } else {
            showToast(data.message || "操作失败", "error");
          }
        } catch (error) {
          console.error("切换分类状态失败:", error);
          showToast("操作失败", "error");
        } finally {
          setConfirmDialog(null);
        }
      },
      onCancel: () => setConfirmDialog(null),
    });
  };

  const handleDeleteCategory = (category: Category) => {
    if (category.resourceCount > 0) {
      showToast(
        `有 ${category.resourceCount} 个资源正在使用该分类，无法删除`,
        "error",
      );
      return;
    }

    setConfirmDialog({
      isOpen: true,
      title: "删除分类",
      message: "确定要删除此分类吗？此操作不可恢复。",
      onConfirm: async () => {
        try {
          const response = await fetch(
            `/api/admin/categories?id=${category.id}`,
            {
              method: "DELETE",
              credentials: "include",
            },
          );

          const data = await response.json();

          if (data.success) {
            showToast("分类删除成功", "success");
            await fetchCategories();
          } else {
            showToast(data.message || "删除失败", "error");
          }
        } catch (error) {
          console.error("删除分类失败:", error);
          showToast("删除失败", "error");
        } finally {
          setConfirmDialog(null);
        }
      },
      onCancel: () => setConfirmDialog(null),
      type: "danger",
    });
  };

  const handleSaveTag = async () => {
    if (!tagForm.name || !tagForm.name.trim()) {
      showToast("请输入标签名称", "error");
      return;
    }
    if (!tagForm.slug || !tagForm.slug.trim()) {
      showToast("请输入标签标识", "error");
      return;
    }

    const slugRegex = /^[a-z0-9_-]+$/;
    if (!slugRegex.test(tagForm.slug)) {
      showToast("标签标识只能包含小写字母、数字、下划线和连字符", "error");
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
        showToast(editingTag ? "标签更新成功" : "标签创建成功", "success");
        setShowTagModal(false);
        setEditingTag(null);
        setTagForm({
          name: "",
          slug: "",
          color: "#6366f1",
          description: "",
          sortOrder: 0,
          status: "active" as "active" | "disabled",
          isActive: true,
        });
        await fetchTags();
      } else {
        showToast(data.message || "操作失败", "error");
      }
    } catch (error) {
      console.error("保存标签失败:", error);
      showToast("操作失败", "error");
    }
  };

  const handleToggleTagStatus = async (tag: Tag) => {
    const newStatus = !tag.isActive;

    // 如果要禁用，检查是否有资源在使用
    if (!newStatus && tag.resourceCount > 0) {
      showToast(
        `有 ${tag.resourceCount} 个资源正在使用该标签，无法禁用`,
        "error",
      );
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
            showToast(newStatus ? "标签已启用" : "标签已禁用", "success");
            await fetchTags();
          } else {
            showToast(data.message || "操作失败", "error");
          }
        } catch (error) {
          console.error("切换标签状态失败:", error);
          showToast("操作失败", "error");
        } finally {
          setConfirmDialog(null);
        }
      },
      onCancel: () => setConfirmDialog(null),
    });
  };

  const handleDeleteTag = (tag: Tag) => {
    if (tag.resourceCount > 0) {
      showToast(
        `有 ${tag.resourceCount} 个资源正在使用该标签，无法删除`,
        "error",
      );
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
            showToast("标签删除成功", "success");
            await fetchTags();
          } else {
            showToast(data.message || "删除失败", "error");
          }
        } catch (error) {
          console.error("删除标签失败:", error);
          showToast("删除失败", "error");
        } finally {
          setConfirmDialog(null);
        }
      },
      onCancel: () => setConfirmDialog(null),
      type: "danger",
    });
  };

  const handleExportCategories = async () => {
    try {
      const params = new URLSearchParams();
      if (categorySearch) params.append("search", categorySearch);
      if (categoryStatusFilter) params.append("status", categoryStatusFilter);

      const response = await fetch(`/api/admin/categories/export?${params}`, {
        credentials: "include",
      });

      if (response.ok) {
        const blob = await response.blob();

        // 显式创建带有正确 MIME 类型的 Blob 对象
        const excelBlob = new Blob([blob], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });

        const url = window.URL.createObjectURL(excelBlob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `categories_${new Date().toISOString().split("T")[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        showToast("导出成功", "success");
      } else {
        showToast("导出失败", "error");
      }
    } catch (error) {
      console.error("导出分类失败:", error);
      showToast("导出失败", "error");
    }
  };

  const handleExportTags = async () => {
    try {
      const params = new URLSearchParams();
      if (tagSearch) params.append("search", tagSearch);
      if (tagStatusFilter) params.append("status", tagStatusFilter);

      const response = await fetch(`/api/admin/tags/export?${params}`, {
        credentials: "include",
      });

      if (response.ok) {
        const blob = await response.blob();

        // 显式创建带有正确 MIME 类型的 Blob 对象
        const excelBlob = new Blob([blob], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });

        const url = window.URL.createObjectURL(excelBlob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `tags_${new Date().toISOString().split("T")[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        showToast("导出成功", "success");
      } else {
        showToast("导出失败", "error");
      }
    } catch (error) {
      console.error("导出标签失败:", error);
      showToast("导出失败", "error");
    }
  };

  // 渲染分类行
  const renderCategoryRow = (category: Category) => {
    // 启用的分类：可以查看，不能编辑删除，可以禁用（如果没有资源）
    // 禁用的分类：可以查看、编辑、删除、启用
    const isEnabled = category.isActive;
    const canEdit = !isEnabled; // 只有禁用的分类可以编辑
    const canDelete = !isEnabled && category.resourceCount === 0; // 只有禁用的分类且没有资源时可以删除

    return (
      <tr key={category.id} className="transition-colors hover:bg-slate-50">
        <td className="px-3 py-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">{category.icon || "📁"}</span>
            <span className="text-sm font-medium text-slate-900">
              {category.name}
            </span>
          </div>
        </td>
        <td className="px-3 py-3 font-mono text-xs text-slate-600">
          {category.slug}
        </td>
        <td className="hidden max-w-xs truncate px-3 py-3 text-xs text-slate-600 md:table-cell">
          {category.description || "-"}
        </td>
        <td className="px-3 py-3">
          <span className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
            {category.resourceCount}
          </span>
        </td>
        <td className="px-3 py-3">
          {category.isActive ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
              <CheckCircle size={12} />
              <span className="hidden sm:inline">启用</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              <XCircle size={12} />
              <span className="hidden sm:inline">禁用</span>
            </span>
          )}
        </td>
        <td className="px-3 py-3">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                setEditingCategory(category);
                setCategoryForm({
                  name: category.name,
                  slug: category.slug,
                  description: category.description || "",
                  icon: category.icon || "",
                  sortOrder: category.sortOrder,
                  parentId: category.parentId || "",
                  status: category.status,
                  isActive: category.isActive,
                });
                setShowCategoryModal(true);
              }}
              className={`rounded-md p-1.5 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                canEdit
                  ? "text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                  : "cursor-not-allowed text-slate-300"
              }`}
              title={canEdit ? "编辑" : "启用的分类无法编辑"}
              disabled={!canEdit}
            >
              <Edit2 size={16} />
            </button>
            <button
              onClick={() => {
                setEditingCategory(category);
                setCategoryForm({
                  name: category.name,
                  slug: category.slug,
                  description: category.description || "",
                  icon: category.icon || "",
                  sortOrder: category.sortOrder,
                  parentId: category.parentId || "",
                  status: category.status,
                  isActive: category.isActive,
                });
                setShowCategoryModal(true);
              }}
              className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              title="查看详情"
            >
              <Eye size={16} />
            </button>
            <button
              onClick={() => handleToggleCategoryStatus(category)}
              className="rounded-md p-1.5 transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              title={category.isActive ? "禁用" : "启用"}
            >
              {category.isActive ? (
                <ToggleLeft size={20} className="text-emerald-600" />
              ) : (
                <ToggleRight size={20} className="text-slate-600" />
              )}
            </button>
            <button
              onClick={() => handleDeleteCategory(category)}
              className={`rounded-md p-1.5 transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                canDelete
                  ? "text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                  : "cursor-not-allowed text-slate-300"
              }`}
              title={canDelete ? "删除" : "禁用的分类且没有资源时才能删除"}
              disabled={!canDelete}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </td>
      </tr>
    );
  };

  // 渲染标签行
  const renderTagRow = (tag: Tag) => {
    // 启用的标签：可以查看，不能编辑删除，可以禁用（如果没有资源使用）
    // 禁用的标签：可以查看、编辑、删除、启用
    const isEnabled = tag.isActive;
    const hasResources = tag.resourceCount > 0;
    const canEdit = !isEnabled; // 只有禁用的标签可以编辑
    const canDelete = !isEnabled && !hasResources; // 只有禁用的标签且没有资源使用时才能删除

    return (
      <tr key={tag.id} className="transition-colors hover:bg-slate-50">
        <td className="px-3 py-3">
          <div className="flex items-center gap-2">
            <div
              className="h-4 w-4 rounded-full"
              style={{ backgroundColor: tag.color }}
            />
            <span className="text-sm font-medium text-slate-900">
              {tag.name}
            </span>
          </div>
        </td>
        <td className="px-3 py-3 font-mono text-xs text-slate-600">
          {tag.slug}
        </td>
        <td className="hidden max-w-xs truncate px-3 py-3 text-xs text-slate-600 md:table-cell">
          {tag.description || "-"}
        </td>
        <td className="px-3 py-3">
          <span className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
            {tag.resourceCount}
          </span>
        </td>
        <td className="px-3 py-3">
          {tag.isActive ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
              <CheckCircle size={12} />
              <span className="hidden sm:inline">启用</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              <XCircle size={12} />
              <span className="hidden sm:inline">禁用</span>
            </span>
          )}
        </td>
        <td className="px-3 py-3">
          <div className="flex items-center gap-1.5">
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
              className={`rounded-md p-1.5 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                canEdit
                  ? "text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                  : "cursor-not-allowed text-slate-300"
              }`}
              title={canEdit ? "编辑" : "启用的标签无法编辑"}
              disabled={!canEdit}
            >
              <Edit2 size={16} />
            </button>
            <button
              onClick={() => handleToggleTagStatus(tag)}
              className="rounded-md p-1.5 transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              title={tag.isActive ? "禁用" : "启用"}
            >
              {tag.isActive ? (
                <ToggleLeft size={20} className="text-emerald-600" />
              ) : (
                <ToggleRight size={20} className="text-slate-600" />
              )}
            </button>
            <button
              onClick={() => handleDeleteTag(tag)}
              className={`rounded-md p-1.5 transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                canDelete
                  ? "text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                  : "cursor-not-allowed text-slate-300"
              }`}
              title={canDelete ? "删除" : "禁用的标签且没有资源使用时才能删除"}
              disabled={!canDelete}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="w-full space-y-4 p-4 md:p-6">
      {/* 未登录或加载中提示 */}
      {isLoading || user === undefined ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
            <p className="text-slate-600">加载中...</p>
          </div>
        </div>
      ) : !user ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <p className="mb-4 text-lg text-slate-600">请先登录</p>
            <button
              onClick={() => router.push("/admin/login")}
              className="rounded-md bg-indigo-600 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
            >
              前往登录
            </button>
          </div>
        </div>
      ) : user.role !== "admin" && user.role !== "super_admin" ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <p className="text-lg text-red-600">权限不足，无法访问此页面</p>
          </div>
        </div>
      ) : (
        <>
          <AdminHeader
            title="全局分类与标签"
            subtitle="管理平台资源分类和标签体系"
            isLoading={isLoading}
          />

          {/* 标签页切换 */}
          <div className="rounded-lg border border-slate-100 bg-white p-2 shadow-sm">
            <div className="flex flex-wrap gap-2 sm:gap-3">
              <button
                onClick={() => setActiveTab("categories")}
                className={`flex min-w-[140px] flex-1 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all sm:flex-none ${
                  activeTab === "categories"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <FolderTree size={18} />
                <span>分类管理</span>
              </button>
              <button
                onClick={() => setActiveTab("tags")}
                className={`flex min-w-[140px] flex-1 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all sm:flex-none ${
                  activeTab === "tags"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Tags size={18} />
                <span>标签管理</span>
              </button>
            </div>
          </div>

          {activeTab === "categories" ? (
            <div className="rounded-lg border border-slate-100 bg-white p-4 shadow-sm md:p-6">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-slate-900">
                    分类管理
                  </h2>
                  <p className="text-xs text-slate-500">
                    管理平台资源分类体系，支持多级分类
                  </p>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative">
                    <Search
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      size={16}
                    />
                    <input
                      type="text"
                      placeholder="搜索分类..."
                      value={categorySearch}
                      onChange={(e) => setCategorySearch(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleSearchCategories()
                      }
                      className="w-full rounded-md border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:w-48"
                    />
                  </div>
                  <select
                    value={categoryStatusFilter}
                    onChange={(e) => {
                      setCategoryStatusFilter(e.target.value);
                      setCategoryPagination((prev) => ({ ...prev, page: 1 }));
                      handleSearchCategories();
                    }}
                    className="rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">全部状态</option>
                    <option value="active">启用</option>
                    <option value="disabled">禁用</option>
                  </select>
                  <button
                    onClick={handleExportCategories}
                    className="flex items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <Download size={16} />
                    <span>导出</span>
                  </button>
                  <button
                    onClick={() => {
                      setEditingCategory(null);
                      setCategoryForm({
                        name: "",
                        slug: "",
                        description: "",
                        parentId: "",
                        icon: "",
                        sortOrder: 0,
                        status: "active" as "active" | "disabled",
                        isActive: true,
                      });
                      setShowCategoryModal(true);
                    }}
                    className="flex items-center justify-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                  >
                    <Plus size={16} />
                    <span>添加分类</span>
                  </button>
                </div>
              </div>

              {loadingCategories ? (
                <div className="flex items-center justify-center py-12">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
                </div>
              ) : categories.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <FolderTree size={48} className="mb-4 text-slate-300" />
                  <h3 className="mb-2 text-lg font-semibold text-slate-700">
                    暂无分类
                  </h3>
                  <p className="max-w-md text-sm text-slate-500">
                    点击"添加分类"按钮创建第一个分类
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-100">
                        <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                          分类名称
                        </th>
                        <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                          标识
                        </th>
                        <th className="hidden px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 md:table-cell">
                          描述
                        </th>
                        <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                          资源数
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
                      {categories.map((category) =>
                        renderCategoryRow(category),
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* 分页 */}
              {categories.length > 0 && (
                <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row">
                  <p className="text-sm text-slate-600">
                    显示{" "}
                    {(categoryPagination.page - 1) *
                      categoryPagination.pageSize +
                      1}{" "}
                    到{" "}
                    {Math.min(
                      categoryPagination.page * categoryPagination.pageSize,
                      categoryPagination.total,
                    )}{" "}
                    条， 共 {categoryPagination.total} 条
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        setCategoryPagination((prev) => ({
                          ...prev,
                          page: prev.page - 1,
                        }))
                      }
                      disabled={categoryPagination.page === 1}
                      className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      上一页
                    </button>
                    <span className="text-sm text-slate-600">
                      第 {categoryPagination.page} /{" "}
                      {categoryPagination.totalPages} 页
                    </span>
                    <button
                      onClick={() =>
                        setCategoryPagination((prev) => ({
                          ...prev,
                          page: prev.page + 1,
                        }))
                      }
                      disabled={
                        categoryPagination.page >= categoryPagination.totalPages
                      }
                      className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      下一页
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-lg border border-slate-100 bg-white p-4 shadow-sm md:p-6">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-slate-900">
                    标签管理
                  </h2>
                  <p className="text-xs text-slate-500">
                    管理平台资源标签，支持颜色标记
                  </p>
                </div>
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
                    onClick={handleExportTags}
                    className="flex items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <Download size={16} />
                    <span>导出</span>
                  </button>
                  <button
                    onClick={() => {
                      setEditingTag(null);
                      setTagForm({
                        name: "",
                        slug: "",
                        color: "#6366f1",
                        description: "",
                        sortOrder: 0,
                        status: "active" as "active" | "disabled",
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
                    显示 {(tagPagination.page - 1) * tagPagination.pageSize + 1}{" "}
                    到{" "}
                    {Math.min(
                      tagPagination.page * tagPagination.pageSize,
                      tagPagination.total,
                    )}{" "}
                    条， 共 {tagPagination.total} 条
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
          )}
        </>
      )}

      {/* 分类编辑弹窗 */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-lg bg-white shadow-xl">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-white p-4">
              <h3 className="text-base font-semibold text-slate-900">
                {editingCategory ? "编辑分类" : "添加分类"}
              </h3>
              <button
                onClick={() => setShowCategoryModal(false)}
                className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <X size={18} />
              </button>
            </div>
            <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto p-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  分类名称 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={categoryForm.name}
                  onChange={(e) =>
                    setCategoryForm({ ...categoryForm, name: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="请输入分类名称（必填）"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  分类标识 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={categoryForm.slug}
                  onChange={(e) =>
                    setCategoryForm({ ...categoryForm, slug: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="请输入分类标识（必填，如：c4d）"
                  disabled={!!editingCategory}
                />
                <p className="mt-1 text-xs text-slate-500">
                  只能包含小写字母、数字和下划线
                </p>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  图标
                </label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowIconPicker(!showIconPicker)}
                    className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-xl hover:bg-slate-50"
                  >
                    {categoryForm.icon || "📁"}
                  </button>
                  <input
                    type="text"
                    value={categoryForm.icon}
                    onChange={(e) =>
                      setCategoryForm({ ...categoryForm, icon: e.target.value })
                    }
                    className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="选择或输入图标"
                  />
                </div>
                {showIconPicker && (
                  <div className="mt-2 grid grid-cols-5 gap-2 rounded-md border border-slate-200 p-2">
                    {ICON_LIBRARY.map((item) => (
                      <button
                        key={item.label}
                        onClick={() => {
                          setCategoryForm({ ...categoryForm, icon: item.icon });
                          setShowIconPicker(false);
                        }}
                        className="flex h-10 w-10 items-center justify-center rounded-md text-xl transition-colors hover:bg-slate-100"
                        title={item.label}
                      >
                        {item.icon}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  描述
                </label>
                <textarea
                  value={categoryForm.description}
                  onChange={(e) =>
                    setCategoryForm({
                      ...categoryForm,
                      description: e.target.value,
                    })
                  }
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  rows={3}
                  placeholder="请输入分类描述"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  排序
                </label>
                <input
                  type="number"
                  value={categoryForm.sortOrder}
                  onChange={(e) =>
                    setCategoryForm({
                      ...categoryForm,
                      sortOrder: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="数字越小越靠前"
                />
              </div>
              {editingCategory && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    状态
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setCategoryForm({ ...categoryForm, isActive: true })
                      }
                      className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors ${
                        categoryForm.isActive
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
                        setCategoryForm({ ...categoryForm, isActive: false })
                      }
                      className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors ${
                        !categoryForm.isActive
                          ? "border-slate-500 bg-slate-100 text-slate-700"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <XCircle size={16} />
                      <span>禁用</span>
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {categoryForm.isActive
                      ? "启用状态：可被资源使用"
                      : "禁用状态：不可被新资源使用，但已有资源不受影响"}
                  </p>
                </div>
              )}
            </div>
            <div className="sticky bottom-0 flex shrink-0 gap-2 border-t border-slate-100 bg-white p-4">
              <button
                onClick={() => setShowCategoryModal(false)}
                className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-200"
              >
                取消
              </button>
              <button
                onClick={handleSaveCategory}
                className="flex-1 rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}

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
                <X size={18} />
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
                  placeholder="请输入标签标识（必填，如：c4d）"
                  disabled={!!editingTag}
                />
                <p className="mt-1 text-xs text-slate-500">
                  只能包含小写字母、数字、下划线和连字符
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
                    className="h-10 w-20 cursor-pointer rounded-md border border-slate-200"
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
                      onClick={() => setTagForm({ ...tagForm, isActive: true })}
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

      {/* Toast 提示 */}
      {toast.show && (
        <div
          className={`fixed bottom-4 right-4 z-50 max-w-[calc(100vw-2rem)] rounded-lg px-4 py-3 text-sm font-medium shadow-lg transition-all sm:max-w-sm ${
            toast.type === "success"
              ? "bg-green-500 text-white"
              : toast.type === "error"
                ? "bg-red-500 text-white"
                : "bg-blue-500 text-white"
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* 确认对话框 */}
      {confirmDialog && (
        <ConfirmDialog
          isOpen={confirmDialog.isOpen}
          title={confirmDialog.title}
          message={confirmDialog.message}
          onConfirm={confirmDialog.onConfirm}
          onCancel={() => setConfirmDialog(null)}
          type={confirmDialog.type}
        />
      )}
    </div>
  );
}
