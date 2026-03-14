import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 检测登录异常
export async function POST(request: NextRequest) {
  try {
    const { userId, ip, device, browser, os, location } = await request.json();

    if (!userId || !ip) {
      return NextResponse.json(
        { success: false, message: "参数不完整" },
        { status: 400 }
      );
    }

    const anomalies: string[] = [];
    let riskLevel = "low";

    // 1. 检测异地登录（与上次登录地点比较）
    const lastLogin = await prisma.loginLog.findFirst({
      where: { userId, status: "success" },
      orderBy: { createdAt: "desc" },
      skip: 1, // 跳过当前这次登录
    });

    if (lastLogin && lastLogin.location && location) {
      const lastLocation = lastLogin.location;
      // 简单判断：如果城市不同则认为是异地
      if (lastLocation !== location) {
        anomalies.push("location_change");
        riskLevel = "medium";
      }
    }

    // 2. 检测频繁登录失败
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const recentFailures = await prisma.loginLog.count({
      where: {
        userId,
        status: "failed",
        createdAt: { gte: fiveMinutesAgo },
      },
    });

    if (recentFailures >= 3) {
      anomalies.push("multiple_failures");
      riskLevel = recentFailures >= 5 ? "high" : "medium";
    }

    // 3. 检测新设备
    const existingDevice = await prisma.loginDevice.findUnique({
      where: {
        userId_deviceId: {
          userId,
          deviceId: device,
        },
      },
    });

    if (!existingDevice) {
      anomalies.push("new_device");
      if (riskLevel === "low") {
        riskLevel = "medium";
      }
    }

    // 4. 检测异常时间（凌晨2-5点）
    const hour = new Date().getHours();
    if (hour >= 2 && hour <= 5) {
      anomalies.push("unusual_time");
    }

    // 如果有异常，记录到数据库
    if (anomalies.length > 0) {
      for (const anomalyType of anomalies) {
        await prisma.loginAnomaly.create({
          data: {
            userId,
            type: anomalyType,
            ip,
            location,
            device,
            details: JSON.stringify({
              browser,
              os,
              previousLocation: lastLogin?.location,
              failureCount: recentFailures,
            }),
            riskLevel,
            isResolved: false,
          },
        });
      }

      // 更新用户风险评分
      await updateUserRiskScore(userId);

      // 发送安全提醒通知
      await prisma.notification.create({
        data: {
          userId,
          type: "system",
          title: "账号安全提醒",
          content: `检测到您的账号存在异常登录行为（${getAnomalyDescription(anomalies)}），如非本人操作，请及时修改密码。`,
          isRead: false,
        },
      });
    }

    return NextResponse.json({
      success: true,
      hasAnomaly: anomalies.length > 0,
      anomalies,
      riskLevel,
    });
  } catch (error) {
    console.error("检测登录异常失败:", error);
    return NextResponse.json(
      { success: false, message: "检测失败" },
      { status: 500 }
    );
  }
}

// 更新用户风险评分
async function updateUserRiskScore(userId: string) {
  // 计算风险评分
  const recentAnomalies = await prisma.loginAnomaly.count({
    where: {
      userId,
      isResolved: false,
      createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    },
  });

  const violations = await prisma.violationRecord.count({
    where: {
      userId,
      status: "active",
    },
  });

  const reports = await prisma.userReport.count({
    where: {
      reportedUserId: userId,
      status: { in: ["pending", "processing"] },
    },
  });

  // 计算总分 (0-100)
  let score = 0;
  score += Math.min(recentAnomalies * 10, 30); // 登录异常最多30分
  score += Math.min(violations * 20, 40); // 违规记录最多40分
  score += Math.min(reports * 10, 30); // 被举报最多30分

  // 确定风险等级
  let level = "low";
  if (score >= 80) level = "critical";
  else if (score >= 60) level = "high";
  else if (score >= 30) level = "medium";

  // 更新或创建风险评分记录
  await prisma.userRiskScore.upsert({
    where: { userId },
    update: {
      score,
      level,
      factors: JSON.stringify({
        loginAnomalies: recentAnomalies,
        violations,
        reports,
      }),
      lastCalculated: new Date(),
    },
    create: {
      userId,
      score,
      level,
      factors: JSON.stringify({
        loginAnomalies: recentAnomalies,
        violations,
        reports,
      }),
    },
  });

  // 如果风险等级高，更新用户状态为warning
  if (level === "high" || level === "critical") {
    await prisma.user.update({
      where: { id: userId },
      data: { status: "warning" },
    });
  }
}

function getAnomalyDescription(anomalies: string[]): string {
  const descriptions: Record<string, string> = {
    location_change: "异地登录",
    multiple_failures: "频繁登录失败",
    new_device: "新设备登录",
    unusual_time: "异常时间登录",
  };
  return anomalies.map((a) => descriptions[a] || a).join("、");
}

// 获取用户的登录异常记录
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "用户ID不能为空" },
        { status: 400 }
      );
    }

    const anomalies = await prisma.loginAnomaly.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({
      success: true,
      data: anomalies,
    });
  } catch (error) {
    console.error("获取登录异常记录失败:", error);
    return NextResponse.json(
      { success: false, message: "获取失败" },
      { status: 500 }
    );
  }
}
