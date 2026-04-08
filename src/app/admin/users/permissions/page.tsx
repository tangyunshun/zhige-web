"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Shield,
  ShieldCheck,
  Users,
  Settings,
  Plus,
  Edit3,
  Trash2,
  Search,
  RefreshCw,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Filter,
  X,
  Home,
  BookOpen,
  LayoutDashboard,
  Globe,
  Heart,
  Wallet,
  Bell,
  Lock,
  Key,
  Layers,
  ChevronRight,
  Briefcase,
  Star,
  ChevronDown,
  CheckSquare,
  Square,
  Info,
  HelpCircle,
  BarChart3,
  TrendingUp,
  PieChart,
  UserCog,
  Database,
  Target,
  Activity,
  ArrowRight,
  ArrowLeft,
  Download,
  FileText,
  Clock,
  Calendar,
  Eye,
  EyeOff,
  Crown,
} from "lucide-react";
import { toast } from "sonner";
import PermissionTemplateManager from "@/components/PermissionTemplateManager";
import ExportDialog from "@/components/ExportDialog";

interface Role {
  id: number;
  roleId: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Permission {
  id: number;
  permissionId: string;
  name: string;
  description: string | null;
  module: string;
  isActive: boolean;
  isSystem: boolean;
  hasConfigValue?: boolean;
  roles?: string[];
  isBasic?: boolean;
  isCreator?: boolean;
}

interface ModuleConfig {
  name: string;
  icon: React.ReactNode;
  moduleKey: string;
  permissions: string[];
}

// 动态获取的映射数据
interface ModuleMapping {
  categoryMap: Record<string, string>;
  moduleMap: Record<string, string>;
  subCategoryMap: Record<string, Record<string, string>>;
}

// 分类图标映射（保留，因为图标是组件）
const categoryIcons: Record<string, React.ReactNode> = {
  main: <Home size={16} />,
  admin: <Shield size={16} />,
  workspace: <Briefcase size={16} />,
  vip: <Star size={16} />,
};

type TabType = "config" | "templates" | "analytics" | "manage";

export default function PermissionsPage() {
  const [activeTab, setActiveTab] = useState<TabType>("config");
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(
    new Set(),
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSystemPermissions, setShowSystemPermissions] = useState(true);
  const [showInactivePermissions, setShowInactivePermissions] = useState(false);
  const [showInactiveRoles, setShowInactiveRoles] = useState(false);
  const [collapsedModules, setCollapsedModules] = useState<Set<string>>(
    new Set(),
  );
  const [rolePermissionsCount, setRolePermissionsCount] = useState<
    Map<string, number>
  >(new Map());

  // 模块映射数据（从数据库获取）
  const [moduleMapping, setModuleMapping] = useState<ModuleMapping>({
    categoryMap: {},
    moduleMap: {},
    subCategoryMap: {},
  });

  // 获取模块映射数据
  const fetchModuleMapping = async () => {
    try {
      const response = await fetch("/api/admin/permissions/modules");
      const data = await response.json();
      if (data.success) {
        setModuleMapping({
          categoryMap: data.data.categoryMap,
          moduleMap: data.data.moduleMap,
          subCategoryMap: data.data.subCategoryMap,
        });
      }
    } catch (error) {
      console.error("获取模块映射失败:", error);
    }
  };

  // 按分类组织模块配置
  const categorizedModules = useMemo(() => {
    const categories = new Map<
      string,
      Map<string, { name: string; permissions: string[] }>
    >();

    permissions.forEach((permission) => {
      // 提取模块的分类前缀
      const categoryKey = permission.module.split("_")[0];

      if (!categories.has(categoryKey)) {
        categories.set(categoryKey, new Map());
      }

      const modules = categories.get(categoryKey)!;
      if (!modules.has(permission.module)) {
        // 使用从数据库获取的映射，如果没有则使用原始模块名
        modules.set(permission.module, {
          name: moduleMapping.moduleMap[permission.module] || permission.module,
          permissions: [],
        });
      }
      modules.get(permission.module)!.permissions.push(permission.permissionId);
    });

    return Array.from(categories.entries()).map(([categoryKey, modules]) => ({
      categoryKey,
      categoryName: moduleMapping.categoryMap[categoryKey] || categoryKey,
      icon: categoryIcons[categoryKey] || <Shield size={16} />,
      modules: Array.from(modules.entries()).map(([moduleKey, config]) => ({
        name: config.name,
        icon: <Shield size={16} />,
        moduleKey,
        permissions: config.permissions,
      })),
    }));
  }, [permissions, moduleMapping]);

  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  // 权限管理相关状态
  const [permissionSearchKeyword, setPermissionSearchKeyword] = useState("");
  const [permissionCategoryFilter, setPermissionCategoryFilter] =
    useState<string>("all");
  const [permissionStatusFilter, setPermissionStatusFilter] =
    useState<string>("all");
  const [permissionUsageMap, setPermissionUsageMap] = useState<
    Map<string, number>
  >(new Map());
  const [showAddPermissionModal, setShowAddPermissionModal] = useState(false);
  const [showEditPermissionModal, setShowEditPermissionModal] = useState(false);
  const [currentPermission, setCurrentPermission] = useState<Permission | null>(
    null,
  );
  const [permissionFormData, setPermissionFormData] = useState({
    permissionId: "",
    name: "",
    description: "",
    module: "",
    isSystem: false,
    hasConfigValue: false,
  });
  // 字段验证错误状态
  const [formErrors, setFormErrors] = useState<{
    permissionId?: string;
    name?: string;
    category?: string;
    module?: string;
  }>({});
  const [selectedCategory, setSelectedCategory] = useState<string>("main");
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>("");
  const [isAddingPermission, setIsAddingPermission] = useState(false);
  const [isEditingPermission, setIsEditingPermission] = useState(false);
  const [isDeletingPermission, setIsDeletingPermission] = useState(false);
  const [permissionToDelete, setPermissionToDelete] = useState<string | null>(
    null,
  );
  const [showDeletePermissionModal, setShowDeletePermissionModal] =
    useState(false);
  const [manageSelectedPermissions, setManageSelectedPermissions] = useState<
    Set<string>
  >(new Set());

  const fetchRoles = async () => {
    try {
      const response = await fetch("/api/admin/roles");
      const data = await response.json();
      if (data.success) {
        setRoles(Array.isArray(data.data) ? data.data : []);
      } else {
        toast.error(data.error || "获取角色列表失败");
      }
    } catch (error) {
      console.error("获取角色列表失败:", error);
      toast.error("获取角色列表失败");
    }
  };

  const fetchPermissions = async () => {
    try {
      const response = await fetch("/api/admin/permissions");
      const data = await response.json();
      if (data.success) {
        setPermissions(
          Array.isArray(data.allPermissions) ? data.allPermissions : [],
        );
      } else {
        toast.error(data.error || "获取权限列表失败");
      }
    } catch (error) {
      console.error("获取权限列表失败:", error);
      toast.error("获取权限列表失败");
    }
  };

  const fetchRolePermissions = async (roleId: string) => {
    try {
      const response = await fetch(`/api/admin/roles/${roleId}/permissions`);
      const data = await response.json();
      if (data.success) {
        setSelectedPermissions(
          new Set(data.data.map((p: Permission) => p.permissionId)),
        );
      } else {
        toast.error(data.error || "获取角色权限失败");
      }
    } catch (error) {
      console.error("获取角色权限失败:", error);
      toast.error("获取角色权限失败");
    }
  };

  const fetchAnalytics = async () => {
    setAnalyticsLoading(true);
    try {
      const response = await fetch("/api/admin/permissions/analytics");
      const data = await response.json();
      if (data.success) {
        setAnalyticsData(data.data);
      } else {
        toast.error(data.error || "获取权限分析数据失败");
      }
    } catch (error) {
      console.error("获取权限分析数据失败:", error);
      toast.error("获取权限分析数据失败");
    } finally {
      setAnalyticsLoading(false);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([
        fetchRoles(),
        fetchPermissions(),
        fetchModuleMapping(),
        fetchAnalytics(),
      ]);
      await Promise.all([fetchAllRolePermissions(), fetchPermissionUsage()]);
      setLoading(false);
    };
    loadData();
  }, []);

