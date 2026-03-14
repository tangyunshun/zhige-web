import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

// 获取风险用户列表
export async function GET(request: NextRequest) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get("zhige_token")?.value;
    
    const adminId = await parseUserIdFromCookie(token);

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    // 检查是否为管理员
    const admin = await db.user.findUnique({
      where: { id: adminId },
      select: { role: true, username: true },
    });

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "用户不存在" },
        { status: 403 },
      );
    }

    if (admin.role !== "admin" && admin.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足，当前角色: " + admin.role },
        { status: 403 },
      );
    }

    const { searchParams } = new URL(request.url);
    const level = searchParams.get("level");
    const status = searchParams.get("status");
    const minScore = searchParams.get("minScore");
    const maxScore = searchParams.get("maxScore");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const where: any = {};
    if (level) where.level = level;
    if (minScore) where.score = { ...where.score, gte: parseInt(minScore) };
    if (maxScore) where.score = { ...where.score, lte: parseInt(maxScore) };
    if (startDate) where.lastCalculated = { ...where.lastCalculated, gte: new Date(startDate) };
    if (endDate) where.lastCalculated = { ...where.lastCalculated, lte: new Date(endDate) };

    const riskScores = await db.userRiskScore.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            status: true,
            createdAt: true,
            userProfile: {
              select: {
                nickname: true,
                avatar: true,
                email: true,
                phone: true,
              },
            },
          },
        },
      },
      orderBy: { score: "desc" },
    });

    // 获取额外的风险信息
    const enrichedData = await Promise.all(
      riskScores.map(async (risk) => {
        const [anomalyCount, violationCount, reportCount] = await Promise.all([
          db.loginAnomaly.count({
            where: {
              userId: risk.userId,
              isResolved: false,
            },
          }),
          db.violationRecord.count({
            where: {
              userId: risk.userId,
              status: "active",
            },
          }),
          db.userReport.count({
            where: {
              reportedUserId: risk.userId,
              status: { in: ["pending", "processing"] },
            },
          }),
        ]);

        return {
          ...risk,
          user: {
            ...risk.user,
            riskStats: {
              anomalies: anomalyCount,
              violations: violationCount,
              reports: reportCount,
            },
          },
        };
      }),
    );

    return NextResponse.json({
      success: true,
      data: enrichedData,
    });
  } catch (error: any) {
    console.error("获取风险评分列表失败:", error);
    return NextResponse.json(
      { success: false, message: "获取失败: " + (error.message || error) },
      { status: 500 },
    );
  }
}

// 手动重新计算用户风险评分
export async function POST(request: NextRequest) {
  try {
    const cookieStore = cookies();
    const adminId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    // 检查是否为管理员
    const admin = await db.user.findUnique({
      where: { id: adminId },
      select: { role: true },
    });

    if (!admin || (admin.role !== "admin" && admin.role !== "super_admin")) {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    const { userId } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "用户ID不能为空" },
        { status: 400 },
      );
    }

    // 重新计算风险评分
    const recentAnomalies = await db.loginAnomaly.count({
      where: {
        userId,
        isResolved: false,
        createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      },
    });

    const violations = await db.violationRecord.count({
      where: {
        userId,
        status: "active",
      },
    });

    const reports = await db.userReport.count({
      where: {
        reportedUserId: userId,
        status: { in: ["pending", "processing"] },
      },
    });

    let score = 0;
    score += Math.min(recentAnomalies * 10, 30);
    score += Math.min(violations * 20, 40);
    score += Math.min(reports * 10, 30);

    let level = "low";
    if (score >= 80) level = "critical";
    else if (score >= 60) level = "high";
    else if (score >= 30) level = "medium";

    const riskScore = await db.userRiskScore.upsert({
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

    // 更新用户状态
    if (level === "high" || level === "critical") {
      await db.user.update({
        where: { id: userId },
        data: { status: "warning" },
      });
    } else if (level === "low") {
      // 如果风险降低，恢复用户状态
      const user = await db.user.findUnique({
        where: { id: userId },
        select: { status: true },
      });
      if (user?.status === "warning") {
        await db.user.update({
          where: { id: userId },
          data: { status: "active" },
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "风险评分已更新",
      data: riskScore,
    });
  } catch (error) {
    console.error("更新风险评分失败:", error);
    return NextResponse.json(
      { success: false, message: "更新失败" },
      { status: 500 },
    );
  }
}
