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

    let userId = cookieValue;
    if (cookieValue.includes(":")) {
      userId = cookieValue.split(":")[0];
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ success: false, message: "用户不存在" });
    }

    let role = "user";
    if (user.userRoles && user.userRoles.length > 0) {
      const roleIds = user.userRoles.map((ur) => ur.role.roleId);
      if (roleIds.includes("super_admin")) {
        role = "super_admin";
      } else if (roleIds.includes("admin")) {
        role = "admin";
      } else if (roleIds.includes("creator")) {
        role = "creator";
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        id: user.id,
        username: user.username,
        role,
      },
    });
  } catch (error) {
    console.error("验证用户失败:", error);
    return NextResponse.json({ success: false, message: "验证失败" });
  }
}
