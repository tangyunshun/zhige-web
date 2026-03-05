"use server";

import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

interface UserProfileResult {
  success: boolean;
  message: string;
  user?: any;
}

export async function GET(): Promise<Response> {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("zhige_token")?.value;

    if (!userId) {
      return new Response(JSON.stringify({ success: false, message: "未登录" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    // 获取用户基本信息
    const user = await prisma.User.findUnique({
      where: { id: userId },
      include: {
        userProfile: true,
      },
    });

    if (!user) {
      return new Response(JSON.stringify({ success: false, message: "用户不存在" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    // 统一角色名称格式：转换为小写+下划线
    const normalizedRole = user.role.toLowerCase().replace('-', '_');

    const userInfo = {
      id: user.id,
      username: user.username,
      role: normalizedRole as any,
      avatar: user.userProfile?.avatar,
      nickname: user.userProfile?.nickname || user.username,
      level: user.userProfile?.level || 1,
      points: user.userProfile?.points || 0,
    };

    return new Response(JSON.stringify(userInfo), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("获取用户信息失败:", error);
    return new Response(JSON.stringify({ success: false, message: "获取用户信息失败" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
