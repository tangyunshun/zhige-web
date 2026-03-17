import { prisma } from "@/lib/prisma";

export interface VipPrivilegeResult {
  isVip: boolean;
  level?: number;
  levelName?: string;
  privileges: string[];
  discount: number;
  daysRemaining: number;
}

export async function checkVipPrivilege(
  userId: string,
): Promise<VipPrivilegeResult> {
  const defaultResult: VipPrivilegeResult = {
    isVip: false,
    privileges: [],
    discount: 1,
    daysRemaining: 0,
  };

  try {
    const membership = await prisma.vipMembership.findUnique({
      where: { userId },
      include: {
        level: true,
      },
    });

    if (!membership) {
      return defaultResult;
    }

    const now = new Date();
    const endDate = new Date(membership.endDate);
    const isExpired = endDate < now;

    if (isExpired) {
      if (membership.status !== "expired") {
        await prisma.vipMembership.update({
          where: { id: membership.id },
          data: { status: "expired" },
        });
      }
      return defaultResult;
    }

    const daysRemaining = Math.ceil(
      (endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    );

    return {
      isVip: true,
      level: membership.level.level,
      levelName: membership.level.name,
      privileges: membership.level.privileges
        ? JSON.parse(membership.level.privileges)
        : [],
      discount: Number(membership.level.discount),
      daysRemaining,
    };
  } catch (error) {
    console.error("检查VIP权限失败:", error);
    return defaultResult;
  }
}

export async function hasVipPrivilege(
  userId: string,
  privilege: string,
): Promise<boolean> {
  const result = await checkVipPrivilege(userId);
  return result.isVip && result.privileges.includes(privilege);
}

export async function getVipDiscount(userId: string): Promise<number> {
  const result = await checkVipPrivilege(userId);
  return result.discount;
}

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
} as const;

export function getPrivilegeDescription(privilege: string): string {
  const descriptions: Record<string, string> = {
    [VIP_PRIVILEGES.DOWNLOAD_ACCELERATION]: "享受高速下载通道，下载速度提升数倍",
    [VIP_PRIVILEGES.AD_FREE]: "全站免广告体验，清爽浏览无干扰",
    [VIP_PRIVILEGES.BASIC_RESOURCE_ACCESS]: "访问基础资源库，获取优质学习资料",
    [VIP_PRIVILEGES.ADVANCED_RESOURCE_ACCESS]: "访问高级资源库，解锁更多专业资源",
    [VIP_PRIVILEGES.ALL_RESOURCE_ACCESS]: "无限制访问全部资源库，畅享所有资源",
    [VIP_PRIVILEGES.EXCLUSIVE_SUPPORT]: "专属客服通道，问题优先响应处理",
    [VIP_PRIVILEGES.RESOURCE_PREVIEW]: "提前预览资源内容，了解详情再下载",
    [VIP_PRIVILEGES.PRIORITY_REVIEW]: "上传资源优先审核，快速上架发布",
    [VIP_PRIVILEGES.CREATOR_REVENUE_BOOST]: "创作者收益提升，获得更多分成",
    [VIP_PRIVILEGES.EXCLUSIVE_EVENTS]: "参与专属活动，赢取丰厚奖励",
  };
  return descriptions[privilege] || privilege;
}
