// 协议相关配置和工具函数
export const AGREEMENT_TYPES = {
  SERVICE: "service",
  PRIVACY: "privacy",
  POINTS: "points",
  POINTS_SERVICE: "points_service",
} as const;

export type AgreementType =
  (typeof AGREEMENT_TYPES)[keyof typeof AGREEMENT_TYPES];

export interface Agreement {
  id: string;
  type: AgreementType;
  title: string;
  version: string;
  content: string;
  effectiveDate: string;
}

export interface AgreementResponse {
  content: string;
  title: string;
  updatedAt: string | Date;
  isDefault?: boolean;
}

/**
 * 获取协议内容
 */
export async function getAgreement(
  type: AgreementType,
): Promise<AgreementResponse | null> {
  try {
    const response = await fetch(`/api/agreement?type=${type}`);
    if (!response.ok) {
      return null;
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to fetch agreement:", error);
    return null;
  }
}

/**
 * 检查用户是否已同意协议
 */
export async function hasUserAgreed(type: AgreementType): Promise<boolean> {
  try {
    const response = await fetch(`/api/agreements/${type}/status`);
    if (!response.ok) {
      return false;
    }
    const data = await response.json();
    return data.agreed;
  } catch (error) {
    console.error("Failed to check agreement status:", error);
    return false;
  }
}
