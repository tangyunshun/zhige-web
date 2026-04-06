// 权限模块配置
import { LucideIcon } from "lucide-react";

interface PermissionItem {
  id: string;
  name: string;
  desc?: string;
  icon?: LucideIcon;
  isBasic?: boolean;
  isCreator?: boolean;
}

interface PermissionModule {
  id: string;
  name: string;
  desc?: string;
  icon?: LucideIcon;
  permissions: PermissionItem[];
}

export const PERMISSION_MODULES: Record<string, PermissionModule> = {
  ADMIN: {
    id: "admin",
    name: "管理员",
    permissions: [
      { id: "admin:dashboard", name: "仪表盘" },
      { id: "admin:access", name: "访问控制" },
      { id: "admin:settings", name: "设置" },
    ],
  },
  USER: {
    id: "user",
    name: "用户管理",
    permissions: [
      { id: "user:list", name: "用户列表" },
      { id: "user:view", name: "查看用户", isBasic: true },
      { id: "user:edit", name: "编辑用户" },
      { id: "user:delete", name: "删除用户" },
      { id: "user:ban", name: "封禁用户" },
    ],
  },
  CREATOR: {
    id: "creator",
    name: "创作者管理",
    permissions: [
      { id: "creator:list", name: "创作者列表" },
      { id: "creator:view", name: "查看创作者", isBasic: true },
      { id: "creator:audit", name: "审核创作者", isCreator: true },
    ],
  },
  RISK: {
    id: "risk",
    name: "风控管理",
    permissions: [
      { id: "risk:view", name: "查看风控", isBasic: true },
      { id: "risk:edit", name: "编辑风控" },
      { id: "risk:whitelist", name: "白名单" },
    ],
  },
  VIP: {
    id: "vip",
    name: "VIP 管理",
    permissions: [
      { id: "vip:list", name: "VIP 列表" },
      { id: "vip:view", name: "查看 VIP", isBasic: true },
      { id: "vip:orders", name: "VIP 订单" },
      { id: "vip:privileges", name: "VIP 特权" },
    ],
  },
};

export const permissionModules: PermissionModule[] =
  Object.values(PERMISSION_MODULES);

/**
 * 检查是否是创作者权限
 */
export function isCreatorPermission(permission: string): boolean {
  return permission.startsWith("creator:");
}

/**
 * 检查是否是管理员权限
 */
export function isAdminPermission(permission: string): boolean {
  return permission.startsWith("admin:");
}

/**
 * 检查是否是用户管理权限
 */
export function isUserPermission(permission: string): boolean {
  return permission.startsWith("user:");
}

/**
 * 检查是否是基础权限
 */
export function isBasicPermission(permission: string): boolean {
  const basicPermissions = ["user:view", "creator:view", "vip:view"];
  return basicPermissions.includes(permission);
}
