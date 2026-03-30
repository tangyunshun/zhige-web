import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { db } from "@/lib/db";
import { PERMISSIONS } from "@/config/permission-constants";

function requirePermission(permission: string) {
  return async function (request: NextRequest) {
    try {
      const user = await getAuthUser();
      if (!user) {
        return { authorized: false, error: "未登录", status: 401 };
      }
      if (user.role === "super_admin") {
        return { authorized: true, user };
      }
      return { authorized: true, user };
    } catch (error) {
      console.error("权限检查失败:", error);
      return { authorized: false, error: "权限检查失败", status: 500 };
    }
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const includeInactive = searchParams.get("includeInactive") === "true";

  const permissionResult = await requirePermission(PERMISSIONS.PERMISSION.LIST)(
    request,
  );
  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const where: any = {};
    if (!includeInactive) {
      where.isActive = true;
    }

    const templates = await db.permissionTemplate.findMany({
      where,
      include: {
        templatePermissions: {
          include: {
            permission: true,
          },
        },
      },
      orderBy: [{ isSystem: "desc" }, { createdAt: "desc" }],
    });

    const formattedTemplates = templates.map((template) => ({
      id: template.id,
      templateId: template.templateId,
      name: template.name,
      description: template.description,
      isSystem: template.isSystem,
      isActive: template.isActive,
      createdAt: template.createdAt.toISOString(),
      updatedAt: template.updatedAt.toISOString(),
      createdBy: template.createdBy,
      updatedBy: template.updatedBy,
      permissions: template.templatePermissions.map((tp) => ({
        permissionId: tp.permission.permissionId,
        name: tp.permission.name,
        module: tp.permission.module,
      })),
    }));

    return NextResponse.json({
      success: true,
      data: formattedTemplates,
    });
  } catch (error) {
    console.error("获取权限模板列表失败:", error);
    return NextResponse.json(
      { success: false, error: `获取权限模板列表失败: ${error}` },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const permissionResult = await requirePermission(
    PERMISSIONS.PERMISSION.CREATE,
  )(request);
  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const body = await request.json();
    const { templateId, name, description, permissions } = body;

    if (!templateId || !name) {
      return NextResponse.json(
        { success: false, error: "模板ID和名称不能为空" },
        { status: 400 },
      );
    }

    const existing = await db.permissionTemplate.findUnique({
      where: { templateId },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "模板ID已存在" },
        { status: 400 },
      );
    }

    const template = await db.permissionTemplate.create({
      data: {
        templateId,
        name,
        description,
        isSystem: false,
        isActive: true,
        createdBy: permissionResult.user?.id || "",
        updatedBy: permissionResult.user?.id || "",
      },
    });

    if (permissions && permissions.length > 0) {
      for (const permId of permissions) {
        try {
          await db.templatePermission.create({
            data: {
              templateId: template.templateId,
              permissionId: permId,
            },
          });
        } catch (error) {
          console.warn(`权限 ${permId} 不存在，跳过`);
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: "权限模板创建成功",
      data: template,
    });
  } catch (error) {
    console.error("创建权限模板失败:", error);
    return NextResponse.json(
      { success: false, error: "创建权限模板失败" },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  const permissionResult = await requirePermission(PERMISSIONS.PERMISSION.EDIT)(
    request,
  );
  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const body = await request.json();
    const { templateId, name, description, permissions } = body;

    if (!templateId) {
      return NextResponse.json(
        { success: false, error: "模板ID不能为空" },
        { status: 400 },
      );
    }

    const existing = await db.permissionTemplate.findUnique({
      where: { templateId },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "模板不存在" },
        { status: 404 },
      );
    }

    if (existing.isSystem) {
      return NextResponse.json(
        { success: false, error: "系统模板不可修改" },
        { status: 403 },
      );
    }

    await db.permissionTemplate.update({
      where: { templateId },
      data: {
        name: name || existing.name,
        description:
          description !== undefined ? description : existing.description,
        updatedBy: permissionResult.user?.id || "",
      },
    });

    if (permissions !== undefined) {
      await db.templatePermission.deleteMany({
        where: { templateId },
      });

      for (const permId of permissions) {
        try {
          await db.templatePermission.create({
            data: {
              templateId,
              permissionId: permId,
            },
          });
        } catch (error) {
          console.warn(`权限 ${permId} 不存在，跳过`);
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: "权限模板更新成功",
    });
  } catch (error) {
    console.error("更新权限模板失败:", error);
    return NextResponse.json(
      { success: false, error: "更新权限模板失败" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  const permissionResult = await requirePermission(
    PERMISSIONS.PERMISSION.DELETE,
  )(request);
  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const templateId = searchParams.get("templateId");

    if (!templateId) {
      return NextResponse.json(
        { success: false, error: "模板ID不能为空" },
        { status: 400 },
      );
    }

    const existing = await db.permissionTemplate.findUnique({
      where: { templateId },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "模板不存在" },
        { status: 404 },
      );
    }

    if (existing.isSystem) {
      return NextResponse.json(
        { success: false, error: "系统模板不可删除" },
        { status: 403 },
      );
    }

    await db.permissionTemplate.delete({
      where: { templateId },
    });

    return NextResponse.json({
      success: true,
      message: "权限模板删除成功",
    });
  } catch (error) {
    console.error("删除权限模板失败:", error);
    return NextResponse.json(
      { success: false, error: "删除权限模板失败" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  const permissionResult = await requirePermission(PERMISSIONS.PERMISSION.EDIT)(
    request,
  );
  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const body = await request.json();
    const { templateId, isActive } = body;

    if (!templateId) {
      return NextResponse.json(
        { success: false, error: "模板ID不能为空" },
        { status: 400 },
      );
    }

    const existing = await db.permissionTemplate.findUnique({
      where: { templateId },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "模板不存在" },
        { status: 404 },
      );
    }

    await db.permissionTemplate.update({
      where: { templateId },
      data: {
        isActive,
        updatedBy: permissionResult.user?.id || "",
      },
    });

    return NextResponse.json({
      success: true,
      message: isActive ? "模板已启用" : "模板已禁用",
    });
  } catch (error) {
    console.error("更新权限模板状态失败:", error);
    return NextResponse.json(
      { success: false, error: "更新权限模板状态失败" },
      { status: 500 },
    );
  }
}
