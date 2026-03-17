import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

export async function POST(request: NextRequest) {
  try {
    const admin = await getAuthUser();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    if (admin.role !== "admin" && admin.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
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

    await db.user.updateMany({
      where: { id: { in: userIds } },
      data: updateData,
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
