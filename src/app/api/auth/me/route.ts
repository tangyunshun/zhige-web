import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

// 使用 Node.js 运行时以支持 Prisma
export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    let token = null;

    // 首先从 cookie 中获取 token
    const cookieStore = await cookies();
    token = cookieStore.get("zhige_token")?.value;

    // 如果 cookie 中没有 token，尝试从 Authorization header 中获取
    if (!token) {
      const authHeader = request.headers.get("authorization");
      if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.substring(7);
      }
    }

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
      include: { userProfile: true },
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

    // 使用用户的role字段
    let userRole = user.role || "user"; // 默认角色

    console.log(`用户 ${user.username} 的角色：${userRole}`);

    const response = NextResponse.json({
      success: true,
      data: {
        id: user.id,
        role: userRole,
        username: user.username,
        ...user.userProfile,
      },
    });
    response.headers.set("Content-Type", "application/json; charset=utf-8");
    return response;
  } catch (error) {
    console.error("获取用户信息失败:", error);
    const response = NextResponse.json({
      success: false,
      message: "获取用户信息失败",
      error: error instanceof Error ? error.message : "未知错误",
    });
    response.headers.set("Content-Type", "application/json; charset=utf-8");
    return response;
  }
}
