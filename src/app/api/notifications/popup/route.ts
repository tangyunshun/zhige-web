import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

export async function GET(request: NextRequest) {
  try {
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

    const popupNotifications = await prisma.popupNotification.findMany({
      where: {
        userId: userId,
        is_dismissed: false,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (popupNotifications.length > 0) {
      await prisma.popupNotification.updateMany({
        where: {
          id: {
            in: popupNotifications.map((n) => n.id),
          },
        },
        data: {
          is_dismissed: true,
          dismissed_at: new Date(),
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: popupNotifications,
    });
  } catch (error) {
    console.error("获取弹窗通知失败:", error);
    return NextResponse.json(
      { success: false, message: "获取弹窗通知失败" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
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

    const { notificationId } = await request.json();

    if (!notificationId) {
      return NextResponse.json(
        { success: false, message: "通知ID不能为空" },
        { status: 400 },
      );
    }

    await prisma.popupNotification.updateMany({
      where: {
        id: notificationId,
        userId: userId,
      },
      data: {
        is_dismissed: true,
        dismissed_at: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: "通知已关闭",
    });
  } catch (error) {
    console.error("关闭弹窗通知失败:", error);
    return NextResponse.json(
      { success: false, message: "关闭弹窗通知失败" },
      { status: 500 },
    );
  }
}
