import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { db } from "@/lib/db";
import { PERMISSIONS } from "@/config/permission-constants";

async function checkPermission(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return { authorized: false, error: "未登录", status: 401 };
    }
    if (user.role === "super_admin" || user.role === "admin") {
      return { authorized: true, user };
    }
    return { authorized: false, error: "权限不足", status: 403 };
  } catch (error) {
    console.error("权限检查失败:", error);
    return { authorized: false, error: "权限检查失败", status: 500 };
  }
}

export async function POST(request: NextRequest) {
  const permissionResult = await checkPermission(request);
  
  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status }
    );
  }

  try {
    const body = await request.json();
    const { templateId, targetType, targetId, replaceExisting = false } = body;

    if (!templateId || !targetType || !targetId) {
      return NextResponse.json(
        { success: false, error: "模板ID、目标类型和目标ID不能为空" },
        { status: 400 }
      );
    }

    if (targetType !== "role" && targetType !== "user") {
      return NextResponse.json(
        { success: false, error: "目标类型必须是 role 或 user" },
        { status: 400 }
      );
    }

    const template = await db.permissionTemplate.findUnique({
      where: { templateId },
      include: {
        templatePermissions: {
          include: {
            permission: true,
          },
        },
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
        { success: false, error: "模板已禁用" },
        { status: 400 }
      );
    }

    const templatePermissions = template.templatePermissions.map(
      (tp) => tp.permission.permissionId
    );

    if (targetType === "role") {
      const role = await db.roleConfig.findUnique({
        where: { roleId: targetId },
      });

      if (!role) {
        return NextResponse.json(
          { success: false, error: "角色不存在" },
          { status: 404 }
        );
      }

      if (replaceExisting) {
        await db.rolePermission.deleteMany({
          where: { roleId: targetId },
        });
      }

      let addedCount = 0;
      for (const permId of templatePermissions) {
        const existing = await db.rolePermission.findUnique({
          where: {
            roleId_permissionId: {
              roleId: targetId,
              permissionId: permId,
            },
          },
        });

        if (!existing) {
          try {
            await db.rolePermission.create({
              data: {
                roleId: targetId,
                permissionId: permId,
              },
            });
            addedCount++;
          } catch (error) {
            console.warn(`权限 ${permId} 不存在，跳过`);
          }
        }
      }

      return NextResponse.json({
        success: true,
        message: `模板应用成功：添加了 ${addedCount} 个权限到角色`,
        data: { addedCount },
      });
    } else {
      const user = await db.user.findUnique({
        where: { id: targetId },
      });

      if (!user) {
        return NextResponse.json(
          { success: false, error: "用户不存在" },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: false,
        error: "用户权限模板应用功能尚未实现",
      }, { status: 501 });
    }
  } catch (error) {
    console.error("应用权限模板失败:", error);
    return NextResponse.json(
      { success: false, error: "应用权限模板失败" },
      { status: 500 }
    );
  }
}
