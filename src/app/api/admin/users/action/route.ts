import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("zhige_token")?.value;
    
    const adminId = await parseUserIdFromCookie(token);

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 }
      );
    }

    const admin = await prisma.user.findUnique({
      where: { id: adminId },
      include: {
        userRoles: {
          include: { role: true },
        },
      },
    });

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 }
      );
    }

    // 检查管理员角色
    const adminRoles = admin.userRoles.map(ur => ur.role.roleId);
    if (!adminRoles.includes("admin") && !adminRoles.includes("super_admin")) {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 }
      );
    }

    const { userId, action } = await request.json();

    if (!userId || !action) {
      return NextResponse.json(
        { success: false, message: "参数不完整" },
        { status: 400 }
      );
    }

    // 检查目标用户
    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: { role: true },
        },
      },
    });

    if (!targetUser) {
      return NextResponse.json(
        { success: false, message: "用户不存在" },
        { status: 404 }
      );
    }

    // 检查是否为超级管理员
    const isSuperAdmin = targetUser.userRoles.some(ur => ur.role.roleId === "super_admin");

    // 超级管理员不能操作其他超级管理员
    if (isSuperAdmin && adminRoles.includes("super_admin") && userId !== adminId) {
      return NextResponse.json(
        { success: false, message: "不能操作其他超级管理员" },
        { status: 403 }
      );
    }

    let updateData: any = {};
    let message = "";

    switch (action) {
      case "ban":
        updateData = { status: "banned" };
        message = "用户已封禁";
        break;
      case "warn":
        updateData = { status: "warning" };
        message = "用户已警告";
        break;
      case "unban":
      case "activate":
        updateData = { status: "active" };
        message = "用户已解除限制";
        break;
      default:
        return NextResponse.json(
          { success: false, message: "无效的操作类型" },
          { status: 400 }
        );
    }

    await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message,
    });
  } catch (error: any) {
    console.error("用户操作失败:", error);
    return NextResponse.json(
      { success: false, message: "操作失败: " + (error.message || error) },
      { status: 500 }
    );
  }
}
