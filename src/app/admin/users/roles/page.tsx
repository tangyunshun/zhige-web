"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Shield,
  Users,
  Crown,
  UserCog,
  Eye,
  Edit3,
  Trash2,
  Plus,
  Check,
  X,
  ChevronRight,
  ChevronDown,
  Search,
  MoreHorizontal,
  Lock,
  Unlock,
  AlertTriangle,
  Save,
  RefreshCw,
  Copy,
  Power,
  Settings,
  FileText,
  Image,
  Video,
  Coins,
  BarChart3,
  Bell,
  UserPlus,
  Ban,
  CheckCircle2,
  SortAsc,
  SortDesc,
  LayoutGrid,
  PenTool,
  Zap,
  ShieldCheck,
  Wallet,
  LayoutDashboard,
  Info,
} from "lucide-react";

import { AdminAuthGuard } from "@/components/AdminAuthGuard";

// 角色类型定义
interface Role {
  id: number;
  roleId: string;
  name: string;
  description: string;
  permissions: string[];
  isActive: boolean;
  createdAt: string;
  isSystem?: boolean;
  userCount?: number;
  color?: string;
  icon?: React.ElementType;
}

// 权限模块类型定义
interface Permission {
  id: string;
  name: string;
  desc: string;
}

interface PermissionModule {
  id: string;
  name: string;
  icon: React.ElementType;
  permissions: Permission[];
}

