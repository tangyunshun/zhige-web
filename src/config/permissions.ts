// 权限配置
export const PERMISSIONS = {
  ADMIN: {
    DASHBOARD: "admin:dashboard",
    ACCESS: "admin:access",
    SETTINGS: "admin:settings",
    ROLE: "admin:role",
    ANALYTICS: "admin:analytics",
    PERMISSIONS: "admin:permissions",
    USERS: "admin:users",
    CONTENT: "admin:content",
    FINANCE: "admin:finance",
    OPERATION: "admin:operation",
    RISK: "admin:risk",
    VIP: "admin:vip",
    CREATOR: "admin:creator",
    RESOURCE: "admin:resource",
  },
  USER: {
    LIST: "user:list",
    VIEW: "user:view",
    EDIT: "user:edit",
    DELETE: "user:delete",
    BAN: "user:ban",
  },
  CREATOR: {
    LIST: "creator:list",
    VIEW: "creator:view",
    AUDIT: "creator:audit",
    APPROVE: "creator:approve",
    REJECT: "creator:reject",
    MANAGE: "creator:manage",
  },
  RESOURCE: {
    LIST: "resource:list",
    VIEW: "resource:view",
    EDIT: "resource:edit",
    DELETE: "resource:delete",
    PUBLISH: "resource:publish",
    UNPUBLISH: "resource:unpublish",
    MANAGE: "resource:manage",
    CREATE: "resource:create",
  },
  CONTENT: {
    LIST: "content:list",
    REVIEW: "content:review",
    POST: "content:post",
    REPORT: "content:report",
    DELETE: "content:delete",
    VIEW: "content:view",
    FEATURED: "content:featured",
    EDIT: "content:edit",
    PUBLISH: "content:publish",
    UNPUBLISH: "content:unpublish",
  },
  FINANCE: {
    OVERVIEW: "finance:overview",
    ORDERS: "finance:orders",
    WITHDRAW: "finance:withdraw",
    BOUNTY: "finance:bounty",
    PAYMENTS: "finance:payments",
    RECONCILIATION: "finance:reconciliation",
    AUDIT: "finance:audit",
    REVOKE: "finance:revoke",
  },
  OPERATION: {
    BANNER: "operation:banner",
    OVERVIEW: "operation:overview",
    NOTICE: "operation:notice",
    ACTIVITY: "operation:activity",
    COUPON: "operation:coupon",
    MANAGE: "operation:manage",
    STATS: "operation:stats",
  },
  RISK: {
    VIEW: "risk:view",
    EDIT: "risk:edit",
    WHITELIST: "risk:whitelist",
  },
  VIP: {
    LIST: "vip:list",
    VIEW: "vip:view",
    ORDERS: "vip:orders",
    PRIVILEGES: "vip:privileges",
    MANAGE: "vip:manage",
    CONFIG: "vip:config",
  },
  ROLE: {
    LIST: "role:list",
    VIEW: "role:view",
    EDIT: "role:edit",
    DELETE: "role:delete",
    ASSIGN: "role:assign",
  },
  PERMISSION: {
    LIST: "permission:list",
    REQUEST_MANAGE: "permission:request_manage",
    VIEW: "permission:view",
    EDIT: "permission:edit",
    DELETE: "permission:delete",
  },
  BOUNTY: {
    LIST: "bounty:list",
    VIEW: "bounty:view",
    EDIT: "bounty:edit",
    DELETE: "bounty:delete",
    REVIEW: "bounty:review",
    CREATE: "bounty:create",
  },
  REPORT: {
    LIST: "report:list",
    VIEW: "report:view",
    HANDLE: "report:handle",
  },
  POST: {
    LIST: "post:list",
    VIEW: "post:view",
    REVIEW: "post:review",
    DELETE: "post:delete",
    CREATE: "post:create",
    EDIT: "post:edit",
    PUBLISH: "post:publish",
    UNPUBLISH: "post:unpublish",
  },
};

export type PermissionKey = keyof typeof PERMISSIONS;
export type PermissionValue =
  (typeof PERMISSIONS)[PermissionKey][keyof (typeof PERMISSIONS)[PermissionKey]];

/**
 * 用户角色类型
 */
export type UserRole = "super_admin" | "admin" | "creator" | "user" | "vip";

/**
 * 角色层级
 */
export const ROLE_HIERARCHY: Record<UserRole, number> = {
  super_admin: 5,
  admin: 4,
  creator: 3,
  vip: 2,
  user: 1,
};

/**
 * 获取角色标签
 */
export function getRoleLabel(role: UserRole): string {
  const labels: Record<UserRole, string> = {
    super_admin: "超级管理员",
    admin: "管理员",
    creator: "创作者",
    user: "用户",
    vip: "VIP 会员",
  };
  return labels[role];
}

/**
 * 获取角色图标
 */
export function getRoleIcon(role: UserRole): string {
  const icons: Record<UserRole, string> = {
    super_admin: "Crown",
    admin: "Shield",
    creator: "PenTool",
    user: "User",
    vip: "Award",
  };
  return icons[role];
}

/**
 * 用户下拉菜单配置
 */
export const USER_DROPDOWN_MENU = [
  {
    label: "管理员后台",
    href: "/admin",
    icon: "Cog",
    roles: ["admin", "super_admin"],
    badge: "管理员",
  },
  {
    label: "用户工作台",
    href: "/profile/overview",
    icon: "LayoutDashboard",
    roles: ["user", "creator", "admin", "super_admin"],
  },
  {
    label: "个人中心",
    href: "/profile",
    icon: "User",
    roles: ["user", "creator", "admin", "super_admin"],
  },
  {
    label: "安全中心",
    href: "/profile/security",
    icon: "Shield",
    roles: ["user", "creator", "admin", "super_admin"],
  },
  {
    label: "帮助中心",
    href: "/profile/settings/help",
    icon: "HelpCircle",
    roles: ["user", "creator", "admin", "super_admin"],
  },
  {
    label: "关于知阁",
    href: "/about",
    icon: "Info",
    roles: ["user", "creator", "admin", "super_admin"],
  },
];

/**
 * 根据角色过滤菜单项
 */
export function filterByRole<T extends { roles?: string[]; badge?: string }>(
  items: T[],
  role: string,
): T[] {
  return items.filter((item) => {
    if (!item.roles) return true;
    return item.roles.includes(role);
  });
}

/**
 * 获取祖先权限
 */
export function getAncestorPermissions(permission: string): string[] {
  return [];
}