  // 获取所有角色的权限数量
  const fetchAllRolePermissions = async () => {
    try {
      const response = await fetch("/api/admin/roles/permissions-count");
      const data = await response.json();
      if (data.success) {
        const countMap = new Map<string, number>();
        data.data.forEach((item: { roleId: string; count: number }) => {
          countMap.set(item.roleId, item.count);
        });
        setRolePermissionsCount(countMap);
      }
    } catch (error) {
      console.error("获取角色权限数量失败:", error);
    }
  };

  // 获取权限使用情况（哪些权限正在被使用）
  const fetchPermissionUsage = async () => {
    try {
      const response = await fetch("/api/admin/permissions/usage");
      const data = await response.json();
      if (data.success) {
        const usageMap = new Map<string, number>();
        data.data.forEach((item: { permissionId: string; count: number }) => {
          usageMap.set(item.permissionId, item.count);
        });
        console.log("权限使用情况:", usageMap);
        setPermissionUsageMap(usageMap);
      } else {
        console.error("获取权限使用情况失败:", data.error);
      }
    } catch (error) {
      console.error("获取权限使用情况失败:", error);
    }
  };

  useEffect(() => {
    if (activeTab === "analytics") {
      fetchAnalytics();
    }
    if (activeTab === "manage") {
      fetchPermissionUsage();
    }
  }, [activeTab]);

  // 当筛选条件变更时，重置选中状态
  useEffect(() => {
    setManageSelectedPermissions(new Set());
  }, [
    permissionSearchKeyword,
    permissionCategoryFilter,
    permissionStatusFilter,
  ]);

  const handleRoleSelect = (role: Role) => {
    setSelectedRole(role);
    fetchRolePermissions(role.roleId);
  };