export default function RolesManagementPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);
  const [userCount, setUserCount] = useState<number | null>(null);
  const [roleCounts, setRoleCounts] = useState<Record<string, number>>({});
  const [dataLoaded, setDataLoaded] = useState({ roles: false, users: false });
  const [permissionModules, setPermissionModules] = useState<
    PermissionModule[]
  >([]);

  // 从API获取权限模块数据
  const fetchPermissionModules = async () => {
    try {
      const response = await fetch(
        "/api/admin/permissions?includeInactive=true",
      );
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          // 模块名称映射
          const moduleNameMap: Record<string, string> = {
            dashboard: "仪表盘",
            creator: "创作中心",
            earnings: "收益中心",
            bounty: "悬赏中心",
            tasks: "任务中心",
            user: "用户管理",
            content: "内容审核",
            finance: "财务管理",
            operation: "运营管理",
            report: "举报风控",
            system: "系统设置",
          };

          const modules = Object.keys(result.data || {}).map((module) => {
            // 根据模块ID选择合适的图标
            let Icon = Users;
            switch (module) {
              case "dashboard":
                Icon = LayoutDashboard;
                break;
              case "creator":
                Icon = PenTool;
                break;
              case "earnings":
                Icon = Wallet;
                break;
              case "bounty":
                Icon = FileText;
                break;
              case "tasks":
                Icon = Zap;
                break;
              case "user":
                Icon = Users;
                break;
              case "content":
                Icon = ShieldCheck;
                break;
              case "finance":
                Icon = Coins;
                break;
              case "operation":
                Icon = LayoutGrid;
                break;
              case "report":
                Icon = AlertTriangle;
                break;
              case "system":
                Icon = Settings;
                break;
              default:
                Icon = Users;
            }

            return {
              id: module,
              name: moduleNameMap[module] || module,
              icon: Icon,
              permissions: (result.data[module] || []).map((p: any) => ({
                id: p.permissionId,
                name: p.name,
                desc: p.description,
              })),
            };
          });
          setPermissionModules(modules);
        }
      }
    } catch (error) {
      console.error("获取权限模块失败:", error);
    }
  };

  // 从API获取角色数据
  useEffect(() => {
    const fetchRolesData = async () => {
      try {
        // 先获取权限模块数据
        await fetchPermissionModules();

        const rolesResponse = await fetch("/api/admin/roles");
        if (rolesResponse.ok) {
          const data = await rolesResponse.json();
          // 将API返回的数据转换为角色格式
          const apiRoles = data.map((role: any) => {
            // 解析权限数据
            let permissions: string[] = [];
            if (role.permissions) {
              try {
                permissions =
                  typeof role.permissions === "string"
                    ? JSON.parse(role.permissions)
                    : role.permissions;
              } catch (error) {
                console.error("解析权限数据失败:", error);
                permissions = [];
              }
            }

            // 根据角色ID选择合适的图标和颜色
            let Icon = Users;
            let color = "from-slate-500 to-slate-600";

            switch (role.roleId) {
              case "super_admin":
                Icon = Crown;
                color = "from-violet-500 to-purple-600";
                break;
              case "admin":
                Icon = Shield;
                color = "from-blue-600 to-cyan-700";
                break;
              case "creator":
                Icon = UserPlus;
                color = "from-rose-500 to-pink-600";
                break;
              case "user":
                Icon = Users;
                color = "from-slate-500 to-slate-600";
                break;
              default:
                Icon = UserCog;
                color = "from-amber-500 to-orange-600";
            }

            return {
              ...role,
              permissions,
              icon: Icon,
              color,
              userCount: 0, // 后续从API获取
              isSystem: ["super_admin", "admin", "creator", "user"].includes(
                role.roleId,
              ),
            };
          });

          setRoles(apiRoles);
          if (apiRoles.length > 0) {
            // 优先选择超级管理员角色
            const superAdmin = apiRoles.find(
              (r: Role) => r.roleId === "super_admin",
            );
            setSelectedRole(superAdmin || apiRoles[0]);
          }
        }
      } catch (error) {
        console.error("获取角色数据失败:", error);
      } finally {
        setDataLoaded((prev) => ({ ...prev, roles: true }));
      }
    };

    fetchRolesData();
  }, []);

  // 从API获取用户数量和角色用户数量
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // 并行获取总用户数量和角色用户数量
        const [usersResponse, roleCountsResponse] = await Promise.all([
          fetch("/api/admin/users/count"),
          fetch("/api/admin/users/role-count"),
        ]);

        // 处理总用户数量
        if (usersResponse.ok) {
          const userData = await usersResponse.json();
          console.log("用户数量数据:", userData);
          setUserCount(userData.total);
        } else {
          console.error("获取用户数量失败:", usersResponse.status);
        }

        // 处理角色用户数量
        if (roleCountsResponse.ok) {
          const data = await roleCountsResponse.json();
          console.log("角色用户数量数据:", data);
          const counts: Record<string, number> = {};
          data.forEach((item: any) => {
            counts[item.roleId] = item.count;
          });
          setRoleCounts(counts);

          // 更新角色列表中的用户数量
          setRoles((prevRoles) => {
            const updatedRoles = prevRoles.map((role) => ({
              ...role,
              userCount: counts[role.roleId] || 0,
            }));

            // 同时更新selectedRole的用户数量
            setSelectedRole((prevSelectedRole) => {
              if (!prevSelectedRole) return null;
              const updatedRole = updatedRoles.find(
                (r) => r.id === prevSelectedRole.id,
              );
              return updatedRole || prevSelectedRole;
            });

            return updatedRoles;
          });
        } else {
          console.error("获取角色用户数量失败:", roleCountsResponse.status);
        }
      } catch (error) {
        console.error("获取用户数据失败:", error);
      } finally {
        setDataLoaded((prev) => ({ ...prev, users: true }));
      }
    };

    fetchUserData();
  }, []);

  // 当所有数据加载完成后，设置loading为false
  useEffect(() => {
    if (dataLoaded.roles && dataLoaded.users) {
      setLoading(false);
    }
  }, [dataLoaded]);

  // 获取角色颜色
  const getRoleColor = (roleId: string) => {
    const colorMap: Record<string, string> = {
      super_admin: "from-violet-500 to-purple-600",
      admin: "from-blue-600 to-cyan-700",
      creator: "from-rose-500 to-pink-600",
      user: "from-slate-500 to-slate-600",
    };
    return colorMap[roleId] || "from-indigo-500 to-purple-600";
  };

  // 获取角色图标
  const getRoleIcon = (roleId: string) => {
    const iconMap: Record<string, React.ElementType> = {
      super_admin: Crown,
      admin: Shield,
      creator: UserPlus,
      user: Users,
    };
    return iconMap[roleId] || UserCog;
  };
  const [expandedModules, setExpandedModules] = useState<string[]>([
    "dashboard",
    "users",
    "content",
    "finance",
    "system",
  ]);
  const [searchQuery, setSearchQuery] = useState("");
  const [permissionSearchQuery, setPermissionSearchQuery] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", description: "" });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [toast, setToast] = useState({ show: false, msg: "", type: "success" });
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<string>("name");
  const [sortOrder, setSortOrder] = useState<string>("asc");
  const [selectedIcon, setSelectedIcon] = useState<string>("UserCog");
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [confirmDialogData, setConfirmDialogData] = useState({
    title: "",
    message: "",
    onConfirm: () => {},
    onCancel: () => {},
  });
  const [formErrors, setFormErrors] = useState({ name: "", description: "" });
  const [roleChangeNotification, setRoleChangeNotification] = useState<{
    show: boolean;
    message: string;
  }>({ show: false, message: "" });

  // 图标映射
  const iconMap = {
    Crown,
    UserCog,
    Shield,
    Users,
    FileText,
    Coins,
    BarChart3,
    Settings,
    UserPlus,
    Eye,
  };

  // 可用的角色图标选项
  const availableIcons = [
    { name: "Crown", label: "皇冠" },
    { name: "UserCog", label: "用户设置" },
    { name: "Shield", label: "盾牌" },
    { name: "Users", label: "用户组" },
    { name: "FileText", label: "文件" },
    { name: "Coins", label: "金币" },
    { name: "BarChart3", label: "图表" },
    { name: "Settings", label: "设置" },
    { name: "UserPlus", label: "添加用户" },
    { name: "Eye", label: "查看" },
  ];

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3000);
  };

  const showRoleChangeNotification = (roleName: string, description?: string) => {
    let message = `已切换到角色：${roleName}`;
    if (description) {
      message += ` - ${description}`;
    }
    setRoleChangeNotification({ show: true, message });
    setTimeout(() => setRoleChangeNotification({ show: false, message: "" }), 3000);
  };

  const toggleModule = (moduleId: string) => {
    setExpandedModules((prev) =>
      prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId],
    );
  };

  const togglePermission = (permissionId: string) => {
    if (!selectedRole) return;
    if (selectedRole.isSystem) {
      showToast("系统预设角色权限不可修改", "error");
      return;
    }

    const newPermissions = selectedRole.permissions.includes(permissionId)
      ? selectedRole.permissions.filter((p) => p !== permissionId)
      : [...selectedRole.permissions, permissionId];

    const updatedRole = { ...selectedRole, permissions: newPermissions };
    setSelectedRole(updatedRole);
    setRoles((prevRoles) => {
      const existingRoleIndex = prevRoles.findIndex(
        (r) => r.id === updatedRole.id,
      );
      if (existingRoleIndex >= 0) {
        // 如果角色已存在，更新它
        const updatedRoles = [...prevRoles];
        updatedRoles[existingRoleIndex] = updatedRole;
        return updatedRoles;
      } else {
        // 如果角色不存在，添加它
        return [...prevRoles, updatedRole];
      }
    });
    setUnsavedChanges(true);
  };

  const toggleModulePermissions = (moduleId: string, checked: boolean) => {
    if (!selectedRole) return;
    if (selectedRole.isSystem) {
      showToast("系统预设角色权限不可修改", "error");
      return;
    }

    const module = permissionModules.find((m) => m.id === moduleId);
    if (!module) return;

    const modulePermissionIds = module.permissions.map((p) => p.id);
    const newPermissions = checked
      ? [...new Set([...selectedRole.permissions, ...modulePermissionIds])]
      : selectedRole.permissions.filter(
          (p) => !modulePermissionIds.includes(p),
        );

    const updatedRole = { ...selectedRole, permissions: newPermissions };
    setSelectedRole(updatedRole);
    setRoles((prevRoles) => {
      const existingRoleIndex = prevRoles.findIndex(
        (r) => r.id === updatedRole.id,
      );
      if (existingRoleIndex >= 0) {
        // 如果角色已存在，更新它
        const updatedRoles = [...prevRoles];
        updatedRoles[existingRoleIndex] = updatedRole;
        return updatedRoles;
      } else {
        // 如果角色不存在，添加它
        return [...prevRoles, updatedRole];
      }
    });
    setUnsavedChanges(true);
  };

  const handleSave = async () => {
    if (!selectedRole) return;
    try {
      const response = await fetch("/api/admin/roles", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: selectedRole.id,
          name: selectedRole.name,
          description: selectedRole.description,
          permissions: selectedRole.permissions,
          isActive: selectedRole.isActive,
        }),
      });

      if (response.ok) {
        setUnsavedChanges(false);
        showToast("角色权限已保存");
      } else {
        const errorData = await response.json();
        showToast(errorData.error || "保存角色权限失败", "error");
      }
    } catch (error) {
      console.error("保存角色权限失败:", error);
      showToast("保存角色权限失败", "error");
    }
  };

  // 打开编辑角色弹窗
  const handleEditRole = () => {
    if (!selectedRole) return;
    setIsEditing(true);
    setEditForm({
      name: selectedRole.name,
      description: selectedRole.description,
    });
    // 设置当前角色的图标
    const iconName =
      Object.entries(iconMap).find(
        ([_, component]) => component === selectedRole.icon,
      )?.[0] || "UserCog";
    setSelectedIcon(iconName);
  };

  // 保存角色编辑
  const confirmEditRole = async () => {
    if (!selectedRole) return;
    let errors = { name: "", description: "" };

    if (!editForm.name.trim()) {
      errors.name = "请输入角色名称";
    } else if (editForm.name.length < 2 || editForm.name.length > 20) {
      errors.name = "角色名称长度应在2-20个字符之间";
    } else if (
      roles.some((r) => r.name === editForm.name && r.id !== selectedRole.id)
    ) {
      errors.name = "角色名称已存在";
    }

    if (Object.values(errors).some((error) => error)) {
      setFormErrors(errors);
      return;
    }

    try {
      const response = await fetch("/api/admin/roles", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: selectedRole.id,
          name: editForm.name,
          description: editForm.description || selectedRole.description,
          permissions: selectedRole.permissions,
          isActive: selectedRole.isActive,
        }),
      });

      if (response.ok) {
        const updatedRole = await response.json();
        const roleWithDetails = {
          ...updatedRole,
          permissions: JSON.parse(updatedRole.permissions || "[]"),
          color: selectedRole.color,
          icon: iconMap[selectedIcon as keyof typeof iconMap],
          userCount: selectedRole.userCount,
          isSystem: selectedRole.isSystem,
        };

        setRoles(
          roles.map((r) => (r.id === updatedRole.id ? roleWithDetails : r)),
        );
        setSelectedRole(roleWithDetails);
        setIsEditing(false);
        showToast("角色信息已更新");
      } else {
        const errorData = await response.json();
        showToast(errorData.error || "更新角色信息失败", "error");
      }
    } catch (error) {
      console.error("更新角色信息失败:", error);
      showToast("更新角色信息失败", "error");
    }
  };

  // 权限批量操作
  const togglePermissionSelection = (permissionId: string) => {
    if (!selectedRole) return;
    if (selectedRole.isSystem) {
      showToast("系统预设角色权限不可修改", "error");
      return;
    }

    setSelectedPermissions((prev) =>
      prev.includes(permissionId)
        ? prev.filter((id) => id !== permissionId)
        : [...prev, permissionId],
    );
  };

  const selectAllPermissions = () => {
    if (!selectedRole) return;
    if (selectedRole.isSystem) {
      showToast("系统预设角色权限不可修改", "error");
      return;
    }

    const allPermissions = permissionModules.flatMap((m) =>
      m.permissions.map((p) => p.id),
    );
    setSelectedPermissions(
      selectedPermissions.length === allPermissions.length
        ? []
        : allPermissions,
    );
  };

  const batchGrantPermissions = () => {
    if (!selectedRole) return;
    if (selectedRole.isSystem) {
      showToast("系统预设角色权限不可修改", "error");
      return;
    }

    if (selectedPermissions.length === 0) {
      showToast("请选择要授予的权限", "error");
      return;
    }

    const newPermissions = [
      ...new Set([...selectedRole.permissions, ...selectedPermissions]),
    ];
    const updatedRole = { ...selectedRole, permissions: newPermissions };
    setSelectedRole(updatedRole);
    setRoles(roles.map((r) => (r.id === updatedRole.id ? updatedRole : r)));
    setSelectedPermissions([]);
    setUnsavedChanges(true);
    showToast(`已批量授予 ${selectedPermissions.length} 项权限`);
  };

  const batchRevokePermissions = () => {
    if (!selectedRole) return;
    if (selectedRole.isSystem) {
      showToast("系统预设角色权限不可修改", "error");
      return;
    }

    if (selectedPermissions.length === 0) {
      showToast("请选择要撤销的权限", "error");
      return;
    }

    const newPermissions = selectedRole.permissions.filter(
      (p) => !selectedPermissions.includes(p),
    );
    const updatedRole = { ...selectedRole, permissions: newPermissions };
    setSelectedRole(updatedRole);
    setRoles(roles.map((r) => (r.id === updatedRole.id ? updatedRole : r)));
    setSelectedPermissions([]);
    setUnsavedChanges(true);
    showToast(`已批量撤销 ${selectedPermissions.length} 项权限`);
  };

  const handleCreateRole = () => {
    setShowCreateModal(true);
    setEditForm({ name: "", description: "" });
    setSelectedIcon("UserCog");
  };

  const confirmCreateRole = async () => {
    let errors = { name: "", description: "" };

    if (!editForm.name.trim()) {
      errors.name = "请输入角色名称";
    } else if (editForm.name.length < 2 || editForm.name.length > 20) {
      errors.name = "角色名称长度应在2-20个字符之间";
    } else if (roles.some((r) => r.name === editForm.name)) {
      errors.name = "角色名称已存在";
    }

    if (Object.values(errors).some((error) => error)) {
      setFormErrors(errors);
      return;
    }

    try {
      const roleId = `role_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      const response = await fetch("/api/admin/roles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          roleId,
          name: editForm.name,
          description: editForm.description || "自定义角色",
          permissions: [],
          isActive: true,
        }),
      });

      if (response.ok) {
        const newRole = await response.json();
        const roleWithDetails = {
          ...newRole,
          permissions: JSON.parse(newRole.permissions || "[]"),
          color: "from-indigo-500 to-purple-600",
          icon: iconMap[selectedIcon as keyof typeof iconMap],
          userCount: 0,
          isSystem: false,
        };

        setRoles([...roles, roleWithDetails]);
        setSelectedRole(roleWithDetails);
        setShowCreateModal(false);
        showToast("角色创建成功");
      } else {
        const errorData = await response.json();
        showToast(errorData.error || "创建角色失败", "error");
      }
    } catch (error) {
      console.error("创建角色失败:", error);
      showToast("创建角色失败", "error");
    }
  };

  const handleDuplicateRole = async (role: Role) => {
    try {
      const roleId = `role_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      const response = await fetch("/api/admin/roles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          roleId,
          name: `${role.name} (副本)`,
          description: role.description,
          permissions: role.permissions,
          isActive: role.isActive,
        }),
      });

      if (response.ok) {
        const newRole = await response.json();
        const roleWithDetails = {
          ...newRole,
          permissions: JSON.parse(newRole.permissions || "[]"),
          color: "from-indigo-500 to-purple-600",
          icon: UserCog,
          userCount: 0,
          isSystem: false,
        };

        setRoles([...roles, roleWithDetails]);
        setSelectedRole(roleWithDetails);
        showToast("角色复制成功");
      } else {
        const errorData = await response.json();
        showToast(errorData.error || "复制角色失败", "error");
      }
    } catch (error) {
      console.error("复制角色失败:", error);
      showToast("复制角色失败", "error");
    }
  };

  const handleDeleteRole = (id: number) => {
    // 找到角色，优先找非系统角色
    const role =
      roles.find((r) => r.id === id && !r.isSystem) ||
      roles.find((r) => r.id === id);
    if (!role) {
      showToast("角色不存在", "error");
      return;
    }
    if (role.isSystem) {
      showToast("系统预设角色不可删除", "error");
      return;
    }
    if (role.userCount && role.userCount > 0) {
      showToast("该角色下还有用户，无法删除", "error");
      return;
    }

    // 二次确认删除
    setConfirmDialogData({
      title: "确认删除",
      message: `确定要删除角色 "${role?.name}" 吗？此操作不可撤销。`,
      onConfirm: async () => {
        try {
          const response = await fetch(`/api/admin/roles?id=${id}`, {
            method: "DELETE",
          });

          if (response.ok) {
            // 只删除非系统角色，保留系统预设角色
            const updatedRoles = roles.filter((r) => r.id !== id || r.isSystem);
            setRoles(updatedRoles);
            if (selectedRole && selectedRole.id === id) {
              setSelectedRole(updatedRoles[0]);
            }
            showToast("角色已删除");
          } else {
            const errorData = await response.json();
            showToast(errorData.error || "删除角色失败", "error");
          }
        } catch (error) {
          console.error("删除角色失败:", error);
          showToast("删除角色失败", "error");
        }
      },
      onCancel: () => {},
    });
    setShowConfirmDialog(true);
  };

  const filteredRoles = roles
    .filter(
      (r) =>
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.description.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    .sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "userCount":
          comparison = (a.userCount || 0) - (b.userCount || 0);
          break;
        case "permissions":
          comparison = a.permissions.length - b.permissions.length;
          break;
        case "createdAt":
          comparison =
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        default:
          comparison = 0;
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

  const getPermissionStatus = (moduleId: string) => {
    const module = permissionModules.find((m) => m.id === moduleId);
    if (!module) return "none";
    if (!selectedRole) return "none";

    const modulePermissionIds = module.permissions.map((p) => p.id);
    const hasPermissions = modulePermissionIds.filter((id) =>
      selectedRole.permissions.includes(id),
    );

    if (hasPermissions.length === 0) return "none";
    if (hasPermissions.length === modulePermissionIds.length) return "all";
    return "partial";
  };

  // 格式化时间为中文格式（本地时间）
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden">
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #555;
        }
      `}</style>
      {/* Toast */}
      {toast.show && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className={`fixed right-4 top-4 z-50 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-sm ${
            toast.type === "success"
              ? "border border-emerald-200 bg-emerald-100 text-emerald-800"
              : "border border-amber-200 bg-amber-100 text-amber-800"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={16} className="text-emerald-600" />
          ) : (
            <AlertTriangle size={16} className="text-amber-600" />
          )}
          {toast.msg}
        </motion.div>
      )}
      {/* 主容器 */}
      <div className="flex flex-1 overflow-hidden">
        {/* 左侧角色列表 - 小屏幕时可折叠 */}
        <div className="custom-scrollbar w-[300px] shrink-0 overflow-y-auto border-r border-slate-200 bg-white shadow-sm">
          {/* 头部 */}
          <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-violet-50 p-4">
            <div className="flex w-full flex-col gap-3">
              {/* 第一行：角色管理标题 */}
              <div className="flex w-full items-center gap-2 whitespace-nowrap">
                <h2 className="flex items-center gap-2 whitespace-nowrap text-sm font-bold text-slate-800">
                  <Shield size={16} className="text-indigo-600" />
                  角色管理
                </h2>
              </div>
              {/* 第二行：排序和新建按钮 */}
              <div className="flex w-full items-center">
                <div className="flex items-center whitespace-nowrap rounded-lg border border-slate-200 bg-white p-1">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="h-8 whitespace-nowrap rounded-lg border-none bg-transparent px-2 text-xs font-medium text-slate-600 outline-none"
                  >
                    <option value="name">角色名称</option>
                    <option value="userCount">用户数量</option>
                    <option value="permissions">权限数量</option>
                    <option value="createdAt">创建时间</option>
                  </select>
                  <button
                    onClick={() =>
                      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                    }
                    className="flex h-8 items-center justify-center whitespace-nowrap rounded-lg px-2 text-xs text-slate-600 hover:bg-slate-50"
                  >
                    {sortOrder === "asc" ? (
                      <SortAsc size={14} />
                    ) : (
                      <SortDesc size={14} />
                    )}
                  </button>
                </div>
                <button
                  onClick={handleCreateRole}
                  className="ml-auto flex items-center gap-1 whitespace-nowrap rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-2.5 py-1.5 text-xs font-medium text-white shadow-sm transition-all hover:from-indigo-700 hover:to-violet-700"
                >
                  <Plus size={12} /> 新建
                </button>
              </div>
              {/* 第三行：搜索框 */}
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={14}
                />
                <input
                  type="text"
                  placeholder="搜索角色..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 pl-9 pr-3 text-sm outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* 角色列表 */}
          <div className="p-2">
            {filteredRoles.map((role) => {
              const Icon = role.icon || getRoleIcon(role.roleId);
              return (
                <motion.div
                  key={`${role.roleId}_${role.id}`}
                  onClick={() => {
                    setSelectedRole(role);
                    setUnsavedChanges(false);
                    showRoleChangeNotification(role.name, role.description);
                  }}
                  className={`group relative mb-2 cursor-pointer rounded-xl border p-3 transition-all ${
                    selectedRole && selectedRole.roleId === role.roleId
                      ? "border-indigo-300 bg-indigo-50/50 ring-1 ring-indigo-200"
                      : "border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50"
                  }`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${role.color} text-white shadow-sm`}
                      >
                        <Icon size={18} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="mb-0.5 flex items-center gap-1.5">
                          <span className="truncate text-sm font-bold text-slate-800">
                            {role.name}
                          </span>
                          {role.isSystem && (
                            <span className="shrink-0 rounded bg-indigo-100 px-1 py-0.5 text-[9px] font-bold text-indigo-600">
                              系统
                            </span>
                          )}
                          <span
                            className={`shrink-0 rounded px-1 py-0.5 text-[9px] font-bold ${
                              role.isActive
                                ? "bg-emerald-100 text-emerald-600"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {role.isActive ? "启用" : "禁用"}
                          </span>
                        </div>
                        <p className="mb-1 line-clamp-1 text-[10px] text-slate-500">
                          {role.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Users size={10} />{" "}
                          {loading ? "加载中..." : role.userCount}人
                        </span>
                        <span className="flex items-center gap-1">
                          <Lock size={10} /> {role.permissions.length}项权限
                        </span>
                      </div>
                      <div className="shrink-0">
                        <label className="relative inline-flex cursor-pointer items-center">
                          <input
                            type="checkbox"
                            checked={role.isActive}
                            onChange={async (e) => {
                              e.stopPropagation();
                              if (role.isSystem) {
                                showToast("系统预设角色状态不可修改", "error");
                                return;
                              }
                              try {
                                const response = await fetch(
                                  "/api/admin/roles",
                                  {
                                    method: "PUT",
                                    headers: {
                                      "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({
                                      id: role.id as number,
                                      name: role.name,
                                      description: role.description,
                                      permissions: role.permissions,
                                      isActive: e.target.checked,
                                    }),
                                  },
                                );

                                if (response.ok) {
                                  const updatedRole = await response.json();
                                  const roleWithDetails = {
                                    ...updatedRole,
                                    permissions: JSON.parse(
                                      updatedRole.permissions || "[]",
                                    ),
                                    color: role.color,
                                    icon: role.icon,
                                    userCount: role.userCount,
                                    isSystem: role.isSystem,
                                  };
                                  setRoles(
                                    roles.map((r) =>
                                      r.id === updatedRole.id
                                        ? roleWithDetails
                                        : r,
                                    ),
                                  );
                                  if (
                                    selectedRole &&
                                    selectedRole.id === updatedRole.id
                                  ) {
                                    setSelectedRole(roleWithDetails);
                                  }
                                  showToast(
                                    `角色已${e.target.checked ? "启用" : "禁用"}`,
                                  );
                                } else {
                                  const errorData = await response.json();
                                  showToast(
                                    errorData.error || "更新角色状态失败",
                                    "error",
                                  );
                                }
                              } catch (error) {
                                console.error("更新角色状态失败:", error);
                                showToast("更新角色状态失败", "error");
                              }
                            }}
                            disabled={role.isSystem}
                            className="peer sr-only"
                          />
                          <div
                            className={`h-6 w-11 rounded-full transition-colors ${role.isActive ? "bg-indigo-600" : "bg-slate-200"} peer-disabled:cursor-not-allowed peer-disabled:opacity-50`}
                          >
                            <div
                              className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${role.isActive ? "translate-x-5" : "translate-x-0"}`}
                            />
                          </div>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* 操作菜单 */}
                  <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDuplicateRole(role);
                      }}
                      className="rounded p-1 text-slate-400 hover:bg-white hover:text-indigo-600"
                      title="复制角色"
                    >
                      <Copy size={12} />
                    </button>
                    {!role.isSystem && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteRole(role.id as number);
                        }}
                        className="rounded p-1 text-slate-400 hover:bg-white hover:text-red-600"
                        title="删除角色"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* 右侧内容区域 - 在小屏幕上占据全部宽度 */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* 角色切换通知 */}
          {roleChangeNotification.show && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="relative z-50 mx-4 mt-4 flex items-center gap-3 rounded-xl border border-indigo-200 bg-gradient-to-r from-indigo-50 to-violet-50 px-4 py-3 shadow-lg sm:mx-6"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600">
                <Info size={16} className="text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-indigo-900">
                  {roleChangeNotification.message}
                </p>
              </div>
              <button
                onClick={() => setRoleChangeNotification({ show: false, message: "" })}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-200 text-indigo-700 hover:bg-indigo-300"
              >
                <X size={12} />
              </button>
            </motion.div>
          )}

          {/* 中间权限矩阵 */}
          <div className="flex flex-1 flex-col overflow-hidden bg-[#F8FAFC]">
            {/* 头部 */}
            <div className="flex shrink-0 flex-col gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-start sm:justify-between sm:px-6">
              <div className="flex flex-col gap-2">
                {selectedRole ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${selectedRole.color} text-white`}
                    >
                      {React.createElement(
                        selectedRole.icon || getRoleIcon(selectedRole.roleId),
                        { size: 20 },
                      )}
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <h1 className="truncate text-lg font-bold text-slate-800">
                        {selectedRole.name}
                      </h1>
                      <p className="truncate text-xs text-slate-500">
                        {selectedRole.description}
                      </p>
                    </div>
                    {selectedRole.isSystem && (
                      <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-[10px] font-bold text-indigo-600">
                        系统预设角色
                      </span>
                    )}
                    {unsavedChanges && (
                      <span className="flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-600">
                        <AlertTriangle size={10} /> 有未保存的更改
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-200 text-slate-500">
                      <Users size={20} />
                    </div>
                    <div>
                      <h1 className="text-lg font-bold text-slate-800">
                        选择角色
                      </h1>
                      <p className="text-xs text-slate-500">
                        请从左侧列表中选择一个角色
                      </p>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {selectedRole && (
                  <>
                    <button
                      onClick={handleEditRole}
                      disabled={selectedRole.isSystem}
                      className={`flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium ${selectedRole.isSystem ? "cursor-not-allowed text-slate-400" : "text-slate-600 hover:bg-slate-50"}`}
                    >
                      <Edit3 size={14} /> 编辑信息
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={!unsavedChanges}
                      className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                        unsavedChanges
                          ? "bg-indigo-600 text-white hover:bg-indigo-700"
                          : "cursor-not-allowed bg-slate-200 text-slate-400"
                      }`}
                    >
                      <Save size={14} /> 保存权限
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* 权限矩阵 */}
            <div className="custom-scrollbar flex-1 overflow-y-auto p-4 sm:p-6">
              <div className="mb-4 flex flex-col gap-3">
                <h3 className="text-sm font-bold text-slate-700">
                  权限配置矩阵
                </h3>

                {/* 批量操作和搜索 */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  {selectedRole && !selectedRole.isSystem && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={selectAllPermissions}
                        className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        {selectedPermissions.length > 0 ? "取消全选" : "全选"}
                      </button>
                      {selectedPermissions.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1">
                          <button
                            onClick={batchGrantPermissions}
                            className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                          >
                            批量授予
                          </button>
                          <button
                            onClick={batchRevokePermissions}
                            className="flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
                          >
                            批量撤销
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="relative w-full sm:w-64">
                    <Search
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      size={14}
                    />
                    <input
                      type="text"
                      placeholder="搜索权限..."
                      value={permissionSearchQuery}
                      onChange={(e) => setPermissionSearchQuery(e.target.value)}
                      className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* 状态指示 */}
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <div className="h-4 w-4 rounded border-2 border-indigo-500 bg-indigo-500" />
                    已授权
                  </span>
                  <span className="flex items-center gap-1.5">
                    <div className="h-4 w-4 rounded border-2 border-slate-300" />
                    未授权
                  </span>
                  <span className="flex items-center gap-1.5">
                    <div className="h-4 w-4 rounded border-2 border-indigo-500 bg-indigo-100" />
                    部分授权
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {permissionModules.map((module) => {
                  const ModuleIcon = module.icon;
                  const isExpanded = expandedModules.includes(module.id);
                  const status = getPermissionStatus(module.id);

                  return (
                    <motion.div
                      key={module.id}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {/* 模块头部 */}
                      <div
                        onClick={() => toggleModule(module.id)}
                        className="flex cursor-pointer items-center justify-between bg-gradient-to-r from-slate-50 to-indigo-50/30 px-4 py-3 transition-all hover:bg-gradient-to-r hover:from-slate-50 hover:to-indigo-50/50"
                      >
                        <div className="flex flex-1 items-center gap-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleModule(module.id);
                            }}
                            className="text-slate-400 transition-colors hover:text-indigo-600"
                          >
                            {isExpanded ? (
                              <ChevronDown size={16} />
                            ) : (
                              <ChevronRight size={16} />
                            )}
                          </button>
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 shadow-sm">
                            <ModuleIcon size={16} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="truncate text-sm font-bold text-slate-800">
                              {module.name}
                            </span>
                            <span className="ml-2 text-xs text-slate-400">
                              {module.permissions.length} 项权限
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          {/* 模块全选 */}
                          {selectedRole && !selectedRole.isSystem && (
                            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600 transition-colors hover:text-indigo-600">
                              <input
                                type="checkbox"
                                checked={status === "all"}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  toggleModulePermissions(
                                    module.id,
                                    e.target.checked,
                                  );
                                }}
                                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                              />
                              全选
                            </label>
                          )}

                          {/* 权限状态指示 */}
                          <div
                            className={`flex h-6 w-6 items-center justify-center rounded-full ${
                              status === "all"
                                ? "bg-emerald-100 text-emerald-600 shadow-sm"
                                : status === "partial"
                                  ? "bg-amber-100 text-amber-600 shadow-sm"
                                  : "bg-slate-100 text-slate-400"
                            }`}
                          >
                            {status === "all" ? (
                              <Check size={14} />
                            ) : status === "partial" ? (
                              <span className="text-xs font-bold">
                                {selectedRole
                                  ? module.permissions.filter((p) =>
                                      selectedRole.permissions.includes(p.id),
                                    ).length
                                  : 0}
                              </span>
                            ) : (
                              <X size={14} />
                            )}
                          </div>
                        </div>
                      </div>

                      {/* 权限列表 */}
                      {isExpanded && (
                        <div className="divide-y divide-slate-50">
                          {module.permissions
                            .filter((permission) => {
                              if (!permissionSearchQuery) return true;
                              const searchTerm =
                                permissionSearchQuery.toLowerCase();
                              return (
                                permission.name
                                  .toLowerCase()
                                  .includes(searchTerm) ||
                                permission.desc
                                  .toLowerCase()
                                  .includes(searchTerm) ||
                                permission.id.toLowerCase().includes(searchTerm)
                              );
                            })
                            .map((permission) => {
                              const isGranted = selectedRole
                                ? selectedRole.permissions.includes(
                                    permission.id,
                                  )
                                : false;

                              return (
                                <div
                                  key={permission.id}
                                  className={`flex flex-col justify-between gap-3 px-4 py-3 transition-colors sm:flex-row sm:items-center ${
                                    isGranted
                                      ? "bg-indigo-50/30"
                                      : "hover:bg-slate-50"
                                  }`}
                                >
                                  <div className="flex min-w-0 flex-1 items-center gap-3">
                                    {selectedRole && !selectedRole.isSystem && (
                                      <input
                                        type="checkbox"
                                        checked={selectedPermissions.includes(
                                          permission.id,
                                        )}
                                        onChange={() =>
                                          togglePermissionSelection(
                                            permission.id,
                                          )
                                        }
                                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                      />
                                    )}
                                    <div
                                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                                        isGranted
                                          ? "bg-indigo-100 text-indigo-600"
                                          : "bg-slate-100 text-slate-400"
                                      }`}
                                    >
                                      {isGranted ? (
                                        <Unlock size={14} />
                                      ) : (
                                        <Lock size={14} />
                                      )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <div className="truncate text-sm font-medium text-slate-800">
                                        {permission.name}
                                      </div>
                                      <div className="truncate text-xs text-slate-400">
                                        {permission.desc}
                                      </div>
                                    </div>
                                  </div>

                                  <label className="relative inline-flex cursor-pointer items-center">
                                    <input
                                      type="checkbox"
                                      checked={isGranted}
                                      onChange={() =>
                                        togglePermission(permission.id)
                                      }
                                      disabled={
                                        selectedRole
                                          ? selectedRole.isSystem
                                          : true
                                      }
                                      className="peer sr-only"
                                    />
                                    <div
                                      className={`h-6 w-11 rounded-full transition-colors ${
                                        isGranted
                                          ? "bg-indigo-600"
                                          : "bg-slate-200"
                                      } peer-disabled:cursor-not-allowed peer-disabled:opacity-50`}
                                    >
                                      <div
                                        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                                          isGranted
                                            ? "translate-x-5"
                                            : "translate-x-0"
                                        }`}
                                      />
                                    </div>
                                  </label>
                                </div>
                              );
                            })}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 右侧角色统计 - 在小屏幕上显示为底部区域 */}
          <div className="w-full border-t border-slate-200 bg-white shadow-sm md:hidden">
            <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-violet-50 p-4">
              <h3 className="text-sm font-bold text-slate-800">角色概览</h3>
            </div>
            <div className="max-h-64 space-y-4 overflow-y-auto p-4">
              <div className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 p-4 text-white shadow-md">
                <div className="mb-1 text-xs opacity-90">总角色数</div>
                <div className="text-2xl font-bold">{roles.length}</div>
                <div className="mt-2 text-xs opacity-75">
                  系统预设 {roles.filter((r) => r.isSystem).length} 个
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-center shadow-sm">
                  <div className="text-lg font-bold text-emerald-600">
                    {roles.filter((r) => r.isActive).length}
                  </div>
                  <div className="text-[10px] text-slate-500">启用中</div>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-center shadow-sm">
                  <div className="text-lg font-bold text-slate-600">
                    {loading || userCount === null ? "加载中..." : userCount}
                  </div>
                  <div className="text-[10px] text-slate-500">总用户数</div>
                </div>
              </div>
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-700">
                  当前角色详情
                </h4>
                {selectedRole && (
                  <div className="space-y-2 rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">用户数量</span>
                      <span className="font-medium text-slate-800">
                        {loading ? "加载中..." : selectedRole.userCount} 人
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">权限数量</span>
                      <span className="font-medium text-slate-800">
                        {selectedRole.permissions.length} 项
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">角色状态</span>
                      <span
                        className={`font-medium ${selectedRole.isActive ? "text-emerald-600" : "text-slate-500"}`}
                      >
                        {selectedRole.isActive ? "启用" : "禁用"}
                      </span>
                    </div>
                    {selectedRole.description && (
                      <div className="mt-3 rounded-lg bg-slate-50 p-2.5">
                        <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                          <Info size={12} className="text-indigo-600" />
                          角色权限说明
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {selectedRole.description}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 右侧角色统计 - 在中等及以上屏幕上显示 */}
        <div className="custom-scrollbar hidden w-[300px] shrink-0 overflow-y-auto border-l border-slate-200 bg-white shadow-sm md:block">
          <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-violet-50 p-4">
            <h3 className="text-sm font-bold text-slate-800">角色概览</h3>
          </div>

          {/* 统计卡片 */}
          <div className="space-y-4 p-4">
            <div className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 p-4 text-white shadow-md">
              <div className="mb-1 text-xs opacity-90">总角色数</div>
              <div className="text-2xl font-bold">{roles.length}</div>
              <div className="mt-2 text-xs opacity-75">
                系统预设 {roles.filter((r) => r.isSystem).length} 个
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <motion.div
                className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-center shadow-sm"
                whileHover={{
                  y: -2,
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                }}
              >
                <div className="text-lg font-bold text-emerald-600">
                  {roles.filter((r) => r.isActive).length}
                </div>
                <div className="text-[10px] text-slate-500">启用中</div>
              </motion.div>
              <motion.div
                className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-center shadow-sm"
                whileHover={{
                  y: -2,
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                }}
              >
                <div className="text-lg font-bold text-slate-600">
                  {loading || userCount === null ? "加载中..." : userCount}
                </div>
                <div className="text-[10px] text-slate-500">总用户数</div>
              </motion.div>
            </div>

            {/* 当前角色详情 */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-700">当前角色详情</h4>
              {selectedRole && (
                <motion.div
                  className="space-y-3 rounded-xl border border-slate-100 bg-white p-3 shadow-sm"
                  whileHover={{
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                  }}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">创建时间</span>
                    <span className="font-medium text-slate-800">
                      {formatDate(selectedRole.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">用户数量</span>
                    <span className="font-medium text-slate-800">
                      {loading ? "加载中..." : selectedRole.userCount} 人
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">权限数量</span>
                    <span className="font-medium text-slate-800">
                      {selectedRole.permissions.length} 项
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">角色类型</span>
                    <span
                      className={`font-medium ${selectedRole.isSystem ? "text-indigo-600" : "text-slate-800"}`}
                    >
                      {selectedRole.isSystem ? "系统预设" : "自定义"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">角色状态</span>
                    <span
                      className={`font-medium ${
                        selectedRole.isActive
                          ? "text-emerald-600"
                          : "text-slate-500"
                      }`}
                    >
                      {selectedRole.isActive ? "启用" : "禁用"}
                    </span>
                  </div>
                  {selectedRole.description && (
                    <div className="mt-3 rounded-lg bg-slate-50 p-2.5">
                      <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                        <Info size={12} className="text-indigo-600" />
                        角色权限说明
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {selectedRole.description}
                      </p>
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            {/* 权限分布 */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-700">权限分布</h4>
              {selectedRole && (
                <div className="space-y-2">
                  {permissionModules.map((module) => {
                    const grantedCount = module.permissions.filter((p) =>
                      selectedRole.permissions.includes(p.id),
                    ).length;
                    const percentage =
                      (grantedCount / module.permissions.length) * 100;
                    const ModuleIcon = module.icon;

                    return (
                      <motion.div
                        key={module.id}
                        className="rounded-lg border border-slate-100 bg-white p-2.5 shadow-sm"
                        whileHover={{
                          y: -1,
                          boxShadow: "0 2px 4px -1px rgba(0, 0, 0, 0.1)",
                        }}
                      >
                        <div className="mb-1.5 flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <ModuleIcon size={12} className="text-indigo-500" />
                            <span className="text-xs font-medium text-slate-700">
                              {module.name}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400">
                            {grantedCount}/{module.permissions.length}
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <motion.div
                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all"
                            style={{ width: `${percentage}%` }}
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 0.5 }}
                          />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* 主容器结束 */}
      {/* 创建角色弹窗 */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="shrink-0 p-6">
              <h3 className="text-lg font-bold text-slate-800">创建新角色</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    角色名称 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => {
                      setEditForm({ ...editForm, name: e.target.value });
                      setFormErrors({ ...formErrors, name: "" });
                    }}
                    placeholder="请输入角色名称"
                    className={`w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none ${
                      formErrors.name
                        ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                        : "focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    }`}
                  />
                  {formErrors.name && (
                    <p className="mt-1 text-xs text-red-500">
                      {formErrors.name}
                    </p>
                  )}
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    角色图标
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {availableIcons.map((icon) => {
                      const IconComponent =
                        iconMap[icon.name as keyof typeof iconMap];
                      return (
                        <button
                          key={icon.name}
                          onClick={() => setSelectedIcon(icon.name)}
                          className={`flex flex-col items-center justify-center rounded-lg p-2 text-sm transition-all ${
                            selectedIcon === icon.name
                              ? "border border-indigo-300 bg-indigo-100 text-indigo-600"
                              : "border border-slate-200 bg-slate-50 hover:bg-slate-100"
                          }`}
                        >
                          <IconComponent
                            size={20}
                            className={
                              selectedIcon === icon.name
                                ? "text-indigo-600"
                                : "text-slate-600"
                            }
                          />
                          <span className="mt-1 text-xs">{icon.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    角色描述
                  </label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) => {
                      setEditForm({ ...editForm, description: e.target.value });
                      setFormErrors({ ...formErrors, description: "" });
                    }}
                    placeholder="描述该角色的职责和权限范围"
                    rows={3}
                    className={`w-full resize-none rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none ${
                      formErrors.description
                        ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                        : "focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    }`}
                  />
                  {formErrors.description && (
                    <p className="mt-1 text-xs text-red-500">
                      {formErrors.description}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="shrink-0 border-t border-slate-200 bg-white p-6">
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  onClick={confirmCreateRole}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  创建角色
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* 编辑角色弹窗 */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-bold text-slate-800">
              编辑角色信息
            </h3>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  角色名称 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => {
                    setEditForm({ ...editForm, name: e.target.value });
                    setFormErrors({ ...formErrors, name: "" });
                  }}
                  placeholder="请输入角色名称"
                  className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-100 ${
                    formErrors.name
                      ? "border-red-300 focus:border-red-500"
                      : "border-slate-200 focus:border-indigo-300"
                  }`}
                />
                {formErrors.name && (
                  <p className="mt-1 text-xs text-red-500">{formErrors.name}</p>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  角色图标
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {availableIcons.map((icon) => {
                    const IconComponent =
                      iconMap[icon.name as keyof typeof iconMap];
                    return (
                      <button
                        key={icon.name}
                        onClick={() => setSelectedIcon(icon.name)}
                        className={`flex flex-col items-center justify-center rounded-lg p-2 text-sm transition-all ${
                          selectedIcon === icon.name
                            ? "border border-indigo-300 bg-indigo-100 text-indigo-600"
                            : "border border-slate-200 bg-slate-50 hover:bg-slate-100"
                        }`}
                      >
                        <IconComponent
                          size={20}
                          className={
                            selectedIcon === icon.name
                              ? "text-indigo-600"
                              : "text-slate-600"
                          }
                        />
                        <span className="mt-1 text-xs">{icon.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  角色描述
                </label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => {
                    setEditForm({ ...editForm, description: e.target.value });
                    setFormErrors({ ...formErrors, description: "" });
                  }}
                  placeholder="描述该角色的职责和权限范围"
                  rows={3}
                  className={`w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-100 ${
                    formErrors.description
                      ? "border-red-300 focus:border-red-500"
                      : "border-slate-200 focus:border-indigo-300"
                  }`}
                />
                {formErrors.description && (
                  <p className="mt-1 text-xs text-red-500">
                    {formErrors.description}
                  </p>
                )}
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setIsEditing(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={confirmEditRole}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                保存更改
              </button>
            </div>
          </div>
        </div>
      )}
      {/* 确认对话框 */}
      {showConfirmDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-bold text-slate-800">
              {confirmDialogData.title}
            </h3>
            <p className="mb-6 text-sm text-slate-600">
              {confirmDialogData.message}
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  confirmDialogData.onCancel();
                  setShowConfirmDialog(false);
                }}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={() => {
                  confirmDialogData.onConfirm();
                  setShowConfirmDialog(false);
                }}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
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
