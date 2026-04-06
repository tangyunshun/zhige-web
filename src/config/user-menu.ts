// 用户下拉菜单配置

export interface MenuItem {
  label: string;
  href: string;
  icon?: string;
  roles?: string[];
  children?: MenuItem[];
}

/**
 * 用户下拉菜单项
 */
export const USER_DROPDOWN_MENU: MenuItem[] = [
  {
    label: "个人中心",
    href: "/profile",
    icon: "User",
    roles: ["user", "creator", "admin", "super_admin"],
  },
  {
    label: "我的资源",
    href: "/profile/resources",
    icon: "Folder",
    roles: ["user", "creator", "admin", "super_admin"],
  },
  {
    label: "我的悬赏",
    href: "/profile/bounties",
    icon: "Target",
    roles: ["user", "creator", "admin", "super_admin"],
  },
  {
    label: "我的收藏",
    href: "/profile/favorites",
    icon: "Heart",
    roles: ["user", "creator", "admin", "super_admin"],
  },
  {
    label: "账户设置",
    href: "/profile/settings",
    icon: "Settings",
    roles: ["user", "creator", "admin", "super_admin"],
  },
  {
    label: "权限管理",
    href: "/profile/permissions",
    icon: "Shield",
    roles: ["user", "creator", "admin", "super_admin"],
  },
  {
    label: "管理员后台",
    href: "/admin",
    icon: "Cog",
    roles: ["admin", "super_admin"],
  },
];

/**
 * 根据角色过滤菜单项
 */
export function filterByRole(menuItems: MenuItem[], role: string): MenuItem[] {
  return menuItems.filter((item) => {
    if (!item.roles) return true;
    return item.roles.includes(role);
  });
}

/**
 * 获取祖先权限
 */
export function getAncestorPermissions(permission: string): string[] {
  // 简化的实现
  return [];
}
