import { db } from "./db";

/**
 * 检查用户是否在白名单中
 */
export async function isUserInWhitelist(userId: string): Promise<boolean> {
  const whitelist = await db.riskWhitelist.findUnique({
    where: { userId },
  });

  if (!whitelist || !whitelist.isActive) {
    return false;
  }

  // 检查是否过期
  if (whitelist.expiresAt && whitelist.expiresAt < new Date()) {
    // 自动更新为过期状态
    await db.riskWhitelist.update({
      where: { userId },
      data: { isActive: false },
    });
    return false;
  }

  return true;
}

/**
 * 获取启用的风险规则
 */
export async function getActiveRiskRules() {
  return await db.riskRule.findMany({
    where: { isActive: true },
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
  });
}

/**
 * 获取启用的预警配置
 */
export async function getActiveAlertConfigs() {
  return await db.riskAlertConfig.findMany({
    where: { isActive: true },
    orderBy: { minScore: "desc" },
  });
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
  // 获取匹配的预警配置
  const alertConfigs = await getActiveAlertConfigs();

  for (const config of alertConfigs) {
    // 检查是否满足触发条件
    const scoreMatch = score >= config.minScore;
    const levelMatch = !config.level || config.level === level;

    if (scoreMatch && levelMatch) {
      // 创建预警记录
      await db.riskAlert.create({
        data: {
          userId,
          alertConfigId: config.id,
          riskScoreId,
          level,
          score,
          message: `用户风险分达到 ${score}，触发${level}级预警`,
        },
      });

      // TODO: 发送通知（系统通知、邮件、管理员通知等）
      // 这里可以根据 config.notifyAdmin, config.notifyEmail, config.notifySystem 来发送不同类型的通知

      // 处理自动操作
      if (config.autoAction && config.autoAction !== "none") {
        // 延迟执行自动操作
        if (config.autoActionDelay > 0) {
          setTimeout(async () => {
            await executeAutoAction(userId, config.autoAction!);
          }, config.autoActionDelay * 60 * 1000);
        } else {
          await executeAutoAction(userId, config.autoAction);
        }
      }
    }
  }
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
