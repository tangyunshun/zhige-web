"use client";

import React, { useState, useEffect } from "react";
import {
  Shield,
  Users,
  Crown,
  Settings,
  ChevronRight,
  Check,
  AlertCircle,
  LayoutDashboard,
  FileText,
  Wallet,
  Zap,
  LayoutGrid,
  RefreshCw,
} from "lucide-react";

const DEFAULT_MODULE_ICON = Settings;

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
  report: Shield,
  system: Settings,
};

// 模块名称映射（英文 -> 中文）
const MODULE_NAME_MAP: Record<string, string> = {
  dashboard: "仪表盘",
  creator: "创作者",
  earnings: "收益",
  bounty: "悬赏",
  tasks: "任务",
  user: "用户",
  content: "内容",
  finance: "财务",
  operation: "运营",
  report: "举报",
  system: "系统",
};

// 权限名称映射（英文 -> 中文）
const PERMISSION_NAME_MAP: Record<string, string> = {
  // 仪表盘模块
  "dashboard:view": "查看仪表盘",
  "dashboard:export": "导出数据",

  // 用户模块
  "user:list": "查看用户列表",
  "user:create": "创建用户",
  "user:edit": "编辑用户",
  "user:delete": "删除用户",
  "user:roles": "管理角色",
  "user:permissions": "管理权限",

  // 内容模块
  "content:view": "查看内容",
  "content:edit": "编辑内容",
  "content:delete": "删除内容",
  "content:audit": "审核内容",

  // 财务模块
  "finance:view": "查看财务",
  "finance:edit": "编辑财务",
  "finance:withdraw": "处理提现",

  // 系统模块
  "system:settings": "系统设置",
  "system:file-types": "文件类型管理",
  "system:security": "安全设置",

  // 其他模块
  "bounty:view": "查看悬赏",
  "bounty:create": "创建悬赏",
  "bounty:edit": "编辑悬赏",
  "bounty:delete": "删除悬赏",

  "creator:view": "查看创作者",
  "creator:approve": "审批创作者",

  "report:view": "查看举报",
  "report:process": "处理举报",
};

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

