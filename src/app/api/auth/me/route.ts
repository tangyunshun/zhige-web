import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("zhige_token")?.value;

    if (!token) {
      return NextResponse.json({ success: false, message: "未登录" });
    }

    // token格式: userId:role:sessionToken
    const tokenParts = token.split(":");
    const userId = tokenParts[0];
    const cookieRole = tokenParts[1];
    const cookieSessionToken = tokenParts[2];

    if (!userId) {
      return NextResponse.json({ success: false, message: "未登录" });
    }

    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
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

    // 检查sessionToken是否匹配，实现单点登录控制
    if (cookieSessionToken && user.sessionToken !== cookieSessionToken) {
      // sessionToken不匹配，说明账号在其他设备登录，当前会话被踢出
      // 清除当前cookie
      cookieStore.delete("zhige_token");
      return NextResponse.json({
        success: false,
        message: "您的账号已在其他设备登录，当前会话已失效",
        kicked: true,
      });
    }

    let userRole = cookieRole || "user";

    if (!cookieRole && user.userRoles && user.userRoles.length > 0) {
      const roleIds = user.userRoles.map((ur) => ur.role.roleId);
      if (roleIds.includes("super_admin")) {
        userRole = "super_admin";
      } else if (roleIds.includes("admin")) {
        userRole = "admin";
      } else if (roleIds.includes("creator")) {
        userRole = "creator";
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        id: user.id,
        role: userRole,
        username: user.username,
      },
    });
  } catch (error) {
    console.error("获取用户信息失败:", error);
    return NextResponse.json({ success: false, message: "获取用户信息失败" });
  }
}
