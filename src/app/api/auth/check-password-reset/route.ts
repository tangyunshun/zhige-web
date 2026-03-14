import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// 固定临时密码
const TEMP_PASSWORD = "zhige123456";

// 检查账号密码是否被重置
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { account } = body;

    console.log("check-password-reset API - 收到请求，账号:", account);

    if (!account) {
      return NextResponse.json(
        { success: false, message: "请提供账号" },
        { status: 400 },
      );
    }

    // 查找用户
    const user = await db.user.findFirst({
      where: {
        OR: [
          { username: account },
          { userProfile: { phone: account } },
          { userProfile: { email: account } },
        ],
      },
      include: { userProfile: true },
    });

    console.log("check-password-reset API - 找到用户:", user?.username);
    console.log("check-password-reset API - userProfile:", user?.userProfile);

    if (!user) {
      return NextResponse.json({
        success: true,
        passwordReset: false,
        message: "账号不存在",
      });
    }

    const isPasswordReset = user.userProfile?.passwordReset || false;
    console.log("check-password-reset API - isPasswordReset:", isPasswordReset);

    return NextResponse.json({
      success: true,
      passwordReset: isPasswordReset,
      tempPassword: isPasswordReset ? TEMP_PASSWORD : null,
      message: isPasswordReset ? "密码已被重置" : "正常",
    });
  } catch (error) {
    console.error("检查密码重置状态失败:", error);
    return NextResponse.json(
      { success: false, message: "检查失败" },
      { status: 500 },
    );
  }
}
