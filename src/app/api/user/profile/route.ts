import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(): Promise<Response> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("zhige_token")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    const decoded = decodeURIComponent(token);
    const parts = decoded.split(":");
    const userId = parts[0];
    const cookieRole = parts[1];
    const cookieSessionToken = parts[2];

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userProfile: true,
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "用户不存在" },
        { status: 404 },
      );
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

    const normalizedRole = role.toLowerCase().replace("-", "_");

    const userInfo = {
      id: user.id,
      username: user.username,
      role: normalizedRole,
      avatar: user.userProfile?.avatar,
      nickname: user.userProfile?.nickname || user.username,
      level: user.userProfile?.level || 1,
      points: user.userProfile?.points || 0,
      ageRange: user.userProfile?.ageRange,
      location: user.userProfile?.location,
    };

    return NextResponse.json({
      success: true,
      user: userInfo,
    });
  } catch (error) {
    console.error("获取用户信息失败:", error);
    return NextResponse.json(
      { success: false, message: "获取用户信息失败" },
      { status: 500 },
    );
  }
}
