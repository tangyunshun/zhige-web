import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    console.log("管理员踢出用户登录...");

    const { id } = await params;

    const user = await db.user.findUnique({
      where: { id },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "用户不存在" },
        { status: 404 },
      );
    }

    // 清空用户的sessionToken，强制用户下线
    await db.user.update({
      where: { id },
      data: {
        sessionToken: null,
        sessionUpdatedAt: new Date(),
      },
    });

    // 更新用户的最后活跃时间，使其显示为离线状态
    const loginDevice = await db.loginDevice.findFirst({
      where: { userId: id },
    });

    if (loginDevice) {
      await db.loginDevice.update({
        where: { id: loginDevice.id },
        data: {
          lastActive: new Date(Date.now() - 20 * 60 * 1000), // 设置为20分钟前，确保显示为离线
        },
      });
    }

    console.log(`管理员踢出用户 ${user.username} (ID: ${id})`);

    return NextResponse.json({
      success: true,
      message: "用户已被踢出登录",
    });
  } catch (error) {
    console.error("踢出用户登录失败:", error);
    return NextResponse.json(
      { success: false, message: "踢出用户登录失败" },
      { status: 500 },
    );
  }
}
