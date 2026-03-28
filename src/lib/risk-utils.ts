import { db } from "./db";

/**
 * 检查用户是否在白名单中
 */
export async function isUserInWhitelist(userId: string): Promise<boolean> {
  // 由于 riskWhitelist 模型不存在，暂时直接返回 false
  return false;
}

/**
 * 获取启用的风险规则
 */
export async function getActiveRiskRules() {
  // 由于 riskRule 模型不存在，暂时返回空数组
  return [];
}

/**
 * 获取启用的预警配置
 */
export async function getActiveAlertConfigs() {
  // 由于 riskAlertConfig 模型不存在，暂时返回空数组
  return [];
}

/**
 * 计算风险等级
 */
export function calculateRiskLevel(score: number): string {
  if (score >= 80) return "critical";
  if (score >= 60) return "high";
  if (score >= 40) return "medium";
  return "low";
}

/**
 * 创建风险预警记录
 */
export async function createRiskAlert(
  userId: string,
  riskScoreId: string,
  score: number,
  level: string
) {
  // 由于相关模型不存在，暂时只记录日志
  console.log(`创建风险预警记录: userId=${userId}, score=${score}, level=${level}`);
}

/**
 * 执行自动操作
 */
async function executeAutoAction(userId: string, action: string) {
  try {
    switch (action) {
      case "warn":
        await db.user.update({
          where: { id: userId },
          data: { status: "warning" },
        });
        break;
      case "ban":
        await db.user.update({
          where: { id: userId },
          data: { status: "banned" },
        });
        break;
      default:
        break;
    }
  } catch (error) {
    console.error("执行自动操作失败:", error);
  }
}
