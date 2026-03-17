export type UserRole = "user" | "creator" | "admin" | "super_admin";

export interface MenuItem {
  label: string;
  icon?: string;
  href: string;
  roles: UserRole[];
  description?: string;
  badge?: string;
}

export interface NavItem {
  name: string;
  path: string;
  roles: UserRole[];
}

export const ROLE_LABELS: Record<UserRole, string> = {
  user: "普通用户",
  creator: "创作者",
  admin: "管理员",
  super_admin: "超级管理员",
};

export const ROLE_ICONS: Record<UserRole, string> = {
  user: "👤",
  creator: "🎨",
  admin: "🔧",
  super_admin: "✨",
};

export const NAV_ITEMS: NavItem[] = [
  {
    name: "首页",
    path: "/",
    roles: ["user", "creator", "admin", "super_admin"],
  },
  {
    name: "灵感文库",
    path: "/market",
    roles: ["user", "creator", "admin", "super_admin"],
  },
  {
    name: "悬赏大厅",
    path: "/bounty",
    roles: ["user", "creator", "admin", "super_admin"],
  },
  {
    name: "数据仪表",
    path: "/data-board",
    roles: ["user", "creator", "admin", "super_admin"],
  },
  {
    name: "互动社区",
    path: "/community",
    roles: ["user", "creator", "admin", "super_admin"],
  },
];

export const USER_DROPDOWN_MENU: MenuItem[] = [
  {
    label: "知阁工作台",
    href: "/profile/overview",
    roles: ["user", "creator", "admin", "super_admin"],
    description: "进入工作台，查看数据概览",
  },
  {
    label: "管理后台",
    href: "/admin",
    roles: ["admin", "super_admin"],
    description: "系统管理功能",
    badge: "管理员",
  },
  {
    label: "创作中心",
    href: "/profile/content",
    roles: ["creator", "admin", "super_admin"],
    description: "管理创作内容",
    badge: "创作者",
  },
  {
    label: "申请创作者",
    href: "/profile/settings/creator",
    roles: ["user"],
    description: "升级为创作者，享受更多权益",
    badge: "推荐",
  },
  {
    label: "个人主页",
    href: "/profile",
    roles: ["user", "creator", "admin", "super_admin"],
    description: "查看和编辑个人资料",
  },
  {
    label: "账号设置",
    href: "/profile/settings",
    roles: ["user", "creator", "admin", "super_admin"],
    description: "账号相关设置",
  },
];

export const DASHBOARD_SIDEBAR_MENU: MenuItem[] = [
  {
    label: "工作台",
    href: "/profile/overview",
    roles: ["user", "creator", "admin", "super_admin"],
    description: "查看数据概览",
  },
  {
    label: "我的收藏",
    href: "/profile/favorites",
    roles: ["user", "creator", "admin", "super_admin"],
    description: "收藏的资源列表",
  },
  {
    label: "我的乐高",
    href: "/profile/lego",
    roles: ["user", "creator", "admin", "super_admin"],
    description: "剪藏的知识片段",
  },
  {
    label: "我的悬赏",
    href: "/profile/bounty",
    roles: ["user", "creator", "admin", "super_admin"],
    description: "悬赏记录",
  },
  {
    label: "内容管理",
    href: "/profile/content",
    roles: ["creator", "admin", "super_admin"],
    description: "管理文章和资源",
  },
  {
    label: "任务中心",
    href: "/profile/tasks",
    roles: ["user", "creator", "admin", "super_admin"],
    description: "每日任务和奖励",
  },
  {
    label: "资产中心",
    href: "/profile/wallet",
    roles: ["user", "creator", "admin", "super_admin"],
    description: "积分和收益管理",
  },
  {
    label: "账号设置",
    href: "/profile/settings",
    roles: ["user", "creator", "admin", "super_admin"],
    description: "修改个人资料",
  },
  {
    label: "账号安全",
    href: "/profile/security",
    roles: ["user", "creator", "admin", "super_admin"],
    description: "密码和安全设置",
  },
];

export const ADMIN_SIDEBAR_MENU: MenuItem[] = [
  {
    label: "数据概览",
    href: "/admin",
    roles: ["admin", "super_admin"],
    description: "平台数据统计",
  },
  {
    label: "用户管理",
    href: "/admin/users",
    roles: ["admin", "super_admin"],
    description: "管理平台用户",
  },
  {
    label: "内容审核",
    href: "/admin/audit",
    roles: ["admin", "super_admin"],
    description: "审核用户内容",
  },
  {
    label: "资源管理",
    href: "/admin/resources",
    roles: ["admin", "super_admin"],
    description: "管理平台资源",
  },
  {
    label: "悬赏管理",
    href: "/admin/bounty",
    roles: ["admin", "super_admin"],
    description: "管理悬赏订单",
  },
  {
    label: "举报处理",
    href: "/admin/reports",
    roles: ["admin", "super_admin"],
    description: "处理用户举报",
  },
  {
    label: "权限配置",
    href: "/admin/permissions",
    roles: ["super_admin"],
    description: "配置角色权限",
    badge: "超管",
  },
  {
    label: "系统配置",
    href: "/admin/system",
    roles: ["super_admin"],
    description: "系统参数设置",
    badge: "超管",
  },
];

export function filterByRole<T extends { roles: UserRole[] }>(
  items: T[],
  role: UserRole | string,
): T[] {
  let normalizedRole: UserRole;

  console.log("filterByRole - 原始角色:", role);

  // 处理中文角色名称
  if (
    role === "超级管理员" ||
    role === "super_admin" ||
    role === "SUPER_ADMIN"
  ) {
    normalizedRole = "super_admin";
  } else if (role === "管理员" || role === "admin" || role === "ADMIN") {
    normalizedRole = "admin";
  } else if (role === "创作者" || role === "creator" || role === "CREATOR") {
    normalizedRole = "creator";
  } else if (role === "普通用户" || role === "user" || role === "USER") {
    normalizedRole = "user";
  } else {
    // 如果不是中文角色名称，使用 toLowerCase() 处理
    normalizedRole = role.toLowerCase() as UserRole;
  }

  console.log("filterByRole - 规范化后的角色:", normalizedRole);

  const filtered = items.filter((item) =>
    item.roles.some((r) => r.toLowerCase() === normalizedRole),
  );

  console.log("filterByRole - 过滤后的菜单项:", filtered);

  return filtered;
}

export function getRoleIcon(role: string): string {
  return ROLE_ICONS[role as UserRole] || "👤";
}

export function getRoleLabel(role: string): string {
  return ROLE_LABELS[role as UserRole] || "用户";
}
