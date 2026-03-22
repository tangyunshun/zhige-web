// 权限层级结构定义
// 格式: parentPermission: [childPermissions]
export const PERMISSION_HIERARCHY: Record<string, string[]> = {
  // 用户管理权限层级
  "user.view": ["user.create", "user.update", "user.delete"],
  "user.create": [],
  "user.update": [],
  "user.delete": [],

  // 角色管理权限层级
  "role.view": ["role.create", "role.update", "role.delete"],
  "role.create": [],
  "role.update": [],
  "role.delete": [],

  // 权限管理权限层级
  "permission.view": ["permission.create", "permission.update", "permission.delete"],
  "permission.create": [],
  "permission.update": [],
  "permission.delete": [],

  // 内容管理权限层级
  "content.view": ["content.create", "content.update", "content.delete", "content.moderate"],
  "content.create": [],
  "content.update": [],
  "content.delete": [],
  "content.moderate": [],

  // 资源管理权限层级
  "resource.view": ["resource.create", "resource.update", "resource.delete", "resource.moderate"],
  "resource.create": [],
  "resource.update": [],
  "resource.delete": [],
  "resource.moderate": [],

  // 创作者管理权限层级
  "creator.view": ["creator.create", "creator.update", "creator.delete", "creator.approve"],
  "creator.create": [],
  "creator.update": [],
  "creator.delete": [],
  "creator.approve": [],

  // 财务管理权限层级
  "finance.view": ["finance.update", "finance.report"],
  "finance.update": [],
  "finance.report": [],

  // 会员管理权限层级
  "vip.view": ["vip.create", "vip.update", "vip.delete"],
  "vip.create": [],
  "vip.update": [],
  "vip.delete": [],

  // 系统管理权限层级
  "system.view": ["system.update", "system.config"],
  "system.update": [],
  "system.config": [],

  // 举报管理权限层级
  "report.view": ["report.update", "report.handle"],
  "report.update": [],
  "report.handle": [],

  // 客服支持权限层级
  "support.view": ["support.create", "support.update", "support.delete"],
  "support.create": [],
  "support.update": [],
  "support.delete": [],

  // 数据分析权限层级
  "analytics.view": ["analytics.export", "analytics.dashboard"],
  "analytics.export": [],
  "analytics.dashboard": [],
};

// 权限继承关系
// 子权限自动继承父权限
export const PERMISSION_INHERITANCE: Record<string, string> = {
  // 用户管理
  "user.create": "user.view",
  "user.update": "user.view",
  "user.delete": "user.view",

  // 角色管理
  "role.create": "role.view",
  "role.update": "role.view",
  "role.delete": "role.view",

  // 权限管理
  "permission.create": "permission.view",
  "permission.update": "permission.view",
  "permission.delete": "permission.view",

  // 内容管理
  "content.create": "content.view",
  "content.update": "content.view",
  "content.delete": "content.view",
  "content.moderate": "content.view",

  // 资源管理
  "resource.create": "resource.view",
  "resource.update": "resource.view",
  "resource.delete": "resource.view",
  "resource.moderate": "resource.view",

  // 创作者管理
  "creator.create": "creator.view",
  "creator.update": "creator.view",
  "creator.delete": "creator.view",
  "creator.approve": "creator.view",

  // 财务管理
  "finance.update": "finance.view",
  "finance.report": "finance.view",

  // 会员管理
  "vip.create": "vip.view",
  "vip.update": "vip.view",
  "vip.delete": "vip.view",

  // 系统管理
  "system.update": "system.view",
  "system.config": "system.view",

  // 举报管理
  "report.update": "report.view",
  "report.handle": "report.view",

  // 客服支持
  "support.create": "support.view",
  "support.update": "support.view",
  "support.delete": "support.view",

  // 数据分析
  "analytics.export": "analytics.view",
  "analytics.dashboard": "analytics.view",
};

// 权限模块层级
export const PERMISSION_MODULE_HIERARCHY = {
  admin: {
    name: "管理后台",
    modules: {
      user: { name: "用户管理", parent: null },
      role: { name: "角色管理", parent: "user" },
      permission: { name: "权限管理", parent: "role" },
      content: { name: "内容管理", parent: null },
      resource: { name: "资源管理", parent: "content" },
      creator: { name: "创作者管理", parent: "user" },
      finance: { name: "财务管理", parent: null },
      vip: { name: "会员管理", parent: "finance" },
      system: { name: "系统管理", parent: null },
      report: { name: "举报管理", parent: null },
      support: { name: "客服支持", parent: null },
      analytics: { name: "数据分析", parent: null },
    },
  },
  workspace: {
    name: "工作台",
    modules: {
      profile: { name: "个人中心", parent: null },
      upload: { name: "上传管理", parent: "resource" },
      wallet: { name: "钱包管理", parent: "finance" },
      favorite: { name: "收藏管理", parent: null },
      follow: { name: "关注管理", parent: null },
    },
  },
};

