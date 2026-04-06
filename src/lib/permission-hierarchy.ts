// 权限层级工具
import { PERMISSIONS } from "@/config/permissions";

/**
 * 权限层级关系定义
 */
export const PERMISSION_HIERARCHY: Record<string, string[]> = {
  [PERMISSIONS.ADMIN.ACCESS]: [
    PERMISSIONS.ADMIN.DASHBOARD,
    PERMISSIONS.ADMIN.SETTINGS,
  ],
  [PERMISSIONS.USER.LIST]: [PERMISSIONS.USER.VIEW],
  [PERMISSIONS.USER.EDIT]: [PERMISSIONS.USER.VIEW],
  [PERMISSIONS.USER.DELETE]: [PERMISSIONS.USER.VIEW],
  [PERMISSIONS.USER.BAN]: [PERMISSIONS.USER.VIEW],
  [PERMISSIONS.VIP.LIST]: [PERMISSIONS.VIP.VIEW],
  [PERMISSIONS.VIP.ORDERS]: [PERMISSIONS.VIP.VIEW],
  [PERMISSIONS.VIP.PRIVILEGES]: [PERMISSIONS.VIP.VIEW],
};

/**
 * 权限继承关系
 */
export const PERMISSION_INHERITANCE: Record<string, string[]> =
  PERMISSION_HIERARCHY;

/**
 * 获取权限的所有子权限
 */
export function getChildPermissions(permission: string): string[] {
  return PERMISSION_HIERARCHY[permission] || [];
}

/**
 * 获取权限的所有父权限
 */
export function getParentPermissions(permission: string): string[] {
  const parents: string[] = [];

  for (const [parent, children] of Object.entries(PERMISSION_HIERARCHY)) {
    if (children.includes(permission)) {
      parents.push(parent);
    }
  }

  return parents;
}

/**
 * 检查权限是否包含另一个权限
 */
export function permissionIncludes(parent: string, child: string): boolean {
  const children = getChildPermissions(parent);
  return children.includes(child);
}

/**
 * 获取权限树
 */
export function getPermissionTree(): Record<string, any> {
  const tree: Record<string, any> = {};

  for (const [permission, children] of Object.entries(PERMISSION_HIERARCHY)) {
    if (!tree[permission]) {
      tree[permission] = {};
    }

    children.forEach((child) => {
      tree[permission][child] = tree[child] || {};
    });
  }

  return tree;
}

/**
 * 获取后代权限
 */
export function getDescendantPermissions(permission: string): string[] {
  const descendants: string[] = [];
  const children = getChildPermissions(permission);

  children.forEach((child) => {
    descendants.push(child);
    descendants.push(...getDescendantPermissions(child));
  });

  return descendants;
}

/**
 * 获取父权限
 */
export function getParentPermission(permission: string): string | null {
  const parents = getParentPermissions(permission);
  return parents.length > 0 ? parents[0] : null;
}

/**
 * 检查是否有权限（包含继承）
 */
export function hasPermissionWithInheritance(
  userPermissions: string[],
  targetPermission: string,
): boolean {
  if (userPermissions.includes(targetPermission)) {
    return true;
  }

  // 检查是否有父权限
  const parentPermissions = getParentPermissions(targetPermission);
  return parentPermissions.some((parent) => userPermissions.includes(parent));
}

/**
 * 获取权限显示信息
 */
export function getPermissionDisplayInfo(permission: string): {
  label: string;
  description: string;
} {
  const labels: Record<string, string> = {
    "admin:dashboard": "管理后台",
    "admin:access": "后台访问",
    "user:list": "用户列表",
    "user:view": "查看用户",
    "user:edit": "编辑用户",
    "user:delete": "删除用户",
    "user:ban": "封禁用户",
    "creator:list": "创作者列表",
    "creator:view": "查看创作者",
    "creator:audit": "审核创作者",
    "risk:view": "查看风控",
    "risk:edit": "编辑风控",
    "vip:list": "VIP 列表",
    "vip:view": "查看 VIP",
    "vip:orders": "VIP 订单",
  };

  return {
    label: labels[permission] || permission,
    description: `权限：${permission}`,
  };
}

/**
 * 检查是否是基础权限
 */
export function isBasicPermission(permission: string): boolean {
  const basicPermissions = ["user:view", "creator:view", "vip:view"];
  return basicPermissions.includes(permission);
}

/**
 * 获取祖先权限
 */
export function getAncestorPermissions(permission: string): string[] {
  const ancestors: string[] = [];
  let current = permission;

  while (true) {
    const parent = getParentPermission(current);
    if (!parent) {
      break;
    }
    ancestors.push(parent);
    current = parent;
  }

  return ancestors;
}

/**
 * 计算有效权限（包含继承和排除）
 */
export function calculateEffectivePermissions(permissions: string[]): string[] {
  const effective = new Set<string>();

  permissions.forEach((permission) => {
    effective.add(permission);

    // 添加所有子权限
    const children = getChildPermissions(permission);
    children.forEach((child) => effective.add(child));
  });

  return Array.from(effective);
}

/**
 * 检查权限是否包含另一个权限
 */
export function permissionContains(
  permission: string,
  targetPermission: string,
): boolean {
  if (permission === targetPermission) {
    return true;
  }

  const descendants = getDescendantPermissions(permission);
  return descendants.includes(targetPermission);
}
