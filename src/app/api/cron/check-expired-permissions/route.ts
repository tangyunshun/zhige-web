import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 检查并处理过期权限
// 这个API可以被定时任务调用，例如使用Vercel Cron或外部定时服务
export async function GET(request: NextRequest) {
  try {
    // 验证请求来源（可以通过密钥或其他方式验证）
    const authHeader = request.headers.get("authorization");
    // 这里可以添加密钥验证逻辑
    
    const now = new Date();
    const threeDaysLater = new Date(now);
    threeDaysLater.setDate(threeDaysLater.getDate() + 3);
    
    const oneDayLater = new Date(now);
    oneDayLater.setDate(oneDayLater.getDate() + 1);

    // 1. 处理已过期的权限
    const expiredPermissions = await prisma.userTemporaryPermission.findMany({
      where: {
        isActive: true,
        expiresAt: {
          lte: now,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    // 更新过期权限状态
    for (const perm of expiredPermissions) {
      await prisma.userTemporaryPermission.update({
        where: { id: perm.id },
        data: { isActive: false },
      });

      await prisma.notification.create({
        data: {
          userId: perm.userId,
          type: "permission_expired",
          title: "权限已到期",
          content: `您的权限已到期，如需继续使用请重新申请`,
          isRead: false,
          link: "/profile/settings/permissions",
        },
      });
    }

    // 2. 发送即将到期提醒（3天后到期）
    const expiringIn3Days = await prisma.userTemporaryPermission.findMany({
      where: {
        isActive: true,
        expiresAt: {
          gt: now,
          lte: threeDaysLater,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    for (const perm of expiringIn3Days) {
      // 检查是否已发送过3天提醒
      const existingNotification = await prisma.notification.findFirst({
        where: {
          userId: perm.userId,
          type: "permission_expiring_soon",
          createdAt: {
            gte: new Date(now.getTime() - 24 * 60 * 60 * 1000), // 24小时内
          },
        },
      });

      if (!existingNotification) {
        await prisma.notification.create({
          data: {
            userId: perm.userId,
            type: "permission_expiring_soon",
            title: "权限即将到期",
            content: `您的权限将在3天后到期，请及时续期`,
            isRead: false,
            link: "/profile/settings/permissions",
          },
        });
      }
    }

    // 3. 发送即将到期提醒（1天后到期）
    const expiringIn1Day = await prisma.userTemporaryPermission.findMany({
      where: {
        isActive: true,
        expiresAt: {
          gt: now,
          lte: oneDayLater,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    for (const perm of expiringIn1Day) {
      // 检查是否已发送过1天提醒
      const existingNotification = await prisma.notification.findFirst({
        where: {
          userId: perm.userId,
          type: "permission_expiring_tomorrow",
          createdAt: {
            gte: new Date(now.getTime() - 12 * 60 * 60 * 1000), // 12小时内
          },
        },
      });

      if (!existingNotification) {
        await prisma.notification.create({
          data: {
            userId: perm.userId,
            type: "permission_expiring_tomorrow",
            title: "权限明天到期",
            content: `您的权限将在明天到期，请及时续期`,
            isRead: false,
            link: "/profile/settings/permissions",
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        expired: expiredPermissions.length,
        expiringIn3Days: expiringIn3Days.length,
        expiringIn1Day: expiringIn1Day.length,
      },
    });
  } catch (error) {
    console.error("检查过期权限失败:", error);
    return NextResponse.json(
      { success: false, message: "检查失败" },
      { status: 500 }
    );
  }
}
