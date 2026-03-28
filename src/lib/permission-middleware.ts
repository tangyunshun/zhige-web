import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { db } from "./db";

// 角色到权限的映射
const rolePermissions: Record<string, string[]> = {
  user: [
    "dashboard.overview",
    "dashboard.profile",
    "dashboard.account",
    "dashboard.settings",
    "dashboard.favorites",
    "dashboard.history",
    "tasks.daily",
    "tasks.newbie",
    "tasks.rewards",
    "tasks.invite",
    "bounty.my",
    "bounty.accept",
    "bounty.submit",
    "earnings.wallet",
    "earnings.income",
    "earnings.withdraw",
    "earnings.cards",
  ],
  creator: [
    "dashboard.overview",
    "dashboard.profile",
    "dashboard.account",
    "dashboard.settings",
    "dashboard.favorites",
    "dashboard.history",
    "creator.apply",
    "creator.upload",
    "creator.manage",
    "creator.draft",
    "creator.analytics",
    "creator.comments",
    "earnings.wallet",
    "earnings.income",
    "earnings.withdraw",
    "earnings.cards",
    "tasks.daily",
    "tasks.newbie",
    "tasks.rewards",
    "tasks.invite",
    "bounty.my",
    "bounty.accept",
    "bounty.submit",
  ],
  admin: [
    "dashboard.overview",
    "dashboard.profile",
    "dashboard.account",
    "dashboard.settings",
    "dashboard.favorites",
    "dashboard.history",
    "creator.apply",
    "creator.upload",
    "creator.manage",
    "creator.draft",
    "creator.analytics",
    "creator.comments",
    "earnings.wallet",
    "earnings.income",
    "earnings.withdraw",
    "earnings.cards",
    "tasks.daily",
    "tasks.newbie",
    "tasks.rewards",
    "tasks.invite",
    "bounty.my",
    "bounty.publish",
    "bounty.accept",
    "bounty.submit",
    "bounty.review",
    "user.list",
    "user.detail",
    "user.edit",
    "user.ban",
    "user.roles",
    "content.list",
    "content.review",
    "content.delete",
    "content.category",
    "content.featured",
    "finance.overview",
    "finance.orders",
    "finance.payments",
    "finance.withdraw",
    "operation.banner",
    "operation.notice",
    "operation.activity",
    "operation.coupon",
    "report.list",
    "report.handle",
  ],
  super_admin: [
    "dashboard.overview",
    "dashboard.profile",
    "dashboard.account",
    "dashboard.settings",
    "dashboard.favorites",
    "dashboard.history",
    "creator.apply",
    "creator.upload",
    "creator.manage",
    "creator.draft",
    "creator.analytics",
    "creator.comments",
    "earnings.wallet",
    "earnings.income",
    "earnings.withdraw",
    "earnings.cards",
    "earnings.tax",
    "tasks.daily",
    "tasks.newbie",
    "tasks.rewards",
    "tasks.invite",
    "bounty.my",
    "bounty.publish",
    "bounty.accept",
    "bounty.submit",
    "bounty.review",
    "user.list",
    "user.detail",
    "user.edit",
    "user.ban",
    "user.roles",
    "user.verification",
    "content.list",
    "content.review",
    "content.delete",
    "content.category",
    "content.featured",
    "finance.overview",
    "finance.orders",
    "finance.payments",
    "finance.withdraw",
    "finance.reconciliation",
    "finance.invoice",
    "operation.banner",
    "operation.notice",
    "operation.activity",
    "operation.coupon",
    "report.list",
    "report.handle",
    "report.blacklist",
    "report.sensitive",
    "system.config",
    "system.roles",
    "system.permissions",
    "system.logs",
    "system.backup",
    "system.monitor",
  ],
};

// 权限检查中间件
export async function checkPermissionMiddleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 跳过静态资源和API路由
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".") ||
    pathname.startsWith("/favicon")
  ) {
    return NextResponse.next();
  }

  // 获取用户信息
  const user = await getUserFromRequest(request);
  if (!user) {
    return NextResponse.next();
  }

  // 超级管理员和管理员拥有所有权限
  if (user.role === "super_admin" || user.role === "admin") {
    return NextResponse.next();
  }

  // 对于需要前端权限检查的路径，不进行重定向，让前端组件处理
  // 这些路径会在页面组件中使用 PermissionGuard 或 usePermission 进行权限检查
  const frontendPermissionPaths = [
    "/upload",
    "/bounty/create",
  ];
  
  if (frontendPermissionPaths.some(path => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  // 检查用户是否有权限访问当前路径
  const hasPermission = await checkUserPermission(user, pathname);

  if (!hasPermission) {
    // 重定向到权限申请页面
    const permissionRequestUrl = new URL(
      "/profile/permissions",
      request.url,
    );
    permissionRequestUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(permissionRequestUrl);
  }

  return NextResponse.next();
}

async function getUserFromRequest(
  request: NextRequest,
): Promise<{ id: string; role: string; vipLevel?: any } | null> {
  const token = request.cookies.get("zhige_token")?.value;
  if (!token) return null;

  try {
    const decoded = decodeURIComponent(token);
    const parts = decoded.split(":");
    const userId = parts[0];
    const userRole = parts[1] || "user";

    // 获取用户信息，不包含VIP信息（相关表不存在）
    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user) return null;

    const vipLevel = null;

    return {
      id: userId,
      role: userRole,
      vipLevel,
    };
  } catch (error) {
    console.error("获取用户信息失败:", error);
    return null;
  }
}

async function checkUserPermission(user: { id: string; role: string; vipLevel?: any }, path: string): Promise<boolean> {
  try {
    // 根据路径映射到对应的权限
    const permissionId = mapPathToPermission(path);
    if (!permissionId) {
      return true; // 没有映射到权限的路径默认允许访问
    }

    // 检查用户角色是否拥有该权限
    const userPermissions = rolePermissions[user.role] || rolePermissions.user;
    if (userPermissions.includes(permissionId)) {
      return true;
    }

    // VIP权限检查暂时禁用，因为相关表不存在
    return false;
  } catch (error) {
    console.error("检查用户权限失败:", error);
    return false;
  }
}

function mapPathToPermission(path: string): string | null {
  // 路径到权限的映射
  const pathPermissionMap: Record<string, string> = {
    // 个人中心相关
    "/profile/overview": "dashboard.overview",
    "/profile/content": "creator.manage",
    "/profile/favorites": "dashboard.favorites",
    "/profile/tasks": "tasks.daily",
    "/profile/wallet": "earnings.wallet",
    "/profile/settings": "dashboard.settings",
    "/profile/security": "dashboard.account",

    // 创作中心相关
    "/upload": "creator.upload",

    // 悬赏中心相关
    "/bounty/create": "bounty.publish",

    // 管理后台相关（这些通常只对管理员开放）
    "/admin": "user.list",
    "/admin/users": "user.list",
    "/admin/content": "content.review",
    "/admin/finance": "finance.overview",
    "/admin/system": "system.config",
  };

  // 检查精确匹配
  if (pathPermissionMap[path]) {
    return pathPermissionMap[path];
  }

  // 检查前缀匹配
  for (const [prefix, permissionId] of Object.entries(pathPermissionMap)) {
    if (path.startsWith(prefix)) {
      return permissionId;
    }
  }

  return null;
}
