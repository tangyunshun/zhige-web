import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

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
    // 软删除角色
    const role = await db.roleConfig.update({
      where: { roleId: id },
      data: {
        isActive: false,
      },
    });

    return NextResponse.json(role);
  } catch (error) {
    console.error("删除角色失败:", error);
    return NextResponse.json({ error: "删除角色失败" }, { status: 500 });
  }
}
