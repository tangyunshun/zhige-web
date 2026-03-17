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
  MoreHorizontal,
  CheckCircle,
  XCircle,
  GripVertical,
  Save,
  X,
} from "lucide-react";
import { useAdmin } from "../components/AdminContext";
import AdminHeader from "../components/AdminHeader";
import { ConfirmDialog } from "@/components/ConfirmDialog";

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  sortOrder: number;
  status: "active" | "inactive";
  parentId?: string;
  children?: Category[];
  resourceCount: number;
  createdAt: string;
}

interface Tag {
  id: string;
  name: string;
  slug: string;
  color: string;
  status: "active" | "inactive";
  usageCount: number;
  createdAt: string;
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
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(),
  );
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showTagModal, setShowTagModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type?: "danger" | "warning" | "info";
  } | null>(null);

  // 表单状态
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    slug: "",
    description: "",
    parentId: "",
    icon: "",
    sortOrder: 0,
  });

  const [tagForm, setTagForm] = useState({
    name: "",
    slug: "",
    color: "#6366f1",
  });

  useEffect(() => {
    fetchCategories();
    fetchTags();
  }, []);

  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      // 模拟API调用
      const mockCategories: Category[] = [
        {
          id: "1",
          name: "前端开发",
          slug: "frontend",
          description: "前端开发相关资源",
          icon: "🌐",
          sortOrder: 1,
          status: "active",
          resourceCount: 1250,
          createdAt: "2024-01-01",
          children: [
            {
              id: "1-1",
              name: "React",
              slug: "react",
              description: "React框架资源",
              icon: "⚛️",
              sortOrder: 1,
              status: "active",
              parentId: "1",
              resourceCount: 520,
              createdAt: "2024-01-01",
            },
            {
              id: "1-2",
              name: "Vue",
              slug: "vue",
              description: "Vue框架资源",
              icon: "💚",
              sortOrder: 2,
              status: "active",
              parentId: "1",
              resourceCount: 480,
              createdAt: "2024-01-01",
            },
          ],
        },
        {
          id: "2",
          name: "后端开发",
          slug: "backend",
          description: "后端开发相关资源",
          icon: "⚙️",
          sortOrder: 2,
          status: "active",
          resourceCount: 980,
          createdAt: "2024-01-01",
          children: [
            {
              id: "2-1",
              name: "Node.js",
              slug: "nodejs",
              description: "Node.js资源",
              icon: "🟢",
              sortOrder: 1,
              status: "active",
              parentId: "2",
              resourceCount: 350,
              createdAt: "2024-01-01",
            },
          ],
        },
        {
          id: "3",
          name: "设计资源",
          slug: "design",
          description: "UI/UX设计资源",
          icon: "🎨",
          sortOrder: 3,
          status: "active",
          resourceCount: 750,
          createdAt: "2024-01-01",
        },
      ];
      setCategories(mockCategories);
    } catch (error) {
      console.error("获取分类列表失败:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTags = async () => {
    const mockTags: Tag[] = [
      {
        id: "1",
        name: "免费",
        slug: "free",
        color: "#10b981",
        status: "active",
        usageCount: 2500,
        createdAt: "2024-01-01",
      },
      {
        id: "2",
        name: "付费",
        slug: "paid",
        color: "#f59e0b",
        status: "active",
        usageCount: 1800,
        createdAt: "2024-01-01",
      },
      {
        id: "3",
        name: "开源",
        slug: "opensource",
        color: "#3b82f6",
        status: "active",
        usageCount: 1200,
        createdAt: "2024-01-01",
      },
      {
        id: "4",
        name: "教程",
        slug: "tutorial",
        color: "#8b5cf6",
        status: "active",
        usageCount: 950,
        createdAt: "2024-01-01",
      },
      {
        id: "5",
        name: "模板",
        slug: "template",
        color: "#ec4899",
        status: "active",
        usageCount: 800,
        createdAt: "2024-01-01",
      },
      {
        id: "6",
        name: "组件库",
        slug: "component",
        color: "#6366f1",
        status: "active",
        usageCount: 650,
        createdAt: "2024-01-01",
      },
    ];
    setTags(mockTags);
  };

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId);
      } else {
        newSet.add(categoryId);
      }
      return newSet;
    });
  };

  const handleSaveCategory = async () => {
    // 模拟保存
    console.log("保存分类:", categoryForm);
    setShowCategoryModal(false);
    setEditingCategory(null);
    setCategoryForm({
      name: "",
      slug: "",
      description: "",
      parentId: "",
      icon: "",
      sortOrder: 0,
    });
  };

  const handleSaveTag = async () => {
    // 模拟保存
    console.log("保存标签:", tagForm);
    setShowTagModal(false);
    setEditingTag(null);
    setTagForm({ name: "", slug: "", color: "#6366f1" });
  };

  const handleDeleteCategory = (categoryId: string) => {
    setConfirmDialog({
      isOpen: true,
      title: "删除分类",
      message: "确定要删除此分类吗？",
      onConfirm: async () => {
        console.log("删除分类:", categoryId);
        setConfirmDialog(null);
      },
      type: "danger",
    });
  };

  const handleDeleteTag = (tagId: string) => {
    setConfirmDialog({
      isOpen: true,
      title: "删除标签",
      message: "确定要删除此标签吗？",
      onConfirm: async () => {
        console.log("删除标签:", tagId);
        setConfirmDialog(null);
      },
      type: "danger",
    });
  };

  const renderCategoryRow = (category: Category, level: number = 0) => {
    const hasChildren = category.children && category.children.length > 0;
    const isExpanded = expandedCategories.has(category.id);

    return (
      <React.Fragment key={category.id}>
        <tr className="border-b border-slate-50 transition-colors hover:bg-slate-50">
          <td className="px-3 py-2">
            <div
              className="flex items-center gap-1.5"
              style={{ paddingLeft: `${level * 20}px` }}
            >
              {hasChildren && (
                <button
                  onClick={() => toggleCategory(category.id)}
                  className="rounded p-1 transition-colors hover:bg-slate-200"
                >
                  {isExpanded ? (
                    <ChevronDown size={14} />
                  ) : (
                    <ChevronRight size={14} />
                  )}
                </button>
              )}
              {!hasChildren && <span className="w-5" />}
              <span className="text-lg">{category.icon}</span>
              <span className="text-sm font-medium text-slate-900">
                {category.name}
              </span>
            </div>
          </td>
          <td className="px-3 py-2 text-xs text-slate-600">{category.slug}</td>
          <td className="px-3 py-2 text-xs text-slate-600">
            {category.description}
          </td>
          <td className="px-3 py-2">
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700">
              {category.resourceCount}
            </span>
          </td>
          <td className="px-3 py-2">
            {category.status === "active" ? (
              <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                <CheckCircle size={10} />
                启用
              </span>
            ) : (
              <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                <XCircle size={10} />
                禁用
              </span>
            )}
          </td>
          <td className="px-3 py-2">
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setEditingCategory(category);
                  setCategoryForm({
                    name: category.name,
                    slug: category.slug,
                    description: category.description || "",
                    parentId: category.parentId || "",
                    icon: category.icon || "",
                    sortOrder: category.sortOrder,
                  });
                  setShowCategoryModal(true);
                }}
                className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-indigo-600"
              >
                <Edit2 size={14} />
              </button>
              <button
                onClick={() => handleDeleteCategory(category.id)}
                className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-rose-600"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </td>
        </tr>
        {hasChildren &&
          isExpanded &&
          category.children!.map((child) =>
            renderCategoryRow(child, level + 1),
          )}
      </React.Fragment>
    );
  };

  return (
    <div className="w-full space-y-4">
      <AdminHeader
        title="全局分类与标签"
        subtitle="管理平台资源分类和标签体系"
        isLoading={isLoading}
      />

      {/* 标签页切换 */}
      <div className="rounded-lg border border-slate-100 bg-white p-1 shadow-sm">
        <div className="flex gap-1">
          <button
            onClick={() => setActiveTab("categories")}
            className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-all ${
              activeTab === "categories"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <FolderTree size={16} />
            分类管理
          </button>
          <button
            onClick={() => setActiveTab("tags")}
            className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-all ${
              activeTab === "tags"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Tags size={16} />
            标签管理
          </button>
        </div>
      </div>

      {activeTab === "categories" ? (
        <div className="rounded-lg border border-slate-100 bg-white p-4 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                分类管理
              </h2>
              <p className="text-xs text-slate-500">
                管理平台资源分类体系，支持多级分类
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <input
                  type="text"
                  placeholder="搜索分类..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="rounded-md border border-slate-200 py-1.5 pl-8 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>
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
                  });
                  setShowCategoryModal(true);
                }}
                className="flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
              >
                <Plus size={16} />
                添加分类
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="px-3 py-2 text-left text-xs font-medium text-slate-500">
                    分类名称
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-slate-500">
                    标识
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-slate-500">
                    描述
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-slate-500">
                    资源数
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-slate-500">
                    状态
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-slate-500">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => renderCategoryRow(category))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-slate-100 bg-white p-4 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                标签管理
              </h2>
              <p className="text-xs text-slate-500">
                管理平台资源标签，便于资源检索和归类
              </p>
            </div>
            <button
              onClick={() => {
                setEditingTag(null);
                setTagForm({ name: "", slug: "", color: "#6366f1" });
                setShowTagModal(true);
              }}
              className="flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
            >
              <Plus size={16} />
              添加标签
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {tags.map((tag) => (
              <div
                key={tag.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-3 transition-all hover:shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-md text-white"
                    style={{ backgroundColor: tag.color }}
                  >
                    <Tags size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {tag.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {tag.slug} · {tag.usageCount} 次
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setEditingTag(tag);
                      setTagForm({
                        name: tag.name,
                        slug: tag.slug,
                        color: tag.color,
                      });
                      setShowTagModal(true);
                    }}
                    className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-white hover:text-indigo-600"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => handleDeleteTag(tag.id)}
                    className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-white hover:text-rose-600"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 分类编辑弹窗 */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-lg bg-white shadow-xl">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-white p-4">
              <h3 className="text-base font-semibold text-slate-900">
                {editingCategory ? "编辑分类" : "添加分类"}
              </h3>
              <button
                onClick={() => setShowCategoryModal(false)}
                className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="custom-scrollbar flex-1 space-y-3 overflow-y-auto p-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  分类名称
                </label>
                <input
                  type="text"
                  value={categoryForm.name}
                  onChange={(e) =>
                    setCategoryForm({ ...categoryForm, name: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                  placeholder="请输入分类名称"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  分类标识
                </label>
                <input
                  type="text"
                  value={categoryForm.slug}
                  onChange={(e) =>
                    setCategoryForm({ ...categoryForm, slug: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                  placeholder="请输入分类标识"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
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
                  className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                  rows={3}
                  placeholder="请输入分类描述"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  图标
                </label>
                <input
                  type="text"
                  value={categoryForm.icon}
                  onChange={(e) =>
                    setCategoryForm({ ...categoryForm, icon: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                  placeholder="请输入图标emoji"
                />
              </div>
            </div>
            <div className="sticky bottom-0 flex shrink-0 gap-2 border-t border-slate-100 bg-white p-4">
              <button
                onClick={() => setShowCategoryModal(false)}
                className="flex-1 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleSaveCategory}
                className="flex-1 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700"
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
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-lg bg-white shadow-xl">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-white p-4">
              <h3 className="text-base font-semibold text-slate-900">
                {editingTag ? "编辑标签" : "添加标签"}
              </h3>
              <button
                onClick={() => setShowTagModal(false)}
                className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="custom-scrollbar flex-1 space-y-3 overflow-y-auto p-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  标签名称
                </label>
                <input
                  type="text"
                  value={tagForm.name}
                  onChange={(e) =>
                    setTagForm({ ...tagForm, name: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                  placeholder="请输入标签名称"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  标签标识
                </label>
                <input
                  type="text"
                  value={tagForm.slug}
                  onChange={(e) =>
                    setTagForm({ ...tagForm, slug: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                  placeholder="请输入标签标识"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  颜色
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={tagForm.color}
                    onChange={(e) =>
                      setTagForm({ ...tagForm, color: e.target.value })
                    }
                    className="h-8 w-16 rounded-md border border-slate-200"
                  />
                  <input
                    type="text"
                    value={tagForm.color}
                    onChange={(e) =>
                      setTagForm({ ...tagForm, color: e.target.value })
                    }
                    className="flex-1 rounded-md border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                    placeholder="#6366f1"
                  />
                </div>
              </div>
            </div>
            <div className="sticky bottom-0 flex shrink-0 gap-2 border-t border-slate-100 bg-white p-4">
              <button
                onClick={() => setShowTagModal(false)}
                className="flex-1 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleSaveTag}
                className="flex-1 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}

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
