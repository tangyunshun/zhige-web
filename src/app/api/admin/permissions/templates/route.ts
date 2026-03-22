import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/permission-check";
import { PERMISSIONS } from "@/config/permission-constants";
import { nanoid } from "nanoid";

export async function GET(request: NextRequest) {
  const permissionResult = await requireAnyPermission([
    PERMISSIONS.PERMISSION.LIST,
    PERMISSIONS.ADMIN.ACCESS,
  ]);

  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get("includeInactive") === "true";

    const templates = await db.permissionTemplate.findMany({
      where: includeInactive ? {} : { isActive: true },
      include: {
        items: {
          include: {
            permission: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const formattedTemplates = templates.map((template) => ({
      ...template,
      permissions: template.items.map((item) => item.permission),
    }));

    return NextResponse.json({
      success: true,
      data: formattedTemplates,
    });
  } catch (error) {
    console.error("获取权限模板列表失败:", error);
    return NextResponse.json(
      { success: false, error: "获取权限模板列表失败" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const permissionResult = await requireAnyPermission([
    PERMISSIONS.PERMISSION.EDIT,
    PERMISSIONS.ADMIN.ACCESS,
  ]);

  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const body = await request.json();
    const { name, description, permissions } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: "模板名称不能为空" },
        { status: 400 },
      );
    }

    const templateId = `tpl_${nanoid(12)}`;

    const template = await db.permissionTemplate.create({
      data: {
        templateId,
        name,
        description,
        isActive: true,
        createdBy: permissionResult.user?.userId || "system",
      },
    });

    if (permissions && Array.isArray(permissions) && permissions.length > 0) {
      await db.permissionTemplateItem.createMany({
        data: permissions.map((permissionId: string) => ({
          templateId: template.templateId,
          permissionId,
        })),
      });
    }

    return NextResponse.json({
      success: true,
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
  const permissionResult = await requireAnyPermission([
    PERMISSIONS.PERMISSION.EDIT,
    PERMISSIONS.ADMIN.ACCESS,
  ]);

  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const body = await request.json();
    const { id, name, description, permissions } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "模板ID不能为空" },
        { status: 400 },
      );
    }

    const template = await db.permissionTemplate.update({
      where: { templateId: id },
      data: {
        name,
        description,
        updatedBy: permissionResult.user?.userId || "system",
      },
    });

    if (permissions && Array.isArray(permissions)) {
      await db.permissionTemplateItem.deleteMany({
        where: { templateId: id },
      });

      if (permissions.length > 0) {
        await db.permissionTemplateItem.createMany({
          data: permissions.map((permissionId: string) => ({
            templateId: id,
            permissionId,
          })),
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: template,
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
  const permissionResult = await requireAnyPermission([
    PERMISSIONS.PERMISSION.DELETE,
    PERMISSIONS.ADMIN.ACCESS,
  ]);

  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "模板ID不能为空" },
        { status: 400 },
      );
    }

    await db.permissionTemplateItem.deleteMany({
      where: { templateId: id },
    });

    await db.permissionTemplate.delete({
      where: { templateId: id },
    });

    return NextResponse.json({
      success: true,
      message: "模板已删除",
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
  const permissionResult = await requireAnyPermission([
    PERMISSIONS.PERMISSION.EDIT,
    PERMISSIONS.ADMIN.ACCESS,
  ]);

  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const body = await request.json();
    const { id, isActive } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "模板ID不能为空" },
        { status: 400 },
      );
    }

    const template = await db.permissionTemplate.update({
      where: { templateId: id },
      data: {
        isActive,
        updatedBy: permissionResult.user?.userId || "system",
      },
    });

    return NextResponse.json({
      success: true,
      data: template,
    });
  } catch (error) {
    console.error("更新权限模板状态失败:", error);
    return NextResponse.json(
      { success: false, error: "更新权限模板状态失败" },
      { status: 500 },
    );
  }
}
