import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 }
      );
    }

    // 临时权限模型不存在
    return NextResponse.json({
      success: true,
      data: {
        userId: user.id,
        username: user.username,
        permissions: [],
        temporaryPermissions: [],
      },
    });
  } catch (error) {
    console.error("获取用户权限失败:", error);
    return NextResponse.json(
      { success: false, error: "获取用户权限失败" },
      { status: 500 }
    );
  }
}
