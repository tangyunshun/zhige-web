import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    // 检查用户是否有超级管理员或管理员角色
    if (user.role !== "super_admin" && user.role !== "admin") {
      // 如果不是超级管理员或管理员，检查是否有role:list权限
      const userRoles = user.userRoles?.map((ur) => ur.role.roleId) || [];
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
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ success: true, data: roles });
  } catch (error) {
    console.error("获取角色列表失败:", error);
    return NextResponse.json({ error: "获取角色列表失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    const userRoles = user.userRoles?.map((ur) => ur.role.roleId) || [];

    if (!userRoles.includes("super_admin") && !userRoles.includes("admin")) {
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
