import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 },
      );
    }

    const { id } = await params;

    const permissionRequest = await db.permissionRequest.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });

    if (!permissionRequest) {
      return NextResponse.json(
        { success: false, error: "申请不存在" },
        { status: 404 },
      );
    }

    if (permissionRequest.status !== "pending") {
      return NextResponse.json(
        { success: false, error: "只能取消待审核的申请" },
        { status: 400 },
      );
    }

    await db.permissionRequest.update({
      where: { id },
      data: {
        status: "cancelled",
      },
    });

    return NextResponse.json({
      success: true,
      message: "申请已取消",
    });
  } catch (error) {
    console.error("取消权限申请失败:", error);
    return NextResponse.json(
      { success: false, error: "取消权限申请失败" },
      { status: 500 },
    );
  }
}
