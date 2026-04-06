// 风险评估工具

export interface RiskScore {
  userId: string;
  score: number;
  level: "low" | "medium" | "high" | "critical";
  factors: RiskFactor[];
  lastCalculated: string;
}

export interface RiskFactor {
  type: string;
  weight: number;
  score: number;
  description: string;
}

/**
 * 风险等级阈值
 */
export const RISK_THRESHOLDS = {
  LOW: 30,
  MEDIUM: 60,
  HIGH: 80,
  CRITICAL: 100,
};

/**
 * 根据分数获取风险等级
 */
export function getRiskLevel(score: number): RiskScore["level"] {
  if (score >= RISK_THRESHOLDS.CRITICAL) {
    return "critical";
  } else if (score >= RISK_THRESHOLDS.HIGH) {
    return "high";
  } else if (score >= RISK_THRESHOLDS.MEDIUM) {
    return "medium";
  } else {
    return "low";
  }
}

/**
 * 获取风险等级标签
 */
export function getRiskLevelLabel(level: RiskScore["level"]): string {
  const labels = {
    low: "低风险",
    medium: "中风险",
    high: "高风险",
    critical: "严重风险",
  };
  return labels[level] || level;
}

/**
 * 获取风险等级颜色
 */
export function getRiskLevelColor(level: RiskScore["level"]): string {
  const colors = {
    low: "text-green-600 bg-green-50",
    medium: "text-yellow-600 bg-yellow-50",
    high: "text-orange-600 bg-orange-50",
    critical: "text-red-600 bg-red-50",
  };
  return colors[level] || "text-gray-600 bg-gray-50";
}

/**
 * 计算风险分数
 */
export function calculateRiskScore(factors: RiskFactor[]): number {
  const totalScore = factors.reduce((sum, factor) => {
    return sum + factor.weight * factor.score;
  }, 0);

  // 归一化到 0-100
  return Math.min(100, Math.round(totalScore));
}

/**
 * 创建风险告警
 */
export async function createRiskAlert(
  userId: string,
  score: number,
  level: string,
): Promise<{ success: boolean; alertId?: string }> {
  try {
    const response = await fetch("/api/admin/risk-alerts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId,
        score,
        level,
        createdAt: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      return { success: false };
    }

    const data = await response.json();
    return { success: true, alertId: data.alertId };
  } catch (error) {
    console.error("Failed to create risk alert:", error);
    return { success: false };
  }
}

/**
 * 检查用户是否在白名单中
 */
export async function isUserInWhitelist(userId: string): Promise<boolean> {
  try {
    const response = await fetch(`/api/admin/risk-whitelist?userId=${userId}`);
    if (!response.ok) {
      return false;
    }
    const data = await response.json();
    return data.whitelisted;
  } catch (error) {
    console.error("Failed to check whitelist:", error);
    return false;
  }
}
