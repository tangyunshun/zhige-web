import { prisma } from "./prisma";

interface NotificationData {
  userId: string;
  type: string;
  title: string;
  content: string;
  link?: string;
  senderId?: string;
  metadata?: any;
}

class NotificationService {
  /**
   * 发送通知
   */
  async sendNotification(data: NotificationData) {
    try {
      const notification = await prisma.notification.create({
        data: {
          userId: data.userId,
          type: data.type,
          title: data.title,
          content: data.content,
          link: data.link,
          senderId: data.senderId,
          metadata: data.metadata ? JSON.stringify(data.metadata) : null,
        },
      });
      return notification;
    } catch (error) {
      console.error("发送通知失败:", error);
      throw error;
    }
  }

  /**
   * 发送权限申请提交通知给管理员
   */
  async sendPermissionRequestNotification(
    userId: string,
    permissionName: string,
  ) {
    // 获取所有管理员
    const admins = await prisma.user.findMany({
      where: {
        userRoles: {
          some: {
            role: {
              roleId: {
                in: ["admin", "super_admin"],
              },
            },
          },
        },
      },
      select: {
        id: true,
      },
    });

    // 为每个管理员发送通知
    for (const admin of admins) {
      await this.sendNotification({
        userId: admin.id,
        type: "permission_request",
        title: "新的权限申请",
        content: `有用户提交了权限申请：${permissionName}`,
        link: "/admin/permissions/requests",
        metadata: {
          userId,
          permissionName,
        },
      });
    }
  }

  /**
   * 发送权限申请状态变化通知给用户
   */
  async sendPermissionRequestStatusNotification(
    userId: string,
    permissionName: string,
    status: "approved" | "rejected",
    reviewNote?: string,
  ) {
    await this.sendNotification({
      userId,
      type: "permission_request_status",
      title: status === "approved" ? "权限申请已批准" : "权限申请已拒绝",
      content:
        status === "approved"
          ? `您申请的权限 ${permissionName} 已被批准`
          : `您申请的权限 ${permissionName} 已被拒绝${reviewNote ? `，原因：${reviewNote}` : ""}`,
      link: "/profile/settings/permissions",
      metadata: {
        permissionName,
        status,
        reviewNote,
      },
    });
  }

  /**
   * 获取用户未读通知数量
   */
  async getUnreadCount(userId: string) {
    try {
      const count = await prisma.notification.count({
        where: {
          userId,
          isRead: false,
        },
      });
      return count;
    } catch (error) {
      console.error("获取未读通知数量失败:", error);
      return 0;
    }
  }

  /**
   * 标记通知为已读
   */
  async markAsRead(notificationIds: number[], userId: string) {
    try {
      await prisma.notification.updateMany({
        where: {
          id: { in: notificationIds },
          userId,
        },
        data: {
          isRead: true,
          readAt: new Date(),
        },
      });
    } catch (error) {
      console.error("标记通知为已读失败:", error);
      throw error;
    }
  }

  /**
   * 标记所有通知为已读
   */
  async markAllAsRead(userId: string) {
    try {
      await prisma.notification.updateMany({
        where: {
          userId,
          isRead: false,
        },
        data: {
          isRead: true,
          readAt: new Date(),
        },
      });
    } catch (error) {
      console.error("标记所有通知为已读失败:", error);
      throw error;
    }
  }
}

export const notificationService = new NotificationService();