  const handlePermissionToggle = (permissionId: string) => {
    setSelectedPermissions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(permissionId)) {
        newSet.delete(permissionId);
      } else {
        newSet.add(permissionId);
      }
      return newSet;
    });
  };

  const handleModuleToggle = (moduleConfig: ModuleConfig) => {
    // 获取当前筛选条件下的模块权限（只包含可见的权限）
    const modulePermissions = getModulePermissions(moduleConfig.moduleKey).map(
      (p) => p.permissionId,
    );

    // 如果筛选后没有权限，直接返回
    if (modulePermissions.length === 0) {
      toast.warning("当前筛选条件下没有可选择的权限");
      return;
    }

    const allSelected = modulePermissions.every((p) =>
      selectedPermissions.has(p),
    );

    setSelectedPermissions((prev) => {
      const newSet = new Set(prev);
      if (allSelected) {
        // 取消全选：只移除当前筛选结果集中的权限
        modulePermissions.forEach((p) => newSet.delete(p));
      } else {
        // 全选：只添加当前筛选结果集中的权限
        modulePermissions.forEach((p) => newSet.add(p));
      }
      return newSet;
    });
  };

  const handleSave = async () => {
    if (!selectedRole) {
      toast.error("请先选择一个角色");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(
        `/api/admin/roles/${selectedRole.roleId}/permissions`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            permissions: Array.from(selectedPermissions),
          }),
        },
      );

      const data = await response.json();
      if (data.success) {
        toast.success("权限保存成功");
        // 刷新所有角色的权限数量
        await fetchAllRolePermissions();
      } else {
        toast.error(data.error || "保存权限失败");
      }
    } catch (error) {
      console.error("保存权限失败:", error);
      toast.error("保存权限失败");
    } finally {
      setSaving(false);
    }
  };

  // 权限管理相关函数
  const openAddPermissionModal = () => {
    setPermissionFormData({
      permissionId: "",
      name: "",
      description: "",
      module: "",
      isSystem: false,
      hasConfigValue: false,
    });
    setSelectedCategory("main");
    setSelectedSubCategory("");
    setFormErrors({}); // 清除验证错误
    setShowAddPermissionModal(true);
  };

  const openEditPermissionModal = (permission: Permission) => {
    setCurrentPermission(permission);
    setPermissionFormData({
      permissionId: permission.permissionId,
      name: permission.name,
      description: permission.description || "",
      module: permission.module,
      isSystem: permission.isSystem,
      hasConfigValue: permission.hasConfigValue || false,
    });
    setFormErrors({}); // 清除验证错误
    setShowEditPermissionModal(true);
  };

  const handleAddPermission = async () => {
    // 字段级别验证
    const errors: {
      permissionId?: string;
      name?: string;
      category?: string;
      module?: string;
    } = {};

    if (!permissionFormData.permissionId.trim()) {
      errors.permissionId = "请输入权限ID";
    }
    if (!permissionFormData.name.trim()) {
      errors.name = "请输入权限名称";
    }
    if (!selectedCategory) {
      errors.category = "请选择所属系统";
    }
    if (!permissionFormData.module) {
      errors.module = "请选择功能模块";
    }

    setFormErrors(errors);

    // 如果有错误，不提交
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsAddingPermission(true);
    try {
      const response = await fetch("/api/admin/permissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(permissionFormData),
      });

      const data = await response.json();
      if (data.success) {
        toast.success("权限添加成功");
        setShowAddPermissionModal(false);
        await fetchPermissions();
        await fetchAllRolePermissions();
      } else {
        toast.error(data.error || "添加权限失败");
      }
    } catch (error) {
      console.error("添加权限失败:", error);
      toast.error("添加权限失败");
    } finally {
      setIsAddingPermission(false);
    }
  };

  const handleEditPermission = async () => {
    if (!currentPermission) return;

    // 字段级别验证
    const errors: { permissionId?: string; name?: string; module?: string } =
      {};

    if (!permissionFormData.name.trim()) {
      errors.name = "请输入权限名称";
    }
    if (!permissionFormData.module) {
      errors.module = "请选择功能模块";
    }

    setFormErrors(errors);

    // 如果有错误，不提交
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsEditingPermission(true);
    try {
      const response = await fetch(`/api/admin/permissions`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          permissionId: currentPermission.permissionId,
          name: permissionFormData.name,
          description: permissionFormData.description,
          module: permissionFormData.module,
          isSystem: permissionFormData.isSystem,
          hasConfigValue: permissionFormData.hasConfigValue,
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success("权限更新成功");
        setShowEditPermissionModal(false);
        await fetchPermissions();
        await fetchAllRolePermissions();
      } else {
        toast.error(data.error || "更新权限失败");
        console.error("更新权限失败:", data);
      }
    } catch (error) {
      console.error("更新权限失败:", error);
      toast.error("更新权限失败");
    } finally {
      setIsEditingPermission(false);
    }
  };

  const handleDeletePermission = (permissionId: string) => {
    setPermissionToDelete(permissionId);
    setShowDeletePermissionModal(true);
  };

  const confirmDeletePermission = async () => {
    if (!permissionToDelete) return;

    setIsDeletingPermission(true);
    try {
      const response = await fetch(
        `/api/admin/permissions?permissionId=${encodeURIComponent(permissionToDelete)}`,
        {
          method: "DELETE",
        },
      );

      const data = await response.json();
      if (data.success) {
        toast.success("权限删除成功");
        setShowDeletePermissionModal(false);
        setPermissionToDelete(null);
        await fetchPermissions();
        await fetchAllRolePermissions();
      } else {
        toast.error(data.error || "删除权限失败");
      }
    } catch (error) {
      console.error("删除权限失败:", error);
      toast.error("删除权限失败");
    } finally {
      setIsDeletingPermission(false);
    }
  };

  const handlePermissionStatusToggle = async (permission: Permission) => {
    try {
      const response = await fetch(`/api/admin/permissions`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          permissionId: permission.permissionId,
          isActive: !permission.isActive,
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success(permission.isActive ? "权限已禁用" : "权限已启用");
        await fetchPermissions();
        await fetchAllRolePermissions();
      } else {
        toast.error(data.error || "更新权限状态失败");
      }
    } catch (error) {
      console.error("更新权限状态失败:", error);
      toast.error("更新权限状态失败");
    }
  };

  const handleBatchPermissionOperation = async (
    action: "activate" | "deactivate" | "delete",
  ) => {
    if (manageSelectedPermissions.size === 0) {
      toast.error("请至少选择一个权限");
      return;
    }

    setIsDeletingPermission(true);
    try {
      const permissionIds = Array.from(manageSelectedPermissions);

      // 对于批量启用/禁用，逐个调用API
      if (action === "activate" || action === "deactivate") {
        let successCount = 0;
        for (const permissionId of permissionIds) {
          const response = await fetch(`/api/admin/permissions`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              permissionId,
              isActive: action === "activate",
            }),
          });
          const data = await response.json();
          if (data.success) {
            successCount++;
          }
        }

        if (successCount > 0) {
          toast.success(
            action === "activate"
              ? `批量启用权限成功：${successCount}/${permissionIds.length}`
              : `批量禁用权限成功：${successCount}/${permissionIds.length}`,
          );
          setManageSelectedPermissions(new Set());
          await fetchPermissions();
          await fetchAllRolePermissions();
        } else {
          toast.error("批量操作失败");
        }
      }
      // 对于批量删除，逐个调用 API
      else if (action === "delete") {
        console.log(
          `开始批量删除 ${permissionIds.length} 个权限，permissionUsageMap 大小：${permissionUsageMap.size}`,
        );
        let successCount = 0;
        let skippedCount = 0;
        const skippedPermissions: string[] = [];

        for (const permissionId of permissionIds) {
          // 检查权限是否正在被使用
          const usageCount = permissionUsageMap.get(permissionId) || 0;
          console.log(`权限 ${permissionId} 的使用次数：${usageCount}`);
          if (usageCount > 0) {
            skippedCount++;
            skippedPermissions.push(permissionId);
            continue; // 跳过正在使用的权限
          }

          const response = await fetch(
            `/api/admin/permissions?permissionId=${encodeURIComponent(permissionId)}`,
            {
              method: "DELETE",
            },
          );
          const data = await response.json();
          console.log(
            `删除权限 ${permissionId} 的结果：${JSON.stringify(data)}`,
          );
          if (data.success) {
            successCount++;
          }
        }

        console.log(`删除完成：成功 ${successCount}，跳过 ${skippedCount}`);
        if (successCount > 0) {
          let message = `批量删除权限成功：${successCount}/${permissionIds.length}`;
          if (skippedCount > 0) {
            message += `，跳过 ${skippedCount} 个正在使用的权限`;
          }
          toast.success(message);
          setManageSelectedPermissions(new Set());
          await fetchPermissions();
          await fetchAllRolePermissions();
        } else if (skippedCount > 0) {
          toast.warning(
            `无法删除权限：这 ${skippedCount} 个权限正在被角色使用`,
          );
        } else {
          toast.error("批量删除失败");
        }
      }
    } catch (error) {
      console.error("批量操作失败:", error);
      toast.error("批量操作失败");
    } finally {
      setIsDeletingPermission(false);
    }
  };

  const filteredPermissions = useMemo(() => {
    return permissions.filter((permission) => {
      const matchesSearch =
        permission.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        permission.permissionId
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      const matchesSystem = showSystemPermissions || !permission.isSystem;
      const matchesInactive = showInactivePermissions || permission.isActive;
      return matchesSearch && matchesSystem && matchesInactive;
    });
  }, [
    permissions,
    searchQuery,
    showSystemPermissions,
    showInactivePermissions,
  ]);

  // 权限管理 Tab 的筛选结果（使用权限管理相关的筛选条件）
  const manageFilteredPermissions = useMemo(() => {
    return permissions.filter((permission) => {
      // 搜索过滤
      if (permissionSearchKeyword) {
        const keyword = permissionSearchKeyword.toLowerCase();
        if (
          !permission.name.toLowerCase().includes(keyword) &&
          !permission.permissionId.toLowerCase().includes(keyword)
        ) {
          return false;
        }
      }
      // 分类过滤
      if (permissionCategoryFilter !== "all") {
        if (!permission.module.startsWith(permissionCategoryFilter + "_")) {
          return false;
        }
      }
      // 状态过滤
      if (permissionStatusFilter === "active" && !permission.isActive) {
        return false;
      }
      if (permissionStatusFilter === "inactive" && permission.isActive) {
        return false;
      }
      return true;
    });
  }, [
    permissions,
    permissionSearchKeyword,
    permissionCategoryFilter,
    permissionStatusFilter,
  ]);

  const filteredRoles = useMemo(() => {
    return roles.filter((role) => showInactiveRoles || role.isActive);
  }, [roles, showInactiveRoles]);

  const getModulePermissions = (moduleKey: string): Permission[] => {
    let filtered = filteredPermissions.filter((p) => p.module === moduleKey);

    // 对于VIP相关角色，只显示VIP分类的权限
    if (
      selectedRole &&
      (selectedRole.roleId.includes("vip") || selectedRole.name.includes("VIP"))
    ) {
      // 只返回VIP分类的权限
      if (!moduleKey.startsWith("vip_")) {
        return [];
      }
    }

    return filtered;
  };

  const getModuleProgress = (moduleConfig: ModuleConfig): number => {
    const modulePermissions = moduleConfig.permissions;
    const selectedCount = modulePermissions.filter((p) =>
      selectedPermissions.has(p),
    ).length;
    return modulePermissions.length > 0
      ? (selectedCount / modulePermissions.length) * 100
      : 0;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">权限管理</h1>
          <p className="mt-1 text-slate-600">管理系统角色和权限配置</p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          刷新
        </button>
        <button
          onClick={() => setShowExportDialog(true)}
          className="flex items-center gap-2 rounded-lg border border-green-300 bg-green-50 px-4 py-2 text-sm font-medium text-green-700 transition-colors hover:bg-green-100"
        >
          <Download size={16} />
          导出报表
        </button>
      </div>

      {/* 新增权限弹窗 */}
      {showAddPermissionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-lg border border-slate-200 bg-white">
            {/* 头部标题区 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-semibold text-slate-900">新增权限</h3>
              <button
                onClick={() => setShowAddPermissionModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>
            {/* 中间内容滚动区 */}
            <div className="custom-scrollbar flex-1 overflow-y-auto px-6 py-4">
              <div className="space-y-4">
                <div>
                  <label className="mb-2 flex items-center gap-1 text-sm font-medium text-slate-700">
                    权限ID
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={permissionFormData.permissionId}
                    onChange={(e) => {
                      setPermissionFormData({
                        ...permissionFormData,
                        permissionId: e.target.value,
                      });
                      // 清除该字段的错误
                      if (formErrors.permissionId) {
                        setFormErrors({
                          ...formErrors,
                          permissionId: undefined,
                        });
                      }
                    }}
                    className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                      formErrors.permissionId
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                        : "border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                    }`}
                    placeholder="例如：admin_user_view"
                  />
                  {formErrors.permissionId && (
                    <p className="mt-1 text-xs text-red-500">
                      {formErrors.permissionId}
                    </p>
                  )}
                </div>
                <div>
                  <label className="mb-2 flex items-center gap-1 text-sm font-medium text-slate-700">
                    权限名称
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={permissionFormData.name}
                    onChange={(e) => {
                      setPermissionFormData({
                        ...permissionFormData,
                        name: e.target.value,
                      });
                      // 清除该字段的错误
                      if (formErrors.name) {
                        setFormErrors({ ...formErrors, name: undefined });
                      }
                    }}
                    className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                      formErrors.name
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                        : "border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                    }`}
                    placeholder="例如：查看用户"
                  />
                  {formErrors.name && (
                    <p className="mt-1 text-xs text-red-500">
                      {formErrors.name}
                    </p>
                  )}
                </div>
                <div>
                  <label className="mb-2 flex items-center gap-1 text-sm font-medium text-slate-700">
                    所属系统
                    <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => {
                      const newCategory = e.target.value;
                      setSelectedCategory(newCategory);
                      setSelectedSubCategory("");
                      setPermissionFormData({
                        ...permissionFormData,
                        module: "",
                      });
                      // 清除该字段的错误
                      if (formErrors.category) {
                        setFormErrors({ ...formErrors, category: undefined });
                      }
                    }}
                    className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                      formErrors.category
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                        : "border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                    }`}
                  >
                    {Object.entries(moduleMapping.categoryMap).map(
                      ([key, value]) => (
                        <option key={key} value={key}>
                          {value}
                        </option>
                      ),
                    )}
                  </select>
                  {formErrors.category && (
                    <p className="mt-1 text-xs text-red-500">
                      {formErrors.category}
                    </p>
                  )}
                </div>
                <div>
                  <label className="mb-2 flex items-center gap-1 text-sm font-medium text-slate-700">
                    功能模块
                    <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedSubCategory}
                    onChange={(e) => {
                      const newModuleKey = e.target.value;
                      setSelectedSubCategory(newModuleKey);
                      setPermissionFormData({
                        ...permissionFormData,
                        module: newModuleKey,
                      });
                      // 清除该字段的错误
                      if (formErrors.module) {
                        setFormErrors({ ...formErrors, module: undefined });
                      }
                    }}
                    className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                      formErrors.module
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                        : "border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                    }`}
                  >
                    <option value="">请选择功能模块</option>
                    {selectedCategory &&
                      Object.entries(
                        moduleMapping.subCategoryMap[selectedCategory] || {},
                      ).map(([key, value]) => (
                        <option key={key} value={key}>
                          {value}
                        </option>
                      ))}
                  </select>
                  {formErrors.module && (
                    <p className="mt-1 text-xs text-red-500">
                      {formErrors.module}
                    </p>
                  )}
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    描述
                  </label>
                  <textarea
                    value={permissionFormData.description}
                    onChange={(e) =>
                      setPermissionFormData({
                        ...permissionFormData,
                        description: e.target.value,
                      })
                    }
                    rows={3}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="权限描述"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={permissionFormData.isSystem}
                    onChange={(e) =>
                      setPermissionFormData({
                        ...permissionFormData,
                        isSystem: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <label className="text-sm text-slate-700">系统权限</label>
                </div>
                {selectedCategory === "vip" &&
                  selectedSubCategory === "vip_privilege" && (
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={permissionFormData.hasConfigValue || false}
                        onChange={(e) =>
                          setPermissionFormData({
                            ...permissionFormData,
                            hasConfigValue: e.target.checked,
                          })
                        }
                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <label className="text-sm text-slate-700">
                        是否配置数值
                      </label>
                      <span className="ml-2 whitespace-nowrap text-xs text-slate-500">
                        （用于需要配置具体数值的权限，如每月下载次数）
                      </span>
                    </div>
                  )}
              </div>
            </div>
            {/* 底部按钮区 */}
            <div className="sticky bottom-0 flex shrink-0 gap-3 border-t border-slate-200 bg-white px-6 py-4">
              <button
                onClick={() => setShowAddPermissionModal(false)}
                className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleAddPermission}
                disabled={isAddingPermission}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                {isAddingPermission ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Plus size={16} />
                )}
                {isAddingPermission ? "添加中..." : "添加权限"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 编辑权限弹窗 */}
      {showEditPermissionModal && currentPermission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="max-h-[80vh] w-full max-w-md overflow-y-auto rounded-lg border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">编辑权限</h3>
              <button
                onClick={() => setShowEditPermissionModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  权限ID
                </label>
                <input
                  type="text"
                  value={permissionFormData.permissionId}
                  disabled
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="例如：admin_user_view"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  权限名称
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={permissionFormData.name}
                  onChange={(e) => {
                    setPermissionFormData({
                      ...permissionFormData,
                      name: e.target.value,
                    });
                    // 清除该字段的错误
                    if (formErrors.name) {
                      setFormErrors({ ...formErrors, name: undefined });
                    }
                  }}
                  className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                    formErrors.name
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : "border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                  }`}
                  placeholder="例如：查看用户"
                />
                {formErrors.name && (
                  <p className="mt-1 text-xs text-red-500">{formErrors.name}</p>
                )}
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  模块
                  <span className="text-red-500">*</span>
                </label>
                <select
                  value={permissionFormData.module}
                  onChange={(e) => {
                    setPermissionFormData({
                      ...permissionFormData,
                      module: e.target.value,
                    });
                    // 清除该字段的错误
                    if (formErrors.module) {
                      setFormErrors({ ...formErrors, module: undefined });
                    }
                  }}
                  className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                    formErrors.module
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : "border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                  }`}
                >
                  {Object.entries(moduleMapping.moduleMap).map(
                    ([key, value]) => (
                      <option key={key} value={key}>
                        {value}
                      </option>
                    ),
                  )}
                </select>
                {formErrors.module && (
                  <p className="mt-1 text-xs text-red-500">
                    {formErrors.module}
                  </p>
                )}
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  描述
                </label>
                <textarea
                  value={permissionFormData.description}
                  onChange={(e) =>
                    setPermissionFormData({
                      ...permissionFormData,
                      description: e.target.value,
                    })
                  }
                  rows={3}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="权限描述"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={permissionFormData.isSystem}
                  onChange={(e) =>
                    setPermissionFormData({
                      ...permissionFormData,
                      isSystem: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <label className="text-sm text-slate-700">系统权限</label>
              </div>
              {permissionFormData.module === "vip_privilege" && (
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={permissionFormData.hasConfigValue || false}
                    onChange={(e) =>
                      setPermissionFormData({
                        ...permissionFormData,
                        hasConfigValue: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <label className="text-sm text-slate-700">是否配置数值</label>
                  <span className="ml-2 whitespace-nowrap text-xs text-slate-500">
                    （用于需要配置具体数值的权限，如每月下载次数）
                  </span>
                </div>
              )}
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowEditPermissionModal(false)}
                className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleEditPermission}
                disabled={isEditingPermission}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                {isEditingPermission ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {isEditingPermission ? "保存中..." : "保存修改"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 删除权限确认弹窗 */}
      {showDeletePermissionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">确认删除</h3>
              <button
                onClick={() => setShowDeletePermissionModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>
            <div className="mb-6">
              <p className="text-slate-700">
                确定要删除此权限吗？此操作不可恢复，相关角色的权限也会被移除。
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeletePermissionModal(false)}
                className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={confirmDeletePermission}
                disabled={isDeletingPermission}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
              >
                {isDeletingPermission ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}
                {isDeletingPermission ? "删除中..." : "确认删除"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto border-b border-slate-200">
        <button
          onClick={() => setActiveTab("config")}
          className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "config"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <Shield size={16} />
          权限配置
        </button>
        <button
          onClick={() => setActiveTab("templates")}
          className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "templates"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <Database size={16} />
          权限模板
        </button>
        <button
          onClick={() => setActiveTab("analytics")}
          className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "analytics"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <BarChart3 size={16} />
          权限分析
        </button>
        <button
          onClick={() => setActiveTab("manage")}
          className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "manage"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <Settings size={16} />
          权限管理
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      ) : (
        <>
          {activeTab === "config" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
              <div className="lg:col-span-1">
                <div className="rounded-lg border border-slate-200 bg-white p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-semibold text-slate-900">角色列表</h3>
                    <label className="flex items-center gap-2 text-xs text-slate-600">
                      <input
                        type="checkbox"
                        checked={showInactiveRoles}
                        onChange={(e) => setShowInactiveRoles(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      显示已停用
                    </label>
                  </div>
                  <div className="space-y-2">
                    {filteredRoles.map((role) => {
                      const isSelected = selectedRole?.roleId === role.roleId;
                      const isActive = role.isActive;
                      return (
                        <button
                          key={role.roleId}
                          onClick={() => handleRoleSelect(role)}
                          className={`w-full rounded-lg border p-3 text-left transition-colors ${
                            isSelected
                              ? "border-blue-600 bg-blue-50"
                              : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                          } ${isActive ? "" : "opacity-60"}`}
                        >
                          <div className="flex items-center gap-2">
                            <Shield
                              size={16}
                              className={
                                isActive ? "text-blue-600" : "text-slate-400"
                              }
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-slate-900">
                                {role.name}
                              </p>
                              <p className="truncate text-xs text-slate-500">
                                {role.roleId}
                              </p>
                              <p className="text-xs text-blue-600">
                                {rolePermissionsCount.get(role.roleId) || 0} /{" "}
                                {(() => {
                                  // 对于VIP相关角色，只计算VIP分类的权限数量
                                  if (
                                    role.roleId.includes("vip") ||
                                    role.name.includes("VIP")
                                  ) {
                                    return permissions.filter((p) =>
                                      p.module.startsWith("vip_"),
                                    ).length;
                                  }
                                  // 其他角色显示所有权限数量
                                  return permissions.length;
                                })()}{" "}
                                权限
                              </p>
                            </div>
                            {!isActive && (
                              <EyeOff size={14} className="text-slate-400" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-3">
                {selectedRole ? (
                  <div className="rounded-lg border border-slate-200 bg-white">
                    <div className="border-b border-slate-200 p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-slate-900">
                            {selectedRole.name}
                          </h3>
                          <p className="text-sm text-slate-600">
                            {selectedRole.description || "暂无描述"}
                          </p>
                        </div>
                        <button
                          onClick={handleSave}
                          disabled={saving}
                          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {saving ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Save size={16} />
                          )}
                          {saving ? "保存中..." : "保存权限"}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4 p-4">
                      <div className="flex items-center gap-4">
                        <div className="relative flex-1">
                          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            placeholder="搜索权限..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                        <label className="flex items-center gap-2 text-sm text-slate-600">
                          <input
                            type="checkbox"
                            checked={showSystemPermissions}
                            onChange={(e) =>
                              setShowSystemPermissions(e.target.checked)
                            }
                            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                          显示系统权限
                        </label>
                        <label className="flex items-center gap-2 text-sm text-slate-600">
                          <input
                            type="checkbox"
                            checked={showInactivePermissions}
                            onChange={(e) =>
                              setShowInactivePermissions(e.target.checked)
                            }
                            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                          显示已停用
                        </label>
                      </div>

                      <div className="space-y-6">
                        {categorizedModules.map((category) => {
                          // 过滤出该分类下有权限的模块
                          const visibleModules = category.modules.filter(
                            (moduleConfig) => {
                              const modulePermissions = getModulePermissions(
                                moduleConfig.moduleKey,
                              );
                              return modulePermissions.length > 0;
                            },
                          );

                          if (visibleModules.length === 0) return null;

                          return (
                            <div
                              key={category.categoryKey}
                              className="space-y-4"
                            >
                              <div className="flex items-center gap-2">
                                {category.icon}
                                <h3 className="text-lg font-semibold text-slate-900">
                                  {category.categoryName}
                                </h3>
                              </div>

                              <div className="space-y-3">
                                {visibleModules.map((moduleConfig) => {
                                  const modulePermissions =
                                    getModulePermissions(
                                      moduleConfig.moduleKey,
                                    );
                                  if (modulePermissions.length === 0)
                                    return null;

                                  const progress =
                                    getModuleProgress(moduleConfig);
                                  // 计算当前筛选结果集中的选中数量
                                  const filteredPermissionIds =
                                    modulePermissions.map(
                                      (p) => p.permissionId,
                                    );
                                  const filteredSelectedCount =
                                    filteredPermissionIds.filter((p) =>
                                      selectedPermissions.has(p),
                                    ).length;
                                  const allSelected =
                                    filteredPermissionIds.length > 0 &&
                                    filteredPermissionIds.every((p) =>
                                      selectedPermissions.has(p),
                                    );
                                  const isCollapsed = collapsedModules.has(
                                    moduleConfig.moduleKey,
                                  );

                                  return (
                                    <div
                                      key={moduleConfig.moduleKey}
                                      className="rounded-lg border border-slate-200 p-4"
                                    >
                                      <div className="mb-3 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                          <button
                                            onClick={() => {
                                              const newSet = new Set(
                                                collapsedModules,
                                              );
                                              if (
                                                newSet.has(
                                                  moduleConfig.moduleKey,
                                                )
                                              ) {
                                                newSet.delete(
                                                  moduleConfig.moduleKey,
                                                );
                                              } else {
                                                newSet.add(
                                                  moduleConfig.moduleKey,
                                                );
                                              }
                                              setCollapsedModules(newSet);
                                            }}
                                            className="text-slate-400 transition-colors hover:text-slate-600"
                                          >
                                            {isCollapsed ? (
                                              <ChevronRight size={16} />
                                            ) : (
                                              <ChevronDown size={16} />
                                            )}
                                          </button>
                                          {moduleConfig.icon}
                                          <h4 className="font-medium text-slate-900">
                                            {moduleConfig.name}
                                          </h4>
                                          <span className="text-xs text-slate-500">
                                            ({filteredSelectedCount}/
                                            {modulePermissions.length})
                                          </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <button
                                            onClick={() =>
                                              handleModuleToggle(moduleConfig)
                                            }
                                            className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700"
                                          >
                                            {allSelected ? (
                                              <>
                                                <Square size={14} />
                                                取消全选
                                              </>
                                            ) : (
                                              <>
                                                <CheckSquare size={14} />
                                                全选 ({modulePermissions.length}
                                                个)
                                              </>
                                            )}
                                          </button>
                                        </div>
                                      </div>

                                      <div className="mb-3 h-1.5 w-full rounded-full bg-slate-100">
                                        <div
                                          className="h-full rounded-full bg-blue-600 transition-all"
                                          style={{ width: `${progress}%` }}
                                        />
                                      </div>

                                      {!isCollapsed && (
                                        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
                                          {modulePermissions.map(
                                            (permission) => {
                                              const isActive =
                                                permission.isActive;
                                              const isSelected =
                                                selectedPermissions.has(
                                                  permission.permissionId,
                                                );
                                              return (
                                                <button
                                                  key={permission.permissionId}
                                                  onClick={() =>
                                                    handlePermissionToggle(
                                                      permission.permissionId,
                                                    )
                                                  }
                                                  className={`flex items-start gap-2 rounded-lg border p-3 text-left transition-colors ${
                                                    isSelected
                                                      ? "border-blue-600 bg-blue-50"
                                                      : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                                                  } ${isActive ? "" : "opacity-60"}`}
                                                >
                                                  {isSelected ? (
                                                    <CheckSquare
                                                      size={16}
                                                      className="mt-0.5 flex-shrink-0 text-blue-600"
                                                    />
                                                  ) : (
                                                    <Square
                                                      size={16}
                                                      className="mt-0.5 flex-shrink-0 text-slate-400"
                                                    />
                                                  )}
                                                  <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-medium text-slate-900">
                                                      {permission.name}
                                                    </p>
                                                    <p className="truncate text-xs text-slate-500">
                                                      {permission.permissionId}
                                                    </p>
                                                    {permission.isSystem && (
                                                      <span className="inline-flex items-center gap-1 text-xs text-amber-600">
                                                        <Lock size={10} />
                                                        系统权限
                                                      </span>
                                                    )}
                                                  </div>
                                                </button>
                                              );
                                            },
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-12">
                    <div className="text-center">
                      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                        <Shield size={32} className="text-slate-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-slate-900">
                        请选择角色
                      </h3>
                      <p className="mt-2 text-slate-600">
                        需要先选择一个角色，才能配置权限。请在左侧角色列表中选择一个角色。
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "templates" && (
            <PermissionTemplateManager permissions={permissions} />
          )}

          {activeTab === "analytics" && (
            <div className="space-y-6">
              {analyticsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                </div>
              ) : analyticsData ? (
                <>
                  {/* 概览统计 */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-lg border border-slate-200 bg-white p-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                          <Shield size={24} className="text-blue-600" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-slate-900">
                            {analyticsData.summary?.totalRequests || 0}
                          </p>
                          <p className="text-sm text-slate-600">权限申请数</p>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
                          <Users size={24} className="text-green-600" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-slate-900">
                            {analyticsData.summary?.approvalRate || 0}%
                          </p>
                          <p className="text-sm text-slate-600">审批通过率</p>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100">
                          <Key size={24} className="text-purple-600" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-slate-900">
                            {analyticsData.summary?.totalGrants || 0}
                          </p>
                          <p className="text-sm text-slate-600">权限授予数</p>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100">
                          <Activity size={24} className="text-amber-600" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-slate-900">
                            {analyticsData.summary?.netChange || 0}
                          </p>
                          <p className="text-sm text-slate-600">净变化</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 申请状态分布 */}
                  <div className="rounded-lg border border-slate-200 bg-white p-6">
                    <h3 className="mb-4 font-semibold text-slate-900">
                      申请状态分布
                    </h3>
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                      <div className="rounded-lg bg-blue-50 p-4 text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {analyticsData.requestStats?.pending || 0}
                        </div>
                        <div className="mt-1 text-sm text-blue-700">待处理</div>
                      </div>
                      <div className="rounded-lg bg-green-50 p-4 text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {analyticsData.requestStats?.approved || 0}
                        </div>
                        <div className="mt-1 text-sm text-green-700">
                          已通过
                        </div>
                      </div>
                      <div className="rounded-lg bg-red-50 p-4 text-center">
                        <div className="text-2xl font-bold text-red-600">
                          {analyticsData.requestStats?.rejected || 0}
                        </div>
                        <div className="mt-1 text-sm text-red-700">已拒绝</div>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-4 text-center">
                        <div className="text-2xl font-bold text-slate-600">
                          {analyticsData.requestStats?.revoked || 0}
                        </div>
                        <div className="mt-1 text-sm text-slate-700">
                          已收回
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* 角色权限分布 */}
                    <div className="rounded-lg border border-slate-200 bg-white p-6">
                      <h3 className="mb-4 font-semibold text-slate-900">
                        角色权限分布
                      </h3>
                      <div className="space-y-3">
                        {analyticsData.rolePermissionStats?.length === 0 ? (
                          <div className="py-8 text-center text-slate-500">
                            暂无角色权限数据
                          </div>
                        ) : (
                          analyticsData.rolePermissionStats?.map(
                            (item: any) => (
                              <div key={item.roleId} className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                  <span className="font-medium text-slate-900">
                                    {item.role?.name || item.roleId}
                                  </span>
                                  <span className="text-slate-600">
                                    {item.count} 个权限
                                  </span>
                                </div>
                                <div className="h-2 w-full rounded-full bg-slate-100">
                                  <div
                                    className="h-full rounded-full bg-blue-600"
                                    style={{
                                      width: `${(item.count / Math.max(...(analyticsData.rolePermissionStats?.map((r: any) => r.count) || [1]), 1)) * 100}%`,
                                    }}
                                  />
                                </div>
                              </div>
                            ),
                          )
                        )}
                      </div>
                    </div>

                    {/* 热门权限分布 */}
                    <div className="rounded-lg border border-slate-200 bg-white p-6">
                      <h3 className="mb-4 font-semibold text-slate-900">
                        热门权限分布
                      </h3>
                      <div className="space-y-3">
                        {analyticsData.permissionDistribution?.length === 0 ? (
                          <div className="py-8 text-center text-slate-500">
                            暂无权限分布数据
                          </div>
                        ) : (
                          analyticsData.permissionDistribution?.map(
                            (item: any, index: number) => (
                              <div
                                key={item.permissionId}
                                className="flex items-center gap-3"
                              >
                                <div className="w-6 text-center text-sm text-slate-400">
                                  {index + 1}
                                </div>
                                <div className="flex-1">
                                  <div className="mb-1 flex items-center justify-between">
                                    <span className="text-sm font-medium text-slate-700">
                                      {item.permission?.name ||
                                        item.permissionId}
                                    </span>
                                    <span className="text-sm text-slate-500">
                                      {item.count}
                                    </span>
                                  </div>
                                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                    <div
                                      className="h-full rounded-full bg-indigo-500"
                                      style={{
                                        width: `${(item.count / (analyticsData.permissionDistribution?.[0]?.count || 1)) * 100}%`,
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>
                            ),
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 用户权限排行 */}
                  <div className="rounded-lg border border-slate-200 bg-white p-6">
                    <h3 className="mb-4 font-semibold text-slate-900">
                      用户权限数量排行
                    </h3>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {analyticsData.userPermissionStats?.length === 0 ? (
                        <div className="col-span-full py-8 text-center text-slate-500">
                          暂无用户权限数据
                        </div>
                      ) : (
                        analyticsData.userPermissionStats?.map(
                          (item: any, index: number) => (
                            <div
                              key={item.userId}
                              className="flex items-center gap-3 rounded-lg bg-slate-50 p-3"
                            >
                              <div
                                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                                  index < 3
                                    ? "bg-amber-100 text-amber-700"
                                    : "bg-slate-200 text-slate-600"
                                }`}
                              >
                                {index + 1}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-sm font-medium text-slate-900">
                                  {item.user?.name ||
                                    item.user?.email ||
                                    item.userId}
                                </div>
                                <div className="truncate text-xs text-slate-500">
                                  {item.user?.email || ""}
                                </div>
                              </div>
                              <div className="text-lg font-bold text-indigo-600">
                                {item.count}
                              </div>
                            </div>
                          ),
                        )
                      )}
                    </div>
                  </div>

                  {/* 活跃用户趋势 */}
                  <div className="rounded-lg border border-slate-200 bg-white p-6">
                    <h3 className="mb-4 font-semibold text-slate-900">
                      活跃用户趋势
                    </h3>
                    <div className="space-y-4">
                      {analyticsData.dailyActiveUsers?.length === 0 ? (
                        <div className="py-8 text-center text-slate-500">
                          暂无趋势数据
                        </div>
                      ) : (
                        analyticsData.dailyActiveUsers?.map((day: any) => (
                          <div
                            key={day.date}
                            className="flex items-center gap-4"
                          >
                            <div className="w-24 text-sm text-slate-600">
                              {new Date(day.date).toLocaleDateString()}
                            </div>
                            <div className="flex-1">
                              <div className="mb-1 flex items-center gap-4">
                                <div className="flex items-center gap-1">
                                  <Users className="h-4 w-4 text-indigo-500" />
                                  <span className="text-sm font-medium text-slate-700">
                                    {day.activeUsers} 活跃用户
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Activity className="h-4 w-4 text-green-500" />
                                  <span className="text-sm font-medium text-slate-700">
                                    {day.totalOperations} 操作
                                  </span>
                                </div>
                              </div>
                              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className="h-full rounded-full bg-indigo-500"
                                  style={{
                                    width: `${Math.min((day.totalOperations / Math.max(...analyticsData.dailyActiveUsers.map((d: any) => d.totalOperations), 1)) * 100, 100)}%`,
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-12">
                  <div className="text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                      <BarChart3 size={32} className="text-slate-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      暂无分析数据
                    </h3>
                    <p className="mt-2 text-slate-600">
                      权限分析数据将在系统运行一段时间后生成。
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "manage" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">
                  权限管理
                </h3>
                <button
                  onClick={openAddPermissionModal}
                  disabled={isAddingPermission || isEditingPermission}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
                >
                  <Plus size={16} />
                  新增权限
                </button>
              </div>

              {/* 搜索和筛选 */}
              <div className="flex flex-wrap items-center gap-4 rounded-lg border border-slate-200 bg-white p-4">
                <div className="min-w-[200px] flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={permissionSearchKeyword}
                      onChange={(e) =>
                        setPermissionSearchKeyword(e.target.value)
                      }
                      placeholder="搜索权限ID或名称"
                      className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <select
                  value={permissionCategoryFilter}
                  onChange={(e) => setPermissionCategoryFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="all">全部分类</option>
                  {Object.entries(moduleMapping.categoryMap).map(
                    ([key, value]) => (
                      <option key={key} value={key}>
                        {value}
                      </option>
                    ),
                  )}
                </select>
                <select
                  value={permissionStatusFilter}
                  onChange={(e) => setPermissionStatusFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="all">全部状态</option>
                  <option value="active">已启用</option>
                  <option value="inactive">已禁用</option>
                </select>
              </div>

              {manageSelectedPermissions.size > 0 && (
                <div className="rounded-lg border border-slate-200 bg-white p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-sm text-slate-700">
                      已选择 {manageSelectedPermissions.size} 个权限
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          handleBatchPermissionOperation("activate")
                        }
                        disabled={isDeletingPermission}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
                      >
                        批量启用
                      </button>
                      <button
                        onClick={() =>
                          handleBatchPermissionOperation("deactivate")
                        }
                        disabled={isDeletingPermission}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
                      >
                        批量禁用
                      </button>
                      <button
                        onClick={() => handleBatchPermissionOperation("delete")}
                        disabled={isDeletingPermission}
                        className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 disabled:opacity-50"
                      >
                        批量删除
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                          <input
                            type="checkbox"
                            checked={
                              manageSelectedPermissions.size ===
                                manageFilteredPermissions.length &&
                              manageFilteredPermissions.length > 0
                            }
                            onChange={(e) => {
                              if (e.target.checked) {
                                setManageSelectedPermissions(
                                  new Set(
                                    manageFilteredPermissions.map(
                                      (p) => p.permissionId,
                                    ),
                                  ),
                                );
                              } else {
                                setManageSelectedPermissions(new Set());
                              }
                            }}
                            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                          权限ID
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                          权限名称
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                          模块
                        </th>
                        <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                          状态
                        </th>
                        <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                          类型
                        </th>
                        <th className="whitespace-nowrap px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                          操作
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {(() => {
                        // 过滤权限列表
                        let filtered = permissions;

                        // 搜索过滤
                        if (permissionSearchKeyword) {
                          const keyword = permissionSearchKeyword.toLowerCase();
                          filtered = filtered.filter(
                            (p) =>
                              p.name.toLowerCase().includes(keyword) ||
                              p.permissionId.toLowerCase().includes(keyword),
                          );
                        }

                        // 分类过滤
                        if (permissionCategoryFilter !== "all") {
                          filtered = filtered.filter((p) =>
                            p.module.startsWith(permissionCategoryFilter + "_"),
                          );
                        }

                        // 状态过滤
                        if (permissionStatusFilter === "active") {
                          filtered = filtered.filter((p) => p.isActive);
                        } else if (permissionStatusFilter === "inactive") {
                          filtered = filtered.filter((p) => !p.isActive);
                        }

                        return filtered.map((permission) => {
                          const isSelected = manageSelectedPermissions.has(
                            permission.permissionId,
                          );
                          const usageCount =
                            permissionUsageMap.get(permission.permissionId) ||
                            0;
                          const isInUse = usageCount > 0;
                          return (
                            <tr
                              key={permission.permissionId}
                              className="hover:bg-slate-50"
                            >
                              <td className="px-4 py-3">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={(e) => {
                                    const newSet = new Set(
                                      manageSelectedPermissions,
                                    );
                                    if (e.target.checked) {
                                      newSet.add(permission.permissionId);
                                    } else {
                                      newSet.delete(permission.permissionId);
                                    }
                                    setManageSelectedPermissions(newSet);
                                  }}
                                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                />
                              </td>
                              <td className="px-4 py-3 text-sm font-medium text-slate-800">
                                {permission.permissionId}
                              </td>
                              <td className="px-4 py-3 text-sm text-slate-700">
                                {permission.name}
                              </td>
                              <td className="px-4 py-3 text-sm text-slate-600">
                                {moduleMapping.moduleMap[permission.module] ||
                                  permission.module}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3">
                                <button
                                  onClick={() =>
                                    handlePermissionStatusToggle(permission)
                                  }
                                  disabled={
                                    isDeletingPermission ||
                                    (permission.isActive && isInUse)
                                  }
                                  title={
                                    permission.isActive && isInUse
                                      ? "权限正在使用中，无法禁用"
                                      : ""
                                  }
                                  className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
                                    permission.isActive
                                      ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                      : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                                  }`}
                                >
                                  {permission.isActive ? "启用" : "禁用"}
                                </button>
                              </td>
                              <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                                {permission.isSystem ? (
                                  <span className="inline-flex items-center rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                                    系统
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-800">
                                    自定义
                                  </span>
                                )}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3 text-right text-sm">
                                <div className="flex items-center justify-end gap-2">
                                  {isInUse && (
                                    <span
                                      className="mr-2 text-xs text-amber-600"
                                      title={`被 ${usageCount} 个角色使用`}
                                    >
                                      使用中({usageCount})
                                    </span>
                                  )}
                                  <button
                                    onClick={() =>
                                      openEditPermissionModal(permission)
                                    }
                                    disabled={
                                      isAddingPermission ||
                                      isEditingPermission ||
                                      isDeletingPermission ||
                                      isInUse
                                    }
                                    title={
                                      isInUse ? "权限正在使用中，无法编辑" : ""
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-100 px-3 py-1.5 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-200 disabled:opacity-50"
                                  >
                                    <Edit3 size={14} />
                                    编辑
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleDeletePermission(
                                        permission.permissionId,
                                      )
                                    }
                                    disabled={
                                      isAddingPermission ||
                                      isEditingPermission ||
                                      isDeletingPermission ||
                                      isInUse
                                    }
                                    title={
                                      isInUse ? "权限正在使用中，无法删除" : ""
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg bg-rose-100 px-3 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-200 disabled:opacity-50"
                                  >
                                    <Trash2 size={14} />
                                    删除
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        });
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* 导出对话框 */}
      <ExportDialog
        isOpen={showExportDialog}
        onClose={() => setShowExportDialog(false)}
        module="permission-management"
        moduleName="权限管理"
        columns={[
          { key: "permissionId", header: "权限 ID", width: 20 },
          { key: "name", header: "权限名称", width: 20 },
          { key: "module", header: "所属模块", width: 15 },
          { key: "description", header: "描述", width: 30 },
          { key: "isActive", header: "状态", width: 10, alignment: "center" },
        ]}
        data={permissions.map((p) => ({
          permissionId: p.permissionId,
          name: p.name,
          module: p.module || "-",
          description: p.description || "-",
          isActive: p.isActive ? "启用" : "禁用",
        }))}
        dateRangeType="month"
      />
    </div>
  );
}