// 获取权限的所有子权限
export function getChildPermissions(permissionId: string): string[] {
  return PERMISSION_HIERARCHY[permissionId] || [];
}

// 获取权限的父权限
export function getParentPermission(permissionId: string): string | null {
  return PERMISSION_INHERITANCE[permissionId] || null;
}

// 获取权限的所有祖先权限（包括父权限、祖父权限等）
export function getAncestorPermissions(permissionId: string): string[] {
  const ancestors: string[] = [];
  let current = permissionId;

  while (true) {
    const parent = getParentPermission(current);
    if (!parent) break;
    ancestors.push(parent);
    current = parent;
  }

  return ancestors;
}

// 获取权限的所有后代权限（包括子权限、孙权限等）
export function getDescendantPermissions(permissionId: string): string[] {
  const descendants: string[] = [];
  const children = getChildPermissions(permissionId);

  for (const child of children) {
    descendants.push(child);
    descendants.push(...getDescendantPermissions(child));
  }

  return descendants;
}

// 检查权限是否包含另一个权限（通过层级关系）
export function permissionContains(
  parentPermissionId: string,
  childPermissionId: string
): boolean {
  // 直接相等
  if (parentPermissionId === childPermissionId) return true;

  // 检查是否是子权限
  const descendants = getDescendantPermissions(parentPermissionId);
  return descendants.includes(childPermissionId);
}

// 获取权限的完整权限链（包括自己和所有祖先）
export function getPermissionChain(permissionId: string): string[] {
  return [permissionId, ...getAncestorPermissions(permissionId)];
}

// 获取权限的完整权限树（包括自己和所有后代）
export function getPermissionTree(permissionId: string): string[] {
  return [permissionId, ...getDescendantPermissions(permissionId)];
}

// 根据用户拥有的权限，计算实际需要授予的所有权限（包括继承的）
export function calculateEffectivePermissions(userPermissions: string[]): string[] {
  const effectivePermissions = new Set<string>();

  for (const permission of userPermissions) {
    // 添加当前权限
    effectivePermissions.add(permission);

    // 添加所有祖先权限
    const ancestors = getAncestorPermissions(permission);
    ancestors.forEach((p) => effectivePermissions.add(p));
  }

  return Array.from(effectivePermissions);
}

// 检查用户是否有某个权限（考虑权限继承）
export function hasPermissionWithInheritance(
  userPermissions: string[],
  requiredPermission: string
): boolean {
  // 直接拥有权限
  if (userPermissions.includes(requiredPermission)) return true;

  // 检查是否拥有父权限
  const ancestors = getAncestorPermissions(requiredPermission);
  return ancestors.some((ancestor) => userPermissions.includes(ancestor));
}

// 获取模块的层级路径
export function getModuleHierarchyPath(moduleId: string): string[] {
  const path: string[] = [moduleId];

  // 在admin系统中查找
  const adminModule = PERMISSION_MODULE_HIERARCHY.admin.modules[moduleId as keyof typeof PERMISSION_MODULE_HIERARCHY.admin.modules];
  if (adminModule?.parent) {
    path.unshift(...getModuleHierarchyPath(adminModule.parent));
  }

  // 在workspace系统中查找
  const workspaceModule = PERMISSION_MODULE_HIERARCHY.workspace.modules[moduleId as keyof typeof PERMISSION_MODULE_HIERARCHY.workspace.modules];
  if (workspaceModule?.parent) {
    path.unshift(...getModuleHierarchyPath(workspaceModule.parent));
  }

  return path;
}

// 获取权限的显示名称和层级信息
export function getPermissionDisplayInfo(permissionId: string): {
  name: string;
  module: string;
  level: number;
  parentPermission: string | null;
} {
  const parts = permissionId.split('.');
  const action = parts[parts.length - 1];
  const module = parts.slice(0, -1).join('.');

  const parentPermission = getParentPermission(permissionId);
  const ancestors = getAncestorPermissions(permissionId);

  return {
    name: action,
    module: module || 'system',
    level: ancestors.length,
    parentPermission,
  };
}
