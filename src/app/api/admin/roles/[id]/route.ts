import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
// 获取角色详情
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const role = await db.roleConfig.findUnique({
      where: { roleId: id },
      include: {
        rolePermissions: {
          include: {
            permission: true,
          },
        },
      },
    });

    if (!role) {
      return NextResponse.json({ error: "角色不存在" }, { status: 404 });
    }

    return NextResponse.json(role);
  } catch (error) {
    console.error("获取角色详情失败:", error);
    return NextResponse.json({ error: "获取角色详情失败" }, { status: 500 });
  }
}

// 更新角色
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { name, description, isActive } = await request.json();

    // 检查是否要禁用角色
    if (!isActive) {
      // 检查是否有用户使用该角色
      const userRoles = await db.userRole.findMany({
        where: { roleId: id },
      });

      if (userRoles.length > 0) {
        return NextResponse.json({ error: "该角色下有用户，无法禁用" }, { status: 400 });
      }
    }

    const role = await db.roleConfig.update({
      where: { roleId: id },
      data: {
        name,
        description,
        isActive,
      },
    });

    return NextResponse.json(role);
  } catch (error) {
    console.error("更新角色失败:", error);
    return NextResponse.json({ error: "更新角色失败" }, { status: 500 });
  }
}

// 删除角色
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    // 检查是否有用户使用该角色
    const userRoles = await db.userRole.findMany({
      where: { roleId: id },
    });

    if (userRoles.length > 0) {
      return NextResponse.json({ error: "该角色下有用户，无法删除" }, { status: 400 });
    }

    // 真正删除角色
    const role = await db.roleConfig.delete({
      where: { roleId: id },
    });

    return NextResponse.json(role);
  } catch (error) {
    console.error("删除角色失败:", error);
    return NextResponse.json({ error: "删除角色失败" }, { status: 500 });
  }
}