export default function PermissionsPage() {
  const [activeRole, setActiveRole] = useState("");
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Record<string, Permission[]>>(
    {},
  );
  const [isLoading, setIsLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [expandedModules, setExpandedModules] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchRoles = async () => {
    try {
      const response = await fetch("/api/admin/roles", {
        credentials: "include",
      });
      if (response.ok) {
        const result = await response.json();
        let roleData = Array.isArray(result) ? result : result.data || [];

        // 按指定顺序排序角色：超级管理员、管理员、创作者、普通用户
        const roleOrder = ["super_admin", "admin", "creator", "user"];
        roleData.sort((a: Role, b: Role) => {
          return roleOrder.indexOf(a.roleId) - roleOrder.indexOf(b.roleId);
        });

        setRoles(roleData);

        if (roleData.length > 0) {
          const superAdminRole = roleData.find(
            (r: Role) => r.roleId === "super_admin",
          );
          setActiveRole(
            superAdminRole ? superAdminRole.roleId : roleData[0].roleId,
          );
        }
      }
    } catch (error) {
      console.error("获取角色列表失败:", error);
      setError("获取角色列表失败");
    }
  };

  const fetchPermissions = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/permissions", {
        credentials: "include",
      });
      const result = await response.json();

      if (result.success) {
        setPermissions(result.data);
        setExpandedModules(Object.keys(result.data || {}).slice(0, 3));
      } else {
        setError(result.error || "获取权限配置失败");
      }
    } catch (error) {
      setError("网络错误，请稍后重试");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      await fetchRoles();
      await fetchPermissions();
    };
    loadData();
  }, []);

  const togglePermission = async (permissionId: string, roleId: string) => {
    const newPermissions = { ...permissions };

    Object.keys(newPermissions).forEach((module) => {
      newPermissions[module] = newPermissions[module].map((perm) => {
        if (perm.permissionId === permissionId) {
          const hasRole = perm.roles.includes(roleId);
          return {
            ...perm,
            roles: hasRole
              ? perm.roles.filter((r) => r !== roleId)
              : [...perm.roles, roleId],
          };
        }
        return perm;
      });
    });

    setPermissions(newPermissions);
    setSaveStatus("idle");

    const perm = Object.values(newPermissions)
      .flat()
      .find((p) => p.permissionId === permissionId);

    if (perm) {
      await savePermission(permissionId, perm.roles);
    }
  };

  const savePermission = async (permissionId: string, roles: string[]) => {
    setSaveStatus("saving");
    try {
      const response = await fetch("/api/admin/permissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ permissionId, roles }),
      });

      const result = await response.json();

      if (result.success) {
        setSaveStatus("saved");
        setTimeout(() => setSaveStatus("idle"), 1500);
      } else {
        setSaveStatus("error");
        setError(result.error || "保存失败");
      }
    } catch (error) {
      setSaveStatus("error");
      setError("网络错误");
    }
  };

  const toggleModule = (moduleId: string) => {
    setExpandedModules((prev) =>
      prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId],
    );
  };

  const isPermissionEnabled = (permission: Permission, roleId: string) => {
    return permission.roles.includes(roleId);
  };

  const getRoleIcon = (roleId: string) => {
    if (roleId === "super_admin") return Shield;
    if (roleId === "admin") return Shield;
    if (roleId === "creator") return Crown;
    return Users;
  };

  const getRoleColor = (roleId: string) => {
    if (roleId === "super_admin") return "bg-rose-500";
    if (roleId === "admin") return "bg-purple-500";
    if (roleId === "creator") return "bg-amber-500";
    return "bg-blue-500";
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex items-center gap-2 text-slate-400">
          <RefreshCw size={20} className="animate-spin" />
          加载中...
        </div>
      </div>
    );
  }

  if (error && Object.keys(permissions).length === 0) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
          <AlertCircle size={48} className="mx-auto mb-4 text-rose-500" />
          <h3 className="text-lg font-bold text-rose-800">加载失败</h3>
          <p className="mt-2 text-sm text-rose-600">{error}</p>
          <button
            onClick={fetchPermissions}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-rose-500 px-4 py-2 text-sm font-medium text-white hover:bg-rose-600"
          >
            <RefreshCw size={16} />
            重新加载
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-6 text-white shadow-lg">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">权限配置</h1>
            <p className="mt-1 text-sm text-indigo-100">
              配置各角色的功能权限，控制菜单显示和功能访问
            </p>
          </div>
          <Shield className="h-12 w-12 text-white/20" />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-slate-700">
          选择角色进行配置
        </h2>
        <div className="flex flex-wrap gap-2">
          {roles.map((role) => {
            const Icon = getRoleIcon(role.roleId);
            return (
              <button
                key={role.id}
                onClick={() => setActiveRole(role.roleId)}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                  activeRole === role.roleId
                    ? `${getRoleColor(role.roleId)} text-white shadow-md`
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <Icon size={16} />
                {role.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        {Object.entries(permissions).map(([moduleId, modulePermissions]) => {
          const Icon = MODULE_ICON_MAP[moduleId] || DEFAULT_MODULE_ICON;
          const isExpanded = expandedModules.includes(moduleId);
          const enabledCount = modulePermissions.filter((p) =>
            isPermissionEnabled(p, activeRole),
          ).length;

          return (
            <div
              key={moduleId}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              <button
                onClick={() => toggleModule(moduleId)}
                className="flex w-full items-center justify-between bg-slate-50 px-4 py-3 text-left transition-colors hover:bg-slate-100"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                    <Icon size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">
                      {MODULE_NAME_MAP[moduleId] || moduleId}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {modulePermissions.length} 个权限项
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-indigo-100 px-2 py-1 text-xs font-medium text-indigo-600">
                    {enabledCount}/{modulePermissions.length}
                  </span>
                  <ChevronRight
                    size={20}
                    className={`text-slate-400 transition-transform ${isExpanded ? "rotate-90" : ""}`}
                  />
                </div>
              </button>

              {isExpanded && (
                <div className="divide-y divide-slate-100">
                  {modulePermissions.map((permission) => {
                    const isEnabled = isPermissionEnabled(
                      permission,
                      activeRole,
                    );
                    return (
                      <div
                        key={permission.permissionId}
                        className="flex items-center justify-between px-4 py-3 transition-colors hover:bg-slate-50"
                      >
                        <div>
                          <p className="font-medium text-slate-700">
                            {PERMISSION_NAME_MAP[permission.permissionId] ||
                              permission.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {permission.description || permission.permissionId}
                          </p>
                        </div>
                        <button
                          onClick={() =>
                            togglePermission(
                              permission.permissionId,
                              activeRole,
                            )
                          }
                          disabled={saveStatus === "saving"}
                          className={`relative h-6 w-11 rounded-full transition-colors ${
                            isEnabled ? "bg-indigo-500" : "bg-slate-300"
                          }`}
                        >
                          <span
                            className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform ${
                              isEnabled ? "translate-x-5" : ""
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {saveStatus !== "idle" && (
        <div
          className={`fixed bottom-6 right-6 z-501 flex items-center gap-2 rounded-lg px-4 py-3 shadow-lg transition-all ${
            saveStatus === "saved"
              ? "bg-emerald-500 text-white"
              : saveStatus === "error"
                ? "bg-rose-500 text-white"
                : "bg-indigo-500 text-white"
          }`}
        >
          {saveStatus === "saving" ? (
            <>
              <RefreshCw size={16} className="animate-spin" />
              保存中...
            </>
          ) : saveStatus === "saved" ? (
            <>
              <Check size={16} />
              已保存
            </>
          ) : (
            <>
              <AlertCircle size={16} />
              保存失败
            </>
          )}
        </div>
      )}
    </div>
  );
}
