import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

async function checkVipPermission(user: any): Promise<boolean> {
  // 检查用户是否有超级管理员、管理员或VIP会员角色
  if (
    user.role === "super_admin" ||
    user.role === "admin" ||
    user.role === "vip"
  ) {
    return true;
  }

  // 检查用户角色关联
  if (user.userRoles) {
    const userRoles = user.userRoles?.map((ur: any) => ur.role.roleId) || [];
    return (
      userRoles.includes("super_admin") ||
      userRoles.includes("admin") ||
      userRoles.includes("vip")
    );
  }

  return false;
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const hasPermission = await checkVipPermission(user);
    if (!hasPermission) {
      return NextResponse.json(
        { error: "没有权限查看VIP权益" },
        { status: 403 },
      );
    }

    // 获取用户角色
    let userRole = user.role || "user";

    // 获取该角色的权限列表
    const rolePermissions = await prisma.rolePermission.findMany({
      where: { roleId: userRole },
      select: { permissionId: true },
    });

    let assignedPermissionIds = new Set<string>();
    if (rolePermissions && rolePermissions.length > 0) {
      assignedPermissionIds = new Set(
        rolePermissions.map((rp) => rp.permissionId),
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get("category");
    const isActive = searchParams.get("isActive");

    const where: any = {};
    if (category) {
      where.category = category;
    }
    if (isActive !== undefined) {
      where.is_active = isActive === "true";
    }

    const privileges = await prisma.vip_privilege.findMany({
      where,
      orderBy: { category: "asc" },
    });

    // 过滤出已被赋予的权益
    const filteredPrivileges = privileges.filter((privilege) => {
      // 生成对应的权限ID
      const permissionId = `vip.privilege.${privilege.name
        .replace(/\s+/g, "_")
        .replace(/[（）()]/g, "_")
        .toLowerCase()}`;
      return assignedPermissionIds.has(permissionId);
    });

    return NextResponse.json({ privileges: filteredPrivileges });
  } catch (error) {
    console.error("获取VIP权益列表失败:", error);
    return NextResponse.json({ error: "获取VIP权益列表失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const hasPermission = await checkVipPermission(user);
    if (!hasPermission) {
      return NextResponse.json(
        { error: "没有权限添加VIP权益" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const { name, category, description } = body;

    if (!name || !category) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    const newPrivilege = await prisma.vip_privilege.create({
      data: {
        name,
        category,
        description,
        created_at: new Date(),
        updated_at: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: "创建成功",
      data: newPrivilege,
    });
  } catch (error) {
    console.error("创建VIP权益失败:", error);
    return NextResponse.json({ error: "创建VIP权益失败" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const hasPermission = await checkVipPermission(user);
    if (!hasPermission) {
      return NextResponse.json(
        { error: "没有权限编辑VIP权益" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const { id, name, category, description, isActive } = body;

    if (!id) {
      return NextResponse.json({ error: "缺少权益ID" }, { status: 400 });
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (category !== undefined) updateData.category = category;
    if (description !== undefined) updateData.description = description;
    if (isActive !== undefined) updateData.is_active = isActive;
    updateData.updated_at = new Date();

    const updatedPrivilege = await prisma.vip_privilege.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: "更新成功",
      data: updatedPrivilege,
    });
  } catch (error) {
    console.error("更新VIP权益失败:", error);
    return NextResponse.json({ error: "更新VIP权益失败" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const hasPermission = await checkVipPermission(user);
    if (!hasPermission) {
      return NextResponse.json(
        { error: "没有权限删除VIP权益" },
        { status: 403 },
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "缺少权益ID" }, { status: 400 });
    }

    // 检查是否有VIP等级使用了这个权益
    const levels = await prisma.vipLevel.findMany({
      where: {
        privileges: {
          not: "",
        },
      },
    });

    let isUsed = false;
    for (const level of levels) {
      if (level.privileges) {
        const privileges = JSON.parse(level.privileges);
        const privilege = await prisma.vip_privilege.findUnique({
          where: { id: parseInt(id) },
        });
        if (privilege && privileges.includes(privilege.name)) {
          isUsed = true;
          break;
        }
      }
    }

    if (isUsed) {
      // 如果被使用，设置为不可用
      await prisma.vip_privilege.update({
        where: { id: parseInt(id) },
        data: { is_active: false },
      });
      return NextResponse.json({
        success: true,
        message: "该权益正在被使用，已设为不可用",
      });
    }

    // 否则直接删除
    await prisma.vip_privilege.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({
      success: true,
      message: "删除成功",
    });
  } catch (error) {
    console.error("删除VIP权益失败:", error);
    return NextResponse.json({ error: "删除VIP权益失败" }, { status: 500 });
  }
}
