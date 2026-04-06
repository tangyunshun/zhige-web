// VIP 权限工具

export interface VIPPrivilege {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
}

export interface EffectivePermissions {
  canDownload: boolean;
  canCreateBounty: boolean;
  canAccessPremium: boolean;
  dailyDownloadLimit: number;
}

/**
 * 计算用户的有效权限
 */
export async function calculateEffectivePermissions(
  userId?: string,
): Promise<EffectivePermissions> {
  if (!userId) {
    return {
      canDownload: true,
      canCreateBounty: true,
      canAccessPremium: false,
      dailyDownloadLimit: 3,
    };
  }

  try {
    const response = await fetch(`/api/vip/permissions?userId=${userId}`);
    if (!response.ok) {
      return {
        canDownload: true,
        canCreateBounty: true,
        canAccessPremium: false,
        dailyDownloadLimit: 3,
      };
    }

    const data = await response.json();
    return data.permissions;
  } catch (error) {
    console.error("Failed to calculate effective permissions:", error);
    return {
      canDownload: true,
      canCreateBounty: true,
      canAccessPremium: false,
      dailyDownloadLimit: 3,
    };
  }
}

/**
 * 检查用户是否有特定权限
 */
export async function checkUserHasPrivilege(
  userId: string,
  privilegeId: string,
): Promise<boolean> {
  try {
    const response = await fetch(
      `/api/vip/check-privilege?userId=${userId}&privilegeId=${privilegeId}`,
    );
    if (!response.ok) {
      return false;
    }
    const data = await response.json();
    return data.hasPrivilege;
  } catch (error) {
    console.error("Failed to check user privilege:", error);
    return false;
  }
}

/**
 * 获取 VIP 特权列表
 */
export function getVIPPrivileges(): VIPPrivilege[] {
  return [
    {
      id: "download_free",
      name: "免费下载",
      description: "每日免费下载资源",
      enabled: true,
    },
    {
      id: "priority_support",
      name: "优先支持",
      description: "享受优先客服支持",
      enabled: true,
    },
    {
      id: "no_ads",
      name: "无广告",
      description: "浏览无广告",
      enabled: true,
    },
    {
      id: "premium_content",
      name: "高级内容",
      description: "访问高级资源",
      enabled: true,
    },
  ];
}

/**
 * 获取用户的特权列表
 */
export async function getUserPrivileges(
  userId: string,
): Promise<VIPPrivilege[]> {
  try {
    const response = await fetch(`/api/vip/privileges?userId=${userId}`);
    if (!response.ok) {
      return [];
    }
    const data = await response.json();
    return data.privileges;
  } catch (error) {
    console.error("Failed to get user privileges:", error);
    return [];
  }
}
