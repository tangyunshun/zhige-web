import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";
import { isUserInWhitelist, createRiskAlert } from "@/lib/risk-utils";
import crypto from "crypto";

export async function GET(request: NextRequest) {
  try {
    console.log("开始获取风险用户数据");
    const user = await getAuthUser(request);
    console.log("获取用户信息结果:", user ? "成功" : "失败");

    if (!user) {
      console.log("用户未登录");
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    console.log("用户角色:", user.role);
    if (user.role !== "admin" && user.role !== "super_admin") {
      console.log("用户权限不足");
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }
    console.log("用户权限验证通过");

    const { searchParams } = new URL(request.url);
    const level = searchParams.get("level");
    const status = searchParams.get("status");
    const year = searchParams.get("year");
    const month = searchParams.get("month");
    const sortBy = searchParams.get("sortBy") || "score";
    const sortOrder = searchParams.get("sortOrder") || "desc";
    const minScore = searchParams.get("minScore");
    const maxScore = searchParams.get("maxScore");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const where: any = {};
    if (level) where.level = level;
    if (minScore) where.score = { ...where.score, gte: parseInt(minScore) };
    if (maxScore) where.score = { ...where.score, lte: parseInt(maxScore) };

    // 处理年月筛选
    if (year && month) {
      const yearNum = parseInt(year);
      const monthNum = parseInt(month);
      const startOfMonth = new Date(yearNum, monthNum - 1, 1);
      const endOfMonth = new Date(yearNum, monthNum, 0, 23, 59, 59, 999);
      where.last_calculated = {
        gte: startOfMonth,
        lte: endOfMonth,
      };
    } else if (year) {
      const yearNum = parseInt(year);
      const startOfYear = new Date(yearNum, 0, 1);
      const endOfYear = new Date(yearNum, 11, 31, 23, 59, 59, 999);
      where.last_calculated = {
        gte: startOfYear,
        lte: endOfYear,
      };
    } else if (startDate) {
      where.last_calculated = {
        ...where.last_calculated,
        gte: new Date(startDate),
      };
    } else if (endDate) {
      where.last_calculated = {
        ...where.last_calculated,
        lte: new Date(endDate),
      };
    }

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
      orderBy: { [sortBy]: sortOrder },
    });

    // 获取白名单状态
    const whitelistStatuses = await Promise.all(
      riskScores.map((risk) => isUserInWhitelist(risk.userId)),
    );

    // 根据用户状态过滤
    let filteredRiskScores = riskScores;
    if (status) {
      filteredRiskScores = riskScores.filter(
        (risk) => risk.user.status === status,
      );
    }

    const enrichedData = filteredRiskScores.map((risk, index) => ({
      ...risk,
      lastCalculated: risk.last_calculated,
      isWhitelisted: whitelistStatuses[index],
      user: {
        ...risk.user,
        riskStats: {
          anomalies: 0,
          violations: 0,
          reports: 0,
        },
      },
    }));

    return NextResponse.json({
      success: true,
      users: enrichedData,
      total: enrichedData.length,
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

    // 检查用户是否在白名单中
    const inWhitelist = await isUserInWhitelist(userId);
    if (inWhitelist) {
      // 白名单用户重置为低风险
      const now = new Date();
      const riskScore = await db.userRiskScore.upsert({
        where: { userId },
        update: {
          score: 0,
          level: "low",
          last_calculated: now,
        },
        create: {
          id: crypto.randomUUID(),
          userId,
          score: 0,
          level: "low",
          factors: "白名单用户",
          last_calculated: now,
          user: {
            connect: { id: userId },
          },
        },
      });

      return NextResponse.json({
        success: true,
        message: "白名单用户，风险评分已重置为低风险",
        data: riskScore,
        isWhitelisted: true,
      });
    }

    const recentAnomalies = await db.loginAnomaly.count({
      where: {
        userId,
        createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      },
    });

    const violations = await db.violationRecord.count({
      where: {
        userId,
      },
    });

    const reports = await db.userReport.count({
      where: {
        reportedUserId: userId,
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
        last_calculated: now,
        factors: `异常: ${recentAnomalies}, 违规: ${violations}, 举报: ${reports}`,
      },
      create: {
        id: crypto.randomUUID(),
        userId,
        score,
        level,
        factors: `异常: ${recentAnomalies}, 违规: ${violations}, 举报: ${reports}`,
        last_calculated: now,
        user: {
          connect: { id: userId },
        },
      },
    });

    // 触发风险预警
    if (level === "high" || level === "critical") {
      await createRiskAlert(userId, String(riskScore.id), score, level);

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
