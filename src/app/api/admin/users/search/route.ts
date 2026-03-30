import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/permission-check";
import { PERMISSIONS } from "@/config/permission-constants";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  const permissionResult = await requireAnyPermission([
    PERMISSIONS.USER.LIST,
    PERMISSIONS.ADMIN.ACCESS,
  ]);

  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const keyword = searchParams.get("keyword");

    if (!keyword || keyword.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "搜索关键词不能为空" },
        { status: 400 }
      );
    }

    const users = await db.user.findMany({
      where: {
        OR: [
          { username: { contains: keyword } },
          { userProfile: { nickname: { contains: keyword } } },
          { userProfile: { email: { contains: keyword } } },
        ],
      },
      select: {
        id: true,
        username: true,
        userProfile: {
          select: {
            nickname: true,
            email: true,
            ageRange: true,
            location: true,
          },
        },
      },
      take: 10,
      orderBy: { createdAt: "desc" },
    });

    const formattedUsers = users.map((u) => ({
      id: u.id,
      name: u.userProfile?.nickname || u.username,
      email: u.userProfile?.email || null,
      ageRange: u.userProfile?.ageRange,
      location: u.userProfile?.location,
    }));

    return NextResponse.json({
      success: true,
      data: formattedUsers,
    });
  } catch (error) {
    console.error("搜索用户失败:", error);
    return NextResponse.json(
      { success: false, error: "搜索用户失败" },
      { status: 500 }
    );
  }
}
