"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ShieldCheck,
  FileText,
  Wallet,
  LayoutDashboard,
  LayoutGrid,
  Users,
  AlertTriangle,
  Lock,
  Undo2,
  CheckCircle2,
  Zap,
  Loader2,
  Filter,
  Search,
  RefreshCw,
  Save,
  Settings,
  X,
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { ConfirmDialog } from "@/components/ConfirmDialog";

const DEFAULT_MODULE_ICON = Settings;
const DEFAULT_MODULE_COLOR = {
  color: "text-slate-500",
  bg: "bg-slate-50",
  border: "border-slate-200",
  ring: "ring-slate-100",
};

const MODULE_ICON_MAP: Record<string, any> = {
  dashboard: LayoutDashboard,
  creator: FileText,
  earnings: Wallet,
  bounty: FileText,
  tasks: Zap,
  user: Users,
  content: FileText,
  finance: Wallet,
  operation: LayoutGrid,
  report: ShieldCheck,
  system: Settings,
};

const MODULE_COLOR_MAP: Record<string, any> = {
  dashboard: {
    color: "text-indigo-500",
    bg: "bg-indigo-50",
    border: "border-indigo-200",
    ring: "ring-indigo-100",
  },
  creator: {
    color: "text-rose-500",
    bg: "bg-rose-50",
    border: "border-rose-200",
    ring: "ring-rose-100",
  },
  earnings: {
    color: "text-amber-500",
    bg: "bg-amber-50",
    border: "border-amber-200",
    ring: "ring-amber-100",
  },
  bounty: {
    color: "text-orange-500",
    bg: "bg-orange-50",
    border: "border-orange-200",
    ring: "ring-orange-100",
  },
  tasks: {
    color: "text-yellow-500",
    bg: "bg-yellow-50",
    border: "border-yellow-200",
    ring: "ring-yellow-100",
  },
  user: {
    color: "text-emerald-500",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    ring: "ring-emerald-100",
  },
  content: {
    color: "text-blue-500",
    bg: "bg-blue-50",
    border: "border-blue-200",
    ring: "ring-blue-100",
  },
  finance: {
    color: "text-cyan-500",
    bg: "bg-cyan-50",
    border: "border-cyan-200",
    ring: "ring-cyan-100",
  },
  operation: {
    color: "text-pink-500",
    bg: "bg-pink-50",
    border: "border-pink-200",
    ring: "ring-pink-100",
  },
  report: {
    color: "text-red-500",
    bg: "bg-red-50",
    border: "border-red-200",
    ring: "ring-red-100",
  },
  system: {
    color: "text-slate-500",
    bg: "bg-slate-50",
    border: "border-slate-200",
    ring: "ring-slate-100",
  },
};

