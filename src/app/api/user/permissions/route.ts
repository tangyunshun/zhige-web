import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// 获取用户权限
export async function GET(request: NextRequest) {
  try {
    // 从请求中获取用户信息（这里假设使用了认证中间件）
    const token = request.cookies.get("zhige_token")?.value;
    if (!token) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    // 解析token获取用户ID
    const decoded = decodeURIComponent(token);
    const parts = decoded.split(":");
    const userId = parts[0];

    // 获取用户信息和角色
    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "用户不存在" }, { status: 404 });
    }

    // 获取用户的所有角色ID
    const userRoleIds = user.userRoles.map((ur) => ur.roleId);

    // 超级管理员和管理员拥有所有权限
    if (userRoleIds.includes("super_admin") || userRoleIds.includes("admin")) {
      const allPermissions = await db.permission.findMany({
        select: { permissionId: true },
      });

      return NextResponse.json({
        permissions: allPermissions.map((p) => p.permissionId),
      });
    }

    // 获取用户角色对应的权限
    const permissions = await db.permission.findMany({
      where: {
        rolePermissions: {
          some: {
            roleId: {
              in: userRoleIds,
            },
          },
        },
      },
      select: { permissionId: true },
    });

    return NextResponse.json({
      permissions: permissions.map((p) => p.permissionId),
    });
  } catch (error) {
    console.error("获取用户权限失败:", error);
    return NextResponse.json({ error: "获取用户权限失败" }, { status: 500 });
  }
}
