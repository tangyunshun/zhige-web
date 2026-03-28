import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { db } from "@/lib/db";
import { PERMISSIONS } from "@/config/permission-constants";

async function checkPermission(request: NextRequest, requiredPermission: string) {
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
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ templateId: string }> }
) {
  const { templateId } = await params;
  const permissionResult = await checkPermission(request, PERMISSIONS.PERMISSION.EDIT);
  
  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status }
    );
  }

  try {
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

    const existing = await db.templatePermission.findUnique({
      where: {
        templateId_permissionId: {
          templateId,
          permissionId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "权限已存在于模板中" },
        { status: 400 }
      );
    }

    const templatePermission = await db.templatePermission.create({
      data: {
        templateId,
        permissionId,
      },
      include: {
        permission: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "权限添加成功",
      data: {
        permission: {
          permissionId: templatePermission.permission.permissionId,
          name: templatePermission.permission.name,
          module: templatePermission.permission.module,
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

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ templateId: string }> }
) {
  const { templateId } = await params;
  const permissionResult = await checkPermission(request, PERMISSIONS.PERMISSION.EDIT);
  
  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status }
    );
  }

  try {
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

    if (template.isSystem) {
      return NextResponse.json(
        { success: false, error: "系统模板的权限不可删除" },
        { status: 403 }
      );
    }

    const existing = await db.templatePermission.findUnique({
      where: {
        templateId_permissionId: {
          templateId,
          permissionId,
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "权限不在该模板中" },
        { status: 404 }
      );
    }

    await db.templatePermission.delete({
      where: {
        templateId_permissionId: {
          templateId,
          permissionId,
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "权限移除成功",
    });
  } catch (error) {
    console.error("从模板移除权限失败:", error);
    return NextResponse.json(
      { success: false, error: "从模板移除权限失败" },
      { status: 500 }
    );
  }
}
