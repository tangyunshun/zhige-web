import { NextResponse } from "next/server";
import { getAuthUser, getUserPermissions, getUserRoleIds } from "@/lib/auth-utils";

// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";

export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 }
      );
    }

    const roleIds = await getUserRoleIds();
    const permissions = await getUserPermissions();

    return NextResponse.json({
      success: true,
      data: {
        userId: user.id,
        username: user.username,
        roles: roleIds,
        permissions,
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
