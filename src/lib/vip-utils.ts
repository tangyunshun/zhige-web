import { prisma } from "@/lib/prisma";

// 会员权益常量
export const VIP_PRIVILEGES = {
  DOWNLOAD_ACCELERATION: "下载加速",
  AD_FREE: "免广告",
  BASIC_RESOURCE_ACCESS: "基础资源库访问",
  ADVANCED_RESOURCE_ACCESS: "高级资源库访问",
  ALL_RESOURCE_ACCESS: "全部资源库访问",
  EXCLUSIVE_SUPPORT: "专属客服",
  RESOURCE_PREVIEW: "资源预览",
  PRIORITY_REVIEW: "优先审核",
  CREATOR_REVENUE_BOOST: "创作收益提升",
  EXCLUSIVE_EVENTS: "专属活动",
  BATCH_OPERATION: "批量操作",
  DATA_EXPORT: "数据导出",
  CREATOR_DATA_ANALYTICS: "创作者数据分析",
  WORK_RECOMMENDATION: "作品推荐机会",
  EXCLUSIVE_SECTION_ACCESS: "专属版块访问",
  POST_PINNING: "帖子置顶权限",
  COMMENT_PRIORITY: "评论优先展示",
  DAILY_TASK_BONUS: "每日任务额外奖励",
  NEWBIE_TASK_DOUBLE: "新手任务双倍奖励",
  EXCLUSIVE_TASK_ACCESS: "专属任务权限",
  BOUNTY_PUBLISH: "发布悬赏权限",
  BOUNTY_ACCEPT: "接受悬赏权限",
  BOUNTY_PRIORITY_PUSH: "悬赏优先推送",
  TRANSACTION_FEE_DISCOUNT: "交易手续费优惠",
  QUICK_WITHDRAWAL: "提现快速到账",
  EXCLUSIVE_FINANCIAL_PLAN: "专属理财方案",
  SYSTEM_ANNOUNCEMENT_PRIORITY: "系统公告优先通知",
  RESOURCE_DOWNLOAD_LIMIT_100: "资源下载次数（100次/月）",
  RESOURCE_DOWNLOAD_LIMIT_500: "资源下载次数（500次/月）",
  RESOURCE_DOWNLOAD_UNLIMITED: "资源下载次数（无限）",
  RESOURCE_UPLOAD_LIMIT_10: "资源上传次数（10次/月）",
  RESOURCE_UPLOAD_LIMIT_50: "资源上传次数（50次/月）",
  RESOURCE_UPLOAD_UNLIMITED: "资源上传次数（无限）",
  SINGLE_FILE_SIZE_50MB: "单文件上传大小（50MB）",
  SINGLE_FILE_SIZE_100MB: "单文件上传大小（100MB）",
  SINGLE_FILE_SIZE_200MB: "单文件上传大小（200MB）",
  CUSTOMER_RESPONSE_24H: "客服响应时间（24小时）",
  CUSTOMER_RESPONSE_8H: "客服响应时间（8小时）",
  CUSTOMER_RESPONSE_1H: "客服响应时间（1小时内）",
  TECH_SUPPORT_EMAIL: "技术支持（邮件）",
  TECH_SUPPORT_EMAIL_ONLINE: "技术支持（邮件+在线）",
  TECH_SUPPORT_FULL: "技术支持（邮件+在线+电话）",
  EXCLUSIVE_BADGE: "专属标识",
  EXCLUSIVE_EMBLEM: "专属徽章",
  BIRTHDAY_GIFT: "生日礼包",
} as const;

/**
 * 检查用户是否拥有特定的会员权益
 * @param userId 用户ID
 * @param privilege 权益名称
 * @returns 是否拥有该权益
 */
