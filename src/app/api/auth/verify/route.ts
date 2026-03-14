import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const cookieValue = cookieStore.get("zhige_token")?.value;

    if (!cookieValue) {
      return NextResponse.json({ success: false, message: "未登录" });
    }

    // 解析 cookie 值（格式：userId:role）
    let userId = cookieValue;
    if (cookieValue.includes(":")) {
      userId = cookieValue.split(":")[0];
    }

    // 验证用户是否存在
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, username: true, role: true },
    });

    if (!user) {
      return NextResponse.json({ success: false, message: "用户不存在" });
    }

    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    console.error("验证用户失败:", error);
    return NextResponse.json({ success: false, message: "验证失败" });
  }
}
