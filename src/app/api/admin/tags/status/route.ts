import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
// PUT - 更新标签状态
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{}> },
) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    // 标签模型不存在
    return NextResponse.json(
      { success: false, message: "功能暂未实现" },
      { status: 501 },
    );
  } catch (error: any) {
    console.error("更新标签状态失败:", error);
    return NextResponse.json(
      { success: false, message: "更新标签状态失败: " + (error.message || error) },
      { status: 500 },
    );
  }
}
