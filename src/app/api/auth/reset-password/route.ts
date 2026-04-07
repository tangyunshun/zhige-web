import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/**
 * 重置密码 API
 * POST /api/auth/reset-password
 * Body: { username: string, newPassword: string }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, newPassword } = body;

    if (!username || !newPassword) {
      return NextResponse.json(
        { success: false, message: "用户名和新密码不能为空" },
        { status: 400 },
      );
    }

    // 检查用户是否存在
    const user = await db.user.findFirst({
      where: { username },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "用户不存在" },
        { status: 404 },
      );
    }

    // 更新密码
    await db.user.update({
      where: { id: user.id },
      data: { password: newPassword },
    });

    console.log(`用户 ${username} 密码已重置`);

    return NextResponse.json({
      success: true,
      message: "密码重置成功",
    });
  } catch (error) {
    console.error("重置密码失败:", error);
    return NextResponse.json(
      {
        success: false,
        message: "服务器错误，请稍后重试",
      },
      { status: 500 },
    );
  }
}
