import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// 获取角色的权限
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const rolePermissions = await db.rolePermission.findMany({
      where: { roleId: id },
      include: {
        permission: true,
      },
    });

    return NextResponse.json(rolePermissions.map((rp) => rp.permission));
  } catch (error) {
    console.error("获取角色权限失败:", error);
    return NextResponse.json({ error: "获取角色权限失败" }, { status: 500 });
  }
}

// 为角色分配权限
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { permissionId } = await request.json();

    if (!permissionId) {
      return NextResponse.json({ error: "权限ID不能为空" }, { status: 400 });
    }

    // 检查权限是否存在
    const permission = await db.permission.findUnique({
      where: { permissionId },
    });

    if (!permission) {
      return NextResponse.json({ error: "权限不存在" }, { status: 404 });
    }

    // 检查角色是否已经有该权限
    const existingRolePermission = await db.rolePermission.findUnique({
      where: {
        roleId_permissionId: {
          roleId: id,
          permissionId,
        },
      },
    });

    if (existingRolePermission) {
      return NextResponse.json(
        { error: "角色已经拥有该权限" },
        { status: 400 },
      );
    }

    const rolePermission = await db.rolePermission.create({
      data: {
        roleId: id,
        permissionId,
      },
      include: {
        permission: true,
      },
    });

    return NextResponse.json(rolePermission.permission, { status: 201 });
  } catch (error) {
    console.error("分配权限失败:", error);
    return NextResponse.json({ error: "分配权限失败" }, { status: 500 });
  }
}

// 移除角色的权限
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { permissionId } = await request.json();

    if (!permissionId) {
      return NextResponse.json({ error: "权限ID不能为空" }, { status: 400 });
    }

    const rolePermission = await db.rolePermission.delete({
      where: {
        roleId_permissionId: {
          roleId: id,
          permissionId,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("移除权限失败:", error);
    return NextResponse.json({ error: "移除权限失败" }, { status: 500 });
  }
}
