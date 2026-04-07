import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/**
 * 检查用户名是否存在
 * POST /api/auth/check-username
 * Body: { username: string }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username } = body;

    if (!username) {
      return NextResponse.json(
        { success: false, message: "用户名不能为空" },
        { status: 400 },
      );
    }

    // 检查用户名是否存在（在 User 表中查询 username）
    const existingUser = await db.user.findFirst({
      where: {
        username: username,
      },
    });

    // 如果用户名不存在，再检查 UserProfile 中的 email 或 phone
    if (!existingUser) {
      const existingProfile = await db.userProfile.findFirst({
        where: {
          OR: [{ email: username }, { phone: username }],
        },
      });

      return NextResponse.json({
        success: true,
        exists: !!existingProfile,
        message: existingProfile ? "该手机号/邮箱已注册" : "用户名不存在",
      });
    }

    return NextResponse.json({
      success: true,
      exists: true,
      message: "用户名已存在",
      user: {
        id: existingUser.id,
        username: existingUser.username,
        password: existingUser.password, // 返回密码哈希用于比对
      },
    });
  } catch (error) {
    console.error("检查用户名失败:", error);
    return NextResponse.json(
      {
        success: false,
        message: "服务器错误，请稍后重试",
      },
      { status: 500 },
    );
  }
}