export async function checkUserHasPrivilege(
  userId: string,
  privilege: string,
): Promise<boolean> {
  try {
    // 检查用户角色，超级管理员和管理员默认拥有所有权益
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (user) {
      const roleIds = user.userRoles?.map((ur) => ur.role.roleId) || [];
      if (roleIds.includes("super_admin") || roleIds.includes("admin")) {
        return true;
      }
    }

    // 查找用户的会员信息
    const membership = await prisma.vipMembership.findUnique({
      where: { userId },
      include: {
        level: true,
      },
    });

    // 如果没有会员信息，返回false
    if (!membership) {
      return false;
    }

    // 检查会员是否过期
    const now = new Date();
    const isExpired = new Date(membership.endDate) < now;
    if (isExpired || membership.status !== "active") {
      return false;
    }

    // 检查会员等级是否拥有该权益
    const levelPrivileges = membership.level.privileges
      ? JSON.parse(membership.level.privileges)
      : [];
    return levelPrivileges.includes(privilege);
  } catch (error) {
    console.error("检查会员权益失败:", error);
    return false;
  }
}

/**
 * 获取用户的所有会员权益
 * @param userId 用户ID
 * @returns 用户拥有的权益列表
 */
export async function getUserPrivileges(userId: string): Promise<string[]> {
  try {
    // 检查用户角色，超级管理员和管理员返回所有权益
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (user) {
      const roleIds = user.userRoles?.map((ur) => ur.role.roleId) || [];
      if (roleIds.includes("super_admin") || roleIds.includes("admin")) {
        // 返回所有权益
        return Object.values(VIP_PRIVILEGES);
      }
    }

    const membership = await prisma.vipMembership.findUnique({
      where: { userId },
      include: {
        level: true,
      },
    });

    if (!membership) {
      return [];
    }

    const now = new Date();
    const isExpired = new Date(membership.endDate) < now;
    if (isExpired || membership.status !== "active") {
      return [];
    }

    return membership.level.privileges
      ? JSON.parse(membership.level.privileges)
      : [];
  } catch (error) {
    console.error("获取会员权益失败:", error);
    return [];
  }
}

/**
 * 检查用户是否为VIP会员
 * @param userId 用户ID
 * @returns 是否为VIP会员
 */
export async function isVipUser(userId: string): Promise<boolean> {
  try {
    // 检查用户角色，超级管理员和管理员默认是VIP
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (user) {
      const roleIds = user.userRoles?.map((ur) => ur.role.roleId) || [];
      if (roleIds.includes("super_admin") || roleIds.includes("admin")) {
        return true;
      }
    }

    const membership = await prisma.vipMembership.findUnique({
      where: { userId },
    });

    if (!membership) {
      return false;
    }

    const now = new Date();
    const isExpired = new Date(membership.endDate) < now;
    return !isExpired && membership.status === "active";
  } catch (error) {
    console.error("检查VIP状态失败:", error);
    return false;
  }
}

/**
 * 获取用户的会员等级信息
 * @param userId 用户ID
 * @returns 会员等级信息或null
 */
export async function getUserMembership(userId: string) {
  try {
    // 检查用户角色，超级管理员和管理员返回最高等级会员信息
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (user) {
      const roleIds = user.userRoles?.map((ur) => ur.role.roleId) || [];
      if (roleIds.includes("super_admin") || roleIds.includes("admin")) {
        // 获取最高等级的会员信息
        const highestLevel = await prisma.vipLevel.findFirst({
          orderBy: { level: "desc" },
        });

        if (highestLevel) {
          // 永久会员，设置一个很远的过期时间
          const permanentEndDate = new Date(Date.now() + 1000 * 60 * 60 * 24 * 365 * 100); // 100年有效期
          return {
            id: "admin_membership",
            userId: user.id,
            levelId: highestLevel.id,
            startDate: new Date().toISOString(),
            endDate: permanentEndDate.toISOString(), // 永久有效
            status: "active",
            autoRenew: true,
            totalSpent: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            level: highestLevel,
            isActive: true,
            daysRemaining: 36500, // 100年
          };
        }
      }
    }

    const membership = await prisma.vipMembership.findUnique({
      where: { userId },
      include: {
        level: true,
      },
    });

    if (!membership) {
      return null;
    }

    const now = new Date();
    const isExpired = new Date(membership.endDate) < now;
    const status = isExpired ? "expired" : membership.status;

    return {
      ...membership,
      status,
      isActive: !isExpired && membership.status === "active",
      daysRemaining: isExpired
        ? 0
        : Math.ceil(
            (new Date(membership.endDate).getTime() - now.getTime()) /
              (1000 * 60 * 60 * 24),
          ),
    };
  } catch (error) {
    console.error("获取会员信息失败:", error);
    return null;
  }
}
