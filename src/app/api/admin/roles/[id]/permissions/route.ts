import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

// 获取角色的权限
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthUser();
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 },
      );
    }

    const { id } = await params;
    const rolePermissions = await db.rolePermission.findMany({
      where: { roleId: id },
      include: {
        permission: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: rolePermissions.map((rp) => rp.permission),
    });
  } catch (error) {
    console.error("获取角色权限失败:", error);
    return NextResponse.json(
      { success: false, error: "获取角色权限失败" },
      { status: 500 },
    );
  }
}

// 批量更新角色权限（支持 permissionIds 数组）
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthUser();
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 },
      );
    }

    const { id } = await params;
    const body = await request.json();

    // 支持两种格式：
    // 1. { permissionId: string } - 单个权限
    // 2. { permissionIds: string[] } - 批量权限
    const { permissionId, permissionIds } = body;

    // 如果是批量更新模式
    if (permissionIds && Array.isArray(permissionIds)) {
      // 获取当前角色的所有权限
      const existingRolePermissions = await db.rolePermission.findMany({
        where: { roleId: id },
        select: { permissionId: true },
      });
      const existingIds = new Set(existingRolePermissions.map((rp) => rp.permissionId));
      const newIds = new Set(permissionIds);

      // 需要添加的权限
      const toAdd = permissionIds.filter((pid: string) => !existingIds.has(pid));
      // 需要移除的权限
      const toRemove = Array.from(existingIds).filter((pid) => !newIds.has(pid));

      // 批量创建新权限
      if (toAdd.length > 0) {
        await db.rolePermission.createMany({
          data: toAdd.map((pid: string) => ({
            roleId: id,
            permissionId: pid,
          })),
          skipDuplicates: true,
        });
      }

      // 批量删除权限
      if (toRemove.length > 0) {
        await db.rolePermission.deleteMany({
          where: {
            roleId: id,
            permissionId: {
              in: toRemove,
            },
          },
        });
      }

      return NextResponse.json({
        success: true,
        added: toAdd.length,
        removed: toRemove.length,
      });
    }

    // 单个权限添加模式（兼容旧接口）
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
    const user = await getAuthUser();
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 },
      );
    }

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

// 更新角色权限（完全替换）
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthUser();
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 },
      );
    }

    const { id } = await params;
    const { permissions } = await request.json();

    if (!Array.isArray(permissions)) {
      return NextResponse.json({ error: "权限列表必须是数组" }, { status: 400 });
    }

    // 开始事务
    await db.$transaction(async (tx) => {
      // 删除现有权限
      await tx.rolePermission.deleteMany({
        where: { roleId: id },
      });

      // 批量创建新权限
      if (permissions.length > 0) {
        const permissionRecords = await tx.permission.findMany({
          where: {
            permissionId: {
              in: permissions,
            },
          },
        });

        const permissionIdMap = new Set(permissionRecords.map((p) => p.permissionId));

        const validPermissions = permissions.filter((permissionId) => permissionIdMap.has(permissionId));

        if (validPermissions.length > 0) {
          await tx.rolePermission.createMany({
            data: validPermissions.map((permissionId) => ({
              roleId: id,
              permissionId,
            })),
          });
        }
      }
    });

    return NextResponse.json({ success: true, message: "权限保存成功" });
  } catch (error) {
    console.error("保存角色权限失败:", error);
    return NextResponse.json({ error: "保存角色权限失败" }, { status: 500 });
  }
}
