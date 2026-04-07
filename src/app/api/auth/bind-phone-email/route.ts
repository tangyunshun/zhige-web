import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/**
 * 绑定手机号/邮箱到指定用户名
 * POST /api/auth/bind-phone-email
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

    const isPhone = /^1[3-9]\d{9}$/.test(phoneOrEmail);
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(phoneOrEmail);

    if (!isPhone && !isEmail) {
      return NextResponse.json(
        { success: false, message: "请输入有效的手机号或邮箱" },
        { status: 400 },
      );
    }

    // 检查手机号/邮箱是否已被其他账号绑定
    if (isPhone) {
      const existingPhone = await db.userProfile.findFirst({
        where: {
          phone: phoneOrEmail,
          userId: { not: user.id },
        },
      });

      if (existingPhone) {
        return NextResponse.json(
          { success: false, message: "此手机号已绑定其他账号" },
          { status: 400 },
        );
      }
    } else {
      const existingEmail = await db.userProfile.findFirst({
        where: {
          email: phoneOrEmail,
          userId: { not: user.id },
        },
      });

      if (existingEmail) {
        return NextResponse.json(
          { success: false, message: "此邮箱已绑定其他账号" },
          { status: 400 },
        );
      }
    }

    // 确保 UserProfile 存在
    let userProfile = user.userProfile;
    if (!userProfile) {
      userProfile = await db.userProfile.create({
        data: {
          userId: user.id,
        },
      });
    }

    // 绑定手机号或邮箱
    if (isPhone) {
      await db.userProfile.update({
        where: { userId: user.id },
        data: { phone: phoneOrEmail },
      });
    } else {
      await db.userProfile.update({
        where: { userId: user.id },
        data: { email: phoneOrEmail },
      });
    }

    return NextResponse.json({
      success: true,
      message: `${isPhone ? "手机号" : "邮箱"}绑定成功`,
    });
  } catch (error) {
    console.error("绑定手机号/邮箱失败:", error);
    return NextResponse.json(
      {
        success: false,
        message: "服务器错误，请稍后重试",
      },
      { status: 500 },
    );
  }
}
