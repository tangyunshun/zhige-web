"use server";

import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("zhige_token")?.value;

    if (!userId) {
      return { success: false, message: "未登录" };
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { userProfile: true },
    });

    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    return {
      success: true,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        avatar: user.userProfile?.avatar,
        nickname: user.userProfile?.nickname || "",
        level: user.userProfile?.level || 1,
        userProfile: user.userProfile ? {
          points: user.userProfile.points || 0,
          avatar: user.userProfile.avatar,
          nickname: user.userProfile.nickname,
          level: user.userProfile.level,
        } : null,
      },
    };
  } catch (error) {
    console.error("获取当前用户失败:", error);
    return { success: false, message: "获取用户信息失败" };
  }
}
