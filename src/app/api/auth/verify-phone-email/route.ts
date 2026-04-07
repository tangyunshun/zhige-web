import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/**
 * 验证手机号/邮箱是否绑定到指定用户名
 * POST /api/auth/verify-phone-email
 * Body: { username: string, phoneOrEmail: string }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, phoneOrEmail } = body;

    if (!username || !phoneOrEmail) {
      return NextResponse.json(
        { success: false, message: "用户名和手机号/邮箱不能为空" },
        { status: 400 },
      );
    }

    // 检查用户名是否存在
    const user = await db.user.findFirst({
      where: { username },
      include: { userProfile: true },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "用户名不存在" },
        { status: 404 },
      );
    }

    // 检查手机号或邮箱是否已绑定到其他账号
    const isPhone = /^1[3-9]\d{9}$/.test(phoneOrEmail);
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(phoneOrEmail);

    if (isPhone) {
      // 检查手机号是否被其他账号绑定
      const existingPhone = await db.userProfile.findFirst({
        where: {
          phone: phoneOrEmail,
          userId: { not: user.id },
        },
      });

      if (existingPhone) {
        return NextResponse.json({
          success: false,
          message: "此手机号已绑定其他账号",
          bound: false,
        });
      }

      // 检查是否已绑定到当前账号
      if (user.userProfile?.phone === phoneOrEmail) {
        return NextResponse.json({
          success: true,
          message: "手机号验证通过",
          bound: true,
          needsBinding: false,
        });
      }

      // 手机号未绑定，可以绑定到当前账号
      return NextResponse.json({
        success: true,
        message: "系统检测到您输入的手机号未与当前账号绑定，将自动为您绑定",
        bound: false,
        needsBinding: true,
      });
    } else if (isEmail) {
      // 检查邮箱是否被其他账号绑定
      const existingEmail = await db.userProfile.findFirst({
        where: {
          email: phoneOrEmail,
          userId: { not: user.id },
        },
      });

      if (existingEmail) {
        return NextResponse.json({
          success: false,
          message: "此邮箱已绑定其他账号",
          bound: false,
        });
      }

      // 检查是否已绑定到当前账号
      if (user.userProfile?.email === phoneOrEmail) {
        return NextResponse.json({
          success: true,
          message: "邮箱验证通过",
          bound: true,
          needsBinding: false,
        });
      }

      // 邮箱未绑定，可以绑定到当前账号
      return NextResponse.json({
        success: true,
        message: "系统检测到您输入的邮箱未与当前账号绑定，将自动为您绑定",
        bound: false,
        needsBinding: true,
      });
    } else {
      return NextResponse.json(
        { success: false, message: "请输入有效的手机号或邮箱" },
        { status: 400 },
      );
    }
  } catch (error) {
    console.error("验证手机号/邮箱失败:", error);
    return NextResponse.json(
      {
        success: false,
        message: "服务器错误，请稍后重试",
      },
      { status: 500 },
    );
  }
}
