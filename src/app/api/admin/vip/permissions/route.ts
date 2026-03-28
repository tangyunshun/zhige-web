import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

async function checkVipPermission(user: any): Promise<boolean> {
  const userRoles = user.userRoles?.map((ur: any) => ur.role.roleId) || [];
  return userRoles.includes("super_admin") || userRoles.includes("admin");
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const vipLevelId = searchParams.get("vipLevelId");
    const mode = searchParams.get("mode"); // 'all' 或 'selected'

    // 从 role_permission 表查询 VIP 角色已配置的权限（获取关联的 permission 对象）
    const vipRolePermissions = await prisma.rolePermission.findMany({
      where: { roleId: "vip" },
      include: { permission: true },
    });

    // 提取 VIP 角色已配置的权限对象
    const vipRolePermissionObjects = vipRolePermissions
      .map((rp) => rp.permission)
      .filter((p): p is NonNullable<typeof p> => p !== null);

    console.log(
      "VIP 角色已配置的权限对象:",
      vipRolePermissionObjects.map((p) => ({
        id: p.id,
        permissionId: p.permissionId,
        name: p.name,
      })),
    );

    // 从 permission 表查询所有 VIP 特权权限（不再过滤，返回所有）
    const allVipPrivilegePermissions = await prisma.permission.findMany({
      where: {
        module: "vip_privilege",
      },
      orderBy: { id: "asc" },
    });

    console.log("所有 VIP 特权权限数量:", allVipPrivilegePermissions.length);
    console.log(
      "所有 VIP 特权权限:",
      allVipPrivilegePermissions.map((p) => ({
        id: p.id,
        permissionId: p.permissionId,
        name: p.name,
      })),
    );

    // 获取该 VIP 等级已配置的权限 ID 列表（permission.id，数字）
    let selectedPermissionIds: number[] = [];
    if (vipLevelId) {
      const vipLevelPrivileges = await prisma.vipLevelPrivilege.findMany({
        where: { vipLevelId: parseInt(vipLevelId) },
      });
      selectedPermissionIds = vipLevelPrivileges
        .map((vlp) => vlp.permissionId)
        .filter((id): id is number => id !== null);

      console.log(
        `VIP 等级 ${vipLevelId} 已配置的权限 ID（数字）:`,
        selectedPermissionIds,
      );
    }

    // 构建 VIP 角色已配置的权限 ID 集合（用于设置 isSelected 标志）
    const vipRoleConfiguredPermissionIds = new Set(
      vipRolePermissionObjects.map((p) => p.id),
    );
    console.log(
      "VIP 角色已配置的权限 ID（数字 Set）:",
      vipRoleConfiguredPermissionIds,
    );

    let permissionsToReturn;

    if (mode === "selected" && vipLevelId) {
      // 只返回已选中的权限（用于会员等级配置页面）
      const selectedPermissions = allVipPrivilegePermissions.filter((p) =>
        selectedPermissionIds.includes(p.id),
      );

      permissionsToReturn = selectedPermissions.map((perm) => ({
        id: perm.id,
        permissionId: perm.permissionId,
        name: perm.name,
        description: perm.description,
        module: perm.module,
        hasConfigValue: perm.hasConfigValue,
        isSelected: true,
      }));
    } else {
      // 返回所有 VIP 特权权限，并标记 VIP 角色是否已配置该权限（用于权限管理页面）
      permissionsToReturn = allVipPrivilegePermissions.map((perm) => {
        const isSelected = vipRoleConfiguredPermissionIds.has(perm.id);
        return {
          id: perm.id,
          permissionId: perm.permissionId,
          name: perm.name,
          description: perm.description,
          module: perm.module,
          hasConfigValue: perm.hasConfigValue,
          isSelected: isSelected,
        };
      });
    }

    console.log("返回的权限数量:", permissionsToReturn.length);

    return NextResponse.json({
      permissions: permissionsToReturn,
      totalCount: permissionsToReturn.length,
      selectedCount: selectedPermissionIds.length,
      selectedPermissionIds: selectedPermissionIds,
    });
  } catch (error) {
    console.error("获取 VIP 权限配置失败:", error);
    return NextResponse.json(
      { error: "获取 VIP 权限配置失败" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { permissionIds } = body;

    // 从 role_permission 表管理 VIP 角色的权限
    // 先删除 VIP 角色的所有权限关联
    await prisma.rolePermission.deleteMany({
      where: { roleId: "vip" },
    });

    // 如果有选中的权限，创建新的关联
    if (permissionIds && permissionIds.length > 0) {
      // 获取权限的 permissionId（字符串）
      const permissions = await prisma.permission.findMany({
        where: { id: { in: permissionIds } },
      });

      const permissionIdMap = new Map(
        permissions.map((p) => [p.id, p.permissionId]),
      );

      await prisma.rolePermission.createMany({
        data: permissionIds
          .filter((id: number) => permissionIdMap.has(id))
          .map((id: number) => ({
            roleId: "vip",
            permissionId: permissionIdMap.get(id)!,
          })),
      });
    }

    return NextResponse.json({
      success: true,
      message: "权限配置成功",
    });
  } catch (error) {
    console.error("配置VIP权限失败:", error);
    return NextResponse.json({ error: "配置VIP权限失败" }, { status: 500 });
  }
}
