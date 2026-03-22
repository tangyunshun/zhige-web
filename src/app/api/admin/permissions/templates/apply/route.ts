import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

// 应用权限模板到角色或用户
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 }
      );
    }

    const userRoles = user.userRoles?.map((ur) => ur.role.roleId) || [];

    if (!userRoles.includes("super_admin") && !userRoles.includes("admin")) {
      const rolePermissions = await db.rolePermission.findMany({
        where: {
          permissionId: "permission:update",
          roleId: {
            in: userRoles,
          },
        },
      });

      if (rolePermissions.length === 0) {
        return NextResponse.json(
          { success: false, error: "权限不足" },
          { status: 403 }
        );
      }
    }

    const body = await request.json();
    const { templateId, targetType, targetId, replaceExisting = false } = body;

    if (!templateId || !targetType || !targetId) {
      return NextResponse.json(
        { success: false, error: "模板ID、目标类型和目标ID不能为空" },
        { status: 400 }
      );
    }

    if (!['role', 'user'].includes(targetType)) {
      return NextResponse.json(
        { success: false, error: "目标类型只能是 'role' 或 'user'" },
        { status: 400 }
      );
    }

    // 获取模板信息
    const template = await db.permissionTemplate.findUnique({
      where: { templateId },
      include: {
        items: true,
      },
    });

    if (!template) {
      return NextResponse.json(
        { success: false, error: "模板不存在" },
        { status: 404 }
      );
    }

    if (!template.isActive) {
      return NextResponse.json(
        { success: false, error: "模板已禁用，无法应用" },
        { status: 400 }
      );
    }

    const permissionIds = template.items.map((item) => item.permissionId);

    if (targetType === 'role') {
      // 应用到角色
      const role = await db.roleConfig.findUnique({
        where: { roleId: targetId },
      });

      if (!role) {
        return NextResponse.json(
          { success: false, error: "角色不存在" },
          { status: 404 }
        );
      }

      // 如果需要替换现有权限
      if (replaceExisting) {
        await db.rolePermission.deleteMany({
          where: { roleId: targetId },
        });
      }

      // 添加模板权限
      for (const permissionId of permissionIds) {
        // 检查是否已存在
        const existing = await db.rolePermission.findUnique({
          where: {
            roleId_permissionId: {
              roleId: targetId,
              permissionId,
            },
          },
        });

        if (!existing) {
          await db.rolePermission.create({
            data: {
              roleId: targetId,
              permissionId,
            },
          });
        }
      }
    } else if (targetType === 'user') {
      // 应用到用户
      const targetUser = await db.user.findUnique({
        where: { id: targetId },
      });

      if (!targetUser) {
        return NextResponse.json(
          { success: false, error: "用户不存在" },
          { status: 404 }
        );
      }

      // 为用户创建临时权限
      for (const permissionId of permissionIds) {
        // 检查是否已存在
        const existing = await db.userTemporaryPermission.findFirst({
          where: {
            userId: targetId,
            permissionId,
            isActive: true,
          },
        });

        if (!existing) {
          await db.userTemporaryPermission.create({
            data: {
              userId: targetId,
              permissionId,
              expiresAt: null, // 永久权限
              isActive: true,
              grantedBy: user.id,
              reason: `应用权限模板: ${template.name}`,
            },
          });
        }
      }
    }

    // 记录模板使用情况
    await db.permissionTemplateUsage.upsert({
      where: {
        templateId_targetType_targetId: {
          templateId,
          targetType,
          targetId,
        },
      },
      update: {
        appliedBy: user.id,
        appliedAt: new Date(),
        replaceExisting,
      },
      create: {
        templateId,
        targetType,
        targetId,
        appliedBy: user.id,
        replaceExisting,
      },
    });

    return NextResponse.json({
      success: true,
      message: `已成功应用权限模板 "${template.name}"`,
    });
  } catch (error) {
    console.error("应用权限模板失败:", error);
    return NextResponse.json(
      { success: false, error: "应用权限模板失败" },
      { status: 500 }
    );
  }
}