const SmoothToggle = ({ checked }: { checked: boolean }) => (
  <div
    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full shadow-inner transition-all duration-300 ${
      checked ? "bg-indigo-500 shadow-indigo-500/30" : "bg-slate-200"
    }`}
  >
    <span
      className="inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition-transform duration-300"
      style={{ transform: checked ? "translateX(18px)" : "translateX(3px)" }}
    />
  </div>
);

interface Role {
  id: number;
  roleId: string;
  name: string;
  description: string | null;
  permissions: string;
  isActive: boolean;
}

interface Permission {
  id: number;
  permissionId: string;
  name: string;
  description: string | null;
  module: string;
  roles: string[];
  isActive: boolean;
  isSystem: boolean;
}

interface PermissionModule {
  id: string;
  name: string;
  icon: any;
  color: string;
  bg: string;
  border: string;
  ring: string;
  permissions: Permission[];
}

export default function PermissionBuilderPage() {
  const [permissionsData, setPermissionsData] = useState<
    Record<string, Permission[]>
  >({});
  const [activePerms, setActivePerms] = useState<Set<string>>(new Set());
  const [initialPerms, setInitialPerms] = useState<Set<string>>(new Set());
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState({
    show: false,
    msg: "",
    type: "success" as "success" | "error" | "info",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedModule, setSelectedModule] = useState("all");
  const [selectedRole, setSelectedRole] = useState("");
  const [roles, setRoles] = useState<Role[]>([]);
  const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
  const [permissionModules, setPermissionModules] = useState<
    PermissionModule[]
  >([]);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(
    new Set(),
  );
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [editingPermission, setEditingPermission] = useState<Permission | null>(
    null,
  );
  const [permissionForm, setPermissionForm] = useState({
    permissionId: "",
    name: "",
    description: "",
    module: "",
  });
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type?: "danger" | "warning" | "info";
  } | null>(null);

  const showToast = (msg: string, type: "success" | "error" | "info") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 3000);
  };

  const fetchAllPermissions = useCallback(async () => {
    try {
      const response = await fetch(
        "/api/admin/permissions?includeInactive=true",
        { credentials: "include" },
      );
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          const perms = result.allPermissions || [];
          setAllPermissions(perms);
          setPermissionsData(result.data || {});

          const modules: PermissionModule[] = Object.keys(
            result.data || {},
          ).map((moduleId) => ({
            id: moduleId,
            name: moduleId,
            icon: MODULE_ICON_MAP[moduleId] || DEFAULT_MODULE_ICON,
            ...(MODULE_COLOR_MAP[moduleId] || DEFAULT_MODULE_COLOR),
            permissions: result.data[moduleId] || [],
          }));
          setPermissionModules(modules);
          setExpandedModules(new Set(modules.map((m) => m.id)));
        }
      } else if (response.status === 401) {
        showToast("请先登录", "error");
        // 延迟跳转，让用户看到提示
        setTimeout(() => {
          window.location.href = "/";
        }, 1500);
      }
    } catch (error) {
      console.error("获取权限列表失败:", error);
      showToast("获取权限列表失败", "error");
    }
  }, []);

  const fetchRoles = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/roles", {
        credentials: "include",
      });
      if (response.ok) {
        const result = await response.json();
        const roleData = Array.isArray(result) ? result : result.data || [];
        setRoles(roleData);

        if (roleData.length > 0) {
          const superAdminRole = roleData.find(
            (r: Role) => r.roleId === "super_admin",
          );
          setSelectedRole(
            superAdminRole
              ? superAdminRole.id.toString()
              : roleData[0].id.toString(),
          );
        }
      }
    } catch (error) {
      console.error("获取角色列表失败:", error);
      showToast("获取角色列表失败", "error");
    }
  }, []);

  const fetchRolePermissions = useCallback(async (roleId: string) => {
    try {
      const response = await fetch(`/api/admin/roles?id=${roleId}`, {
        credentials: "include",
      });
      if (response.ok) {
        const result = await response.json();
        if (result) {
          let rolePermissions: string[] = [];
          if (result.permissions) {
            try {
              rolePermissions =
                typeof result.permissions === "string"
                  ? JSON.parse(result.permissions)
                  : result.permissions;
            } catch (error) {
              console.error("解析权限数据失败:", error);
              rolePermissions = [];
            }
          }
          setActivePerms(new Set(rolePermissions));
          setInitialPerms(new Set(rolePermissions));
          setIsDirty(false);
        }
      }
    } catch (error) {
      console.error("获取角色权限失败:", error);
      showToast("获取角色权限失败", "error");
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        await fetchRoles();
        await fetchAllPermissions();
      } catch (error) {
        console.error("加载数据失败:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (selectedRole) {
      fetchRolePermissions(selectedRole);
    }
  }, [selectedRole, fetchRolePermissions]);

  const handleCreatePermission = async () => {
    if (
      !permissionForm.permissionId ||
      !permissionForm.name ||
      !permissionForm.module
    ) {
      showToast("请填写完整信息", "error");
      return;
    }

    try {
      const response = await fetch("/api/admin/permissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ...permissionForm, roles: [] }),
      });

      const result = await response.json();
      if (result.success) {
        showToast("权限创建成功", "success");
        setShowPermissionModal(false);
        setPermissionForm({
          permissionId: "",
          name: "",
          description: "",
          module: "",
        });
        await fetchAllPermissions();
      } else {
        showToast(result.error || "创建失败", "error");
      }
    } catch (error) {
      showToast("创建失败", "error");
    }
  };

  const handleUpdatePermission = async () => {
    if (
      !permissionForm.permissionId ||
      !permissionForm.name ||
      !permissionForm.module
    ) {
      showToast("请填写完整信息", "error");
      return;
    }

    try {
      const response = await fetch("/api/admin/permissions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(permissionForm),
      });

      const result = await response.json();
      if (result.success) {
        showToast("权限更新成功", "success");
        setShowPermissionModal(false);
        setEditingPermission(null);
        setPermissionForm({
          permissionId: "",
          name: "",
          description: "",
          module: "",
        });
        await fetchAllPermissions();
      } else {
        showToast(result.error || "更新失败", "error");
      }
    } catch (error) {
      showToast("更新失败", "error");
    }
  };

  const handleDeletePermission = (permissionId: string) => {
    setConfirmDialog({
      isOpen: true,
      title: "删除权限",
      message: "确定要删除这个权限吗？",
      onConfirm: async () => {
        try {
          const response = await fetch(
            `/api/admin/permissions?permissionId=${permissionId}`,
            { method: "DELETE", credentials: "include" },
          );
          const result = await response.json();
          if (result.success) {
            showToast("权限已删除", "success");
            await fetchAllPermissions();
            setActivePerms((prev) => {
              const newSet = new Set(prev);
              newSet.delete(permissionId);
              return newSet;
            });
          } else {
            showToast(result.error || "删除失败", "error");
          }
        } catch (error) {
          showToast("删除失败", "error");
        }
        setConfirmDialog(null);
      },
      type: "danger",
    });
  };

  const handleTogglePermission = (permissionId: string) => {
    const newActivePerms = new Set(activePerms);
    if (newActivePerms.has(permissionId)) {
      newActivePerms.delete(permissionId);
    } else {
      newActivePerms.add(permissionId);
    }
    setActivePerms(newActivePerms);
    setIsDirty(true);
  };

  const handleSave = async () => {
    if (!selectedRole) {
      showToast("请选择角色", "error");
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch("/api/admin/roles", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          id: selectedRole,
          permissions: Array.from(activePerms),
        }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result) {
          showToast("权限配置保存成功", "success");
          setInitialPerms(new Set(activePerms));
          setIsDirty(false);
        } else {
          showToast("保存失败", "error");
        }
      } else {
        const errorData = await response.json();
        showToast(errorData.error || "保存失败", "error");
      }
    } catch (error) {
      console.error("保存权限配置失败:", error);
      showToast("保存失败", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setActivePerms(new Set(initialPerms));
    setIsDirty(false);
  };

  const handleEditPermission = (permission: Permission) => {
    setEditingPermission(permission);
    setPermissionForm({
      permissionId: permission.permissionId,
      name: permission.name,
      description: permission.description || "",
      module: permission.module,
    });
    setShowPermissionModal(true);
  };

  const handleToggleModule = (moduleId: string) => {
    setExpandedModules((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(moduleId)) {
        newSet.delete(moduleId);
      } else {
        newSet.add(moduleId);
      }
      return newSet;
    });
  };

  const handleToggleActive = async (permission: Permission) => {
    try {
      const response = await fetch("/api/admin/permissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          permissionId: permission.permissionId,
          isActive: !permission.isActive,
        }),
      });
      const result = await response.json();
      if (result.success) {
        showToast(permission.isActive ? "权限已禁用" : "权限已启用", "success");
        await fetchAllPermissions();
      } else {
        showToast(result.error || "操作失败", "error");
      }
    } catch (error) {
      showToast("操作失败", "error");
    }
  };

  const filteredModules = permissionModules
    .filter(
      (module) => selectedModule === "all" || selectedModule === module.id,
    )
    .map((module) => ({
      ...module,
      permissions: module.permissions.filter((perm) => {
        const searchLower = searchTerm.toLowerCase();
        return (
          perm.name.toLowerCase().includes(searchLower) ||
          (perm.description?.toLowerCase().includes(searchLower) ?? false) ||
          perm.permissionId.toLowerCase().includes(searchLower)
        );
      }),
    }))
    .filter((module) => module.permissions.length > 0);

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex items-center gap-2 text-slate-400">
          <Loader2 size={24} className="animate-spin" />
          加载中...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/admin/users"
              className="rounded-xl bg-white p-2.5 shadow-sm ring-1 ring-slate-200/60 transition-all hover:bg-slate-50 hover:shadow-md"
            >
              <ArrowLeft size={20} className="text-slate-600" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">权限配置</h1>
              <p className="text-sm text-slate-500">管理系统角色和权限分配</p>
            </div>
          </div>
          <button
            onClick={() => {
              setPermissionForm({
                permissionId: "",
                name: "",
                description: "",
                module: "",
              });
              setEditingPermission(null);
              setShowPermissionModal(true);
            }}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/30 transition-all hover:bg-indigo-700"
          >
            <Plus size={16} />
            新增权限
          </button>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-lg ring-1 ring-slate-200/60">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="搜索权限..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:w-64"
                  />
                </div>
                <select
                  value={selectedModule}
                  onChange={(e) => setSelectedModule(e.target.value)}
                  className="h-10 rounded-lg border border-slate-200 px-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="all">所有模块</option>
                  {permissionModules.map((mod) => (
                    <option key={mod.id} value={mod.id}>
                      {mod.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="h-10 min-w-[150px] rounded-lg border border-slate-200 px-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="">请选择角色</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-2 rounded-lg bg-indigo-50 px-4 py-2">
                  <ShieldCheck className="h-4 w-4 text-indigo-600" />
                  <span className="text-sm font-medium text-indigo-700">
                    已激活 {activePerms.size}/{allPermissions.length}
                  </span>
                </div>
              </div>
            </div>

            {isDirty && (
              <div className="flex items-center justify-end gap-3 border-t border-slate-200/60 pt-4">
                <button
                  onClick={handleReset}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <Undo2 size={16} />
                  重置
                </button>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-indigo-500/30 transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  保存配置
                </button>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-lg ring-1 ring-slate-200/60">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800">权限列表</h2>
              <span className="text-sm text-slate-500">
                共 {allPermissions.length} 个权限
              </span>
            </div>

            <div className="space-y-4">
              {filteredModules.map((module) => {
                const Icon = module.icon;
                const isExpanded = expandedModules.has(module.id);

                return (
                  <div
                    key={module.id}
                    className="rounded-xl border border-slate-200/60 bg-white shadow-sm transition-all hover:shadow-md"
                  >
                    <button
                      onClick={() => handleToggleModule(module.id)}
                      className="flex w-full items-center justify-between rounded-t-xl px-5 py-4 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl ${module.bg} ${module.color}`}
                        >
                          <Icon size={20} />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-800">
                            {module.name}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {module.permissions.length} 个权限
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {isExpanded ? (
                          <ChevronUp size={16} className="text-slate-500" />
                        ) : (
                          <ChevronDown size={16} className="text-slate-500" />
                        )}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="px-5 pb-5">
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {module.permissions.map((perm) => (
                            <div
                              key={perm.permissionId}
                              className={`group flex items-center gap-3 rounded-lg border p-3 transition-all ${
                                activePerms.has(perm.permissionId)
                                  ? "border-indigo-200 bg-indigo-50/50"
                                  : "border-slate-200 bg-white hover:border-slate-300"
                              }`}
                            >
                              <button
                                onClick={() =>
                                  handleTogglePermission(perm.permissionId)
                                }
                                className="shrink-0"
                              >
                                <SmoothToggle
                                  checked={activePerms.has(perm.permissionId)}
                                />
                              </button>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <p className="truncate text-sm font-medium text-slate-800">
                                    {perm.name}
                                  </p>
                                  {perm.isSystem && (
                                    <Lock
                                      size={12}
                                      className="shrink-0 text-slate-400"
                                    />
                                  )}
                                  {!perm.isActive && (
                                    <EyeOff
                                      size={12}
                                      className="shrink-0 text-slate-400"
                                    />
                                  )}
                                </div>
                                <p className="truncate text-xs text-slate-500">
                                  {perm.description || perm.permissionId}
                                </p>
                              </div>
                              <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                                <button
                                  onClick={() => handleEditPermission(perm)}
                                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                                >
                                  <Edit3 size={14} />
                                </button>
                                {!perm.isSystem && (
                                  <button
                                    onClick={() =>
                                      handleDeletePermission(perm.permissionId)
                                    }
                                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                )}
                                <button
                                  onClick={() => handleToggleActive(perm)}
                                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-amber-600"
                                >
                                  {perm.isActive ? (
                                    <Eye size={14} />
                                  ) : (
                                    <EyeOff size={14} />
                                  )}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {filteredModules.length === 0 && (
                <div className="py-12 text-center">
                  <Filter className="mx-auto mb-3 h-12 w-12 text-slate-300" />
                  <p className="text-slate-500">没有找到匹配的权限</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {showPermissionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4">
                <h3 className="text-lg font-semibold text-slate-800">
                  {editingPermission ? "编辑权限" : "新增权限"}
                </h3>
                <button
                  onClick={() => {
                    setShowPermissionModal(false);
                    setEditingPermission(null);
                    setPermissionForm({
                      permissionId: "",
                      name: "",
                      description: "",
                      module: "",
                    });
                  }}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      权限标识 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={permissionForm.permissionId}
                      onChange={(e) =>
                        setPermissionForm({
                          ...permissionForm,
                          permissionId: e.target.value,
                        })
                      }
                      disabled={!!editingPermission}
                      className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-50 disabled:text-slate-400"
                      placeholder="例如: dashboard.view"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      权限名称 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={permissionForm.name}
                      onChange={(e) =>
                        setPermissionForm({
                          ...permissionForm,
                          name: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      placeholder="例如: 查看数据概览"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      权限描述
                    </label>
                    <textarea
                      value={permissionForm.description}
                      onChange={(e) =>
                        setPermissionForm({
                          ...permissionForm,
                          description: e.target.value,
                        })
                      }
                      rows={3}
                      className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      placeholder="描述该权限的作用"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      所属模块 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={permissionForm.module}
                      onChange={(e) =>
                        setPermissionForm({
                          ...permissionForm,
                          module: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      placeholder="例如: dashboard"
                      list="module-list"
                    />
                    <datalist id="module-list">
                      {permissionModules.map((mod) => (
                        <option key={mod.id} value={mod.id} />
                      ))}
                    </datalist>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-end border-t border-slate-200 px-6 py-4">
                <button
                  onClick={() => {
                    setShowPermissionModal(false);
                    setEditingPermission(null);
                  }}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  onClick={
                    editingPermission
                      ? handleUpdatePermission
                      : handleCreatePermission
                  }
                  className="ml-3 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-md shadow-indigo-500/30 transition-all hover:bg-indigo-700"
                >
                  {editingPermission ? "更新" : "创建"}
                </button>
              </div>
            </div>
          </div>
        )}

        {toast.show && (
          <div
            className={`z-500 fixed bottom-6 right-6 flex items-center gap-3 rounded-xl px-6 py-4 shadow-xl ${
              toast.type === "success"
                ? "bg-emerald-500"
                : toast.type === "error"
                  ? "bg-red-500"
                  : "bg-blue-500"
            }`}
          >
            {toast.type === "success" && (
              <CheckCircle2 size={20} className="text-white" />
            )}
            {toast.type === "error" && (
              <AlertTriangle size={20} className="text-white" />
            )}
            {toast.type === "info" && (
              <AlertTriangle size={20} className="text-white" />
            )}
            <span className="font-medium text-white">{toast.msg}</span>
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
    </div>
  );
}
