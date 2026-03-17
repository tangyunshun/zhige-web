import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth-utils";

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    // 更新用户的登录设备最后活跃时间
    await prisma.loginDevice.updateMany({
      where: {
        userId: user.id,
        isActive: true,
      },
      data: {
        lastActive: new Date(),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("更新活跃时间失败:", error);
    return NextResponse.json({ error: "更新失败" }, { status: 500 });
  }
}
