import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    const { searchParams } = new URL(request.url);
    const level = searchParams.get("level");
    const minScore = searchParams.get("minScore");
    const maxScore = searchParams.get("maxScore");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const where: any = {};
    if (level) where.level = level;
    if (minScore) where.score = { ...where.score, gte: parseInt(minScore) };
    if (maxScore) where.score = { ...where.score, lte: parseInt(maxScore) };
    if (startDate)
      where.lastScoreUpdate = {
        ...where.lastScoreUpdate,
        gte: new Date(startDate),
      };
    if (endDate)
      where.lastScoreUpdate = {
        ...where.lastScoreUpdate,
        lte: new Date(endDate),
      };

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

    const enrichedData = riskScores.map((risk) => ({
      ...risk,
      user: {
        ...risk.user,
        riskStats: {
          anomalies: risk.anomalyCount,
          violations: risk.violationCount,
          reports: risk.reportCount,
        },
      },
    }));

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

export async function POST(request: NextRequest) {
  try {
    const admin = await getAuthUser();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    if (admin.role !== "admin" && admin.role !== "super_admin") {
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

    const recentAnomalies = await db.loginAnomaly.count({
      where: {
        userId,
        status: "unresolved",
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

    const now = new Date();

    const riskScore = await db.userRiskScore.upsert({
      where: { userId },
      update: {
        score,
        level,
        anomalyCount: recentAnomalies,
        violationCount: violations,
        reportCount: reports,
        lastScoreUpdate: now,
      },
      create: {
        userId,
        score,
        level,
        anomalyCount: recentAnomalies,
        violationCount: violations,
        reportCount: reports,
      },
    });

    if (level === "high" || level === "critical") {
      await db.user.update({
        where: { id: userId },
        data: { status: "warning" },
      });
    } else if (level === "low") {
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
