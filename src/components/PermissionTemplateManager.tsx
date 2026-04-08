"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  Save,
  Loader2,
  AlertCircle,
  Settings,
  Users,
  User,
  RefreshCw,
  Database,
  Info,
  Eye,
  X,
  Search,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { toast } from "sonner";

interface Permission {
  permissionId: string;
  name: string;
  module: string;
}

interface PermissionTemplate {
  id: number;
  templateId: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string | null;
  permissions: Permission[];
}

interface PermissionTemplateManagerProps {
  permissions: Permission[];
}

export default function PermissionTemplateManager({
  permissions,
}: PermissionTemplateManagerProps) {
  // 模块映射数据（从数据库获取）
  const [moduleMap, setModuleMap] = useState<Record<string, string>>({});

  // 获取模块映射数据
  const fetchModuleMapping = async () => {
    try {
      const response = await fetch("/api/admin/permissions/modules");
      const data = await response.json();
      if (data.success) {
        setModuleMap(data.data.moduleMap);
      }
    } catch (error) {
      console.error("获取模块映射失败:", error);
    }
  };

  useEffect(() => {
    fetchModuleMapping();
  }, []);

  // 获取模块中文名称
  const getModuleName = (module: string): string => {
    return moduleMap[module] || module;
  };

  const [templates, setTemplates] = useState<PermissionTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showManagePermissionsModal, setShowManagePermissionsModal] =
    useState(false);
  const [selectedTemplate, setSelectedTemplate] =
    useState<PermissionTemplate | null>(null);
  const [initStatus, setInitStatus] = useState<{
    isInitialized: boolean;
    systemTemplatesCount: number;
  } | null>(null);
  const [formData, setFormData] = useState({
    templateId: "",
    name: "",
    description: "",
    permissions: [] as string[],
  });
  const [applyData, setApplyData] = useState({
    templateId: "",
    targetType: "role" as "role" | "user",
    targetId: "",
    targetName: "",
    replaceExisting: false,
  });
  const [permissionSearch, setPermissionSearch] = useState("");
  const [expandedModules, setExpandedModules] = useState<string[]>([]);
  // 角色和用户搜索相关状态
  const [roleSearchResults, setRoleSearchResults] = useState<
    { roleId: string; name: string; description: string | null }[]
  >([]);
  const [userSearchResults, setUserSearchResults] = useState<
    { id: string; name: string | null; email: string | null }[]
  >([]);
  const [showRoleSearchResults, setShowRoleSearchResults] = useState(false);
  const [showUserSearchResults, setShowUserSearchResults] = useState(false);
  const [roleSearchLoading, setRoleSearchLoading] = useState(false);
  const [userSearchLoading, setUserSearchLoading] = useState(false);
  // 确认对话框状态
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [confirmDialogConfig, setConfirmDialogConfig] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  }>({ title: "", message: "", onConfirm: () => {} });
  // 搜索和筛选状态
  const [searchKeyword, setSearchKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  // 默认当月
  const getMonthRange = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const start = new Date(year, month, 1);
    const end = new Date(year, month + 1, 0);
    const formatDate = (date: Date) => {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    };
    return {
      start: formatDate(start),
      end: formatDate(end),
    };
  };
  const [startDate, setStartDate] = useState(() => getMonthRange().start);
  const [endDate, setEndDate] = useState(() => getMonthRange().end);

  const fetchInitStatus = async () => {
    try {
      const response = await fetch("/api/admin/permissions/templates/init");
      const data = await response.json();
      if (data.success) {
        setInitStatus(data.data);
      }
    } catch (error) {
      console.error("获取初始化状态失败:", error);
    }
  };

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        "/api/admin/permissions/templates?includeInactive=true",
      );
      const data = await response.json();
      if (data.success) {
        setTemplates(Array.isArray(data.data) ? data.data : []);
      } else {
        toast.error(data.error || "获取模板列表失败，请刷新页面重试");
      }
    } catch (error) {
      console.error("获取模板列表失败:", error);
      toast.error("获取模板列表失败，请检查网络连接");
    } finally {
      setLoading(false);
    }
  };

  const handleInitializeTemplates = () => {
    setConfirmDialogConfig({
      title: "初始化系统模板",
      message: "确定要初始化系统预设模板吗？这将创建或更新系统默认的权限模板。",
      onConfirm: async () => {
        setShowConfirmDialog(false);
        setLoading(true);
        try {
          const response = await fetch(
            "/api/admin/permissions/templates/init",
            {
              method: "POST",
            },
          );
          const data = await response.json();
          if (data.success) {
            toast.success(data.message || "系统模板初始化成功");
            fetchTemplates();
            fetchInitStatus();
          } else {
            toast.error(data.error || "初始化系统模板失败");
          }
        } catch (error) {
          console.error("初始化系统模板失败:", error);
          toast.error("初始化系统模板失败，请检查网络连接");
        } finally {
          setLoading(false);
        }
      },
    });
    setShowConfirmDialog(true);
  };

  useEffect(() => {
    fetchTemplates();
    fetchInitStatus();
  }, []);

  const handleCreateTemplate = async () => {
    if (!formData.templateId.trim()) {
      toast.error("请输入模板ID");
      return;
    }
    if (!formData.name.trim()) {
      toast.error("请输入模板名称");
      return;
    }
    if (formData.permissions.length === 0) {
      toast.error("请至少选择一个权限");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/admin/permissions/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (data.success) {
        toast.success(`模板"${formData.name}"创建成功`);
        setShowCreateModal(false);
        fetchTemplates();
        setFormData({
          templateId: "",
          name: "",
          description: "",
          permissions: [],
        });
      } else {
        toast.error(data.error || "创建模板失败，请稍后重试");
      }
    } catch (error) {
      console.error("创建模板失败:", error);
      toast.error("创建模板失败，请检查网络连接");
    } finally {
      setLoading(false);
    }
  };

  const handleEditTemplate = async () => {
    if (!selectedTemplate || !formData.name.trim()) {
      toast.error("请输入模板名称");
      return;
    }
    if (formData.permissions.length === 0) {
      toast.error("请至少选择一个权限");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/admin/permissions/templates", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          templateId: selectedTemplate.templateId,
        }),
      });
      const data = await response.json();
      if (data.success) {
        toast.success(`模板"${formData.name}"更新成功`);
        setShowEditModal(false);
        fetchTemplates();
      } else {
        toast.error(data.error || "更新模板失败，请稍后重试");
      }
    } catch (error) {
      console.error("更新模板失败:", error);
      toast.error("更新模板失败，请检查网络连接");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTemplate = async (template: PermissionTemplate) => {
    // 如果要禁用，先检查是否被使用
    if (template.isActive) {
      setLoading(true);
      try {
        const response = await fetch("/api/admin/permissions/templates", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            templateId: template.templateId,
            isActive: false,
          }),
        });
        const data = await response.json();
        if (data.success) {
          toast.success(`模板"${template.name}"已禁用`);
          fetchTemplates();
        } else {
          // 显示使用详情
          if (data.usageCount && data.usageDetails) {
            toast.error(
              `${data.error}\n使用详情: ${data.usageDetails.join(", ")}${data.usageCount > 5 ? "..." : ""}`,
              { duration: 5000 },
            );
          } else {
            toast.error(data.error || "操作失败，请稍后重试");
          }
        }
      } catch (error) {
        console.error("切换模板状态失败:", error);
        toast.error("操作失败，请检查网络连接");
      } finally {
        setLoading(false);
      }
    } else {
      // 启用模板
      setLoading(true);
      try {
        const response = await fetch("/api/admin/permissions/templates", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            templateId: template.templateId,
            isActive: true,
          }),
        });
        const data = await response.json();
        if (data.success) {
          toast.success(`模板"${template.name}"已启用`);
          fetchTemplates();
        } else {
          toast.error(data.error || "操作失败，请稍后重试");
        }
      } catch (error) {
        console.error("切换模板状态失败:", error);
        toast.error("操作失败，请检查网络连接");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleDeleteTemplate = (template: PermissionTemplate) => {
    setConfirmDialogConfig({
      title: "删除模板",
      message: `确定要删除模板"${template.name}"吗？此操作不可恢复。`,
      onConfirm: async () => {
        setShowConfirmDialog(false);
        setLoading(true);
        try {
          const response = await fetch(
            `/api/admin/permissions/templates?templateId=${encodeURIComponent(template.templateId)}`,
            { method: "DELETE" },
          );
          const data = await response.json();
          if (data.success) {
            toast.success(`模板"${template.name}"删除成功`);
            fetchTemplates();
          } else {
            toast.error(data.error || "删除模板失败，请稍后重试");
          }
        } catch (error) {
          console.error("删除模板失败:", error);
          toast.error("删除模板失败，请检查网络连接");
        } finally {
          setLoading(false);
        }
      },
    });
    setShowConfirmDialog(true);
  };

  const handleApplyTemplate = async () => {
    if (!applyData.targetId.trim()) {
      toast.error(`请选择${applyData.targetType === "role" ? "角色" : "用户"}`);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/admin/permissions/templates/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(applyData),
      });
      const data = await response.json();
      if (data.success) {
        toast.success(data.message || "模板应用成功");
        setShowApplyModal(false);
      } else {
        toast.error(data.error || "应用模板失败，请稍后重试");
      }
    } catch (error) {
      console.error("应用模板失败:", error);
      toast.error("应用模板失败，请检查网络连接");
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (template: PermissionTemplate) => {
    setSelectedTemplate(template);
    setFormData({
      templateId: template.templateId,
      name: template.name,
      description: template.description || "",
      permissions: template.permissions.map((p) => p.permissionId),
    });
    setShowEditModal(true);
  };

  const openApplyModal = (template: PermissionTemplate) => {
    setApplyData({
      templateId: template.templateId,
      targetType: "role",
      targetId: "",
      targetName: "",
      replaceExisting: false,
    });
    setRoleSearchResults([]);
    setUserSearchResults([]);
    setShowRoleSearchResults(false);
    setShowUserSearchResults(false);
    setShowApplyModal(true);
  };

  // 搜索角色
  const searchRoles = async (keyword: string) => {
    if (!keyword.trim()) {
      setRoleSearchResults([]);
      setShowRoleSearchResults(false);
      return;
    }
    setRoleSearchLoading(true);
    try {
      const response = await fetch(
        `/api/admin/roles?keyword=${encodeURIComponent(keyword)}`,
      );
      const data = await response.json();
      console.log("角色搜索结果:", data);
      if (data.success) {
        setRoleSearchResults(data.data || []);
        setShowRoleSearchResults(true);
      } else {
        console.error("搜索角色失败:", data.error);
        setRoleSearchResults([]);
        setShowRoleSearchResults(true);
      }
    } catch (error) {
      console.error("搜索角色请求失败:", error);
      setRoleSearchResults([]);
      setShowRoleSearchResults(true);
    } finally {
      setRoleSearchLoading(false);
    }
  };

  // 搜索用户
  const searchUsers = async (keyword: string) => {
    if (!keyword.trim()) {
      setUserSearchResults([]);
      setShowUserSearchResults(false);
      return;
    }
    setUserSearchLoading(true);
    try {
      const response = await fetch(
        `/api/admin/users/search?keyword=${encodeURIComponent(keyword)}`,
      );
      const data = await response.json();
      console.log("用户搜索结果:", data);
      if (data.success) {
        setUserSearchResults(data.data || []);
        setShowUserSearchResults(true);
      } else {
        console.error("搜索用户失败:", data.error);
        setUserSearchResults([]);
        setShowUserSearchResults(true);
      }
    } catch (error) {
      console.error("搜索用户请求失败:", error);
      setUserSearchResults([]);
      setShowUserSearchResults(true);
    } finally {
      setUserSearchLoading(false);
    }
  };

  // 选择角色
  const selectRole = (role: { roleId: string; name: string }) => {
    setApplyData({
      ...applyData,
      targetId: role.roleId,
      targetName: role.name,
    });
    setShowRoleSearchResults(false);
  };

  // 选择用户
  const selectUser = (user: {
    id: string;
    name: string | null;
    email: string | null;
  }) => {
    setApplyData({
      ...applyData,
      targetId: user.id,
      targetName: user.name || user.email || user.id,
    });
    setShowUserSearchResults(false);
  };

  const openViewModal = (template: PermissionTemplate) => {
    setSelectedTemplate(template);
    setShowViewModal(true);
  };

  const openManagePermissionsModal = (template: PermissionTemplate) => {
    setSelectedTemplate(template);
    setFormData({
      templateId: template.templateId,
      name: template.name,
      description: template.description || "",
      permissions: template.permissions?.map((p) => p.permissionId) || [],
    });
    setPermissionSearch("");
    // 默认展开所有模块
    const modules = [...new Set(permissions.map((p) => p.module))];
    setExpandedModules(modules);
    setShowManagePermissionsModal(true);
  };

  const handleAddPermissionToTemplate = async (permissionId: string) => {
    if (!selectedTemplate) return;

    setLoading(true);
    try {
      const response = await fetch(
        `/api/admin/permissions/templates/${selectedTemplate.templateId}/permissions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ permissionId }),
        },
      );
      const data = await response.json();
      if (data.success) {
        toast.success("权限添加成功");
        // 更新本地状态
        setSelectedTemplate({
          ...selectedTemplate,
          permissions: [
            ...(selectedTemplate.permissions || []),
            data.data.permission,
          ],
        });
        setFormData({
          ...formData,
          permissions: [...formData.permissions, permissionId],
        });
        fetchTemplates();
      } else {
        toast.error(data.error || "添加权限失败");
      }
    } catch (error) {
      console.error("添加权限失败:", error);
      toast.error("添加权限失败，请检查网络连接");
    } finally {
      setLoading(false);
    }
  };

  const handleRemovePermissionFromTemplate = async (permissionId: string) => {
    if (!selectedTemplate) return;

    setLoading(true);
    try {
      const response = await fetch(
        `/api/admin/permissions/templates/${selectedTemplate.templateId}/permissions?permissionId=${permissionId}`,
        {
          method: "DELETE",
        },
      );
      const data = await response.json();
      if (data.success) {
        toast.success("权限移除成功");
        // 更新本地状态
        setSelectedTemplate({
          ...selectedTemplate,
          permissions: (selectedTemplate.permissions || []).filter(
            (p) => p.permissionId !== permissionId,
          ),
        });
        setFormData({
          ...formData,
          permissions: formData.permissions.filter((id) => id !== permissionId),
        });
        fetchTemplates();
      } else {
        toast.error(data.error || "移除权限失败");
      }
    } catch (error) {
      console.error("移除权限失败:", error);
      toast.error("移除权限失败，请检查网络连接");
    } finally {
      setLoading(false);
    }
  };

  const toggleModule = (module: string) => {
    setExpandedModules((prev) =>
      prev.includes(module)
        ? prev.filter((m) => m !== module)
        : [...prev, module],
    );
  };

  // 按模块分组权限
  const groupedPermissions = permissions.reduce(
    (acc, permission) => {
      if (!acc[permission.module]) {
        acc[permission.module] = [];
      }
      acc[permission.module].push(permission);
      return acc;
    },
    {} as Record<string, Permission[]>,
  );

  // 过滤权限
  const filteredPermissions = permissionSearch
    ? permissions.filter(
        (p) =>
          p.name.toLowerCase().includes(permissionSearch.toLowerCase()) ||
          p.permissionId.toLowerCase().includes(permissionSearch.toLowerCase()),
      )
    : permissions;

  // 筛选模板
  const filteredTemplates = templates.filter((template) => {
    // 名称搜索
    if (
      searchKeyword &&
      !template.name.toLowerCase().includes(searchKeyword.toLowerCase())
    ) {
      return false;
    }
    // 状态筛选
    if (statusFilter === "active" && !template.isActive) {
      return false;
    }
    if (statusFilter === "inactive" && template.isActive) {
      return false;
    }
    // 时间筛选
    if (startDate) {
      const templateDate = new Date(template.createdAt);
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      if (templateDate < start) return false;
    }
    if (endDate) {
      const templateDate = new Date(template.createdAt);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      if (templateDate > end) return false;
    }
    return true;
  });

  // 统计信息
  const totalCount = templates.length;
  const activeCount = templates.filter((t) => t.isActive).length;
  const inactiveCount = totalCount - activeCount;

  // 计算当月模板数（根据当前筛选的时间范围）
  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const currentMonthEnd = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0,
    23,
    59,
    59,
    999,
  );
  const currentMonthCount = templates.filter((t) => {
    const templateDate = new Date(t.createdAt);
    return templateDate >= currentMonthStart && templateDate <= currentMonthEnd;
  }).length;

  return (
    <div className="space-y-6">
      {initStatus && !initStatus.isInitialized && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <Database className="mt-0.5 h-5 w-5 text-amber-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-amber-800">
                系统预设模板尚未初始化
              </p>
              <p className="mt-1 text-xs text-amber-700">
                初始化后将创建10个系统预设模板，包括基础用户、管理员、VIP用户等常用权限配置
              </p>
            </div>
            <button
              onClick={handleInitializeTemplates}
              disabled={loading}
              className="flex items-center gap-1.5 rounded-md bg-amber-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-amber-700 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <RefreshCw className="h-3 w-3" />
              )}
              初始化系统模板
            </button>
          </div>
        </div>
      )}

      {/* 统计信息 */}
      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">总模板数</p>
          <p className="text-2xl font-bold text-slate-900">{totalCount}个</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">当月模板数</p>
          <p className="text-2xl font-bold text-blue-600">
            {currentMonthCount}个
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">总启用数</p>
          <p className="text-2xl font-bold text-green-600">{activeCount}个</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">总禁用数</p>
          <p className="text-2xl font-bold text-red-600">{inactiveCount}个</p>
        </div>
      </div>

      {/* 搜索和筛选 */}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="搜索模板名称..."
            className="w-48 rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500">状态:</span>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | "active" | "inactive")
            }
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">全部</option>
            <option value="active">已启用</option>
            <option value="inactive">已禁用</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500">创建时间:</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <span className="text-slate-400">-</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
        {(searchKeyword ||
          statusFilter !== "all" ||
          startDate !== getMonthRange().start ||
          endDate !== getMonthRange().end) && (
          <button
            onClick={() => {
              setSearchKeyword("");
              setStatusFilter("all");
              const range = getMonthRange();
              setStartDate(range.start);
              setEndDate(range.end);
            }}
            className="text-sm text-slate-500 hover:text-slate-700"
          >
            清除筛选
          </button>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-indigo-600" />
          <h3 className="text-lg font-semibold text-slate-900">权限模板管理</h3>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
            共 {filteredTemplates.length} 个模板
          </span>
        </div>
        <div className="flex items-center gap-2">
          {initStatus?.isInitialized && (
            <button
              onClick={handleInitializeTemplates}
              disabled={loading}
              className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={14} />
              重置系统模板
            </button>
          )}
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
          >
            <Plus size={16} />
            创建模板
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  模板名称
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  权限数量
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  状态
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  类型
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  创建时间
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600" />
                  </td>
                </tr>
              ) : filteredTemplates.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    {templates.length === 0 ? (
                      initStatus?.isInitialized ? (
                        <div className="flex flex-col items-center gap-2">
                          <Info size={32} className="text-slate-300" />
                          <p className="text-sm">暂无权限模板</p>
                          <p className="text-xs text-slate-400">
                            点击"创建模板"按钮开始创建
                          </p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <Database size={32} className="text-amber-300" />
                          <p className="text-sm">系统模板尚未初始化</p>
                          <p className="text-xs text-slate-400">
                            点击上方"初始化系统模板"按钮
                          </p>
                        </div>
                      )
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Info size={32} className="text-slate-300" />
                        <p className="text-sm">没有匹配的模板</p>
                        <p className="text-xs text-slate-400">
                          {searchKeyword
                            ? "请调整搜索关键词"
                            : statusFilter !== "all"
                              ? "请调整状态筛选条件"
                              : "当前选定的时间范围内暂无模板数据，请调整时间范围"}
                        </p>
                      </div>
                    )}
                  </td>
                </tr>
              ) : (
                filteredTemplates.map((template) => (
                  <tr key={template.templateId} className="hover:bg-slate-50">
                    <td className="px-4 py-4">
                      <div>
                        <div className="font-medium text-slate-900">
                          {template.name}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          {template.templateId}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-700">
                      {template.permissions?.length || 0}
                    </td>
                    <td className="px-4 py-4">
                      {template.isActive ? (
                        <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                          <CheckCircle2 className="mr-1 h-3 w-3" />
                          启用
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-800">
                          <XCircle className="mr-1 h-3 w-3" />
                          禁用
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {template.isSystem ? (
                        <span className="inline-flex items-center rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                          系统
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-purple-100 px-2 py-1 text-xs font-medium text-purple-800">
                          自定义
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-500">
                      {new Date(template.createdAt).toLocaleDateString()}
                    </td>
                    <td className="space-x-2 px-4 py-4 text-right">
                      <button
                        onClick={() => openViewModal(template)}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50"
                        title="查看模板权限"
                      >
                        <Eye size={14} />
                        查看
                      </button>
                      <button
                        onClick={() => openManagePermissionsModal(template)}
                        disabled={!template.isActive}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-emerald-600 transition-colors hover:bg-emerald-50 disabled:pointer-events-none disabled:opacity-50"
                        title="管理模板权限"
                      >
                        <ShieldCheck size={14} />
                        权限
                      </button>
                      <button
                        onClick={() => openApplyModal(template)}
                        disabled={!template.isActive}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-50 disabled:pointer-events-none disabled:opacity-50"
                        title="将模板应用到角色或用户"
                      >
                        <Settings size={14} />
                        应用
                      </button>
                      {/* 编辑按钮 - 仅自定义模板 */}
                      {!template.isSystem && (
                        <button
                          onClick={() => openEditModal(template)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100"
                          title="编辑模板"
                        >
                          <Edit3 size={14} />
                          编辑
                        </button>
                      )}
                      {/* 启用/禁用按钮 - 所有模板 */}
                      <button
                        onClick={() => handleToggleTemplate(template)}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100"
                        title={template.isActive ? "禁用模板" : "启用模板"}
                      >
                        {template.isActive ? (
                          <XCircle size={14} />
                        ) : (
                          <CheckCircle2 size={14} />
                        )}
                        {template.isActive ? "禁用" : "启用"}
                      </button>
                      {/* 删除按钮 - 仅自定义模板 */}
                      {!template.isSystem && (
                        <button
                          onClick={() => handleDeleteTemplate(template)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                          title="删除模板"
                        >
                          <Trash2 size={14} />
                          删除
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setShowCreateModal(false)}
          />
          <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-semibold text-slate-900">
                创建权限模板
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  模板ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.templateId}
                  onChange={(e) =>
                    setFormData({ ...formData, templateId: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder="例如: content-moderator"
                />
                <p className="mt-1 text-xs text-slate-500">
                  模板ID用于唯一标识模板，建议使用英文和连字符
                </p>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  模板名称 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder="例如: 内容审核员"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  描述
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder="模板描述，说明该模板的用途"
                  rows={3}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  选择权限 <span className="text-red-500">*</span>
                </label>
                <div className="max-h-60 overflow-y-auto rounded-md border border-slate-300 p-2">
                  {permissions.map((permission) => (
                    <div
                      key={permission.permissionId}
                      className="mb-2 flex items-center"
                    >
                      <input
                        type="checkbox"
                        id={`perm-${permission.permissionId}`}
                        checked={formData.permissions.includes(
                          permission.permissionId,
                        )}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData({
                              ...formData,
                              permissions: [
                                ...formData.permissions,
                                permission.permissionId,
                              ],
                            });
                          } else {
                            setFormData({
                              ...formData,
                              permissions: formData.permissions.filter(
                                (id) => id !== permission.permissionId,
                              ),
                            });
                          }
                        }}
                        className="mr-2 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <label
                        htmlFor={`perm-${permission.permissionId}`}
                        className="flex-1 text-sm text-slate-700"
                      >
                        {permission.name}
                        <span className="ml-2 text-xs text-slate-500">
                          ({getModuleName(permission.module)})
                        </span>
                      </label>
                    </div>
                  ))}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  已选择 {formData.permissions.length} 个权限
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end space-x-3 border-t border-slate-200 px-6 py-4">
              <button
                onClick={() => setShowCreateModal(false)}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleCreateTemplate}
                disabled={loading}
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Save size={14} className="mr-1 inline" />
                    创建
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && selectedTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setShowEditModal(false)}
          />
          <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-semibold text-slate-900">
                编辑权限模板
              </h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  模板ID
                </label>
                <input
                  type="text"
                  value={formData.templateId}
                  disabled
                  className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-500"
                />
                <p className="mt-1 text-xs text-slate-500">模板ID不可修改</p>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  模板名称 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder="例如: 内容审核员"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  描述
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder="模板描述，说明该模板的用途"
                  rows={3}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  选择权限 <span className="text-red-500">*</span>
                </label>
                <div className="max-h-60 overflow-y-auto rounded-md border border-slate-300 p-2">
                  {permissions.map((permission) => (
                    <div
                      key={permission.permissionId}
                      className="mb-2 flex items-center"
                    >
                      <input
                        type="checkbox"
                        id={`edit-perm-${permission.permissionId}`}
                        checked={formData.permissions.includes(
                          permission.permissionId,
                        )}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData({
                              ...formData,
                              permissions: [
                                ...formData.permissions,
                                permission.permissionId,
                              ],
                            });
                          } else {
                            setFormData({
                              ...formData,
                              permissions: formData.permissions.filter(
                                (id) => id !== permission.permissionId,
                              ),
                            });
                          }
                        }}
                        className="mr-2 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <label
                        htmlFor={`edit-perm-${permission.permissionId}`}
                        className="flex-1 text-sm text-slate-700"
                      >
                        {permission.name}
                        <span className="ml-2 text-xs text-slate-500">
                          ({getModuleName(permission.module)})
                        </span>
                      </label>
                    </div>
                  ))}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  已选择 {formData.permissions.length} 个权限
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end space-x-3 border-t border-slate-200 px-6 py-4">
              <button
                onClick={() => setShowEditModal(false)}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleEditTemplate}
                disabled={loading}
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Save size={14} className="mr-1 inline" />
                    保存
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setShowApplyModal(false)}
          />
          <div className="relative w-full max-w-md rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-semibold text-slate-900">
                应用权限模板
              </h3>
              <button
                onClick={() => setShowApplyModal(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <XCircle size={20} />
              </button>
            </div>
            <div className="space-y-4 px-6 py-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  目标类型
                </label>
                <div className="flex space-x-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="targetType"
                      value="role"
                      checked={applyData.targetType === "role"}
                      onChange={(e) =>
                        setApplyData({ ...applyData, targetType: "role" })
                      }
                      className="mr-2 h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-700">
                      <Users size={14} className="mr-1 inline" />
                      角色
                    </span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="targetType"
                      value="user"
                      checked={applyData.targetType === "user"}
                      onChange={(e) =>
                        setApplyData({ ...applyData, targetType: "user" })
                      }
                      className="mr-2 h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-700">
                      <User size={14} className="mr-1 inline" />
                      用户
                    </span>
                  </label>
                </div>
              </div>
              <div className="relative">
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {applyData.targetType === "role" ? "角色名称" : "用户名称"}{" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={applyData.targetName}
                  onChange={(e) => {
                    const value = e.target.value;
                    setApplyData({
                      ...applyData,
                      targetName: value,
                      targetId: "",
                    });
                    if (applyData.targetType === "role") {
                      searchRoles(value);
                    } else {
                      searchUsers(value);
                    }
                  }}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder={
                    applyData.targetType === "role"
                      ? "搜索角色名称，如：超级管理员"
                      : "搜索用户名称，如：张三"
                  }
                />
                {/* 角色搜索结果下拉框 */}
                {applyData.targetType === "role" && showRoleSearchResults && (
                  <div className="absolute z-10 mt-1 w-full rounded-md border border-slate-200 bg-white shadow-lg">
                    {roleSearchLoading ? (
                      <div className="flex items-center justify-center px-4 py-3">
                        <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                        <span className="ml-2 text-sm text-slate-500">
                          搜索中...
                        </span>
                      </div>
                    ) : roleSearchResults.length === 0 ? (
                      <div className="px-4 py-3 text-sm text-slate-500">
                        未找到匹配的角色
                      </div>
                    ) : (
                      <ul className="max-h-48 overflow-y-auto py-1">
                        {roleSearchResults.map((role) => (
                          <li
                            key={role.roleId}
                            onClick={() => selectRole(role)}
                            className="cursor-pointer px-4 py-2 hover:bg-slate-100"
                          >
                            <div className="text-sm font-medium text-slate-700">
                              {role.name}
                            </div>
                            {role.description && (
                              <div className="text-xs text-slate-400">
                                {role.description}
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
                {/* 用户搜索结果下拉框 */}
                {applyData.targetType === "user" && showUserSearchResults && (
                  <div className="absolute z-10 mt-1 w-full rounded-md border border-slate-200 bg-white shadow-lg">
                    {userSearchLoading ? (
                      <div className="flex items-center justify-center px-4 py-3">
                        <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                        <span className="ml-2 text-sm text-slate-500">
                          搜索中...
                        </span>
                      </div>
                    ) : userSearchResults.length === 0 ? (
                      <div className="px-4 py-3 text-sm text-slate-500">
                        未找到匹配的用户
                      </div>
                    ) : (
                      <ul className="max-h-48 overflow-y-auto py-1">
                        {userSearchResults.map((user) => (
                          <li
                            key={user.id}
                            onClick={() => selectUser(user)}
                            className="cursor-pointer px-4 py-2 hover:bg-slate-100"
                          >
                            <div className="text-sm font-medium text-slate-700">
                              {user.name || user.email || user.id}
                            </div>
                            {user.name && user.email && (
                              <div className="text-xs text-slate-400">
                                {user.email}
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
                {/* 显示已选择的角色/用户 */}
                {applyData.targetId && (
                  <div className="mt-2 flex items-center gap-2 rounded-md bg-green-50 px-3 py-2">
                    <CheckCircle2 size={14} className="text-green-500" />
                    <span className="text-sm text-green-700">
                      已选择: {applyData.targetName}
                    </span>
                    <button
                      onClick={() =>
                        setApplyData({
                          ...applyData,
                          targetId: "",
                          targetName: "",
                        })
                      }
                      className="ml-auto text-xs text-green-600 hover:text-green-800"
                    >
                      清除
                    </button>
                  </div>
                )}
              </div>
              {applyData.targetType === "role" && (
                <div className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    id="replaceExisting"
                    checked={applyData.replaceExisting}
                    onChange={(e) =>
                      setApplyData({
                        ...applyData,
                        replaceExisting: e.target.checked,
                      })
                    }
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label
                    htmlFor="replaceExisting"
                    className="text-sm text-slate-700"
                  >
                    替换现有权限
                  </label>
                </div>
              )}
              {applyData.targetType === "role" && applyData.replaceExisting && (
                <div className="rounded-md bg-amber-50 p-3">
                  <div className="flex items-start gap-2">
                    <AlertCircle size={16} className="mt-0.5 text-amber-600" />
                    <p className="text-xs text-amber-700">
                      启用此选项将替换角色的所有现有权限，请谨慎操作
                    </p>
                  </div>
                </div>
              )}
            </div>
            <div className="flex items-center justify-end space-x-3 border-t border-slate-200 px-6 py-4">
              <button
                onClick={() => setShowApplyModal(false)}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleApplyTemplate}
                disabled={loading}
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Settings size={14} className="mr-1 inline" />
                    应用
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 查看模板权限模态框 */}
      {showViewModal && selectedTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setShowViewModal(false)}
          />
          <div className="relative flex max-h-[85vh] w-full max-w-3xl flex-col rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {selectedTemplate.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {selectedTemplate.templateId} · 共{" "}
                  {selectedTemplate.permissions?.length || 0} 个权限
                </p>
              </div>
              <button
                onClick={() => setShowViewModal(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {selectedTemplate.description && (
                <div className="mb-4 rounded-md bg-slate-50 p-3">
                  <p className="text-sm text-slate-600">
                    {selectedTemplate.description}
                  </p>
                </div>
              )}
              {(selectedTemplate.permissions?.length || 0) === 0 ? (
                <div className="py-8 text-center text-slate-500">
                  <Info size={32} className="mx-auto mb-2 text-slate-300" />
                  <p>该模板暂无权限</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {Object.entries(
                    (selectedTemplate.permissions || []).reduce(
                      (acc, permission) => {
                        if (!acc[permission.module]) {
                          acc[permission.module] = [];
                        }
                        acc[permission.module].push(permission);
                        return acc;
                      },
                      {} as Record<string, Permission[]>,
                    ),
                  ).map(([module, modulePermissions]) => (
                    <div
                      key={module}
                      className="rounded-lg border border-slate-200"
                    >
                      <div className="border-b border-slate-200 bg-slate-50 px-4 py-2">
                        <h4 className="text-sm font-medium text-slate-700">
                          {getModuleName(module)}
                        </h4>
                      </div>
                      <div className="p-4">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {modulePermissions.map((permission) => (
                            <div
                              key={permission.permissionId}
                              className="flex items-center gap-2 rounded-md bg-slate-50 px-3 py-2"
                            >
                              <CheckCircle2
                                size={14}
                                className="flex-shrink-0 text-green-500"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-sm text-slate-700">
                                  {permission.name}
                                </p>
                                <p className="truncate text-xs text-slate-400">
                                  {permission.permissionId}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center justify-end border-t border-slate-200 px-6 py-4">
              <button
                onClick={() => setShowViewModal(false)}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 管理模板权限模态框 */}
      {showManagePermissionsModal && selectedTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setShowManagePermissionsModal(false)}
          />
          <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  管理权限 - {selectedTemplate.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  已选择 {formData.permissions.length} 个权限
                </p>
              </div>
              <button
                onClick={() => setShowManagePermissionsModal(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex flex-1 flex-col overflow-hidden">
              {/* 搜索栏 */}
              <div className="border-b border-slate-200 px-6 py-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={permissionSearch}
                    onChange={(e) => setPermissionSearch(e.target.value)}
                    placeholder="搜索权限名称或ID..."
                    className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
              {/* 权限列表 */}
              <div className="flex-1 overflow-y-auto p-6">
                {permissionSearch ? (
                  // 搜索结果模式
                  <div className="space-y-2">
                    <h4 className="mb-3 text-sm font-medium text-slate-700">
                      搜索结果
                    </h4>
                    {filteredPermissions.length === 0 ? (
                      <p className="py-4 text-center text-sm text-slate-500">
                        未找到匹配的权限
                      </p>
                    ) : (
                      filteredPermissions.map((permission) => {
                        const isSelected = formData.permissions.includes(
                          permission.permissionId,
                        );
                        return (
                          <div
                            key={permission.permissionId}
                            className={`flex items-center justify-between rounded-md border px-3 py-2 ${
                              isSelected
                                ? "border-green-200 bg-green-50"
                                : "border-slate-200 hover:bg-slate-50"
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <p className="text-sm text-slate-700">
                                {permission.name}
                              </p>
                              <p className="text-xs text-slate-400">
                                {permission.permissionId}
                              </p>
                            </div>
                            <button
                              onClick={() =>
                                isSelected
                                  ? handleRemovePermissionFromTemplate(
                                      permission.permissionId,
                                    )
                                  : handleAddPermissionToTemplate(
                                      permission.permissionId,
                                    )
                              }
                              disabled={loading}
                              className={`ml-2 flex-shrink-0 rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                                isSelected
                                  ? "bg-red-100 text-red-600 hover:bg-red-200"
                                  : "bg-green-100 text-green-600 hover:bg-green-200"
                              } disabled:opacity-50`}
                            >
                              {isSelected ? "移除" : "添加"}
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                ) : (
                  // 按模块分组模式
                  <div className="space-y-4">
                    {Object.entries(groupedPermissions).map(
                      ([module, modulePermissions]) => {
                        const isExpanded = expandedModules.includes(module);
                        const selectedCount = modulePermissions.filter((p) =>
                          formData.permissions.includes(p.permissionId),
                        ).length;
                        return (
                          <div
                            key={module}
                            className="rounded-lg border border-slate-200"
                          >
                            <button
                              onClick={() => toggleModule(module)}
                              className="flex w-full items-center justify-between bg-slate-50 px-4 py-3 hover:bg-slate-100"
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-slate-700">
                                  {getModuleName(module)}
                                </span>
                                <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs text-slate-600">
                                  {selectedCount}/{modulePermissions.length}
                                </span>
                              </div>
                              {isExpanded ? (
                                <ChevronUp
                                  size={16}
                                  className="text-slate-400"
                                />
                              ) : (
                                <ChevronDown
                                  size={16}
                                  className="text-slate-400"
                                />
                              )}
                            </button>
                            {isExpanded && (
                              <div className="p-4">
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                  {modulePermissions.map((permission) => {
                                    const isSelected =
                                      formData.permissions.includes(
                                        permission.permissionId,
                                      );
                                    return (
                                      <div
                                        key={permission.permissionId}
                                        className={`flex items-center justify-between rounded-md border px-3 py-2 ${
                                          isSelected
                                            ? "border-green-200 bg-green-50"
                                            : "border-slate-200 hover:bg-slate-50"
                                        }`}
                                      >
                                        <div className="min-w-0 flex-1">
                                          <p className="truncate text-sm text-slate-700">
                                            {permission.name}
                                          </p>
                                          <p className="truncate text-xs text-slate-400">
                                            {permission.permissionId}
                                          </p>
                                        </div>
                                        <button
                                          onClick={() =>
                                            isSelected
                                              ? handleRemovePermissionFromTemplate(
                                                  permission.permissionId,
                                                )
                                              : handleAddPermissionToTemplate(
                                                  permission.permissionId,
                                                )
                                          }
                                          disabled={loading}
                                          className={`ml-2 flex-shrink-0 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                                            isSelected
                                              ? "bg-red-100 text-red-600 hover:bg-red-200"
                                              : "bg-green-100 text-green-600 hover:bg-green-200"
                                          } disabled:opacity-50`}
                                        >
                                          {isSelected ? "移除" : "添加"}
                                        </button>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      },
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4">
              <span className="text-sm text-slate-500">
                已选择 {formData.permissions.length} 个权限
              </span>
              <button
                onClick={() => setShowManagePermissionsModal(false)}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                完成
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 确认对话框 */}
      {showConfirmDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setShowConfirmDialog(false)}
          />
          <div className="relative w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h3 className="mb-2 text-lg font-semibold text-slate-900">
              {confirmDialogConfig.title}
            </h3>
            <p className="mb-6 text-sm text-slate-600">
              {confirmDialogConfig.message}
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirmDialog(false)}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={() => confirmDialogConfig.onConfirm()}
                className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
