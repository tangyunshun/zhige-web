import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
// 获取用户的角色
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const userRoles = await db.userRole.findMany({
      where: {
        userId: id,
        role: {
          isActive: true,
        },
      },
      include: {
        role: true,
      },
    });

    return NextResponse.json(userRoles.map((ur) => ur.role));
  } catch (error) {
    console.error("获取用户角色失败:", error);
    return NextResponse.json({ error: "获取用户角色失败" }, { status: 500 });
  }
}

// 为用户分配角色
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { roleId } = await request.json();

    if (!roleId) {
      return NextResponse.json({ error: "角色ID不能为空" }, { status: 400 });
    }

    // 检查角色是否存在且启用
    const role = await db.roleConfig.findUnique({
      where: { roleId },
    });

    if (!role) {
      return NextResponse.json({ error: "角色不存在" }, { status: 404 });
    }

    if (!role.isActive) {
      return NextResponse.json({ error: "角色已禁用，无法选择" }, { status: 400 });
    }

    // 检查用户是否已经有该角色
    const existingUserRole = await db.userRole.findUnique({
      where: {
        userId_roleId: {
          userId: id,
          roleId,
        },
      },
    });

    if (existingUserRole) {
      return NextResponse.json(
        { error: "用户已经拥有该角色" },
        { status: 400 },
      );
    }

    const userRole = await db.userRole.create({
      data: {
        userId: id,
        roleId,
      },
      include: {
        role: true,
      },
    });

    return NextResponse.json(userRole.role, { status: 201 });
  } catch (error) {
    console.error("分配角色失败:", error);
    return NextResponse.json({ error: "分配角色失败" }, { status: 500 });
  }
}

// 移除用户的角色
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { roleId } = await request.json();

    if (!roleId) {
      return NextResponse.json({ error: "角色ID不能为空" }, { status: 400 });
    }

    const userRole = await db.userRole.delete({
      where: {
        userId_roleId: {
          userId: id,
          roleId,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("移除角色失败:", error);
    return NextResponse.json({ error: "移除角色失败" }, { status: 500 });
  }
}
