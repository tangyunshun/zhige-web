import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

async function getDb() {
  const { db } = await import("@/lib/db");
  return db;
}

export async function GET(request: NextRequest) {
  try {
    const db = await getDb();
    const cookieStore = await cookies();
    const userId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: { role: true },
          where: {
            role: {
              isActive: true,
            },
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

    const roles = user.userRoles.map((ur) => ({
      roleId: ur.role.roleId,
      name: ur.role.name,
      description: ur.role.description,
    }));

    return NextResponse.json({
      success: true,
      data: {
        roles,
      },
    });
  } catch (error) {
    console.error("获取用户角色失败:", error);
    return NextResponse.json(
      { success: false, message: "获取用户角色失败" },
      { status: 500 },
    );
  }
}
