import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 撤销权限申请
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: requestId } = await params;

    // 获取token
    const token = request.cookies.get("zhige_token")?.value;
    if (!token) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 }
      );
    }

    // 解析token
    const decoded = decodeURIComponent(token);
    const parts = decoded.split(":");
    const userId = parts[0];

    // 查找申请记录
    const permissionRequest = await prisma.permissionRequest.findFirst({
      where: {
        id: requestId,
        userId: userId,
      },
    });

    if (!permissionRequest) {
      return NextResponse.json(
        { success: false, message: "申请记录不存在" },
        { status: 404 }
      );
    }

    // 检查状态是否允许撤销
    if (permissionRequest.status !== "pending") {
      return NextResponse.json(
        { success: false, message: "该申请已无法撤销" },
        { status: 400 }
      );
    }

    // 更新申请状态为已撤销，并记录撤销时间
    await prisma.permissionRequest.update({
      where: { id: requestId },
      data: {
        status: "cancelled",
        reviewedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: "申请已撤销",
    });
  } catch (error) {
    console.error("撤销权限申请失败:", error);
    return NextResponse.json(
      { success: false, message: "撤销申请失败，请重试" },
      { status: 500 }
    );
  }
}
