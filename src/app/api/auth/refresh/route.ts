import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

// 使用 Node.js 运行时以支持 Prisma
export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("zhige_token")?.value;

    if (!token) {
      const response = NextResponse.json({ success: false, message: "未登录" });
      response.headers.set("Content-Type", "application/json; charset=utf-8");
      return response;
    }

    // token格式: userId:role:sessionToken
    const tokenParts = token.split(":");
    const userId = tokenParts[0];
    const cookieRole = tokenParts[1];
    const cookieSessionToken = tokenParts[2];

    if (!userId) {
      const response = NextResponse.json({ success: false, message: "未登录" });
      response.headers.set("Content-Type", "application/json; charset=utf-8");
      return response;
    }

    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      const response = NextResponse.json({
        success: false,
        message: "用户不存在",
      });
      response.headers.set("Content-Type", "application/json; charset=utf-8");
      return response;
    }

    // 检查sessionToken是否匹配，实现单点登录控制
    if (cookieSessionToken && user.sessionToken !== cookieSessionToken) {
      // sessionToken不匹配，说明账号在其他设备登录，当前会话被踢出
      // 清除当前cookie
      cookieStore.delete("zhige_token");
      const response = NextResponse.json({
        success: false,
        message: "您的账号已在其他设备登录，当前会话已失效",
        kicked: true,
      });
      response.headers.set("Content-Type", "application/json; charset=utf-8");
      return response;
    }

    // 生成新的sessionToken
    const newSessionToken = crypto.randomUUID();

    // 更新用户的sessionToken
    await db.user.update({
      where: { id: userId },
      data: {
        sessionToken: newSessionToken,
        sessionUpdatedAt: new Date(),
      },
    });

    // 使用用户的role字段
    let userRole = user.role || "user"; // 默认角色

    // 生成新的token
    const newToken = `${user.id}:${userRole}:${newSessionToken}`;

    // 更新cookie
    cookieStore.set("zhige_token", newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24, // 1天
      path: "/",
    });

    const response = NextResponse.json({
      success: true,
      data: {
        accessToken: newToken,
        refreshToken: newToken, // 这里简化处理，实际应该生成不同的refresh token
        user: {
          id: user.id,
          role: userRole,
          username: user.username,
        },
      },
    });
    response.headers.set("Content-Type", "application/json; charset=utf-8");
    return response;
  } catch (error) {
    console.error("刷新Token失败:", error);
    const response = NextResponse.json({
      success: false,
      message: "刷新Token失败",
      error: error instanceof Error ? error.message : "未知错误",
    });
    response.headers.set("Content-Type", "application/json; charset=utf-8");
    return response;
  }
}
