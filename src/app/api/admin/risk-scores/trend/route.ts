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
    const year = searchParams.get("year");
    const month = searchParams.get("month");

    let startDate: Date;
    let endDate: Date;

    if (year && month) {
      const yearNum = parseInt(year);
      const monthNum = parseInt(month);
      startDate = new Date(yearNum, monthNum - 1, 1);
      endDate = new Date(yearNum, monthNum, 0, 23, 59, 59, 999);
    } else {
      const now = new Date();
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      endDate = now;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 获取指定时间范围的风险用户数据
    const riskScores = await db.userRiskScore.findMany({
      where: {
        lastScoreUpdate: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: {
        lastScoreUpdate: "asc",
      },
    });

    // 获取指定时间范围的操作记录（用于计算处置数量）
    const operations = await db.adminOperationLog.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        operationType: {
          in: ["ban_user", "warn_user", "unban_user"],
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    // 统计每天新增的风险用户
    const dailyNewCounts = new Map<string, number>();
    riskScores.forEach((risk) => {
      const date = risk.lastScoreUpdate.toISOString().split("T")[0];
      dailyNewCounts.set(date, (dailyNewCounts.get(date) || 0) + 1);
    });

    // 统计每天处置的用户
    const dailyResolvedCounts = new Map<string, number>();
    operations.forEach((op) => {
      const date = op.createdAt.toISOString().split("T")[0];
      dailyResolvedCounts.set(date, (dailyResolvedCounts.get(date) || 0) + 1);
    });

    // 生成趋势数据
    const trend = [];
    const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000));
    const days = Math.min(daysDiff, 30);

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(endDate.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split("T")[0];
      trend.push({
        date: dateStr,
        newCount: dailyNewCounts.get(dateStr) || 0,
        resolvedCount: dailyResolvedCounts.get(dateStr) || 0,
        totalCount: riskScores.filter(
          (r) => r.lastScoreUpdate.toISOString().split("T")[0] <= dateStr,
        ).length,
      });
    }

    // 获取统计数据
    const totalRiskUsers = await db.userRiskScore.count({
      where: {
        lastScoreUpdate: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    const criticalRiskUsers = await db.userRiskScore.count({
      where: { 
        level: "critical",
        lastScoreUpdate: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    const highRiskUsers = await db.userRiskScore.count({
      where: { 
        level: "high",
        lastScoreUpdate: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    const mediumRiskUsers = await db.userRiskScore.count({
      where: { 
        level: "medium",
        lastScoreUpdate: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    const lowRiskUsers = await db.userRiskScore.count({
      where: { 
        level: "low",
        lastScoreUpdate: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    // 获取今日新增和处置数量
    const todayStr = today.toISOString().split("T")[0];
    const newToday = dailyNewCounts.get(todayStr) || 0;
    const resolvedToday = dailyResolvedCounts.get(todayStr) || 0;

    const stats = {
      totalUsers: totalRiskUsers,
      criticalRiskUsers,
      highRiskUsers,
      mediumRiskUsers,
      lowRiskUsers,
      newToday,
      resolvedToday,
    };

    return NextResponse.json({
      success: true,
      trend,
      stats,
    });
  } catch (error: any) {
    console.error("获取风险趋势数据失败:", error);
    return NextResponse.json(
      { success: false, message: "获取失败: " + (error.message || error) },
      { status: 500 },
    );
  }
}
