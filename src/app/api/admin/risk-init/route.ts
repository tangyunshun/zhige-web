import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

// 默认风险规则
const defaultRiskRules = [
  {
    name: "异常登录行为",
    description: "短时间内多次登录失败、异地登录、非常用设备登录等异常行为",
    type: "login_anomaly",
    condition: JSON.stringify({
      failedLoginAttempts: { threshold: 5, period: "1h" },
      unusualLocation: true,
      newDevice: true,
    }),
    scoreImpact: 15,
    level: "medium",
    priority: 3,
  },
  {
    name: "违规内容发布",
    description: "发布违规、敏感或不当内容",
    type: "violation",
    condition: JSON.stringify({
      contentViolation: true,
      violationTypes: ["spam", "abuse", "inappropriate"],
    }),
    scoreImpact: 30,
    level: "high",
    priority: 5,
  },
  {
    name: "被多次举报",
    description: "被其他用户多次举报",
    type: "report",
    condition: JSON.stringify({
      reportCount: { threshold: 3, period: "24h" },
      reportTypes: ["spam", "harassment", "misinformation"],
    }),
    scoreImpact: 20,
    level: "medium",
    priority: 4,
  },
  {
    name: "内容安全风险",
    description: "发布包含敏感词、恶意链接或其他安全风险的内容",
    type: "content_risk",
    condition: JSON.stringify({
      sensitiveWords: true,
      maliciousLinks: true,
      suspiciousPatterns: true,
    }),
    scoreImpact: 25,
    level: "high",
    priority: 4,
  },
  {
    name: "账号异常行为",
    description: "短时间内大量操作、频繁修改资料等异常行为",
    type: "account_anomaly",
    condition: JSON.stringify({
      rapidActions: { threshold: 50, period: "1h" },
      frequentProfileChanges: { threshold: 5, period: "24h" },
    }),
    scoreImpact: 10,
    level: "low",
    priority: 2,
  },
];

// 默认预警配置
const defaultAlertConfigs = [
  {
    name: "极高风险预警",
    description: "用户风险分达到极高风险等级，需要立即处理",
    minScore: 80,
    level: "critical",
    notifyAdmin: true,
    notifyEmail: true,
    notifySystem: true,
    autoAction: "ban",
    autoActionDelay: 0,
  },
  {
    name: "高风险预警",
    description: "用户风险分达到高风险等级，需要重点关注",
    minScore: 60,
    level: "high",
    notifyAdmin: true,
    notifyEmail: false,
    notifySystem: true,
    autoAction: "warning",
    autoActionDelay: 0,
  },
  {
    name: "中风险预警",
    description: "用户风险分达到中风险等级，需要持续观察",
    minScore: 40,
    level: "medium",
    notifyAdmin: false,
    notifyEmail: false,
    notifySystem: true,
    autoAction: "none",
    autoActionDelay: 0,
  },
];

// 初始化风险规则和预警配置
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 }
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 }
      );
    }

    // 检查是否已有规则
    const existingRules = await db.riskRule.count();
    const existingConfigs = await db.riskAlertConfig.count();

    let createdRules = 0;
    let createdConfigs = 0;

    // 创建默认风险规则
    if (existingRules === 0) {
      for (const rule of defaultRiskRules) {
        await db.riskRule.create({
          data: {
            ...rule,
            isActive: true,
            createdBy: user.id,
          },
        });
        createdRules++;
      }
    }

    // 创建默认预警配置
    if (existingConfigs === 0) {
      for (const config of defaultAlertConfigs) {
        await db.riskAlertConfig.create({
          data: {
            ...config,
            isActive: true,
            createdBy: user.id,
          },
        });
        createdConfigs++;
      }
    }

    return NextResponse.json({
      success: true,
      message: "初始化完成",
      data: {
        rulesCreated: createdRules,
        configsCreated: createdConfigs,
        rulesExisted: existingRules,
        configsExisted: existingConfigs,
      },
    });
  } catch (error: any) {
    console.error("初始化风险规则失败:", error);
    return NextResponse.json(
      { success: false, message: "初始化失败: " + (error.message || error) },
      { status: 500 }
    );
  }
}

// 获取初始化状态
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 }
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 }
      );
    }

    const rulesCount = await db.riskRule.count();
    const configsCount = await db.riskAlertConfig.count();

    return NextResponse.json({
      success: true,
      data: {
        isInitialized: rulesCount > 0 || configsCount > 0,
        rulesCount,
        configsCount,
      },
    });
  } catch (error: any) {
    console.error("获取初始化状态失败:", error);
    return NextResponse.json(
      { success: false, message: "获取失败: " + (error.message || error) },
      { status: 500 }
    );
  }
}
