import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";
import { initializeSystemTemplates } from "@/lib/permission-templates";

// 初始化系统权限模板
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

    // 只有超级管理员可以初始化系统模板
    if (!userRoles.includes("super_admin")) {
      return NextResponse.json(
        { success: false, error: "权限不足，需要超级管理员权限" },
        { status: 403 }
      );
    }

    const results = await initializeSystemTemplates(db, user.id);

    return NextResponse.json({
      success: true,
      message: `系统模板初始化完成：创建 ${results.created} 个，更新 ${results.updated} 个`,
      data: results,
    });
  } catch (error) {
    console.error("初始化系统模板失败:", error);
    return NextResponse.json(
      { success: false, error: "初始化系统模板失败" },
      { status: 500 }
    );
  }
}

// 获取初始化状态
export async function GET(request: NextRequest) {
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
      return NextResponse.json(
        { success: false, error: "权限不足" },
        { status: 403 }
      );
    }

    // 检查系统模板数量
    const systemTemplatesCount = await db.permissionTemplate.count({
      where: { isSystem: true },
    });

    const totalTemplatesCount = await db.permissionTemplate.count();

    return NextResponse.json({
      success: true,
      data: {
        isInitialized: systemTemplatesCount > 0,
        systemTemplatesCount,
        totalTemplatesCount,
      },
    });
  } catch (error) {
    console.error("获取初始化状态失败:", error);
    return NextResponse.json(
      { success: false, error: "获取初始化状态失败" },
      { status: 500 }
    );
  }
}
