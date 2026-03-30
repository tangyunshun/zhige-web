import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
// 用户操作API
export async function POST(request: NextRequest) {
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

    // 相关模型不存在
    return NextResponse.json(
      { success: false, message: "功能暂未实现" },
      { status: 501 },
    );
  } catch (error: any) {
    console.error("用户操作失败:", error);
    return NextResponse.json(
      { success: false, message: "操作失败: " + (error.message || error) },
      { status: 500 },
    );
  }
}
