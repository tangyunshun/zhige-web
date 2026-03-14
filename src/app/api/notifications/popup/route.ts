import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

// 获取未显示的弹窗通知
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

    // 获取未显示且未关闭的弹窗通知
    const popupNotifications = await prisma.popupNotification.findMany({
      where: {
        userId: userId,
        isShown: false,
        isDismissed: false,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // 标记为已显示
    if (popupNotifications.length > 0) {
      await prisma.popupNotification.updateMany({
        where: {
          id: {
            in: popupNotifications.map((n) => n.id),
          },
        },
        data: {
          isShown: true,
          shownAt: new Date(),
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

// 关闭弹窗通知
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

    // 关闭通知
    await prisma.popupNotification.updateMany({
      where: {
        id: notificationId,
        userId: userId,
      },
      data: {
        isDismissed: true,
        dismissedAt: new Date(),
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
