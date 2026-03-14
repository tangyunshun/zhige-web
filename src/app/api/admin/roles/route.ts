import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

// 获取角色列表
export async function GET(request: NextRequest) {
  try {
    const cookieStore = cookies();
    const userId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    if (!userId) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    // 检查用户是否拥有role:list权限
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

    // 获取用户的所有角色
    const userRoles = user.userRoles.map((ur) => ur.role.roleId);

    // 检查用户是否拥有超级管理员或管理员角色，或者拥有role:list权限
    if (!userRoles.includes("super_admin") && !userRoles.includes("admin")) {
      // 检查用户是否拥有role:list权限
      const rolePermissions = await db.rolePermission.findMany({
        where: {
          permissionId: "role:list",
          roleId: {
            in: userRoles,
          },
        },
      });

      if (rolePermissions.length === 0) {
        return NextResponse.json({ error: "权限不足" }, { status: 403 });
      }
    }

    const roles = await db.roleConfig.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(roles);
  } catch (error) {
    console.error("获取角色列表失败:", error);
    return NextResponse.json({ error: "获取角色列表失败" }, { status: 500 });
  }
}

// 创建角色
export async function POST(request: NextRequest) {
  try {
    const cookieStore = cookies();
    const userId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    if (!userId) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    // 检查用户是否拥有role:create权限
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

    // 获取用户的所有角色
    const userRoles = user.userRoles.map((ur) => ur.role.roleId);

    // 检查用户是否拥有超级管理员或管理员角色，或者拥有role:create权限
    if (!userRoles.includes("super_admin") && !userRoles.includes("admin")) {
      // 检查用户是否拥有role:create权限
      const rolePermissions = await db.rolePermission.findMany({
        where: {
          permissionId: "role:create",
          roleId: {
            in: userRoles,
          },
        },
      });

      if (rolePermissions.length === 0) {
        return NextResponse.json({ error: "权限不足" }, { status: 403 });
      }
    }

    const { roleId, name, description } = await request.json();

    if (!roleId || !name) {
      return NextResponse.json(
        { error: "角色ID和名称不能为空" },
        { status: 400 },
      );
    }

    const existingRole = await db.roleConfig.findUnique({
      where: { roleId },
    });

    if (existingRole) {
      return NextResponse.json({ error: "角色ID已存在" }, { status: 400 });
    }

    const role = await db.roleConfig.create({
      data: {
        roleId,
        name,
        description,
      },
    });

    return NextResponse.json(role, { status: 201 });
  } catch (error) {
    console.error("创建角色失败:", error);
    return NextResponse.json({ error: "创建角色失败" }, { status: 500 });
  }
}
