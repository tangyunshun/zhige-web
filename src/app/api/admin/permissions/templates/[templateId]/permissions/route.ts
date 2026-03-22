import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

// 添加权限到模板
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ templateId: string }> }
) {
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

    const { templateId } = await params;
    const body = await request.json();
    const { permissionId } = body;

    if (!permissionId) {
      return NextResponse.json(
        { success: false, error: "权限ID不能为空" },
        { status: 400 }
      );
    }

    const template = await db.permissionTemplate.findUnique({
      where: { templateId },
    });

    if (!template) {
      return NextResponse.json(
        { success: false, error: "模板不存在" },
        { status: 404 }
      );
    }

    const permission = await db.permission.findUnique({
      where: { permissionId },
    });

    if (!permission) {
      return NextResponse.json(
        { success: false, error: "权限不存在" },
        { status: 404 }
      );
    }

    const existingItem = await db.permissionTemplateItem.findUnique({
      where: {
        templateId_permissionId: {
          templateId,
          permissionId,
        },
      },
    });

    if (existingItem) {
      return NextResponse.json(
        { success: false, error: "该权限已存在于模板中" },
        { status: 400 }
      );
    }

    const item = await db.permissionTemplateItem.create({
      data: {
        templateId,
        permissionId,
      },
      include: {
        permission: true,
      },
    });

    await db.permissionTemplate.update({
      where: { templateId },
      data: { updatedAt: new Date(), updatedBy: user.id },
    });

    return NextResponse.json({
      success: true,
      data: {
        permission: {
          permissionId: item.permission.permissionId,
          name: item.permission.name,
          module: item.permission.module,
        },
      },
    });
  } catch (error) {
    console.error("添加权限到模板失败:", error);
    return NextResponse.json(
      { success: false, error: "添加权限到模板失败" },
      { status: 500 }
    );
  }
}

// 从模板移除权限
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ templateId: string }> }
) {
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

    const { templateId } = await params;
    const { searchParams } = new URL(request.url);
    const permissionId = searchParams.get("permissionId");

    if (!permissionId) {
      return NextResponse.json(
        { success: false, error: "权限ID不能为空" },
        { status: 400 }
      );
    }

    const template = await db.permissionTemplate.findUnique({
      where: { templateId },
    });

    if (!template) {
      return NextResponse.json(
        { success: false, error: "模板不存在" },
        { status: 404 }
      );
    }

    const existingItem = await db.permissionTemplateItem.findUnique({
      where: {
        templateId_permissionId: {
          templateId,
          permissionId,
        },
      },
    });

    if (!existingItem) {
      return NextResponse.json(
        { success: false, error: "该权限不存在于模板中" },
        { status: 404 }
      );
    }

    await db.permissionTemplateItem.delete({
      where: {
        templateId_permissionId: {
          templateId,
          permissionId,
        },
      },
    });

    await db.permissionTemplate.update({
      where: { templateId },
      data: { updatedAt: new Date(), updatedBy: user.id },
    });

    return NextResponse.json({
      success: true,
      message: "权限已从模板中移除",
    });
  } catch (error) {
    console.error("从模板移除权限失败:", error);
    return NextResponse.json(
      { success: false, error: "从模板移除权限失败" },
      { status: 500 }
    );
  }
}
