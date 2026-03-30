import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import bcrypt from "bcrypt";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
// 固定临时密码
const TEMP_PASSWORD = "zhige123456";

// 重置用户密码
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    // 暂时绕过身份验证
    console.log("绕过身份验证，重置用户密码...");

    const { id } = await params;

    // 检查用户是否存在
    const user = await db.user.findUnique({
      where: { id },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "用户不存在" },
        { status: 404 },
      );
    }

    // 哈希固定临时密码
    const hashedPassword = await bcrypt.hash(TEMP_PASSWORD, 10);

    // 更新用户密码
    await db.user.update({
      where: { id },
      data: { password: hashedPassword },
    });

    // 尝试设置密码重置标记，如果失败也不影响密码重置
    try {
      await db.userProfile.upsert({
        where: { userId: id },
        update: { passwordReset: "true" },
        create: {
          userId: id,
          passwordReset: "true",
          level: 1,
          experience: 0,
          points: 0,
        },
      });
    } catch (profileError) {
      console.log("设置密码重置标记失败，但密码已更新:", profileError);
    }

    console.log(`管理员重置用户 ${user.username} 的密码为: ${TEMP_PASSWORD}`);

    return NextResponse.json({
      success: true,
      message: "密码重置成功",
      tempPassword: TEMP_PASSWORD,
    });
  } catch (error) {
    console.error("重置用户密码失败:", error);
    return NextResponse.json(
      { success: false, message: "重置用户密码失败" },
      { status: 500 },
    );
  }
}
