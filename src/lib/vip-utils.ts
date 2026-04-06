// VIP 工具函数

export interface VIPPrivilege {
  id: string;
  name: string;
  description: string;
  icon?: string;
  enabled: boolean;
}

export interface VIPLevel {
  id: string;
  name: string;
  price: number;
  duration: number; // 月数
  privileges: VIPPrivilege[];
}

/**
 * VIP 等级
 */
export const VIP_LEVELS: VIPLevel[] = [
  {
    id: "vip1",
    name: "VIP 会员",
    price: 19.9,
    duration: 1,
    privileges: [],
  },
  {
    id: "vip3",
    name: "VIP 会员（季卡）",
    price: 49.9,
    duration: 3,
    privileges: [],
  },
  {
    id: "vip12",
    name: "VIP 会员（年卡）",
    price: 169.9,
    duration: 12,
    privileges: [],
  },
];

/**
 * 检查用户是否是 VIP
 */
export async function isVIPUser(userId?: string): Promise<boolean> {
  if (!userId) {
    return false;
  }

  try {
    const response = await fetch(`/api/vip/check?userId=${userId}`);
    if (!response.ok) {
      return false;
    }
    const data = await response.json();
    return data.isVIP;
  } catch (error) {
    console.error("Failed to check VIP status:", error);
    return false;
  }
}

/**
 * 获取 VIP 过期时间
 */
export async function getVIPExpiryDate(
  userId?: string,
): Promise<string | null> {
  if (!userId) {
    return null;
  }

  try {
    const response = await fetch(`/api/vip/status?userId=${userId}`);
    if (!response.ok) {
      return null;
    }
    const data = await response.json();
    return data.expiryDate;
  } catch (error) {
    console.error("Failed to get VIP expiry date:", error);
    return null;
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

/**
 * 检查用户是否有特定特权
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
