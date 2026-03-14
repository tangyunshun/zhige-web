import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

// 验证管理员权限
async function verifyAdmin(request: NextRequest) {
  const cookieStore = await cookies();
  const adminId = await parseUserIdFromCookie(
    cookieStore.get("zhige_token")?.value,
  );

  if (!adminId) {
    return { success: false, message: "未登录", status: 401 };
  }

  const admin = await db.user.findUnique({
    where: { id: adminId },
    include: {
      userRoles: {
        include: {
          role: true,
        },
      },
    },
  });

  if (!admin) {
    return { success: false, message: "用户不存在", status: 404 };
  }

  // 从UserRole表中获取用户角色
  let adminRole = "user";
  if (admin.userRoles && admin.userRoles.length > 0) {
    const roleIds = admin.userRoles.map((ur) => ur.role.roleId);
    if (roleIds.includes("super_admin")) {
      adminRole = "super_admin";
    } else if (roleIds.includes("admin")) {
      adminRole = "admin";
    }
  }

  if (adminRole !== "admin" && adminRole !== "super_admin") {
    return { success: false, message: "权限不足", status: 403 };
  }

  return { success: true, adminId, adminRole };
}

// 批量操作用户
export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAdmin(request);
    if (!auth.success) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status },
      );
    }

    const body = await request.json();
    const { userIds, action } = body;

    if (!Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json(
        { success: false, message: "请选择要操作的用户" },
        { status: 400 },
      );
    }

    // 检查用户是否存在
    const existingUsers = await db.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, username: true },
    });

    if (existingUsers.length !== userIds.length) {
      return NextResponse.json(
        { success: false, message: "部分用户不存在" },
        { status: 404 },
      );
    }

    // 执行批量操作
    let updateData: any = {};
    let actionDescription = "";

    switch (action) {
      case "activate":
        updateData.status = "active";
        actionDescription = "批量启用用户";
        break;
      case "ban":
        updateData.status = "banned";
        actionDescription = "批量禁用用户";
        break;
      default:
        return NextResponse.json(
          { success: false, message: "不支持的操作类型" },
          { status: 400 },
        );
    }

    // 执行更新
    await db.user.updateMany({
      where: { id: { in: userIds } },
      data: updateData,
    });

    // 记录操作日志
    await db.adminLog.create({
      data: {
        adminId: auth.adminId,
        action: `batch_${action}`,
        description: `${actionDescription}：${existingUsers.map((u) => u.username).join(", ")}`,
      },
    });

    return NextResponse.json({
      success: true,
      message: `${actionDescription}成功`,
      data: { affectedCount: userIds.length },
    });
  } catch (error) {
    console.error("批量操作失败:", error);
    return NextResponse.json(
      { success: false, message: "批量操作失败" },
      { status: 500 },
    );
  }
}
