import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";

async function checkVipPermission(user: any): Promise<boolean> {
  const userRoles = user.userRoles?.map((ur: any) => ur.role.roleId) || [];
  return userRoles.includes("super_admin") || userRoles.includes("admin");
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const vipLevelId = searchParams.get("vipLevelId");
    const mode = searchParams.get("mode"); // 'all' 或 'selected'

    // 从 vip_privilege 表查询所有 VIP 特权
    const allVipPrivileges = await prisma.vipPrivilege.findMany({
      where: {
        isActive: true,
      },
      orderBy: { id: "asc" },
    });

    // 获取该 VIP 等级已配置的特权 ID 列表
    let selectedPrivilegeIds: number[] = [];
    if (vipLevelId) {
      const vipLevelPrivileges = await prisma.vipLevelPrivilege.findMany({
        where: { vipLevelId: parseInt(vipLevelId) },
      });
      selectedPrivilegeIds = vipLevelPrivileges
        .map((vlp) => vlp.privilegeId)
        .filter((id): id is number => id !== null);
    }

    let privilegesToReturn;

    if (mode === "selected" && vipLevelId) {
      // 只返回已选中的特权（用于会员等级配置页面）
      const selectedPrivileges = allVipPrivileges.filter((p) =>
        selectedPrivilegeIds.includes(p.id),
      );

      privilegesToReturn = selectedPrivileges.map((privilege) => ({
        id: privilege.id,
        privilegeId: privilege.privilegeId,
        name: privilege.name,
        description: privilege.description,
        hasConfigValue: privilege.hasConfigValue,
        isSelected: true,
      }));
    } else {
      // 返回所有 VIP 特权，并标记是否已配置（用于权限管理页面）
      const selectedPrivilegeIdSet = new Set(selectedPrivilegeIds);
      privilegesToReturn = allVipPrivileges.map((privilege) => {
        const isSelected = selectedPrivilegeIdSet.has(privilege.id);
        return {
          id: privilege.id,
          privilegeId: privilege.privilegeId,
          name: privilege.name,
          description: privilege.description,
          hasConfigValue: privilege.hasConfigValue,
          isSelected: isSelected,
        };
      });
    }

    return NextResponse.json({
      privileges: privilegesToReturn,
      totalCount: privilegesToReturn.length,
      selectedCount: selectedPrivilegeIds.length,
      selectedPrivilegeIds: selectedPrivilegeIds,
    });
  } catch (error) {
    console.error("获取 VIP 特权配置失败:", error);
    return NextResponse.json(
      { error: "获取 VIP 特权配置失败" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { privilegeIds } = body;

    // 这个接口用于配置 VIP 角色的权限
    // 先删除 VIP 角色的所有权限关联
    await prisma.rolePermission.deleteMany({
      where: { roleId: "vip" },
    });

    // 如果有选中的特权，创建新的关联（这里还是使用 permission 表）
    if (privilegeIds && privilegeIds.length > 0) {
      // 注意：这里需要根据实际需求调整
    }

    return NextResponse.json({
      success: true,
      message: "特权配置成功",
    });
  } catch (error) {
    console.error("配置 VIP 特权失败:", error);
    return NextResponse.json({ error: "配置 VIP 特权失败" }, { status: 500 });
  }
}
